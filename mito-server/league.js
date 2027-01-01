import { Atelier, Studio, Dream, Match, Muse, poolTools } from './engine.gen.js';
const { painters, unit } = Atelier;
export function requireOk(ok, message = '입력값을 확인하세요.', status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export const token = () => crypto.randomUUID().replaceAll('-', '');
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const int = (n, max, min = 0) => Number.isInteger(n) && n >= min && n <= max;
const card = (id) => int(id, painters.length - 1);
// Rounds that open with an inspiration (`choices` in board.js) and its time there: `timing.draft`, and for the prism quiz
// `timing.quiz` and `timing.prize` on top.
const inspirationRounds = [7, 14, 20];
const pool = poolTools(painters, unit, inspirationRounds, () => 1);
// Wait for a missing formation after the first one arrives. Choosing an inspiration gets its own time on top.
// So does the monster break-in that ends the round before; it takes the same time for everyone.
export const formationLimit = (round) =>
  90000 + (inspirationRounds.includes(round) ? 50000 : 0) + (Match.raidDue(round - 1) ? Match.raidTime : 0);
// One clock for the whole room. After the longest duel everyone walks home together, prepares for the same `time`
// and starts the next fight together. Shortly after that, a formation that never arrived is taken from what
// the player last had on the board. One slow choice holds the clock for `hold` at most.
// The first two monsters are fought alone, after `monster`. Nobody gets less than thirty seconds (the teacher's rule).
// `time` is also timing.prepare in board.js. A student who came late may still be on the monsters when the others
// reach round three, so there the clock may be held for `late` longer.
export const prepare = { time: 35000, monster: 30000, grace: 2500, hold: 45000, late: 30000 };
const choosing = (round) => inspirationRounds.includes(round) || round % 6 === 0;
function startTime(room, r) {
  const clocks = (room.clocks ??= {});
  const now = Date.now();
  // Someone out of reach must not hold the clock.
  const here = room.games.filter((g) => !g.ai && live(g) && now - g.seen < 10000);
  const busy = here.filter((g) => g.free?.round !== r).length;
  const at = here.filter((g) => g.free?.round === r).map((g) => g.free.at);
  if (!clocks[r] && at.length && (!busy || now > Math.min(...at) + prepare.hold + (r === 3 && room.late ? prepare.late : 0)))
    clocks[r] = Math.max(...at, busy ? now : 0) + prepare.time;
  return { at: clocks[r], busy };
}
function roomClock(room, g) {
  if (!room.ranked || !live(g)) return undefined;
  if (g.round < 3) return g.free && { round: g.round, ms: g.free.at + prepare.monster - Date.now() };
  const { at, busy } = startTime(room, g.round);
  return at ? { round: g.round, ms: at - Date.now() } : { round: g.round, busy };
}
// Fight with the last known formation. Only for a player who has seen every earlier result.
function standIn(q, r, season) {
  const s = q.state;
  if (q.ai || !(s.round === r || (s.round === r - 1 && q.got === r - 1))) return;
  const units = [...s.units];
  // An exhibition artist may still stand on one tile too many.
  for (let i = 27, over = units.slice(0, 28).filter(Boolean).length - s.level; i >= 0 && over > 0; i--)
    if (units[i]) { units[i] = null; over--; }
  if (!units.slice(0, 28).some(Boolean)) return;
  q.ready = { ...structuredClone(s), units, round: r, life: q.life, botDamage: q.botDamage, season };
  q.stood = true;
}
function validate(input, g, reward) {
  const {
    round,
    life,
    paint,
    level,
    units,
    pic,
    technique,
    seals,
    botDamage,
    gifts,
    collected,
    ended = false,
  } = input ?? {};
  requireOk(
    int(round, 30, 1) &&
      int(life, 100) &&
      int(paint, 1000000) &&
      int(level, 10, 1) &&
      int(pic, 10) &&
      int(collected, 30) &&
      typeof ended === 'boolean',
  );
  requireOk([null, 'auto', 'copy', 'shift'].includes(technique) && [0, 1, 3, 4].includes(seals));
  requireOk(Array.isArray(botDamage) && botDamage.length === 3 && botDamage.every((n) => int(n, 100)));
  requireOk(
    Array.isArray(gifts) &&
      gifts.length <= 3 &&
      gifts.every((id) => int(id, Muse.cards.length - 1)) &&
      new Set(gifts).size === gifts.length,
  );
  requireOk(Array.isArray(units) && units.length === 37);
  const field = units.slice(0, 28).filter(Boolean);
  const excess = field.length - level;
  if (excess > 0) {
    requireOk(reward && collected === round && excess <= reward.count &&
      field.filter(u => u.id === reward.id).length >= excess);
  }
  const marked = new Set();
  const special = (x) => Studio.revived.includes(x);
  const pieces = units.map((u, i) => {
    if (u === null) return null;
    requireOk(u && card(u.id) && int(u.star, 3, 1) && u.gear === -1);
    const items = u.items ?? [];
    requireOk(Array.isArray(items) && items.length <= 3 && items.every((x) => int(x, Studio.all.length - 1)));
    const complete = items.filter((x) => x >= 8);
    requireOk(new Set(complete).size === complete.length && items.filter(special).length < 2);
    if (u.seal) {
      requireOk(i < 28 && Atelier.canSeal(u.id) && !marked.has(u.id));
      marked.add(u.id);
    }
    return { id: u.id, star: u.star, gear: -1, items, seal: !!u.seal };
  });
  requireOk(marked.size <= seals);
  // Revived masterpieces come from the two late exhibitions and the prism quiz, one from each.
  requireOk(pieces.reduce((n, u) => n + (u ? u.items.filter(special).length : 0), 0) <=
    g.collected.filter((n) => n >= Studio.revivalRound).length + gifts.includes(Muse.trial));
  return {
    seat: g.key.slice(0, 10),
    name: g.nick,
    round,
    life,
    paint,
    level,
    units: pieces,
    pic,
    technique,
    seals,
    botDamage,
    gifts,
    collected,
    ended,
  };
}
function newGame({ uid, nick }) {
    const first = pool.starter(),
      key = token(),
      units = Array(37).fill(null);
    units[10] = unit(first);
    return {
      key,
      uid,
      nick,
      first,
      entering: true,
      round: 1,
      life: 100,
      botDamage: [0, 0, 0],
      seen: Date.now(),
      free: { round: 1, at: Date.now() },
      supply: painters.map((_, i) => +(i === first)),
      order: 0,
      collected: [],
      state: {
        seat: key.slice(0, 10),
        name: nick,
        life: 100,
        level: 1,
        botDamage: [0, 0, 0],
        units,
        round: 1,
        gifts: [],
        paint: 4,
        seals: 0,
        pic: 0,
        technique: null,
        collected: 0,
      },
    };
}
export function makeRoom(players, month) {
  const ranked = players.length >= 3;
  if (players.length === 3) players = [...players, {uid:null,nick:'👻 유령 AI'}];
  const games = players.map(newGame);
  const room = { created: Date.now(), games, season: month, draftSeed: Match.quizSeed + token(), ranked, deadlines: {}, shows: {}, questions: Dream.quizOrder() };
  if (ranked && games[3].uid === null) {
    const ai = games[3];
    ai.ai = true;
    ai.entering = false;
    growAI(room, ai, 1);
  }
  return room;
}
// Use the practice formation curve, but keep a single server-owned seat and HP.
function growAI(room, ai, r) {
  const others = room.games.filter(q => !q.ai && live(q)).map(q => q.ready || q.state);
  const left = pool.availableStock(others);
  const deck = pool.stockRules.decks[0];
  const level = Math.min(8, r, 3 + Math.floor(Math.max(0, r - 3) / 5));
  const units = Array(37).fill(null);
  for (const [j,pos] of [3,9,18,4,13,21,23,24].slice(0,level).entries()) {
    const id = deck[j];
    let star = 1 + Number(r >= 7+j*2) + Number(r >= 21+j*3);
    while (star && left[id] < 3**(star-1)) star--;
    if (star) units[pos] = {...unit(id),star};
  }
  if (!units.some(Boolean)) units[3] = unit(left.findIndex(n => n > 0));
  const gifts = Match.giftsFor({botId:0},r,Match.monthlyDraft(room.draftSeed ?? room.season,ai.state.seat,!room.draftSeed));
  ai.state = {...ai.state, level, units, gifts, round:r, life:ai.life, pic:8, season:room.season};
}

// Students split as evenly as possible: 27 become 7, 7, 7 and 6.
// Rooms start with at most seven, so each keeps a free seat for a late student. Exactly eight share one room.
export const roomLimit = 8;
export function roomSizes(n) {
  if (n < 4) return [];
  const rooms = n === roomLimit ? 1 : Math.ceil(n / (roomLimit - 1));
  return Array.from({ length: rooms }, (_, i) => Math.floor(n / rooms) + (i < n % rooms));
}
// A late student may take a free seat while everyone is still on the two monster rounds.
export function joinRoom(room, player) {
  if (!room.ranked || !(Date.now() - room.created < 60000) || room.games.length >= roomLimit) return false;
  if (room.games.some((g) => g.uid === player.uid || g.round > 2) || !room.games.some((g) => !g.ai && live(g))) return false;
  room.games.push(newGame(player));
  room.late = true;
  return true;
}
// Rooms above four hold two exhibitions side by side, so four cards still serve at most four players.
const table = (room, g) => (room.games.length > 4 ? room.games.indexOf(g) % 2 : 0);
const showKey = (room, g, r) => (table(room, g) ? r + 'b' : r);

const live = (g) => !g.left && !g.finished && g.life > 0;
function expire(room) {
  for (const g of room.games) if (!g.ai && Date.now() - g.seen > 60000) g.left = true;
}
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [list[i], list[k]] = [list[k], list[i]];
  }
  return list;
}
function exhibition(room, g, s, left, claim) {
  const r = s.round,
    key = s.seat,
    now = Date.now();
  const at = showKey(room, g, r);
  let show = room.shows[at];
  if (!show) {
    const beside = room.shows[at === r ? r + 'b' : r]?.cards.map((c) => c.id) ?? [];
    const ids = shuffle(
      painters.flatMap((p, id) =>
        left[id] > 0 && p.c <= Math.min(5, 1 + r / 6) && !Dream.exclusions.includes(id) && !beside.includes(id) ? [id] : [],
      ),
    );
    const gears = [];
    for (let i = 0; i < 4; i++) gears.push(Studio.prize(r, gears, () => seed() / 2 ** 32));
    show = room.shows[at] = { cards: ids.slice(0, 4).map((id, i) => ({ id, gear: gears[i] })), groups: [] };
  }
  const { groups, cards } = show;
  const active = new Set(room.games.filter((p) => !p.ai && live(p) && table(room, p) === table(room, g) && now - p.seen < 15000).map((p) => p.state.seat));
  active.add(key);
  const orderFor = (k) => cards.find((c) => c.owner === k);
  let group = groups.find((t) => t.seats.includes(key));
  if (claim?.enter && !group) {
    group = groups.at(-1);
    if (!group || group.start || now >= group.join) {
      group = {
        seats: [],
        join: now + 12000,
        question: room.questions.pop() ?? seed() % Dream.questions.length,
        order: shuffle([0, 1, 2]),
        answers: {},
        rank: [],
      };
      groups.push(group);
    }
    group.seats.push(key);
  }
  let pending = false;
  for (const t of groups) {
    if (!t.start) {
      if (now < t.join && [...active].some((k) => !groups.some((u) => u.seats.includes(k)))) {
        pending = true;
        continue;
      }
      t.start = now + 2000;
    }
    if (!t.rank.length) {
      if (
        t === group &&
        int(claim?.answer, 2) &&
        !t.answers[key] &&
        now >= t.start &&
        now < t.start + 15000
      ) {
        const correct = t.order[claim.answer] === 0;
        t.answers[key] = [correct ? 0 : 1, correct ? now : Math.random()];
      }
      if (now < t.start + 15000 && t.seats.some((k) => !t.answers[k] && active.has(k))) {
        pending = true;
        continue;
      }
      for (const k of t.seats) t.answers[k] ??= [2, Math.random()];
      t.rank = [...t.seats].sort(
        (a, b) => t.answers[a][0] - t.answers[b][0] || t.answers[a][1] - t.answers[b][1],
      );
      t.reviewUntil = now + Dream.reviewMs;
    }
    if (now < t.reviewUntil) {
      pending = true;
      continue;
    }
    if (pending) continue;
    for (const k of t.rank) {
      if (orderFor(k)) continue;
      if (t.turn !== k) {
        t.turn = k;
        t.until = now + 10000;
      }
      const c =
        now >= t.until || !active.has(k)
          ? cards.find((item) => !item.owner)
          : k === key && int(claim?.slot, 3)
            ? cards[claim.slot]
            : null;
      if (!c || c.owner) {
        pending = true;
        break;
      }
      c.owner = k;
    }
  }
  const out = { round: r, offers: cards.map(({ id, gear, owner }) => ({ id, gear, taken: !!owner })) };
  const item = orderFor(key);
  if (item) {
    if (!item.receipt) {
      const amount = s.technique === 'copy' && Dream.status(s.units).n >= 3 ? 2 : 1;
      item.receipt = { id: item.id, gear: item.gear, amount, count: Math.min(amount, left[item.id]) };
    }
    out.receipt = item.receipt;
    if (s.collected !== r && out.receipt.count) {
      s.reserved = item.id;
      s.reservedCount = out.receipt.count;
    }
    if (!g.collected.includes(r)) {
      g.collected.push(r);
      g.supply[item.id] += out.receipt.count;
    }
    return out;
  }
  const phase = (phase, until, more = {}) => ({
    ...out,
    phase,
    ...(until ? { ms: Math.max(0, until - now) } : {}),
    ...more,
  });
  if (!group) return phase('entry');
  const { start, join, seats, rank, answers, question, order, turn, until } = group;
  if (!start) return phase('join', join, { count: seats.length });
  if (now < group.reviewUntil)
    return phase('review', group.reviewUntil, {
      result: ['correct', 'wrong', 'timeout'][answers[key][0]], question,
    });
  if (rank.length)
    return phase(turn === key ? 'turn' : 'queue', until, {
      rank: rank.indexOf(key) + 1,
      result: ['correct', 'wrong', 'timeout'][answers[key][0]],
      question,
    });
  if (answers[key]) return phase('answered', start + 15000);
  return phase(now < start ? 'start' : 'question', start + 15000, { question, order });
}
function sync(room, g, s, { claim, order, done }) {
  const buying = Number.isInteger(claim);
  if (buying) {
    requireOk(card(claim) && int(order, 10000000, 1));
    if (order === g.order) {
      requireOk(g.purchase === claim);
      return g.reply;
    }
    requireOk(order > g.order);
  } else if (claim != null)
    requireOk(typeof claim === 'object' && claim.round === s.round && !(s.round % 6) && !s.ended);
  // The confirmed formation is kept apart in g.ready, so the shop stays open while others get ready.
  if (g.ready) requireOk(claim == null || buying);
  if (room.ranked && s.round < g.round) {
    s.life = g.life;
    if (!g.life) s.ended = true;
  }
  const peers = room.games
    .filter((q) => q !== g)
    .map((q) => (live(q) ? q.state : { ...q.state, life: 0, ended: true }));
  const humans = [s, ...peers],
    left = pool.availableStock(room.ranked ? humans : humans.concat(pool.botRoster(humans)));
  requireOk(
    left.every((n) => n >= 0),
    '카드 수량이 일치하지 않아요.',
  );
  if (choosing(s.round) && g.round === s.round && g.free?.round !== s.round &&
    (s.round % 6 === 0 ? g.collected.includes(s.round) : s.gifts.length === inspirationRounds.indexOf(s.round) + 1))
    g.free = { round: s.round, at: Date.now() };
  // After a break-in everyone leaves together, as soon as the last one has picked up the prizes.
  if (done && done === g.last) g.done = done;
  const reply = { peers, ok: true, clock: roomClock(room, g) };
  if (g.done && g.done === g.last)
    reply.together = room.games.every((q) => q.ai || !live(q) || Date.now() - q.seen > 10000 || q.done === g.last || q.last !== g.last);
  if (s.round % 6 === 0 && s.life && !s.ended) reply.exhibition = exhibition(room, g, s, left, claim);
  if (buying) {
    reply.ok = left[claim] > 0 && !!s.life && !s.ended && s.reserved == null;
    if (reply.ok) {
      s.reserved = claim;
      g.supply[claim]++;
    }
    g.order = order;
    g.purchase = claim;
    g.reply = structuredClone(reply);
  } else if (claim) reply.ok = !!reply.exhibition?.receipt;
  g.state = s;
  return reply;
}
// `longest` is the longest duel in the room: everyone stays until it is over.
function finish(g, r, result, longest = result.time) {
  Object.assign(g, {
    last: r,
    result,
    life: result.life,
    botDamage: result.botDamage,
    round: r + 1,
    finished: result.ended,
  });
  // An inspiration or an exhibition comes before preparation; sync() notes when that choice is made.
  g.back = Date.now() + Match.fightTime(longest);
  if (!choosing(r + 1)) g.free = { round: r + 1, at: g.back };
  if (g.stood) {
    const { units, gifts, technique, level, seals, paint } = g.ready;
    result.mine = { units, gifts, technique, level, seals, paint };
  }
  delete g.ready;
  delete g.stood;
}
function fight(room, g, s, score) {
  const r = s.round;
  requireOk(
    room.ranked &&
      g.life === s.life &&
      !s.ended &&
      s.botDamage.every((v, i) => v === g.botDamage[i]) &&
      s.units.slice(0, 28).some(Boolean),
    '배치와 라운드를 확인하세요.',
  );
  const counts = painters.map(() => 0);
  let used = 0;
  for (const u of s.units)
    if (u) {
      counts[u.id] += 3 ** (u.star - 1);
      used += u.items.reduce((n, id) => n + 1 + (id >= 8), 0);
    }
  requireOk(
    counts.every((n, i) => n <= g.supply[i]),
    '카드 지급을 확인할 수 없어요.',
  );
  requireOk(
    s.level <= Math.min(10, 1 + (r - 1) * 3) && s.paint <= 5 + (r - 1) * 35 && used <= 2 + (r - 1) * 3,
  );
  requireOk(r % 6 || g.collected.includes(r), '특별전 보상을 먼저 선택하세요.');
  s.season = room.season;
  requireOk(Match.validDraft(s, room.draftSeed, !room.draftSeed), '선택한 영감을 확인하세요.');
  const ai = room.games.find(q => q.ai && live(q));
  if (ai) {
    while (ai.state.round <= Math.min(r, 2)) {
      const turn = ai.state.round;
      const result = Match.pairing([ai.state, Match.monster(turn)], seed());
      if (result.winner) ai.life = Math.max(0, ai.life - result.loss);
      growAI(room, ai, turn + 1);
    }
    if (r >= 3 && live(ai)) ai.ready = ai.state;
  }
  if (r <= 2) {
    // The monsters keep the clock too. A student who rushed ahead would cut the others' preparation in round three.
    const left = g.free.at + prepare.monster - Date.now();
    if (left > 0) return { waiting: 1, seconds: Math.ceil(left / 1000) };
    finish(g, r, Match.score(s, seed()));
    return g.result;
  }
  g.ready ??= s;
  const deadline = (room.deadlines[r] ??= Date.now() + formationLimit(r) + (r === 3 && room.late ? 60000 : 0));
  const missing = () => room.games.filter((q) => live(q) && q.ready?.round !== r);
  const { at } = startTime(room, r);
  if (at && Date.now() >= at + prepare.grace) for (const q of missing()) standIn(q, r, room.season);
  const waiting = missing();
  // Even with every formation in, nobody starts before the clock: all of them have the same time to arrange.
  if ((waiting.length || !(Date.now() >= at)) && Date.now() < deadline)
    return { waiting: waiting.length || 1, seconds: Math.ceil((deadline - Date.now()) / 1000) };
  for (const q of waiting) q.left = true;
  const active = Match.order(room.games.filter(live).sort((a, b) => (a.key < b.key ? -1 : 1)), r);
  if (active.length < 2) {
    g.finished = true;
    return { closed: true };
  }
  const outcomes = [];
  for (let i = 0; i < active.length; i += 2) {
    const ghost = i + 1 === active.length,
      a = active[i],
      b = active[i + 1] || active[0],
      n = seed();
    const result = Match.pairing([a.ready, b.ready], n);
    for (const [side, player] of (ghost ? [a] : [a, b]).entries()) {
      const won = result.winner === side,
        life = Math.max(0, player.life - (won ? 0 : result.loss));
      outcomes.push([
        player,
        {
          seed: n,
          time: result.time,
          rival: side ? a.ready : b.ready,
          reverse: !!side,
          won,
          life,
          botDamage: [0, 0, 0],
          ended: !life || r === 30,
          ghost,
        },
      ]);
    }
  }
  const over = outcomes.filter(([, v]) => v.life > 0).length < 2;
  // Nobody waits for a duel whose players are all out.
  const longest = Math.max(...outcomes.map(([q, v]) => (q.ai || v.ended ? 0 : v.time)));
  for (const [q, v] of outcomes) {
    if (over) v.ended = true;
    if (!q.ai) score(q.uid, q.key, r, +v.won, q.ready.level);
    finish(q, r, v, longest);
    if (q.ai && live(q)) growAI(room, q, r + 1);
  }
  return g.result;
}
function verdict(room, g) {
  g.got = g.last;
  return { ...g.result, back: g.back - Date.now(), clock: roomClock(room, g) };
}
export function play(room, g, action, d, score) {
  expire(room);
  requireOk(g && g.key === d.key, '이미 끝난 게임이에요.', 409);
  if (action === 'sync' && d.state === null) {
    g.left = true;
    return {};
  }
  if (g.left) return { closed: true };
  // Only preparation sync may carry excess pieces from this seat's actual receipt.
  const round = d.state?.round;
  const reward = action === 'sync' && int(round, 30, 1) && round % 6 === 0 &&
    room.shows[showKey(room, g, round)]?.cards.find(c => c.owner === g.key.slice(0, 10))?.receipt;
  const s = validate(d.state, g, reward);
  if (action === 'fight' && s.round === g.last) return verdict(room, g);
  if (g.finished && s.round !== g.last) return { closed: true };
  // While a late screen still shows one fight, the next one may already have been fought for it.
  requireOk(!room.ranked || s.round === g.round || s.round === g.last || (s.round === g.last - 1 && g.got === s.round), '라운드가 일치하지 않아요.', 409);
  g.seen = Date.now();
  if (action === 'fight') {
    const result = fight(room, g, s, score);
    return result === g.result ? verdict(room, g) : result;
  }
  requireOk(action === 'sync');
  return sync(room, g, s, d);
}
