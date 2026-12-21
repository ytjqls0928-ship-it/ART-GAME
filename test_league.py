"""Run with python -m unittest. Uses only isolated, synthetic participants."""
from pathlib import Path
import tempfile,unittest,time,threading,json
from unittest.mock import patch
from classroom import Classroom,Error
import room,league,sheet_sync

class Group(unittest.TestCase):
    def setUp(self):
        room.rooms_by_version.clear()
        self.addCleanup(room.rooms_by_version.clear)
        folder=tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        app=self.app=Classroom(Path(folder.name))
        self.addCleanup(app.db.close)
        self.addCleanup(self.stop_worker)
        with app.db:
            app.db.execute("INSERT INTO batches VALUES(1,'test-batch')")
            app.db.execute("UPDATE setup SET batch=1")
            for i in range(1,31):
                app.db.execute('INSERT INTO students VALUES(?,1,?,?,?)',(i,str(i),'test-name','test-nick'+str(i)))
                app.sessions[i]=dict(student=i,seen=time.monotonic(),expires=time.monotonic()+1000,nick='test-nick'+str(i))
    def stop_worker(self):
        worker=self.app.worker
        if worker:
            worker.terminate()
            worker.wait(timeout=5)
            worker.stdin.close()
            worker.stdout.close()

    def act(self,i,action,**d):
        return self.app.student(i,action,d)
    def join(self,n):
        group={}
        for i in range(1,n+1):
            reply=self.act(i,'start',ranked=True)
            if i%4:
                self.assertEqual(reply['waiting'],i%4)
                continue
            group[i]=reply
            for j in range(i-3,i):
                group[j]=self.act(j,'start',ranked=True)
        return group

    def packet(self,g):
        u=[None]*37
        u[10]=dict(id=g['first'],star=1,gear=-1)
        return dict(key=g['key'],state=dict(round=1,life=100,level=1,units=u,pic=0,
                        botDamage=[0]*3,paint=4,seals=0,collected=0,technique=None,gifts=[]))

    def test_thirty(self):
        games=self.join(30)
        self.assertEqual(len(games),28)
        for i in (29,30):games[i]=self.act(i,'start',ranked=False)
        data={i:self.packet(g) for i,g in games.items()}
        for i,p in data.items():
            for order,artist in enumerate([j for j,(cost,_) in enumerate(room.roster) if cost=='1'],1):
                q=dict(**p,claim=artist,order=order)
                reply=self.act(i,'sync',**q)
                self.assertTrue(reply['ok'])
                self.assertEqual(len(reply['peers']),3 if i<=28 else 0)
                self.assertEqual(reply,self.act(i,'sync',**q))
                if i<=28:self.assertEqual(self.app.sessions[i]['game']['supply'][artist],1+int(games[i]['first']==artist))
        for r in range(1,5):
            for i in range(1,29):
                p=data[i]
                self.act(i,'sync',**p)
                self.act(i,'fight',**p)
            for i in range(1,29):
                p=data[i]
                result=self.act(i,'fight',**p)
                self.assertIn('won',result)
                self.assertEqual(self.act(i,'fight',**p),result)
                p['state'].update(round=r+1,life=result['life'])
        self.assertEqual(self.app.db.execute('select count(*),sum(won) from scores').fetchone()[:],(56,28))
        self.assertEqual(self.app.db.execute('select count(*) from fought_levels').fetchone()[0],56)
        with self.assertRaises(Error):self.act(29,'fight',**data[29])
        with self.assertRaises(Error):self.act(29,'sync',**data[30])
        self.assertNotIn('test-name',json.dumps(self.act(1,'ranks')))

    def test_cancel_timeout(self):
        self.act(1,'start',ranked=True)
        self.act(1,'cancel')
        self.assertEqual(self.act(2,'start',ranked=True)['waiting'],1)
        self.act(2,'cancel')
        games=self.join(4)
        packets={i:self.packet(g) for i,g in games.items()}
        for i,p in packets.items():
            for r in [1,2]:
                result=self.act(i,'fight',**p)
                p['state'].update(round=r+1,life=result['life'])
        result=self.act(1,'fight',**packets[1])
        self.assertEqual(result['waiting'],3)
        self.app.sessions[1]['game']['arena'].wait[3]=0
        self.assertTrue(self.act(1,'fight',**packets[1])['closed'])
        self.assertEqual(self.app.db.execute('select count(*) from scores').fetchone()[0],0)

    def test_mirror(self):
        app=self.app
        with app.db:
            for r in range(3,13):
                app.db.execute("insert into scores values(1,'2026-12','a',?,1)",(r,))
                app.db.execute("insert into fought_levels values('a',?,6)",(r,))
        snap=sheet_sync.snapshot(app)
        self.assertNotIn('test-',json.dumps(snap))
        self.assertEqual(snap['accounts'][0][2:],[1,2,100,10,0,6])
        self.assertEqual(snap['months'][0][3:],[1,10,10,0,1,6])
        self.assertFalse(sheet_sync.valid('https://example.com','a'*64,'b'*30))
        app.sheets.connect('https://script.google.com/macros/s/'+'c'*32+'/exec','a'*64,'b'*30)
        lock=threading.Lock()
        with patch('sheet_sync.send') as send:
            app.sheets.tick(lock)
            self.assertEqual(send.call_count,2)
            app.sheets.tick(lock)
            self.assertEqual(send.call_count,2)
            with app.db:app.db.execute("delete from scores where student=1")
            app.sheets.tick(lock)
            self.assertEqual(send.call_count,3)
            self.assertEqual(send.call_args.args[1]['months'],[])
            app.sheets.unlink()
            self.assertFalse(app.sheets.status()['configured'])
        self.assertEqual(app.db.execute('select count(*) from fought_levels').fetchone()[0],0)
