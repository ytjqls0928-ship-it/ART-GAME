"""Atomic per-room inventory for the practice board. Caller holds the server lock."""
import json,re,time,random
from pathlib import Path

rules=json.loads(Path('stock.js').read_text(encoding='utf-8').split('const stockRules=')[1].split(';')[0])
roster=re.findall(r"^'[^ ]+ ([1-5]) [^ ]+ ([^ |]+)",Path('artists.js').read_text(encoding='utf-8').split('].map(line')[0],re.M)
guests={i for i,(_,movement) in enumerate(roster) if movement in ('인상주의','신인상주의')}
limits=[rules['limits'][int(c)-1] for c,_ in roster]
# Rooms using the 48-card roster keep their original inventory.
v61_limits=limits[:52]
v59_limits=limits[:48]
# Keep the 2-cost Michelangelo pool in rooms created by older clients.
v55_limits=v59_limits.copy()
v55_limits[8]=rules['limits'][1]
# Older browsers still send the previous 49-card roster.
v54_limits=v55_limits[:46]+[rules['limits'][2]]+v55_limits[46:]
old_limits=v54_limits.copy()
old_limits[3:6]=[rules['limits'][i] for i in (2,1,1)]
# Older clients select a different AI lineup and must reserve the same pieces on both sides.
legacy_decks=[[9,8,7,16,20,6,15,11],[21,22,23,0,16,20,1,2],[15,16,18,19,20,12,6,7]]
version_limits={'/practice69':limits,'/practice66':limits,'/practice65':limits,'/practice64':limits[:58],'/practice62':limits[:53],'/practice61':v61_limits,'/practice59':v59_limits,'/practice57':v59_limits,'/practice55':v55_limits,'/practice54':v54_limits,'/practice52':old_limits,'/practice45':old_limits[:40]}
assert limits and all(0<=i<len(limits) for deck in rules['decks'] for i in deck)
rooms_by_version={}

