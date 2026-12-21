"""One-way Google Sheets mirror. Only codes and server-calculated results leave the school."""
import hashlib,hmac,json,re,secrets,threading,time
from datetime import datetime,timezone,timedelta
from urllib.request import Request,build_opener,HTTPRedirectHandler
from urllib.parse import urlsplit

KST=timezone(timedelta(hours=9))
ID=r'[A-Za-z0-9_-]{20,100}'
def valid(url,key,target):
    return bool(re.fullmatch(r'https://script\.google\.com/macros/s/[A-Za-z0-9_-]{20,230}/exec',url)
                and re.fullmatch('[a-f0-9]{64}',key) and re.fullmatch(ID,target))

def mac(key,data):
    return hmac.new(key.encode(),data.encode(),'sha256').hexdigest()

class GoogleContent(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        url=urlsplit(newurl)
        if code not in (302,303) or url.scheme!='https' or url.netloc!='script.googleusercontent.com':
            raise ValueError('deployment')
        return Request(newurl)

def signed(key,payload):
    data=json.dumps(payload,separators=(',',':'),ensure_ascii=True)
    return json.dumps(dict(data=data,mac=mac(key,data))).encode()

def send(conf,payload):
    key=conf['secret']
    nonce=secrets.token_hex(16)
    payload=dict(payload,nonce=nonce,id=conf['target'],at=int(time.time()*1000))
    req=Request(conf['url'],signed(key,payload),{'Content-Type':'application/json'})
    with build_opener(GoogleContent).open(req,timeout=15) as resp:
        reply=json.loads(resp.read(1024))
    if not hmac.compare_digest(reply.get('proof',''),mac(key,nonce+'|'+conf['target'])):
        raise ValueError('proof')

def snapshot(app):
    accounts,months=[],[]
    db=app.db
    today=datetime.now(KST).strftime('%Y-%m')
    for batch, in db.execute('SELECT id FROM batches ORDER BY id DESC'):
        label='C%04d'%batch
        periods=[today]+[m for m, in db.execute('''SELECT DISTINCT month FROM scores JOIN students
                ON student=id WHERE batch=? AND month<>? ORDER BY month DESC''',(batch,today))]
        for month in periods:
            rows=app.ranking(batch,month)
            if month==today:
                for r in sorted(rows,key=lambda r:-r['xp']):
                    accounts.append([label,r['code'],r['careerRank'] or '',r['accountLevel'],r['xp'],
                                     r['totalWins'],r['lifetime']-r['totalWins'],r['peak'] or ''])
            for r in rows:
                if r['n']:
                    months.append([month,label,r['code'],r['place'] or '',r['best'],r['wins'],
                                  r['n']-r['wins'],r['wins']/r['n'],r['monthlyPeak'] or ''])
    return dict(accounts=accounts,months=months)

class Sheets:
    def __init__(self,app,folder):
        self.app=app
        self.db=app.db
        self.event=threading.Event()
        self.stopped=False
        path=folder/'sheet-id.txt'
        target=path.read_text().strip() if path.is_file() else ''
        self.default=target if re.fullmatch(ID,target) else ''
        self.db.execute('''CREATE TABLE IF NOT EXISTS sheet_link(
            id INTEGER PRIMARY KEY,url TEXT,secret TEXT,target TEXT,revision TEXT,
            digest TEXT DEFAULT '',synced TEXT DEFAULT '',error INTEGER DEFAULT 0)''')

    def config(self):
        return self.db.execute('SELECT * FROM sheet_link').fetchone()

    def status(self):
        c=self.config()
        if not c:return dict(target=self.default,configured=False)
        return dict(target=c['target'],configured=True,synced=c['synced'],failed=bool(c['error']),pending=not c['digest'])

    def connect(self,url,key,target):
        if not valid(url,key,target):raise ValueError('configuration')
        with self.db:
            self.db.execute('INSERT OR REPLACE INTO sheet_link(id,url,secret,target,revision) VALUES(1,?,?,?,?)',
                            (url,key,target,secrets.token_hex(16)))
        self.event.set()

    def push(self):
        with self.db:self.db.execute("UPDATE sheet_link SET digest='',error=0,revision=?",(secrets.token_hex(16),))
        self.event.set()

    def unlink(self):
        with self.db:self.db.execute('DELETE FROM sheet_link')

    def tick(self,lock):
        with lock:
            if self.stopped:return
            c=self.config()
            if not c:return
            revision=c['revision']
            payload=snapshot(self.app)
            digest=hashlib.sha256(json.dumps(payload).encode()).hexdigest()
            if c['digest']==digest and not c['error']:return
        # The network requests never hold the game lock.
        try:
            if not c['digest']:
                send(c,dict(probe=True))
                with lock:
                    if self.stopped or not self.config() or self.config()['revision']!=revision:return
            send(c,payload)
        except Exception:
            with lock:
                if not self.stopped:
                    with self.db:self.db.execute('UPDATE sheet_link SET error=1 WHERE revision=?',(revision,))
            return
        with lock:
            if self.stopped:return
            stamp=datetime.now(KST).strftime('%Y-%m-%d %H:%M:%S')
            with self.db:self.db.execute('UPDATE sheet_link SET digest=?,synced=?,error=0 WHERE revision=?',(digest,stamp,revision))

    def run(self,lock):
        while not self.stopped:
            self.event.clear()
            self.tick(lock)
            self.event.wait(30)
