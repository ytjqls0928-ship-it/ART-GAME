import tempfile,unittest
from pathlib import Path
from datetime import datetime,timezone
from unittest.mock import patch
from classroom import Classroom,season,Error
from roster import parse,Invalid
import room

class ClassTests(unittest.TestCase):
    def test_months(self):
        for month in (1,3,12):
            start=datetime(2027,month,1,tzinfo=timezone.utc).timestamp()-32400
            self.assertEqual(season(start),f'2027-{month:02}')
            self.assertNotEqual(season(start-1),season(start))

    def test_roster_template_is_empty(self):
        with self.assertRaisesRegex(Invalid,'학생을'):parse(Path('roster.xlsx').read_bytes())

    def test_private_seats(self):
        room.rooms_by_version.clear()
        try:
            for i in range(30):
                p=dict(round=1,life=100,units=[None]*37,botDamage=[0]*3)
                room.update(str(i),p,None,private=i>=24,version='/practice69')
            self.assertEqual(sorted(map(len,room.rooms_by_version['/practice69'])),[1]*6+[4]*6)
        finally:room.rooms_by_version.clear()

    def test_school(self):
        with tempfile.TemporaryDirectory() as td:
            root=Path(td)
            app=Classroom(root)
            self.addCleanup(app.db.close)
            init=app.initial.read_text().strip()
            key,_=app.login(dict(password=init),'localhost',True)
            def admin(action,**kw):return app.admin(key,action,kw)
            with self.assertRaises(Error):admin('status')
            admin('password',current=init,new='class-test-pass')
            self.assertFalse(app.initial.exists())
            def apply(label,rows):
                with patch('roster.parse',return_value=rows):
                    token=admin('preview',label=label,file=b'')['token']
                return admin('apply',token=token)['batch']
            a=apply('2026',[('001','가상학생'),('002','가상학생')])
            def login(number='001',name='가상학생'):
                return app.login(dict(code='art-test',number=number,name=name,nick='별빛'),'localhost',False)[0]
            with self.assertRaises(Error):login()
            admin('code',batch=a,code='art-test')
            with self.assertRaises(Error):login('1')
            with self.assertRaises(Error):login(name='다른이름')
            token=login()
            uid=app.sessions[token]['student']
            other=admin('status')['rows'][1]['id']
            with app.db:app.db.executemany('INSERT INTO scores VALUES(?,?,?,?,?)',[
                (uid,'2027-01','a',3,1),(uid,'2027-02','b',3,1),(uid,'2027-02','b',4,0),
                (uid,'2027-02','c',3,1),(other,'2027-02','d',3,1)])
            with app.db:app.db.execute('INSERT INTO scores VALUES(?,?,?,?,?)',(other,'2027-03','e',3,0))
            self.assertIsNone(app.ranking(a,'2027-03',other)[0]['place'])
            feb=app.ranking(a,'2027-02',uid)
            self.assertEqual([r['place'] for r in feb],[1,1])
            self.assertTrue(feb[0]['mine'])
            self.assertEqual((feb[0]['best'],feb[0]['wins'],feb[0]['n']),(1,2,3))
            self.assertNotIn('name',feb[0])
            admin('delete',id=uid,batch=a,month='2027-02')
            self.assertEqual(len(app.ranking(a,'2027-02',uid)),1)
            self.assertEqual(len(app.ranking(a,'2027-01',uid)),1)
            b=apply('2027',[('001','새학년')])
            self.assertNotEqual(a,b)
            with self.assertRaises(Error):app.student(token,'start',{})
            admin('code',batch=b,code='art-test')
            with self.assertRaises(Error):login()
            self.assertFalse(app.student(login(name='새학년'),'ranks',{})['rows'])
            restored=Classroom(root)
            self.addCleanup(restored.db.close)
            self.assertEqual(restored.setup()['batch'],b)
            self.assertEqual(len(restored.ranking(a,'2027-01',uid)),1)
            self.assertFalse(restored.sessions)

if __name__=='__main__':unittest.main()
