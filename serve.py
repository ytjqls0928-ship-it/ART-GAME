"""Run one process per classroom. Keep the private database outside public files."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from http.cookies import SimpleCookie
from urllib.parse import urlsplit
from pathlib import Path
import os,threading,json,sys,shutil
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
from classroom import Classroom,Error,require
from roster import Invalid
lock=threading.Lock()
static=set(('index.html mobile.html teacher.html teacher.js teacher.css classroom.css '
            'bg.png gallery.png lobby.png title.ttf arena.png painters.png board.js board.css '
            'size.js size.css picker.js picker.css hall.css artists.js combat.js stock.js match.js '
            'duchamp.js surreal.js levels-template.xlsx roster.xlsx OFL.txt mitochess-recipes.html mitochess-decks.html').split())
static.update(f'photos/{folder}{i:02}.{ext}' for folder,ext in [('', 'png'),('thumbs/','webp')] for i in range(11))
class Handler(SimpleHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(15)
    def handle(self):
        try:super().handle()
        except (BrokenPipeError,ConnectionResetError,TimeoutError):pass
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','same-origin')
        self.send_header('Cache-Control','private, max-age=86400' if getattr(self,'image',False) else 'no-store')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'")
        super().end_headers()
    def send_head(self):
        name=urlsplit(self.path).path[1:] or 'index.html'
        if name=='favicon.ico':
            self.send_response(204);self.end_headers();return
        if name in ('teacher','teacher/'):name='teacher.html'
        if name not in static or not (ROOT/name).resolve().is_relative_to(ROOT) or not (ROOT/name).is_file():
            self.send_error(404);return
        self.image=name.endswith(('.png','.ttf','.webp'))
        self.path='/'+name
        return super().send_head()
    def do_POST(self):
        self.cookie=None
        try:
            result=self.handle_api()
            code=200
        except Error as e:result={'error':str(e)};code=e.status
        except Invalid as e:result={'error':str(e)};code=400
        except (KeyError,TypeError,ValueError,IndexError,AssertionError,UnicodeError):
            result={'error':'입력값 또는 게임 상태를 확인해 주세요.'};code=400
        except Exception as e:
            print('request failed:',type(e).__name__,file=sys.stderr,flush=True)
            result={'error':'처리하지 못했어요. 서버 연결을 확인하고 다시 시도하세요.'};code=503
        body=json.dumps(result,ensure_ascii=False).encode()
        self.send_response(code)
        if self.cookie:self.send_header('Set-Cookie',self.cookie)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def handle_api(self):
        path=self.path
        teacher=path.startswith('/api/teacher/')
        require(teacher or path.startswith('/api/student/') or path=='/practice69','잘못된 주소입니다.',404)
        # No cross-origin requests. This header also forces a preflight for JS callers.
        require(self.headers.get('X-Mito-Class')=='1' and self.headers.get('Sec-Fetch-Site','same-origin') in ('none','same-origin'),
                '게임 화면에서 다시 요청해 주세요.',403)
        action='sync' if path=='/practice69' else path.split('/')[-1]
        upload=teacher and action=='preview'
        size=int(self.headers.get('Content-Length',0))
        require(0<size<=(2097152 if upload else 16384),'파일은 2MB 이하로 올려 주세요.',413)
        require(self.headers.get_content_type()==('application/octet-stream' if upload else 'application/json'))
        data=self.rfile.read(size)
        if upload:
            from urllib.parse import unquote
            d=dict(file=data,grade=self.headers.get('X-Mito-Grade'),label=unquote(self.headers.get('X-Mito-Label','')))
        else:d=json.loads(data)
        require(type(d) is dict)
        jar=SimpleCookie(self.headers.get('Cookie',''))
        label='mito_teacher' if teacher else 'mito_student'
        key=jar[label].value if label in jar else ''
        secure='; Secure' if self.headers.get('X-Forwarded-Proto')=='https' or self.headers.get('Origin','').startswith('https://') else ''
        flags='; Path=/; HttpOnly; SameSite=Strict'+secure
        with lock:
            if action=='login':
                token,reply=service.login(d,self.client_address[0],teacher)
                self.cookie=label+'='+token+flags
                return reply
            if action=='logout':
                if key in service.sessions and bool(service.sessions[key]['student'])!=teacher:service.drop(key)
                self.cookie=label+'=; Max-Age=0'+flags
                return {}
            return (service.admin if teacher else service.student)(key,action,d)

class Server(ThreadingHTTPServer):
    request_queue_size=128

if __name__=='__main__':
    os.umask(0o077)
    if not shutil.which('node'):sys.exit('Install Node.js 20+ before running the classroom server.')
    directory=Path(os.getenv('MITO_DATA_DIR',ROOT.parent/'.mitochess-data')).resolve()
    server=Server((os.getenv('HOST',''),int(os.getenv('PORT','3000'))),Handler)
    service=Classroom(directory)
    threading.Thread(target=service.sheets.run,args=(lock,),daemon=True).start()
    print('MITOCHESS',server.server_port,'/teacher  |  private data:',directory,flush=True)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:
        if service.worker:service.worker.terminate()
        server.server_close()
        with lock:
            service.sheets.stopped=True
            service.db.close()
