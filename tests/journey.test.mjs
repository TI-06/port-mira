import { test } from "node:test";
import assert from "node:assert/strict";
import M from "../public/town.js";

const restored = (s) => M.restore(JSON.stringify(s));
function build(s, k, x, y, y0 = y) {
  let p = M.build(s, k, M.tile(x, y), M.tile(x, y0));
  assert.ok(p.ok, p.why);
}
function play(s) {
  if (s.ev) assert.ok(M.decide(s, M.choices(s).find((c) => !c.need).i));
  if (s.bad) assert.ok(M.recover(s));
  assert.ok(M.tick(s));
}
function base() {
  let s = M.start();
  s.cash = 8000;
  build(s, "port", 6, 8);
  build(s, "road", 6, 1, 8);
  build(s, "home", 5, 4);
  build(s, "home", 5, 2);
  build(s, "home", 5, 6);
  return s;
}

test("建設と改良の比較は時間・所持金・記録を変えず、実際の完成時と同じ式を使う", () => {
  let s = base();
  s.pop = 145;
  let before = structuredClone(s),
    m = M.inspect(s);
  assert.equal(m.target, 145);
  assert.equal(m.jobs, 54);
  assert.equal(m.limits.work, m.target);
  for (const [k, x, y] of [
    ["home", 7, 4],
    ["shop", 7, 4],
    ["office", 7, 5],
    ["power", 7, 5],
    ["up", 5, 2],
    ["up", 6, 8],
    ["clear", 6, 7],
    ["home", 10, 5],
  ]) {
    const t = M.tile(x, y),
      p = M.plan(s, k, t);
    let f = M.forecast(s, p, m),
      copy = structuredClone(s);
    assert.deepEqual(before, s);
    build(copy, k, x, y);
    if (copy.board[t]) copy.board[t].left = 0;
    assert.equal(f.to, M.inspect(copy).target);
    if (k === "shop") assert.equal(f.jobs, 84);
    if (k === "office") assert.equal(f.jobs, 200);
    if (k === "home") assert.equal(f.to, 145);
    if (k === "clear") assert.equal(f.to, 0);
  }
  assert.equal(M.forecast(s, M.plan(s, "home", M.tile(6, 8))), null);
});
test("旧セーブは進行中の選択を保持し、新しい家族欄だけ補う。不正な期限や住民は拒む", () => {
  const s = M.example(1);
  s.ev = "heat";
  delete s.journey;
  const r = restored(s);
  assert.deepEqual(r, { ...s, journey: M.start().journey });
  r.ev = "suitcases";
  assert.ok(M.decide(r, 0));
  assert.deepEqual(restored(r), r);
  for (const mod of [
    { active: 3 },
    { readings: [25] },
    { result: 1 },
    { due: r.t + 7 },
    { visits: [1] },
    { wins: [1, 0, 0] },
    { families: [{ name: 50, at: r.t, i: 92, track: 0 }] },
    { families: [{ name: 0, at: r.t + 1, i: 92, track: 0 }] },
    { track: 1 },
  ])
    assert.equal(restored({ ...r, journey: { ...r.journey, ...mod } }), null);
  assert.equal(restored({ ...r, journey: null }), null);
});
test("港から最寄りの停留所へ到達。道路の撤去・冠水・かさ上げ・修理・運休が経路に反映", () => {
  const s = base();
  build(s, "bus", 7, 3);
  let stop = M.tile(7, 3);
  assert.deepEqual(M.busRoutes(s), []);
  s.board[stop].left = 0;
  let route = M.busRoutes(s)[0];
  assert.equal(route.stop, stop);
  assert.deepEqual(
    route.path,
    [8, 7, 6, 5, 4, 3].map((y) => M.tile(6, y)),
  );
  const storm = () => M.busRoutes(s, M.inspect(s, true));
  assert.deepEqual(storm(), []);
  build(s, "up", 6, 6);
  build(s, "up", 6, 7);
  assert.deepEqual(storm(), [route]);
  s.board[stop].damage = 1;
  assert.deepEqual(storm(), []);
  build(s, "repair", 7, 3);
  build(s, "sleep", 7, 3);
  assert.deepEqual(M.busRoutes(s), []);
  build(s, "sleep", 7, 3);
  build(s, "clear", 6, 5);
  assert.deepEqual(M.busRoutes(s), []);
  build(s, "port", 8, 8);
  build(s, "road", 8, 3, 8);
  assert.deepEqual(
    M.busRoutes(s)[0].path,
    [8, 7, 6, 5, 4, 3].map((y) => M.tile(8, y)),
  );
});
function scenario(arc, track, good) {
  let s = base();
  s.first = 1;
  s.t = 24;
  s.portPlan = 0;
  s.mina = 0;
  s.pop = 120;
  s.ev = arc.id;
  assert.ok(M.decide(s, track));
  if (good) {
    if (arc.id === "suitcases") build(s, track ? "shop" : "clinic", 5, 3);
    if (arc.id === "apprentice") {
      if (!track) build(s, "up", 6, 8);
      else {
        build(s, "shop", 7, 5);
        build(s, "power", 7, 4);
      }
    }
    if (arc.id === "diploma") {
      build(s, "school", 7, 4);
      build(s, track ? "bus" : "park", 5, 3);
    }
  }
  while (s.t < s.journey.due) {
    play(s);
    assert.deepEqual(restored(s), s);
  }
  return s;
}
for (const [index, arc] of M.journeys.entries())
  test(
    arc.title + "の両方の約束で達成・未達の結末、記録、判定後セーブと再開",
    () => {
      for (const track of [0, 1])
        for (const good of [true, false]) {
          const s = scenario(arc, track, good);
          assert.equal(
            s.journey.result,
            Number(good),
            JSON.stringify(M.journeyInfo(s)),
          );
          assert.equal(s.journey.due, 24 + arc.months);
          for (let j = 0; j < 3 && !arc.ends.includes(s.ev); j++) play(s);
          assert.equal(s.ev, arc.ends[Number(good)]);
          const saved = restored(s);
          assert.deepEqual(saved, s);
          const jobs = M.inspect(s).jobs;
          assert.ok(M.decide(saved, 0));
          assert.equal(saved.journey.active, -1);
          assert.equal(saved.journey.visits[index], 1);
          assert.equal(saved.journey.wins[index], Number(good));
          if (index > 0 && good) {
            assert.equal(M.inspect(saved).jobs, jobs + 36);
            assert.equal(saved.bonus.work, 24);
            for (let z = 0; z < 24; z++) play(saved);
            assert.equal(saved.bonus.work, undefined);
          }
          assert.deepEqual(restored(saved), saved);
        }
    },
  );
