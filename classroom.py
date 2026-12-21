"""Single-process classroom service. Access tokens and live games stay in memory."""
from copy import deepcopy
from collections import defaultdict,deque
from pathlib import Path
from datetime import datetime,timedelta,timezone
import hashlib,hmac,json,os,re,secrets,sqlite3,subprocess,time
import room,roster,sheet_sync,league

KST=timezone(timedelta(hours=9))
def season(t=None):
    return datetime.fromtimestamp(time.time() if t is None else t,KST).strftime('%Y-%m')

class Error(Exception):
    def __init__(self,message,status=400):
        super().__init__(message)
        self.status=status

def require(condition,message='요청 내용을 확인해 주세요.',status=400):
    if not condition:raise Error(message,status)

def integer(i,lo,hi):return type(i) is int and lo<=i<=hi

def digest(text,salt=None):
    salt=salt or secrets.token_hex(16)
    return salt+':'+hashlib.pbkdf2_hmac('sha256',text.encode(),bytes.fromhex(salt),600000).hex()

def verify(text,stored):
    return bool(stored) and hmac.compare_digest(digest(text,stored.split(':')[0]),stored)

def field(d,k,n=64):
    s=d.get(k,'')
    require(isinstance(s,str) and len(s)<=n and s.isprintable())
    return roster.clean(s)

def validate(s,nick,key):
    require(type(s) is dict)
    require(all(integer(s.get(k),lo,hi) for k,lo,hi in [
        ('round',1,30),('life',0,100),('level',1,10),('paint',0,1000000),('pic',0,10),('collected',0,30)]))
    require(type(s.get('ended',False)) is bool and s.get('technique') in (None,'auto','copy','shift'))
    for k,n,cap in [('botDamage',3,100),('gifts',None,71)]:
        a=s[k]
        require(type(a) is list and (len(a)==n if n else len(a)<=3 and len(set(a))==len(a)) and all(integer(i,0,cap) for i in a))
    require(integer(s['seals'],0,4) and s['seals']!=2)
    marked=set()
    require(type(s['units']) is list and len(s['units'])==37 and sum(u is not None for u in s['units'][:28])<=s['level'])
    for i,u in enumerate(s['units']):
        if u is None:continue
        require(type(u) is dict and integer(u['id'],0,len(room.roster)-1) and integer(u['star'],1,3) and u['gear']==-1)
        items=u.get('items',[])
        require(type(items) is list and len(items)<=3 and all(integer(x,0,43) for x in items))
        done=[x for x in items if x>=8]
        require(len(done)==len(set(done)))
        if u.get('seal'):
            require(i<28 and u['id'] in room.guests and u['id'] not in marked)
            marked.add(u['id'])
        s['units'][i]=dict(id=u['id'],star=u['star'],gear=-1,items=items,seal=bool(u.get('seal')))
    require(len(marked)<=s['seals'])
    state={k:s[k] for k in ('round','life','level','units','botDamage','gifts','paint','pic','seals','collected','technique')}
    return dict(state,seat=key[:10],name=nick,ended=s.get('ended',False))

