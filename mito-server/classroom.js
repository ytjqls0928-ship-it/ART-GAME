import { DurableObject } from 'cloudflare:workers';
import { activationDigest } from './setup.js';
import { joinRoom, makeRoom, play, requireOk, roomLimit, roomSizes, token } from './league.js';
import { script } from './engine.gen.js';
import { transmit } from './sheets.js';

const base = '/api/mitochess/';
const month = () => new Date(Date.now() + 32400000).toISOString().slice(0, 7);
const monthOk = (v) => typeof v === 'string' && /^20\d\d-(0[1-9]|1[012])$/.test(v);
const txt = (s, max = 128) => {
  requireOk(typeof s === 'string' && s.length <= max && !/[\p{C}]/u.test(s));
  return s.trim().normalize();
};
const encoder = new TextEncoder();
const hex = (b) => Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, '0')).join('');
const hash = async (s) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(s)));
const same = (a, b) =>
  a.length === b.length && crypto.subtle.timingSafeEqual(encoder.encode(a), encoder.encode(b));
async function derive(value, salt = token()) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(value), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256' },
    key,
    256,
  );
  return { salt, digest: hex(bits) };
}
async function verify(value, record) {
  if (!record) return same(await hash(value), activationDigest);
  return same((await derive(value, record.salt)).digest, record.digest);
}
function response(body, status = 200, cookie) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  };
  if (cookie) headers['Set-Cookie'] = cookie;
  return Response.json(body, { status, headers });
}
export function routeMito(request, env) {
  const url = new URL(request.url);
  if (
    request.method !== 'POST' ||
    request.headers.get('X-Mito-Class') !== '1' ||
    !request.headers.get('Content-Type')?.startsWith('application/json') ||
    (request.headers.has('Origin') && request.headers.get('Origin') !== url.origin) ||
    !['same-origin', 'none'].includes(request.headers.get('Sec-Fetch-Site') || 'none')
  )
    return response({ error: '게임 화면에서 요청해 주세요.' }, 403);
  if (Number(request.headers.get('Content-Length')) > 131072)
    return response({ error: '요청이 너무 큽니다.' }, 413);
  return env.MITO_SCHOOL.getByName('classroom').fetch(request);
}
export class MitoSchool extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = ctx.storage;
    this.sql = ctx.storage.sql;
    this.sql.exec(`
  CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, data TEXT);
  CREATE TABLE IF NOT EXISTS batches(id INTEGER PRIMARY KEY AUTOINCREMENT,label TEXT);
  CREATE TABLE IF NOT EXISTS students(id INTEGER PRIMARY KEY AUTOINCREMENT,batch INTEGER,number TEXT,name TEXT,nick TEXT,UNIQUE(batch,number),UNIQUE(batch,nick));
  CREATE TABLE IF NOT EXISTS scores(game TEXT,round INTEGER,student INTEGER,month TEXT,won INTEGER,level INTEGER,PRIMARY KEY(game,round));
  CREATE INDEX IF NOT EXISTS scoreby ON scores(student,month);
  CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,uid INTEGER UNIQUE,nick TEXT,expires INTEGER,seen INTEGER,room TEXT,queued INTEGER,pulse INTEGER);
  CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,data TEXT,updated INTEGER);
  CREATE TABLE IF NOT EXISTS failures(ip TEXT PRIMARY KEY,count INTEGER,until INTEGER);
  `);
    this.cached = null;
  }
  rows(q, ...args) {
    return this.sql.exec(q, ...args).toArray();
  }
  one(...args) {
    return this.rows(...args)[0];
  }
  get(k) {
    return JSON.parse(this.one('SELECT data FROM config WHERE key=?', k)?.data ?? 'null');
  }
  put(k, v) {
    this.sql.exec('INSERT OR REPLACE INTO config VALUES(?,?)', k, JSON.stringify(v));
  }
  saveRoom(id, room) {
    this.sql.exec('INSERT OR REPLACE INTO rooms VALUES(?,?,?)', id, JSON.stringify(room), Date.now());
  }
  room(s) {
    return s.room ? JSON.parse(this.one('SELECT data FROM rooms WHERE id=?', s.room)?.data ?? 'null') : null;
  }
  leave(s) {
    const room = this.room(s);
    if (room) {
      const g = room.games.find((q) => q.uid === s.uid);
      if (g) g.left = true;
      if (room.games.every((q) => q.ai || q.left)) this.sql.exec('DELETE FROM rooms WHERE id=?', s.room);
      else this.saveRoom(s.room, room);
    }
    this.sql.exec('UPDATE sessions SET queued=NULL,pulse=NULL,room=NULL WHERE id=?', s.id);
    s.room = null;
  }
  remove(s) {
    if (s) {
      this.leave(s);
      this.sql.exec('DELETE FROM sessions WHERE id=?', s.id);
    }
  }
  close() {
    this.sql.exec('DELETE FROM sessions WHERE uid IS NOT NULL;DELETE FROM rooms;');
    this.put('open', false);
    this.cached = null;
  }
  async fetch(request) {
    try {
      const url = new URL(request.url);
      const [role, action, ...rest] = url.pathname.slice(base.length).split('/');
      requireOk(['teacher', 'student'].includes(role) && !rest.length && action, '주소를 확인하세요.', 404);
      const teacher = role === 'teacher',
        name = 'mito_' + role;
      const raw = await request.text();
      requireOk(raw.length <= 100000);
      const d = JSON.parse(raw);
      requireOk(d && typeof d === 'object' && !Array.isArray(d));
      const rawKey =
        request.headers
          .get('Cookie')
          ?.split(/;\s*/)
          .find((x) => x.startsWith(name + '='))
          ?.slice(name.length + 1) || '';
      const id = await hash(rawKey);
      const cookie = (value, ttl) =>
        name +
        '=' +
        value +
        '; HttpOnly; SameSite=Strict; Path=' +
        base +
        role +
        '/; Max-Age=' +
        ttl +
        (url.protocol === 'https:' ? '; Secure' : '');
      const source = request.headers.get('CF-Connecting-IP') || 'local';
      return await this.ctx.blockConcurrencyWhile(async () => {
        try {
          let session = this.one('SELECT * FROM sessions WHERE id=? AND expires>?', id, Date.now());
          if (session && teacher !== (session.uid === null)) session = null;
          if (teacher && action === 'initialize') {
            const { key, target, label, rows } = d.backup || {};
            requireOk(
              !this.get('password') && !this.get('active') && (await verify(txt(key), null)),
              '이미 설정되었거나 올바른 파일이 아닙니다.',
              403,
            );
            const next = txt(d.password);
            requireOk(next.length >= 10 && typeof target === 'string' && /^[\w-]{20,100}$/.test(target));
            const seen = new Set();
            requireOk(Array.isArray(rows) && rows.length > 0 && rows.length <= 500);
            for (const pair of rows) {
              requireOk(
                Array.isArray(pair) &&
                  pair.length === 2 &&
                  /^\d{1,15}$/.test(txt(pair[0], 15)) &&
                  txt(pair[1], 30) &&
                  !seen.has(pair[0]),
              );
              seen.add(pair[0]);
            }
            const password = await derive(next);
            this.store.transactionSync(() => {
              const { id } = this.one('INSERT INTO batches(label) VALUES(?) RETURNING id', txt(label, 40));
              for (const [number, name] of rows)
                this.sql.exec('INSERT INTO students(batch,number,name) VALUES(?,?,?)', id, number, name);
              this.put('password', password);
              this.put('target', target);
              this.put('active', id);
              this.close();
              this.sql.exec('DELETE FROM sessions');
            });
            return response({});
          }
          if (action === 'login') {
            const key = token() + token(),
              ttl = teacher ? 14400 : 7200;
            const reply = await this.login(d, teacher, role + ':' + source, await hash(key), ttl);
            return response(reply, 200, cookie(key, ttl));
          }
          if (action === 'logout') {
            this.remove(session);
            return response({}, 200, cookie('', 0));
          }
          if (teacher && action === 'check')
            return response({ loggedIn: !!session, initial: !this.get('password') });
          requireOk(session, '접속이 종료됐어요. 다시 로그인해 주세요.', 401);
          if (Date.now() - session.seen > 9000)
            this.sql.exec('UPDATE sessions SET seen=? WHERE id=?', Date.now(), id);
          const result = teacher
            ? await this.admin(session, action, d)
            : this.store.transactionSync(() => this.student(session, action, d));
          if (!teacher && action === 'fight' && this.get('dirty')) {
            this.put('dirty', false);
            this.changed();
          }
          return response(result);
        } catch (err) {
          return this.failure(err);
        }
      });
    } catch (err) {
      return this.failure(err);
    }
  }
  failure(err) {
    if (err.status) return response({ error: err.message }, err.status);
    if (err instanceof SyntaxError) return response({ error: '요청을 확인하세요.' }, 400);
    console.error('Classroom operation failed', err.name);
    return response({ error: '처리하지 못했어요. 잠시 후 다시 시도해 주세요.' }, 503);
  }
  async login(d, teacher, ip, id, ttl) {
    const now = Date.now();
    this.sql.exec('DELETE FROM failures WHERE until<=?', now);
    this.sql.exec('DELETE FROM sessions WHERE expires<=?', now);
    this.sql.exec('DELETE FROM rooms WHERE updated<?', now - 7200000);
    requireOk(
      (this.one('SELECT count FROM failures WHERE ip=?', ip)?.count || 0) < (teacher ? 6 : 90),
      '시도 횟수가 많아요. 1분 뒤에 시도하세요.',
      429,
    );
    const failed = (message) => {
      this.sql.exec(
        'INSERT INTO failures VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET count=count+1',
        ip,
        now + 60000,
      );
      requireOk(false, message, 403);
    };
    let uid = null,
      nick = null,
      initial = false;
    if (teacher) {
      const pass = this.get('password');
      initial = !pass;
      if (!(await verify(txt(d.password), pass)))
        failed(initial ? '최초 설정에는 교사용 초기 설정 키가 필요합니다.' : '교사 비밀번호를 확인하세요.');
    } else {
      const batch = this.get('active'),
        record = this.get('code');
      requireOk(
        batch && record && this.get('open'),
        '아직 입장이 열리지 않았어요. 선생님께 알려 주세요.',
        403,
      );
      const code = txt(d.code, 32),
        tag = await hash(record.salt + code);
      if (!this.cached && (await verify(code, record))) this.cached = tag;
      const row = this.one(
        'SELECT * FROM students WHERE batch=? AND number=? AND name=?',
        batch,
        txt(d.number, 15),
        txt(d.name, 30),
      );
      if (!row || !this.cached || !same(this.cached, tag))
        failed('학번, 이름, 입장코드를 모두 확인해 주세요.');
      uid = row.id;
      nick = row.nick || txt(d.nick, 16);
      requireOk(
        /^[\p{L}\p{N} _.-]{1,16}$/u.test(nick) && nick !== row.name && nick !== row.number,
        '학번과 이름을 빼고 별명을 적어 주세요.',
      );
      requireOk(
        !this.one('SELECT id FROM students WHERE batch=? AND nick=? AND id!=?', batch, nick, uid),
        '이미 사용 중인 별명이에요.',
      );
      const other = this.one('SELECT * FROM sessions WHERE uid=?', uid);
      requireOk(!other?.room || now - other.seen >= 30000, '다른 기기에서 게임 중이에요.', 409);
      this.remove(other);
      this.sql.exec('UPDATE students SET nick=? WHERE id=?', nick, uid);
    }
    this.sql.exec(
      'INSERT INTO sessions(id,uid,nick,expires,seen) VALUES(?,?,?,?,?)',
      id,
      uid,
      nick,
      now + ttl * 1000,
      now,
    );
    return teacher ? { initial } : { nick };
  }
  ranking(batch, period) {
    requireOk(monthOk(period));
    return this.rows(
      `WITH games AS (SELECT student,game,sum(won) wins,count(*) n,max(level) peak FROM scores WHERE month=? GROUP BY student,game),
  totals AS (SELECT student,max(wins) best,sum(wins) wins,sum(n) n,max(peak) monthlyPeak FROM games GROUP BY student),
  career AS (SELECT student,sum(won) w,count(*) cnt,max(level) peak FROM scores GROUP BY student)
  SELECT s.id,s.number,s.name,s.nick,printf('M%05d',s.id) code,t.best,t.wins,t.n,t.monthlyPeak,c.peak,
   coalesce(w,0) totalWins,coalesce(cnt,0) lifetime,coalesce(w,0)*10 xp,1+coalesce(w,0)/10 accountLevel,
   CASE WHEN w>0 THEN rank() OVER (ORDER BY w DESC) END careerRank,
   CASE WHEN best>0 THEN rank() OVER (ORDER BY best DESC) END place,
   coalesce(l.seen>? AND l.expires>?,0) live
   FROM students s LEFT JOIN totals t ON t.student=s.id LEFT JOIN career c ON c.student=s.id
   LEFT JOIN sessions l ON l.uid=s.id WHERE batch=? ORDER BY best DESC,s.number`,
      period,
      Date.now() - 35000,
      Date.now(),
      batch,
    );
  }
  async admin(s, action, d) {
    const pass = this.get('password'),
      active = this.get('active');
    const batch = d.batch || active,
      period = d.month || month();
    if (action === 'password') {
      const current = txt(d.current),
        next = txt(d.new);
      requireOk(await verify(current, pass), '현재 비밀번호를 확인하세요.');
      requireOk(next !== current && next.length >= 10, '현재와 다른 비밀번호를 10자 이상 입력하세요.');
      this.put('password', await derive(next));
      this.sql.exec('DELETE FROM sessions WHERE uid IS NULL AND id<>?', s.id);
      return {};
    }
    requireOk(pass, '먼저 교사 비밀번호를 바꿔 주세요.', 403);
    if (action === 'status') {
      const conf = this.get('sheet');
      const sheet = conf
        ? {
            configured: true,
            target: conf.target,
            synced: conf.synced,
            failed: conf.failed,
            pending: conf.pending,
          }
        : { configured: false, target: this.get('target') || '' };
      return {
        active,
        batch,
        month: period,
        today: month(),
        sheet,
        enabled: !!this.get('open'),
        batches: this.rows('SELECT * FROM batches ORDER BY id DESC'),
        rows: this.ranking(batch, period),
      };
    }
    if (action === 'preview') {
      const label = txt(d.label, 40),
        seen = new Set();
      requireOk(
        label && Array.isArray(d.rows) && d.rows.length && d.rows.length <= 500,
        '학년도와 반, 학생 1~500명을 확인하세요.',
      );
      const rows = d.rows.map((pair, i) => {
        requireOk(Array.isArray(pair) && pair.length === 2);
        const number = txt(pair[0], 15),
          name = txt(pair[1], 30);
        requireOk(
          /^\d+$/.test(number) && /\p{L}/u.test(name) && !seen.has(number),
          i + 1 + '번째 학생의 학번 중복 또는 이름 형식을 확인하세요.',
        );
        seen.add(number);
        return [number, name];
      });
      const review = { label, rows, active, token: token(), teacher: s.id, expires: Date.now() + 600000 };
      this.put('review', review);
      return { label, rows, token: review.token };
    }
    if (action === 'apply') {
      const review = this.get('review');
      requireOk(
        review &&
          review.token === d.token &&
          review.teacher === s.id &&
          review.active === active &&
          review.expires > Date.now(),
        '명단을 다시 확인해 주세요.',
      );
      const id = this.store.transactionSync(() => {
        const { id } = this.one('INSERT INTO batches(label) VALUES(?) RETURNING id', review.label);
        for (const [number, name] of review.rows)
          this.sql.exec('INSERT INTO students(batch,number,name) VALUES(?,?,?)', id, number, name);
        this.close();
        this.put('active', id);
        this.put('code', null);
        this.put('review', null);
        return id;
      });
      this.changed();
      return { batch: id };
    }
    if (action === 'code') {
      const code = txt(d.code, 32),
        last = this.get('code');
      requireOk(
        active && d.batch === active && code.length >= 4 && (!last || !(await verify(code, last))),
        '명단과 새 코드 4~32자를 확인하세요.',
      );
      const next = await derive(code);
      this.close();
      this.put('code', next);
      this.put('open', true);
      return {};
    }
    if (action === 'close') {
      this.close();
      return {};
    }
    if (action === 'purge') {
      requireOk(Number.isInteger(d.batch) && d.batch !== active);
      this.store.transactionSync(() => {
        this.sql.exec('DELETE FROM scores WHERE student IN (SELECT id FROM students WHERE batch=?)', d.batch);
        this.sql.exec('DELETE FROM students WHERE batch=?', d.batch);
        this.sql.exec('DELETE FROM batches WHERE id=?', d.batch);
      });
      this.changed();
      return {};
    }
    if (action === 'reset-nick') {
      requireOk(active && d.batch === active && Number.isInteger(d.id) && typeof d.nick === 'string');
      const changed = this.one(
        'UPDATE students SET nick=NULL WHERE id=? AND batch=? AND nick=? RETURNING id',
        d.id, active, d.nick,
      );
      requireOk(changed, '별명이 변경됐어요. 명단을 새로 확인해 주세요.', 409);
      return {};
    }
    if (action === 'delete' || action === 'kick') {
      requireOk(
        Number.isInteger(d.id) &&
          monthOk(period) &&
          this.one('SELECT id FROM students WHERE id=? AND batch=?', d.id, d.batch),
      );
      if (action === 'kick' || period === month())
        this.remove(this.one('SELECT * FROM sessions WHERE uid=?', d.id));
      if (action === 'delete') {
        this.sql.exec('DELETE FROM scores WHERE student=? AND month=?', d.id, period);
        this.changed();
      }
      return {};
    }
    if (action === 'sheet-script') return { script };
    if (action === 'sheet-unlink') {
      this.put('sheet', null);
      return {};
    }
    if (action === 'sheet-target' || action === 'sheet-connect') {
      requireOk(typeof d.target === 'string' && /^[\w-]{20,100}$/.test(d.target));
      if (action === 'sheet-connect') {
        requireOk(
          typeof d.url === 'string' &&
            /^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,230}\/exec$/.test(d.url) &&
            typeof d.secret === 'string' &&
            /^[a-f0-9]{64}$/.test(d.secret),
          '연결 주소와 키를 확인하세요.',
        );
        this.put('sheet', {
          url: d.url,
          secret: d.secret,
          target: d.target,
          revision: token(),
          synced: '',
          pending: true,
        });
        await this.store.setAlarm(Date.now() + 1000);
      }
      this.put('target', d.target);
      return {};
    }
    if (action === 'sheet-push') {
      this.changed();
      await this.store.setAlarm(Date.now() + 1000);
      return {};
    }
    requireOk(false, '지원하지 않는 요청이에요.', 404);
  }
  seat(players, season) {
    const room = makeRoom(players, season);
    const id = token();
    for (const p of players)
      this.sql.exec('UPDATE sessions SET room=?,queued=NULL,pulse=NULL WHERE uid=?', id, p.uid);
    this.saveRoom(id, room);
    return id;
  }
  matchQueue(s, d, now) {
    this.sql.exec(
      'UPDATE sessions SET queued=CASE WHEN pulse>? THEN queued ELSE ? END,pulse=? WHERE id=?',
      now - 8000, now, now, s.id,
    );
    const waiting = this.rows(
      'SELECT uid,nick,queued FROM sessions WHERE pulse>? AND expires>? AND room IS NULL ORDER BY queued,rowid',
      now - 8000, now,
    );
    // A vote belongs only to this exact group and queue entry.
    const byUid = new Map(waiting.map(p => [p.uid, p]));
    const old = this.get('ghostOffers') || [];
    const previous = JSON.stringify(old);
    const offers = old.filter(o => o.members.every(m => byUid.get(m.uid)?.queued === m.queued));
    const reserved = new Set(offers.flatMap(o => o.members.map(m => m.uid)));
    const free = waiting.filter(p => !reserved.has(p.uid));
    const mine = offers.find(o => o.id === d.offer && o.members.some(m => m.uid === s.uid));
    if (mine && ['yes', 'no', 'reset'].includes(d.vote))
      mine.members.find(m => m.uid === s.uid).vote = d.vote === 'reset' ? null : d.vote;

    const season = month();
    const assign = group => {
      const id = this.seat(group, season);
      if (group.some(p => p.uid === s.uid)) s.room = id;
    };
    const pending = [];
    for (const o of offers) {
      if (o.members.every(m => m.vote === 'yes')) assign(o.members.map(m => byUid.get(m.uid)));
      else pending.push(o);
    }
    // Prefer human players over the AI, first for groups that declined the AI.
    pending.sort((a,b) => Number(b.members.some(m => m.vote === 'no')) - Number(a.members.some(m => m.vote === 'no')));
    while (free.length && pending.length) {
      const group = pending.shift().members.map(m => byUid.get(m.uid));
      assign([...group, ...free.splice(0, roomLimit - group.length)]);
    }
    if (free.some(p => p.uid === s.uid) && this.joinLate(s, now)) {
      this.put('ghostOffers', pending);
      return this.start(s, true);
    }
    const seconds = free.length ? Math.max(0, Math.ceil((free[0].queued + 30000 - now) / 1000)) : 0;
    if (!seconds) {
      for (const size of roomSizes(free.length)) assign(free.splice(0, size));
      if (free.length === 3) {
        const members = free.splice(0, 3).map(({uid, queued}) => ({uid, queued, vote:null}));
        pending.push({id:token(), members});
      }
    }
    if (JSON.stringify(pending) !== previous) this.put('ghostOffers', pending);
    if (s.room) return this.start(s, true);
    const offer = pending.find(o => o.members.some(m => m.uid === s.uid));
    if (!offer) return { waiting:free.length, seconds };
    return {
      waiting:3, offer:offer.id, vote:offer.members.find(m => m.uid === s.uid).vote,
      agreed:offer.members.filter(m => m.vote === 'yes').length,
      declined:offer.members.some(m => m.vote === 'no'),
    };
  }
  joinLate(s, now) {
    const open = this.rows('SELECT id,data FROM rooms WHERE updated>?', now - 60000)
      .map(({ id, data }) => ({ id, room: JSON.parse(data) }))
      .sort((a, b) => a.room.games.length - b.room.games.length);
    const found = open.find(({ room }) => joinRoom(room, { uid: s.uid, nick: s.nick }));
    if (!found) return false;
    this.saveRoom(found.id, found.room);
    this.sql.exec('UPDATE sessions SET room=?,queued=NULL,pulse=NULL WHERE id=?', found.id, s.id);
    s.room = found.id;
    return true;
  }
  start(s, ranked, d = {}) {
    const now = Date.now();
    if (s.room) {
      const current = this.room(s),
        game = current?.games.find((g) => g.uid === s.uid);
      if (ranked && game?.entering && !game.left && now - game.seen < 60000) {
        game.entering = false;
        game.seen = now;
        if (game.free) game.free.at = now; // The first preparation starts when the board opens.
        this.saveRoom(s.room, current);
        return { key: game.key, first: game.first, season: current.season, draftSeed: current.draftSeed, ghostAI: current.games.some(q => q.ai) };
      }
      this.leave(s);
    }
    if (ranked) return this.matchQueue(s, d, now);
    const players = [s];
    const room = makeRoom(players, month()),
      id = token();
    for (const g of room.games)
      this.sql.exec('UPDATE sessions SET room=?,queued=NULL,pulse=NULL WHERE uid=?', id, g.uid);
    const game = room.games.find((q) => q.uid === s.uid);
    game.entering = false;
    this.saveRoom(id, room);
    return { key: game.key, first: game.first, season: room.season };
  }
  student(s, action, d) {
    if (action === 'ranks') {
      const period = month(),
        list = this.ranking(this.get('active'), period);
      const me = list.find((r) => r.id === s.uid);
      requireOk(me, '명단이 변경됐어요.', 401);
      return {
        month: period,
        accountLevel: me.accountLevel,
        xp: me.xp,
        rows: list
          .filter((r) => r.n)
          .map(({ nick, best, wins, n, place, id }) => ({ nick: nick ?? '별명 미설정', best, wins, n, place, mine: id === s.uid })),
      };
    }
    if (action === 'cancel') {
      this.leave(s);
      return {};
    }
    if (action === 'start') return this.start(s, d.ranked === true, d);
    const room = this.room(s);
    requireOk(room, '로비에서 게임을 다시 시작하세요.', 409);
    const game = room.games.find((g) => g.uid === s.uid);
    requireOk(game && game.key === d.key, '종료된 게임이에요.', 409);
    if (action === 'sync' && d.state === null) {
      this.leave(s);
      return {};
    }
    const result = play(room, game, action, d, (uid, key, r, won, level) => {
      this.sql.exec('INSERT INTO scores VALUES(?,?,?,?,?,?)', key, r, uid, month(), won, level);
      this.put('dirty', true);
    });
    this.saveRoom(s.room, room);
    return result;
  }
  changed() {
    const c = this.get('sheet');
    if (!c) return;
    if (!c.pending) {
      c.pending = true;
      this.put('sheet', c);
    }
    this.ctx.waitUntil(
      this.store.getAlarm().then((a) => (a == null ? this.store.setAlarm(Date.now() + 30000) : null)),
    );
  }
  async alarm() {
    const c = this.get('sheet');
    if (!c) return;
    const accounts = [],
      months = [];
    for (const { id } of this.rows('SELECT id FROM batches ORDER BY id DESC')) {
      const label = 'C' + String(id).padStart(4, '0');
      for (const r of this.ranking(id, month()).sort((a, b) => b.xp - a.xp))
        accounts.push([
          label,
          r.code,
          r.careerRank || '',
          r.accountLevel,
          r.xp,
          r.totalWins,
          r.lifetime - r.totalWins,
          r.peak || '',
        ]);
      for (const row of this.rows(
        'SELECT DISTINCT month FROM scores JOIN students ON student=id WHERE batch=? ORDER BY month DESC',
        id,
      ))
        for (const r of this.ranking(id, row.month))
          if (r.n)
            months.push([
              row.month,
              label,
              r.code,
              r.place || '',
              r.best,
              r.wins,
              r.n - r.wins,
              r.wins / r.n,
              r.monthlyPeak || '',
            ]);
    }
    c.pending = false;
    this.put('sheet', c);
    let failed = false;
    try {
      await transmit(c, { accounts, months });
    } catch {
      failed = true;
    }
    const latest = this.get('sheet');
    if (latest?.revision !== c.revision) return;
    latest.failed = failed;
    if (!failed) latest.synced = new Date(Date.now() + 32400000).toISOString().slice(0, 19).replace('T', ' ');
    this.put('sheet', latest);
    if (latest.pending || failed) await this.store.setAlarm(Date.now() + 30000);
  }
}