test("半年の締切と災害が重なったら、締切の状態を保って翌月に結末を伝える", () => {
  const s = M.example(1);
  while (s.t < 36 && s.ev !== "suitcases") play(s);
  assert.equal(s.ev, "suitcases");
  assert.ok(M.decide(s, 1));
  for (let n = 0; n < 5; n++) play(s);
  s.pending = "storm";
  const pre = s.pop;
  play(s);
  assert.ok(["storm", "rescue"].includes(s.ev));
  assert.equal(s.journey.result, 1);
  assert.equal(s.growth, s.pop - pre);
  assert.equal(s.history.at(-1)[1], s.pop);
  let r = restored(s);
  assert.deepEqual(r, s);
  assert.ok(M.decide(r, 0));
  build(r, "clear", 5, 4);
  let f = M.journeyInfo(r);
  assert.equal(f.ready, true);
  assert.equal(M.inspect(r).market, 0);
  play(r);
  assert.equal(r.ev, "seashell");
  assert.equal(r.journey.families.length, 1);
  assert.deepEqual(M.journeyInfo(r).checks, f.checks);
});
test("家族の年齢、通学、引っ越しと世代交代。居住人数と仮住まいの合計は年齢層を含めて人口と一致", () => {
  const s = scenario(M.journeys[0], 0, true);
  M.decide(s, 1);
  const family = () => M.households(s, M.inspect(s))[0];
  assert.equal(family().age, 5);
  const original = family().i;
  assert.ok(M.build(s, "clear", original).ok);
  assert.notEqual(family().i, original);
  let at = s.t;
  while (s.t < at + 360) {
    play(s);
    let m = M.inspect(s),
      d = M.distribute(s, m);
    assert.equal(d.adult + d.child + d.elder + d.away, s.pop);
    assert.ok(d.family.every((h) => h.size <= h.cap && h.adult >= 0));
    assert.deepEqual(restored(s), s);
    if (s.t === at + 12) {
      assert.equal(family().age, 6);
      assert.equal(family().tool, "school");
      if (s.ev) M.decide(s, 0);
      build(s, "school", 7, 4);
    }
    if (s.t === at + 14) assert.equal(family().tool, "");
    if (s.t === at + 156)
      assert.equal(M.households(s, m).find((f) => f.at === at).age, 18);
  }
  assert.ok(!s.journey.families.some((f) => f.at === at));
  assert.ok(s.generation > 1);
});
test("家族の12歳と18歳の節目で暮らしの相談が続き、選択後も保存できる", () => {
  const s = scenario(M.journeys[0], 0, true);
  M.decide(s, 1);
  const found = new Set();
  for (let n = 0; n < 190; n++) {
    if (s.ev === "family_school" || s.ev === "family_work") {
      found.add(s.ev);
      assert.ok(M.choices(s).filter((c) => !c.need).length >= 2);
      assert.ok(M.decide(s, M.choices(s).find((c) => !c.need).i));
      assert.deepEqual(restored(s), s);
    }
    play(s);
  }
  assert.deepEqual([...found].sort(), ["family_school", "family_work"]);
});
test("満室に近い住宅は予約で3人分を維持。予約と取消は既存の入居者や残高を変えない", () => {
  const town = () => {
    const s = base();
    s.t = 24;
    s.first = 1;
    s.portPlan = 0;
    s.mina = 0;
    s.mood = 100;
    s.pop = 266;
    for (const [k, y] of [
      ["shop", 3],
      ["power", 2],
      ["clinic", 5],
      ["school", 4],
      ["bus", 6],
      ["park", 7],
    ]) {
      build(s, k, 7, y);
      s.board[M.tile(7, y)].left = 0;
    }
    s.bonus.welcome = 12;
    s.ev = "suitcases";
    assert(!M.reserve(s));
    assert.ok(M.decide(s, 1));
    return s;
  };
  let unheld = town(),
    s = town();
  const before = structuredClone(s);
  assert.ok(M.reserve(s));
  assert.equal(M.inspect(s).reserved, 3);
  assert.ok(M.reserve(s));
  assert.deepEqual(s, before);
  assert.ok(M.reserve(s));
  s = restored(s);
  for (let month = 1; month <= 6; month++) {
    play(s);
    play(unheld);
    if (month < 6) {
      assert.equal(M.inspect(s).reserved, 3);
      assert(s.pop <= 267);
      assert(s.pop >= 266);
    }
  }
  assert.equal(unheld.ev, "nextboat");
  assert.equal(s.ev, "seashell");
  assert.equal(s.pop, 270);
  assert.equal(s.journey.families.length, 1);
  assert.equal(M.inspect(s).reserved, 0);
  assert.ok(!M.reserve(s));
  assert.equal(s.journey.hold, false);
  const full = town();
  full.pop = 270;
  assert.ok(M.reserve(full));
  assert.equal(M.inspect(full).change, 0);
  assert.equal(M.inspect(full).reserved, 0);
  build(full, "up", 5, 4);
  assert.equal(M.inspect(full).reserved, 3);
  build(full, "clear", 6, 7);
  assert.equal(M.inspect(full).reserved, 0);
  const ctrl = structuredClone(full);
  M.reserve(ctrl);
  assert.equal(M.inspect(ctrl).change, M.inspect(full).change);
  assert.equal(restored({ ...s, journey: { ...s.journey, hold: true } }), null);
});
