"""Four-seat ranked lobbies and one server verdict per pairing. Caller owns the service lock."""
import secrets,time
from copy import deepcopy
import room

QUEUE_TTL=8
READY_WINDOW=90

def create(session,ranked,season):
    first=secrets.choice([i for i,(cost,_) in enumerate(room.roster) if cost=='1'])
    supply=[int(i==first) for i in range(len(room.roster))]
    g=dict(key=secrets.token_hex(18),season=season,ranked=ranked,round=1,life=100,botDamage=[0]*3,
           supply=supply,collected=set(),finished=False,first=first,uid=session['student'])
    session['game']=g
    return g

def info(g):
    return dict(key=g['key'],first=g['first'],season=g['season'])

def join(app,session,month):
    now=time.monotonic()
    game=session.get('game')
    if game and game.get('entering'):
        game['entering']=False
        return info(game)
    if game:
        room.update(game['key'],None,None,version='/practice69')
        session.pop('game')
    if now-session.get('pulse',-QUEUE_TTL)>=QUEUE_TTL:session.pop('queued',None)
    session.setdefault('queued',now)
    session['pulse']=now
    pending=sorted((s for s in app.sessions.values() if 'queued' in s and now-s['pulse']<QUEUE_TTL
                    and s['expires']>now),key=lambda s:s['queued'])
    if len(pending)<4:return dict(waiting=len(pending))
    arena=room.Room()
    arena.private=True
    arena.games={}
    arena.wait={}
    room.rooms_by_version.setdefault('/practice69',[]).append(arena)
    for s in pending[:4]:
        s.pop('queued')
        g=create(s,True,month)
        k=g['key']
        arena.games[k]=g
        g.update(arena=arena,entering=s is not session)
        units=[None]*37
        units[10]=dict(id=g['first'],star=1,gear=-1,items=[])
        state=dict(seat=k[:10],name=s['nick'],round=1,level=1,life=100,botDamage=[0]*3,
                   units=units,gifts=[],pic=0,paint=4,seals=0,collected=0,technique=None)
        arena[k]=(now,state)
    return info(session['game']) if 'game' in session else dict(waiting=len(pending)-4)

def active(arena):
    now=time.monotonic()
    return [k for k,(seen,s) in arena.items() if not s.get('ended') and now-seen<60 and
            not arena.games[k]['finished'] and arena.games[k]['life']>0]

def resolve(app,game,state,month):
    arena=game['arena']
    r=state['round']
    now=time.monotonic()
    k=game['key']
    game.setdefault('ready',deepcopy(state))
    arena[k]=(now,arena[k][1])
    live=active(arena)
    if k not in live:return dict(closed=True)
    deadline=arena.wait.setdefault(r,now+READY_WINDOW)
    waiting=[i for i in live if arena.games[i].get('ready',{}).get('round')!=r]
    if waiting and now<deadline:
        return dict(waiting=len(waiting),seconds=int(deadline-now)+1)
    for i in waiting:
        arena.games[i]['finished']=True
        arena[i][1].update(ended=True,life=0)
    live=sorted(active(arena))
    if len(live)<2:
        game['finished']=True
        return dict(closed=True)
    # Rotate pairings each round. An odd last participant plays a copy of a real board.
    live.insert(1,live.pop(1+(r-3)%(len(live)-1)))
    outcomes={}
    for i in range(0,len(live),2):
        ghost=i+1==len(live)
        a,b=live[i],live[0] if ghost else live[i+1]
        left,right=[arena.games[t]['ready'] for t in (a,b)]
        result=app.referee(dict(pair=[left,right]))
        for side,who in enumerate([a] if ghost else [a,b]):
            g=arena.games[who]
            win=result['winner']==side
            hp=max(0,g['life']-(0 if win else result['loss']))
            outcomes[who]=dict(seed=result['seed'],rival=right if not side else left,reverse=bool(side),
                won=win,life=hp,botDamage=[0]*3,ended=hp==0 or r==30,ghost=ghost)
    if sum(v['life']>0 for v in outcomes.values())<2:
        for v in outcomes.values():v['ended']=True
    with app.db:
        for who,v in outcomes.items():
            g=arena.games[who]
            app.db.execute('INSERT INTO scores VALUES(?,?,?,?,?)',(g['uid'],month,who,r,int(v['won'])))
            app.db.execute('INSERT INTO fought_levels VALUES(?,?,?)',(who,r,g['ready']['level']))
    for who,v in outcomes.items():
        g=arena.games[who]
        g.pop('ready')
        g.update(last=r,result=v,life=v['life'],round=r+1,finished=v['ended'])
    return outcomes[k]
