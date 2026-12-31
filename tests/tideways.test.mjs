import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

const read = (file) => readFileSync(new URL("../public/tideways/" + file, import.meta.url), "utf8");
const { base, startTown, tick, inspect, place, enterCup, signalCup, cupForecast, starValue } =
  new Function(read("economy.js") + "\nreturn { base, startTown, tick, inspect, place, enterCup, signalCup, cupForecast, starValue }")();

test("群島編を本番のヘッダー設定で配信できる。同じ版の外部スクリプトだけを使用", () => {
  const html = read("index.html");
  const version = JSON.parse(readFileSync(new URL("../package.json", import.meta.url))).version;
  const scripts = Array.from(html.matchAll(/<script defer src="\.\/([\w.]+)\?v=([^"]+)"><\/script>/g));
  assert.equal(scripts.length, 5);
  assert.equal((html.match(/<script/g) || []).length, scripts.length);
  assert.ok(html.includes("island.css?v=" + version));
  new Script(scripts.map(([, file, tag]) => {
    assert.equal(tag, version);
    return read(file);
  }).join("\n"));
  assert.doesNotMatch(read("islands.js"), /port-mira:city-v3|localStorage\.clear/);
});

for (const [name, buildings, road, home] of [
  ["水産", [["port",129], ["boat",150], ["can",108]], 130, 109],
  ["観光", [["port",249], ["inn",270], ["park",228]], 248, 227],
]) test("15年間の" + name + "収支。開拓支援の終了、地元雇用、商店の成長", () => {
  const port = base();
  assert.equal(enterCup(port, 0), false);
  for (const [type, n] of buildings) assert(place(port, type, n));
  const town = structuredClone(port);
  assert(place(town, "road", road));
  assert(place(town, "home", home));
  assert.equal(town.t, 0);
  let yearOne, localSales = 0;
  for (let i = 0; i < 180; i++) {
    const m = inspect(port);
    if (i < 12) assert.equal(m.market.fee, 0);
    if (i >= 18) assert(m.net <= 0);
    if (i === 12) yearOne = port.cash;
    const x = inspect(town);
    const n = x.market;
    assert.equal(n.stores.reduce((a, b) => a + b.local, 0), n.locals);
    assert.equal(n.locals + n.away, x.hands);
    assert(n.locals <= x.city.population);
    localSales += n.sales;
    assert(tick(port));
    assert(tick(town));
  }
  assert(port.cash < yearOne && port.cash < town.cash);
  assert(localSales > 0 && inspect(town).market.open > 0);
  assert.equal(inspect(port).city.population, 0);
  assert.equal(port.awards.length, 0);
});

test("全3部門・全12か月。途中参加、取り消し、勝負、再読込、予想と結果の一致", () => {
  for (let k = 0; k < 3; k++) {
    for (let month = 0; month < 12; month++) {
      const a = startTown();
      a.t += month;
      const first = a.t;
      assert(enterCup(a, k));
      assert(!enterCup(a, 2));
      assert(signalCup(a));
      assert(signalCup(a));
      assert.equal(a.cup.race.boost, -1);
      assert(signalCup(a));
      const winter = first - first % 3;
      assert.equal([0,1,2].reduce((n,i) => n + starValue(winter+i,k), 0), 54);
      for (let i = 0; i < 3 - month % 3; i++) {
        a.focus = (k + i) % 3;
        const saved = JSON.stringify(a);
        const f = cupForecast(a, inspect(a));
        assert.equal(f.pts[0], f.trial.base + (i === 0 ? f.trial.boost : 0));
        assert.equal(JSON.stringify(a), saved);
        const copy = JSON.parse(saved);
        assert(tick(copy) && tick(a));
        assert.deepEqual(a, copy);
        assert.deepEqual((a.cup.race || a.cup.history[0]).scores, f.next);
        assert(!signalCup(a));
      }
      const h = a.cup.history[0];
      assert.equal(h.stops.reduce((v,p) => v + p.total, 0), h.scores[0]);
      assert.equal(h.boost, first);
      assert.equal(h.stops.length, 3 - month % 3);
      assert(enterCup(a, (k + 1) % 3));
    }
  }
});

test("300年、1200大会。履歴の上限と不参加時の資金・海の推移", () => {
  const a = startTown(), other = structuredClone(a);
  for (let i = 0; i < 1200; i++) {
    assert(enterCup(a, i%3));
    signalCup(a);
    for (let j = 0; j < 3; j++) assert(tick(a) && tick(other));
    assert.equal(a.cash, other.cash);
    assert.equal(a.eco, other.eco);
    assert.equal(a.cup.history.length, Math.min(8, i+1));
  }
  assert(Buffer.byteLength(JSON.stringify(a.cup)) < 4096);
});