def remaining(group,stock=limits,decks=rules['decks']):
    left=stock.copy()
    for p in group:
        if not p['life'] or p.get('ended'):continue
        for u in p['units']:
            if u:left[u['id']]-=3**(u['star']-1)
        if 'reserved' in p:left[p['reserved']]-=p.get('reservedCount',1)
    if min(left)<0:raise ValueError('over capacity')
    r=max(p['round'] for p in group)
    level=min(8,3+(max(3,r)-3)//5)
    for i,deck in enumerate(decks[:4-len(group)]):
        if sum(p['botDamage'][i] for p in group)>=100:continue
        for j in range(level+1):
            artist=deck[j%8]
            size=1 if j==level else 3**(int(r>=7+j*2)+int(r>=21+j*3))
            while size>left[artist]:size//=3
            left[artist]-=size
    return left

class Room(dict):
    def __init__(self):
        super().__init__()
        self.private=False
        self.shows={}
        self.questions=random.sample(range(len(bank)),len(bank))

excluded=set(json.loads(Path('surreal.js').read_text(encoding='utf-8').split('const exclusions=')[1].split(';')[0]))

bank=json.loads(Path('surreal.js').read_text(encoding='utf-8').split('const questions=')[1].split(';')[0])
JOIN,COUNTDOWN,QUIZ,PICK=12,2,15,15

def exhibition(room,key,state,left,claim,material_count=2):
    # A stage has one shared set of prizes. A late group can play a quiz for
    # remaining sets without delaying players who have already answered.
    r=state['round']
    now=time.monotonic()
    if r not in room.shows:
        pool=[i for i,(c,_) in enumerate(roster) if i<len(left) and i not in excluded and left[i]>0 and int(c)<=min(5,1+r//6)]
        cards=random.sample(pool,min(4,len(pool)))
        room.shows[r]=dict(cards=[dict(id=i,gear=random.randrange(material_count)) for i in cards],groups=[])
    show=room.shows[r]
    choices,groups=show['cards'],show['groups']
    if type(claim) is dict:
        assert claim.get('round')==r
    else:
        claim={}
    live={k for k,(seen,p) in room.items() if not p.get('ended') and p['life'] and now-seen<15}
    live.add(key)
    group=next((g for g in groups if key in g['seats']),None)
    if claim.get('enter') and not group:
        if not groups or groups[-1]['start'] is not None or now>=groups[-1]['join']:
            q=room.questions.pop()
            groups.append(dict(seats=[],join=now+JOIN,start=None,question=q,order=random.sample(range(3),3),
                               answers={},rank=[],turn=None))
        group=groups[-1]
        group['seats'].append(key)

    def chosen(k):
        return next((c for c in choices if c.get('owner')==k),None)
    pending=False
    for g in groups:
        if g['start'] is None:
            registered={k for other in groups for k in other['seats']}
            if now<g['join'] and not live.issubset(registered):
                pending=True
                continue
            g['start']=now+COUNTDOWN
        answers=g['answers']
        if not g['rank']:
            if g is group and 'answer' in claim and key not in answers and g['start']<=now<g['start']+QUIZ:
                pos=claim['answer']
                assert type(pos) is int and 0<=pos<3
                correct=g['order'][pos]==0
                answers[key]=('correct',now) if correct else ('wrong',random.random())
            if now<g['start']+QUIZ and any(k not in answers and k in live for k in g['seats']):
                pending=True
                continue
            for k in g['seats']:
                answers.setdefault(k,('timeout',random.random()))
            g['rank']=sorted(g['seats'],key=lambda k:({'correct':0,'wrong':1,'timeout':2}[answers[k][0]],answers[k][1]))
        if pending:continue
        for k in g['rank']:
            if chosen(k):continue
            if g['turn']!=k:
                g['turn'],g['until']=k,now+PICK
            if now>=g['until'] or k not in live:
                next(c for c in choices if 'owner' not in c)['owner']=k
            elif k==key and 'slot' in claim:
                slot=claim['slot']
                assert type(slot) is int and 0<=slot<len(choices)
                if 'owner' in choices[slot]:
                    pending=True
                    break
                choices[slot]['owner']=k
            else:
                pending=True
                break
    result={'round':r,'offers':[dict(id=c['id'],gear=c['gear'],taken='owner' in c) for c in choices]}
    item=chosen(key)
    if item:
        if 'amount' not in item:
            ids={u['id'] for u in state['units'][:28] if u and roster[u['id']][1]=='초현실주의'}
            amount=2 if state.get('technique')=='copy' and len(ids)>=3 else 1
            item.update(amount=amount,count=min(left[item['id']],amount))
        result['receipt']={k:item[k] for k in ('id','gear','amount','count')}
        if state.get('collected')!=r and item['count']:
            state.update(reserved=item['id'],reservedCount=item['count'])
        return result
    def phase(name,until=None,**details):
        result.update(phase=name,**details)
        if until is not None:result['ms']=max(0,round((until-now)*1000))
        return result
    if not group:return phase('entry')
    g=group
    if g['start'] is None:return phase('join',g['join'],count=len(g['seats']))
    if g['rank']:
        turn=g['turn']==key
        return phase('turn' if turn else 'queue',g.get('until'),rank=g['rank'].index(key)+1,
                     result=g['answers'][key][0],question=g['question'])
    if key in g['answers']:return phase('answered',g['start']+QUIZ)
    return phase('start' if now<g['start'] else 'question',g['start']+QUIZ,question=g['question'],order=g['order'])

def update(key,state,claim,*,version='/practice66',private=False):
    pool=rooms_by_version.setdefault(version,[])
    now=time.monotonic()
    for room in pool:
        for k,(seen,p) in room.items():
            if now-seen>60:
                p['ended']=True
                p['life']=0
    pool[:]=[room for room in pool if any(now-seen<60 for seen,p in room.values())]
    room=next((r for r in pool if key in r),None)
    if not state:
        if room and key in room:
            room[key][1].update(ended=True,life=0)
            if all(p.get('ended') for _,p in room.values()):pool.remove(room)
        return {}
    assert type(state['life']) is int and 0<=state['life']<=100
    assert type(state['round']) is int and 1<=state['round']<=30
    assert len(state['botDamage'])==3 and all(type(x) is int and 0<=x<=100 for x in state['botDamage'])
    state.pop('reserved',None)
    state.pop('reservedCount',None)
    state['seat']=key[:10]
    if room is None:
        room=next((r for r in pool if not private and not r.private and len(r)<4 and all(p['round']<=2 and not p.get('ended') for _,p in r.values())),None)
        if room is None:room=Room();room.private=private;pool.append(room)
    peers=[p for k,(_,p) in room.items() if k!=key]
    decks=rules['decks'] if version in ('/practice59','/practice61','/practice62','/practice64','/practice65','/practice66','/practice69') else legacy_decks
    left=remaining([state,*peers],version_limits[version],decks)
    result={'peers':peers}
    if version in ('/practice64','/practice65','/practice66','/practice69') and state['round']%6==0 and state['life'] and not state.get('ended'):
        result['exhibition']=exhibition(room,key,state,left,claim,8 if version in ('/practice66','/practice69') else 2)
    ok=True
    if type(claim) is dict:
        assert 'exhibition' in result
        ok='receipt' in result['exhibition']
    elif claim is not None:
        assert 'reserved' not in state
        assert type(claim) is int and 0<=claim<len(left)
        ok=bool(left[claim] and state['life'] and not state.get('ended'))
        if ok:state['reserved']=claim
    room[key]=(now,state)
    return dict(result,ok=ok)
