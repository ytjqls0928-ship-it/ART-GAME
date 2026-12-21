"""Local deterministic four-seat checks. Run from this directory with python test_special.py."""
from unittest import TestCase,main
from unittest.mock import patch
from copy import deepcopy
import room

class Special(TestCase):
    def setUp(self):
        room.rooms_by_version.clear()
        self.now=100.0
        clock=patch.object(room.time,'monotonic',side_effect=lambda:self.now)
        clock.start()
        self.addCleanup(clock.stop)
        self.players={}
        for k in 'abcd':
            units=[{'id':i,'star':1,'gear':-1} for i in (53,54,55)]+[None]*34
            self.players[k]=dict(round=1,life=100,units=units,botDamage=[0]*3,technique='copy' if k=='c' else None)
            room.update(k,deepcopy(self.players[k]),None)
        for k in self.players:
            self.players[k]['round']=6
            self.send(k,enter=True)
        self.now+=2.1
        views=[self.send(k) for k in self.players]
        assert all(q['phase']=='question' and q['order']==views[0]['order'] and q['question']==views[0]['question'] for q in views)
        self.right=views[0]['order'].index(0)
        self.wrong=views[0]['order'].index(1)
    def send(self,k,**opts):
        claim=dict(opts,round=6) if opts else None
        return room.update(k,deepcopy(self.players[k]),claim)['exhibition']
    def test_rank(self):
        self.send('a',answer=self.wrong)
        self.send('a',answer=self.right)
        self.now+=1
        self.send('c',answer=self.right)
        self.now+=1
        self.send('b',answer=self.right)
        self.now+=7
        for k in self.players:self.send(k)
        self.now+=7
        self.assertEqual([self.send(k)['rank'] for k in 'cbad'],[1,2,3,4])
        self.assertNotIn('receipt',self.send('a',slot=2))
        got=self.send('c',slot=1)['receipt']
        self.assertEqual(got['amount'],2)
        self.assertEqual(self.send('c',slot=3)['receipt'],got)
        self.assertEqual(sum(c['taken'] for c in self.send('b')['offers']),1)
        self.assertNotIn('receipt',self.send('b',slot=1))
        self.assertEqual(self.send('b',slot=0)['receipt']['amount'],1)
        self.assertEqual(self.send('a')['phase'],'turn')
        self.now+=8
        for k in self.players:self.send(k)
        self.now+=8
        self.assertEqual(self.send('d')['phase'],'turn')
        self.assertIn('receipt',self.send('a'))
        self.assertIn('receipt',self.send('d',slot=3))
    def test_last_copy(self):
        show=room.rooms_by_version['/practice66'][0].shows[6]
        # Five-cost Dali has 10 copies. Another player holds a 3-star Dali.
        show['cards'][0]['id']=57
        self.players['b']['units'][9]={'id':57,'star':3,'gear':0}
        self.send('c',answer=self.right)
        for k in 'abd':self.send(k,answer=self.wrong)
        rec=self.send('c',slot=0)['receipt']
        self.assertEqual((rec['amount'],rec['count']),(2,1))
        self.assertFalse(room.update('d',deepcopy(self.players['d']),57)['ok'])
    def test_all_missed(self):
        self.now+=8
        for k in self.players:self.send(k)
        self.now+=8
        self.assertEqual(sorted(self.send(k)['rank'] for k in 'abcd'),[1,2,3,4])
        self.assertEqual(sum(self.send(k)['phase']=='turn' for k in 'abcd'),1)
if __name__=='__main__':main()