class Classroom:
    def __init__(self,folder):
        folder.mkdir(mode=0o700,parents=True,exist_ok=True)
        self.initial=folder/'teacher-first.txt'
        self.db=db=sqlite3.connect(folder/'class.sqlite',check_same_thread=False)
        db.row_factory=sqlite3.Row
        db.executescript("""
        PRAGMA foreign_keys=ON;
        PRAGMA journal_mode=WAL;
        PRAGMA secure_delete=ON;
        CREATE TABLE IF NOT EXISTS setup(id INTEGER PRIMARY KEY,password TEXT,initial INTEGER,code TEXT,enabled INTEGER,batch INTEGER);
        CREATE TABLE IF NOT EXISTS batches(id INTEGER PRIMARY KEY,label TEXT);
        CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY,batch INTEGER REFERENCES batches ON DELETE CASCADE,
            number TEXT,name TEXT,nick TEXT,UNIQUE(batch,number));
        CREATE TABLE IF NOT EXISTS scores(student INTEGER REFERENCES students ON DELETE CASCADE,
            month TEXT,game TEXT,round INTEGER,won INTEGER,PRIMARY KEY(game,round));
        CREATE TABLE IF NOT EXISTS fought_levels(game TEXT,round INTEGER,level INTEGER,
            PRIMARY KEY(game,round), FOREIGN KEY(game,round) REFERENCES scores(game,round) ON DELETE CASCADE);
        CREATE INDEX IF NOT EXISTS by_player ON scores(student);
        CREATE INDEX IF NOT EXISTS by_month ON scores(month,student);
        """)
        if not self.setup():
            password=secrets.token_urlsafe(15)
            with self.initial.open('w',encoding='utf-8') as f:f.write(password+'\n')
            with db:db.execute('INSERT INTO setup VALUES(1,?,1,NULL,0,NULL)',(digest(password),))
        self.sheets=sheet_sync.Sheets(self,folder)
        self.sessions={}
        self.failures=defaultdict(deque)
        self.code_key=secrets.token_bytes(32)
        self.cached=None
        self.worker=None

    def setup(self):
        return self.db.execute('SELECT * FROM setup').fetchone()

    def drop(self,key):
        session=self.sessions.pop(key,None)
        if session and session.get('game'):room.update(session['game']['key'],None,None,version='/practice69')

    def revoke(self,student=None):
        for key,s in list(self.sessions.items()):
            if s['student'] and (not student or student==s['student']):self.drop(key)

    def session(self,key,teacher):
        s=self.sessions.get(key)
        if s and time.monotonic()>s['expires']:self.drop(key);s=None
        require(s and bool(s['student'])!=teacher,'접속이 종료됐어요. 다시 입장해 주세요.',401)
        s['seen']=time.monotonic()
        return s

    def login(self,d,ip,teacher):
        now=time.monotonic()
        for key,s in list(self.sessions.items()):
            if s['expires']<now:self.drop(key)
        limit=8 if teacher else 90
        queue=self.failures[(ip,teacher)]
        while queue and queue[0]<now-60:queue.popleft()
        require(len(queue)<limit,'시도 횟수가 많아요. 1분 뒤 다시 시도하세요.',429)
        config=self.setup()
        student=None
        if teacher:
            if not verify(field(d,'password',128),config['password']):
                queue.append(now);raise Error('교사 비밀번호를 확인해 주세요.',403)
            reply=dict(initial=bool(config['initial']))
        else:
            require(config['batch'] and config['enabled'],'아직 입장이 열리지 않았어요. 선생님께 알려 주세요.',403)
            code=field(d,'code',32)
            tag=hmac.digest(self.code_key,code.encode(),'sha256')
            ok=self.cached is not None and hmac.compare_digest(tag,self.cached)
            if self.cached is None and verify(code,config['code']):self.cached=tag;ok=True
            row=self.db.execute('SELECT * FROM students WHERE batch=? AND number=? AND name=?',
                    (config['batch'],field(d,'number',15),field(d,'name',30))).fetchone()
            if not ok or not row:
                queue.append(now);raise Error('학번, 이름, 입장코드를 모두 확인해 주세요.',403)
            student=row['id']
            nick=row['nick'] or field(d,'nick',16)
            require(nick and re.fullmatch(r'[\w 가-힣.-]{1,16}',nick) and nick!=row['name'] and nick!=row['number'],
                    '별명은 학번과 실명을 빼고 한글, 영문, 숫자 등으로 입력해 주세요.')
            require(not self.db.execute('SELECT id FROM students WHERE batch=? AND nick=? AND id!=?',(config['batch'],nick,student)).fetchone(),
                    '이미 사용 중인 별명이에요. 다른 별명을 적어 주세요.')
            require(not any(s['student']==student and s.get('game') and now-s['seen']<30 for s in self.sessions.values()),
                    '다른 기기에서 게임 중이에요. 그 기기에서 나가거나 선생님께 접속 해제를 요청하세요.',409)
            self.revoke(student)
            with self.db:self.db.execute('UPDATE students SET nick=? WHERE id=?',(nick,student))
            reply=dict(nick=nick)
        key=secrets.token_urlsafe(32)
        self.sessions[key]=dict(student=student,seen=now,expires=now+(3600*4 if teacher else 3600*2),nick=reply.get('nick'))
        return key,reply

    def ranking(self,batch,month,student=None):
        require(re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])',month))
        rows=self.db.execute("""
         WITH games AS (
           SELECT student,game,sum(won) wins,count(*) n,max(level) peak FROM scores LEFT JOIN fought_levels USING(game,round) WHERE month=? GROUP BY student,game
         ), totals AS (
           SELECT student,max(wins) best,sum(wins) wins,sum(n) n,max(peak) monthlyPeak FROM games GROUP BY student
         ), career AS (
           SELECT student,sum(won) totalWins,count(*) lifetime,max(level) peak
           FROM scores LEFT JOIN fought_levels USING(game,round) GROUP BY student
         )
         SELECT s.*,t.best,t.wins,t.n,t.monthlyPeak,c.peak,coalesce(c.totalWins,0) totalWins,
                coalesce(c.lifetime,0) lifetime,rank() over(order by coalesce(c.totalWins,0) desc) careerRank
         FROM students s LEFT JOIN totals t ON t.student=s.id LEFT JOIN career c ON c.student=s.id
         WHERE batch=? ORDER BY t.best DESC,s.number""",(month,batch))
        live={s['student'] for s in self.sessions.values() if s['expires']>time.monotonic() and time.monotonic()-s['seen']<35}
        result=[];prev=None;place=None
        for row in rows:
            if row['best'] is None and student:continue
            if row['best']!=prev:
                place=len(result)+1 if row['best'] else None
                prev=row['best']
            out={k:row[k] for k in ('nick','best','wins','n')}
            out.update(place=place,mine=student==row['id'])
            if not student:
                wins=row['totalWins']
                out.update(id=row['id'],number=row['number'],name=row['name'],live=row['id'] in live,
                    code='M%05d'%row['id'],totalWins=wins,lifetime=row['lifetime'],xp=wins*10,
                    accountLevel=1+wins//10,careerRank=row['careerRank'] if wins else None,
                    peak=row['peak'],monthlyPeak=row['monthlyPeak'])
            result.append(out)
        return result

    def admin(self,key,action,d):
        if action=='check' and key not in self.sessions:return dict(loggedIn=False)
        s=self.session(key,True)
        config=self.setup()
        db=self.db
        if action=='password':
            new=field(d,'new',128)
            require(verify(field(d,'current',128),config['password']),'현재 비밀번호가 맞지 않습니다. 처음에는 초기 비밀번호를 다시 입력하세요.')
            require(len(new)>=10 and not verify(new,config['password']),'현재 비밀번호와 다른 새 비밀번호를 10자 이상 입력하세요.')
            with db:db.execute('UPDATE setup SET password=?,initial=0',(digest(new),))
            self.initial.unlink(missing_ok=True)
            for other,v in list(self.sessions.items()):
                if not v['student'] and other!=key:self.drop(other)
            return {}
        if action=='check':return dict(loggedIn=True,initial=bool(config['initial']))
        require(not config['initial'],'먼저 교사 비밀번호를 바꿔 주세요.',403)
        if action=='sheet-script':
            return dict(script=Path(__file__).with_name('Mito.gs').read_text(encoding='utf-8'))
        if action=='sheet-connect':
            url=field(d,'url',300)
            secret=field(d,'secret',64)
            target=field(d,'target',150)
            require(sheet_sync.valid(url,secret,target),'시트 주소와 웹 앱 URL(/exec), 연결 키를 확인해 주세요.')
            self.sheets.connect(url,secret,target)
            return {}
        if action=='sheet-push':
            self.sheets.push()
            return {}
        if action=='sheet-unlink':
            self.sheets.unlink()
            return {}
        if action=='preview':
            label=field(d,'label',40)
            require(label,'학년도와 반을 입력하세요.')
            rows=roster.parse(d['file'],d.get('grade'))
            token=secrets.token_urlsafe(16)
            s['preview']=(token,label,rows,time.monotonic()+600,config['batch'])
            return dict(rows=rows,label=label,token=token)
        if action=='apply':
            token,label,rows,until,old=s.get('preview',(None,None,None,0,None))
            require(token and token==d.get('token') and time.monotonic()<until and config['batch']==old,'다시 파일을 확인해 주세요.')
            with db:
                batch=db.execute('INSERT INTO batches(label) VALUES(?)',(label,)).lastrowid
                db.executemany('INSERT INTO students(batch,number,name) VALUES(?,?,?)',[(batch,*r) for r in rows])
                db.execute('UPDATE setup SET batch=?,enabled=0,code=NULL',(batch,))
            del s['preview']
            self.revoke();self.cached=None
            return dict(batch=batch)
        if action=='code':
            code=field(d,'code',32)
            require(config['batch'] and d['batch']==config['batch'],'현재 명단을 먼저 확인하세요.')
            require(4<=len(code)<=32 and not verify(code,config['code']),'이전과 다른 코드 4~32자를 입력하세요.')
            with db:db.execute('UPDATE setup SET code=?,enabled=1',(digest(code),))
            self.cached=hmac.digest(self.code_key,code.encode(),'sha256')
            self.revoke()
            return {}
        if action=='close':
            with db:db.execute('UPDATE setup SET enabled=0')
            self.revoke()
            return {}
        if action=='status':
            batch=d.get('batch') or config['batch']
            month=d.get('month') or season()
            return dict(batches=[dict(r) for r in db.execute('SELECT * FROM batches ORDER BY id DESC')],
                active=config['batch'],enabled=bool(config['enabled']),batch=batch,month=month,today=season(),
                sheet=self.sheets.status(),rows=self.ranking(batch,month))
        if action=='purge':
            require(integer(d['batch'],1,10**9) and d['batch']!=config['batch'],'현재 명단은 삭제할 수 없어요.')
            with db:db.execute('DELETE FROM batches WHERE id=?',(d['batch'],))
            return {}
        if action in ('delete','kick'):
            student=d['id']
            require(integer(student,1,10**9) and db.execute('SELECT id FROM students WHERE batch=? AND id=?',(d['batch'],student)).fetchone())
            if action=='kick':self.revoke(student)
            else:
                month=field(d,'month')
                require(re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])',month))
                with db:db.execute('DELETE FROM scores WHERE student=? AND month=?',(student,month))
                if month==season():self.revoke(student)
            return {}
        raise Error('지원하지 않는 작업입니다.',404)

    def referee(self,s):
        if not self.worker or self.worker.poll() is not None:
            self.worker=subprocess.Popen(['node','referee.cjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                                         encoding='utf-8',bufsize=1)
        self.worker.stdin.write(json.dumps(dict(p=s,seed=secrets.randbits(32)))+'\n')
        self.worker.stdin.flush()
        result=json.loads(self.worker.stdout.readline())
        require(result,'전투 조건을 확인할 수 없어요. 영감과 배치를 확인하세요.')
        return result

    def student(self,key,action,d):
        session=self.session(key,False)
        uid=session['student']
        if action=='ranks':
            month=season()
            wins=self.db.execute('SELECT coalesce(sum(won),0) FROM scores WHERE student=?',(uid,)).fetchone()[0]
            return dict(month=month,accountLevel=1+wins//10,xp=wins*10,rows=self.ranking(self.setup()['batch'],month,uid))
        game=session.get('game')
        if action=='cancel':
            session.pop('queued',None)
            if game and game.get('entering'):
                room.update(game['key'],None,None,version='/practice69')
                session.pop('game')
            return {}
        if action=='start':
            if d.get('ranked') is True:return league.join(self,session,season())
            session.pop('queued',None)
            if game:room.update(game['key'],None,None,version='/practice69')
            return league.info(league.create(session,False,season()))
        require(game and game['key']==d.get('key'),'이미 끝난 게임이에요. 로비에서 다시 시작해 주세요.',409)
        if action=='sync' and d.get('state') is None:
            room.update(game['key'],None,None,version='/practice69')
            session.pop('game')
            return {}
        s=validate(d['state'],session['nick'],game['key'])
        ranked=game['ranked']
        r=s['round']
        if ranked:
            arena=game['arena']
            if action=='fight' and game.get('last')==r:return game['result']
            if game['key'] not in arena or arena[game['key']][1].get('ended'):return dict(closed=True)
            if game['finished'] and r!=game.get('last'):return dict(closed=True)
            if arena not in room.rooms_by_version.get('/practice69',[]) or time.monotonic()-arena[game['key']][0]>=60:
                game['finished']=True
                return dict(closed=True)
        if action=='fight':
            require(ranked)
            # Retrying the same round returns its original result, even if the response was lost.
            require(not game['finished'] and all(s[k]==game[k] for k in ('round','life','botDamage')),'라운드가 일치하지 않아요.',409)
            require(any(s['units'][:28]) and not s['ended'])
            room.remaining([s])
            counts=[0]*len(game['supply'])
            used=0
            for u in s['units']:
                if u:
                    counts[u['id']]+=3**(u['star']-1)
                    used+=sum(1+(item>=8) for item in u['items'])
            require(all(a<=b for a,b in zip(counts,game['supply'])),'카드 지급을 확인할 수 없어요.')
            # Allow selling the initial painter (1 paint) and all normal early XP buys.
            require(s['level']<=min(10,1+(r-1)*3) and s['paint']<=5+(r-1)*35 and used<=2+(r-1)*3)
            require(r%6 or r in game['collected'],'특별전 보상을 먼저 선택하세요.')
            s['season']=game['season']
            if r>=3:
                require(game.get('ready') or self.referee(dict(check=s))['valid'],'이번 라운드의 영감을 확인하세요.')
                return league.resolve(self,game,s,season())
            result=self.referee(s)
            game.update(last=r,result=result,life=result['life'],botDamage=result['botDamage'],
                        round=r+1,finished=result['ended'])
            return result
        require(action=='sync')
        claim=d.get('claim')
        if ranked:require(r in (game['round'],game.get('last')),'라운드가 일치하지 않아요.',409)
        if type(claim) is dict:
            require(claim.get('round')==r and r%6==0 and not s['ended'])
            if 'slot' in claim:require(integer(claim['slot'],0,3))
            if 'answer' in claim:require(integer(claim['answer'],0,2))
        elif claim is not None:require(integer(claim,0,len(room.roster)-1) and not s['ended'])
        order=d.get('order')
        if type(claim) is int:
            require(integer(order,1,10**7),'구매 요청이 만료됐어요. 새로고침 후 다시 시도하세요.')
            if order==game.get('order'):
                require(claim==game['purchase'])
                return game['reply']
            require(order>game.get('order',0))
        if ranked:
            if game.get('ready'):
                require(claim is None)
                s=deepcopy(game['ready'])
                s.pop('season',None)
            if r==game.get('last'):
                s['life']=game['life']
                if game['finished'] and not s['life']:s['ended']=True
        response=room.update(game['key'],s,claim,version='/practice69',private=True)
        if type(claim) is int:
            game.update(order=order,purchase=claim,reply=deepcopy(response))
        if ranked:
            if type(claim) is int and response['ok']:game['supply'][claim]+=1
            prize=response.get('exhibition',{}).get('receipt')
            if prize and r not in game['collected']:
                game['collected'].add(r)
                game['supply'][prize['id']]+=prize['count']
        return response
