import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { Script } from "node:vm";
import M from "../public/town.js";
const put = (s, k, x, y, u = x, v = y) => {
  const p = M.build(s, k, M.tile(u, v), M.tile(x, y));
  assert.equal(p.ok, true, JSON.stringify(p));
  return p;
};
const load = (s) => M.restore(JSON.stringify(s));
function town() {
  let s = M.start();
  put(s, "port", 5, 8);
  put(s, "road", 5, 8, 5, 3);
  put(s, "home", 6, 4);
  return s;
}
function play(s, n, choose = 0) {
  for (let i = 0; i < n; i++) {
    assert.ok(M.tick(s));
    if (s.ev) {
      let a = M.choices(s).filter((c) => !c.need);
      assert(a.length, s.ev);
      assert.ok(M.decide(s, (a[choose] || a.at(-1)).i));
    }
    if (s.bad) assert.ok(M.recover(s));
  }
}
test("建設中は日時固定。人口は入居後にのみ増える", () => {
  let s = town();
  assert.equal(s.pop, 0);
  assert.equal(s.t, 0);
  const c = M.inspect(s);
  assert.equal(c.capacity, 90);
  assert.equal(c.by.road.length, 5);
  assert.equal(s.cash, 2800 - 360 - 5 * 18 - 145);
  M.tick(s);
  assert.equal(s.ev, "welcome");
  assert(s.pop > 0 && s.pop < 90);
  assert.equal(s.t, 1);
  assert.equal(M.tick(s), false);
  assert.equal(M.build(s, "home", M.tile(6, 6)).ok, false);
  const before = JSON.stringify(s);
  assert.equal(M.decide(s, -1), false);
  assert.equal(JSON.stringify(s), before);
  assert.ok(M.decide(s, 0));
  assert.equal(M.decide(s, 0), false);
  assert.deepEqual(load(s), s);
});
test("全125区画。浜の13通り、内陸全112区画への経路、費用、重複、不正地形", () => {
  assert.equal(M.ids.length, 125);
  const beaches = M.ids.filter((i) => M.row(i) === 8);
  assert.equal(beaches.length, 13);
  for (const h of beaches) {
    let s = M.start();
    assert(M.build(s, "port", h).ok);
    for (const i of M.ids.filter((n) => M.row(n) < 8)) {
      const p = M.plan(s, "road", i, h);
      assert(p.ok);
      assert.equal(p.fresh.length, M.dist(i, h));
      assert(!M.plan(s, "port", i).ok);
      assert(M.plan(s, "home", i).ok);
      assert.equal(p.cost, p.fresh.length * 18);
    }
    assert(!M.plan(s, "port", h).ok);
    assert(!M.plan(s, "home", h).ok);
  }
  for (const v of [-1, 1234, 4.1, "home", null])
    assert(!M.plan(M.start(), "home", v).ok);
});
test("道を既存の建物に重ねず、撤去前に孤立を警告。再接続で復活", () => {
  const s = town();
  put(s, "clinic", 4, 4);
  const c = M.tile(5, 7);
  const p = M.plan(s, "road", M.tile(8, 4), M.tile(5, 4));
  assert(p.ok);
  assert(!p.path.includes(M.tile(6, 4)));
  const crossing = M.plan(s, "road", M.tile(8, 5), M.tile(3, 5));
  assert.equal(crossing.cost, 18 * 5);
  play(s, 2);
  assert.equal(M.inspect(s).health, 100);
  assert.match(M.plan(s, "clear", c).why, /2件/);
  assert(M.build(s, "clear", c).ok);
  assert.equal(M.inspect(s).capacity, 0);
  assert(M.build(s, "road", c).ok);
  assert.equal(M.inspect(s).capacity, 90);
});
test("かさ上げと防潮堤、避難塔、電源車で災害対応が変わる", () => {
  let s = town();
  put(s, "bus", 4, 5);
  play(s, 2);
  s.ev = "storm";
  const need = (k) => M.choices(s).find((c) => c.req === k).need;
  assert(need("route"));
  s.ev = "";
  put(s, "up", 5, 6);
  put(s, "up", 5, 7);
  s.ev = "storm";
  assert(!need("route"));
  s.ev = "";
  put(s, "refuge", 4, 6);
  s.cool = 3;
  play(s, 1);
  s.ev = "storm";
  assert(!need("refuge"));
  const v = M.inspect(s).safety;
  assert(v >= 37);
  assert(M.stock(s, "power"));
  assert.equal(s.ev, "rescue");
  assert(!M.stock(s, "power"));
  const a = town();
  put(a, "wall", 4, 8);
  play(a, 2);
  assert.equal(M.inspect(a, true).cuts.size, 0);
});
test("災害後の修理、休止、再開と改良の上限", () => {
  const s = town();
  put(s, "shop", 4, 5);
  play(s, 1);
  s.ev = "storm";
  M.decide(s, 3);
  const a = M.ids.find((i) => s.board[i]?.damage);
  assert.notEqual(a, undefined);
  assert(M.build(s, "repair", a).ok);
  assert.equal(s.board[a].damage, 0);
  M.tick(s);
  assert.equal(s.ev, "rebuild");
  M.decide(s, 0);
  put(s, "sleep", 4, 5);
  assert.equal(M.inspect(s).sum.shop, 0);
  put(s, "sleep", 4, 5);
  put(s, "up", 4, 5);
  assert(!M.plan(s, "up", M.tile(4, 5)).ok);
  assert.equal(M.inspect(s).sum.shop, 2);
});
test("住民との約束は3か月の実績。期限切れと世代交代を確認", () => {
  let s = town();
  play(s, 1);
  assert(M.accept(s, 1));
  assert.equal(M.accept(s, 2), false);
  put(s, "shop", 4, 4);
  play(s, 2);
  assert.equal(s.kept, 2);
  play(s, 1);
  assert.equal(s.cases, 1);
  assert(!M.accept(s, 1));
  assert(M.accept(s, 8));
  play(s, 12);
  assert.equal(s.accepted, -1);
  assert.equal(s.cases, 1);
  const a = M.activeWho(s, M.inspect(s), 0).name;
  play(s, 360);
  assert.equal(s.generation, 2);
  assert.notEqual(a, M.activeWho(s, M.inspect(s), 0).name);
  const d = M.distribute(s, M.inspect(s));
  assert.equal(d.away + d.child + d.elder + d.adult, s.pop);
});
test("再開発で6種類の前夜を再現し、44場面すべてに選択可能な対応と画像あり", () => {
  let joined = new Set();
  for (let port = 0; port < 3; port++)
    for (let pick = 0; pick < 2; pick++) {
      let s = town();
      s.cash = 18000;
      for (let i = 0; i < 12; i++) {
        M.tick(s);
        if (!s.ev) continue;
        if (s.ev.startsWith("eve")) joined.add(s.ev);
        M.decide(
          s,
          s.ev === "yard"
            ? port
            : ["boat", "access", "greens"].includes(s.ev)
              ? pick
              : M.choices(s).find((a) => !a.need).i,
        );
      }
      assert.equal(s.mina, port * 2 + pick);
      assert.equal(M.convertPort(s), false);
      play(s, 45);
      assert(M.convertPort(s));
      assert.equal(s.ev, "yard");
    }
  assert.equal(joined.size, 6);
  assert.equal(Object.keys(M.Tales).length, 44);
  for (const [id, e] of Object.entries(M.Tales)) {
    const img = e.art.startsWith("shore")
      ? "shore"
      : e.art.startsWith("life")
        ? "life"
        : e.art;
    assert(existsSync(new URL("../public/" + img + ".webp", import.meta.url)));
    let s = town();
    s.cash = -20;
    s.ev = id;
    assert(
      M.choices(s).some((c) => !c.need),
      id,
    );
    for (let i = 0; i < e.choices.length; i++) {
      let a = M.example(3);
      a.ev = id;
      a.cash = 4500;
      if (!M.choices(a)[i].need) {
        assert(M.decide(a, i));
        assert.deepEqual(load(a), a);
      }
    }
  }
});
test("評議会は決めたことのある日常の相談だけを委任可。操作後もセーブ可能", () => {
  const s = M.example(2);
  s.delegate = 1;
  let alarm = 0;
  for (let i = 0; i < 80; i++) {
    M.tick(s);
    if (s.ev) {
      alarm++;
      M.decide(s, 0);
    }
  }
  assert(alarm > 0);
  assert(s.seen.length === 12);
  assert.deepEqual(s, load(s));
});
test("赤字6か月の財政再建でも住宅、道路、世帯を引き継ぐ", () => {
  const s = town();
  play(s, 1);
  s.cash = -1000;
  play(s, 5);
  assert.equal(s.alert, 5);
  assert(M.tick(s));
  assert.equal(s.bad, "財政再建");
  assert.equal(M.tick(s), false);
  assert(M.recover(s));
  assert(s.cash >= 1300);
  assert.equal(M.inspect(s).capacity, 90);
  assert(s.pop > 0);
});
test("壊れたファイル、上限外、未知のイベントを拒否", () => {
  for (let issue of [
    null,
    "{",
    {},
    { ...town(), tax: 222 },
    { ...town(), cash: NaN },
    { ...town(), ev: "toString" },
    { ...town(), invite: [1] },
    { ...town(), accepted: 99 },
    { ...town(), board: [] },
    { ...town(), bonus: { evil: 2 } },
    {
      ...town(),
      log: [{ t: 0, title: "<iframe>", body: "", image: "life4", who: 3 }],
    },
  ])
    assert.equal(M.restore(issue), null);
  const s = town();
  s.board[0] = { k: "home", l: 3, variant: 0, left: 0, damage: 0 };
  assert.equal(load(s), null);
});
test("10世紀の運営。物価・人口・残高・履歴・再読み込み", () => {
  let s = M.example(3);
  play(s, 12000);
  assert.equal(s.t, 12087);
  assert(s.price >= 82 && s.price <= 125);
  assert(s.cash <= 500000);
  assert(
    s.log.length <= 60 && s.history.length === 120 && s.record.length === 30,
  );
  assert(JSON.stringify(s).length < 50000);
  assert.deepEqual(load(s), s);
});
test("画面の構文と画像の参照、HTML内の外部依存なし", () => {
  const dir = new URL("../public/", import.meta.url),
    files = readdirSync(dir);
  const html = readFileSync(new URL("harbor.html", dir), "utf8");
  assert(!html.includes("https:"));
  for (const js of ["events.js", "town.js", "world.js", "ui.js"]) {
    new Script(readFileSync(new URL(js, dir), "utf8"));
    assert(html.includes(js));
  }
  for (const file of files.filter((k) => k.endsWith(".webp"))) {
    const b = readFileSync(new URL(file, dir));
    assert.equal(b.toString("ascii", 8, 12), "WEBP");
    assert.equal(b.length, b.readUInt32LE(4) + 8);
  }
});
test("生活圏の見込みは建設前のセーブを変えず、病院完成後の効果と一致する", () => {
  const s = town(),
    snap = JSON.stringify(s),
    i = M.tile(6, 5);
  const p = M.plan(s, "clinic", i);
  const preview = M.outlook(s, p);
  assert.equal(preview.from, 0);
  assert.equal(preview.to, 100);
  assert.equal(preview.houses[0].ok, true);
  assert.equal(JSON.stringify(s), snap);
  M.build(s, "clinic", i);
  play(s, 2);
  assert.equal(M.inspect(s).health, preview.to);
  const off = M.outlook(s, M.plan(s, "sleep", i));
  assert.equal(off.to, 0);
  assert.equal(M.inspect(s).health, 100);
});
test("開拓前に資金を使い切った場合も再開でき、交付金の再利用は24か月後", () => {
  const s = M.start();
  s.cash = 0;
  assert(!M.stock(s, "power"));
  assert(M.stock(s, "aid"));
  assert(!M.stock(s, "aid"));
  play(s, 24);
  assert(M.stock(s, "aid"));
  assert(M.build(s, "port", M.tile(5, 8)).ok);
});
test("同時竣工が多数あっても履歴を整理し、保存と再開ができる", () => {
  const s = M.start();
  s.cash = 100000;
  for (const i of M.ids.filter((i) => M.row(i) < 8))
    assert(M.build(s, "park", i).ok);
  assert(M.tick(s));
  assert.match(s.log[0].body, /×112/);
  assert.deepEqual(load(s), s);
});
test("初期HTMLとスクリプトの公開版が一致する", () => {
  const html = readFileSync(
    new URL("../public/harbor.html", import.meta.url),
    "utf8",
  );
  const version = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url)),
  ).version;
  for (const name of ["style.css", "events.js", "town.js", "world.js", "ui.js"])
    assert(html.includes("./" + name + "?v=" + version + '"'), name);
  assert(
    readFileSync(new URL("../public/ui.js", import.meta.url), "utf8").includes(
      "v" + version,
    ),
  );
});
