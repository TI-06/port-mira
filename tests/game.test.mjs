import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Script } from "node:vm";
import engine from "../public/classic/game.js";
const { newGame, agenda, applyAction, outcome, restore } = engine;
const play = (...actions) => {
  const g = newGame();
  for (const a of actions) assert.ok(applyAction(g, a));
  return g;
};

test("4月に選んだ港の使い道が6月の後日談を決める", () => {
  const events = ["ミナの初航海", "海に出られない朝", "海辺に戻った家族"];
  for (const i of [0, 1, 2]) {
    const game = play(i, 1);
    assert.equal(agenda(game)[1], events[i]);
    assert.equal(game.port, i);
  }
});
test("防災50から台風時の支援に回れる", () => {
  const game = play(0, 1, 0, 1);
  for (const value of [49, 50]) {
    game.values[2] = value;
    assert.equal(
      agenda(game)[3][0],
      value === 49 ? "全島に避難船を手配" : "隣島に救援隊を送る",
    );
  }
});
test("備蓄は各1回。月は進まず、国庫だけ100を超えられる", () => {
  const g = play(1, 2, "grant");
  assert.deepEqual(g.values, [109, 21, 28]);
  assert.equal(g.turn, 2);
  assert.equal(applyAction(g, "grant"), false);
  g.values[2] = 92;
  assert.equal(applyAction(g, "power"), true);
  assert.equal(g.values[2], 100);
  assert.equal(applyAction(g, "power"), false);
  assert.equal(g.turn, 2);
});
test("同時に複数の条件を満たしたときの優先順", () => {
  assert.equal(outcome(6, [0, 0, 0]), "財政破綻");
  assert.equal(outcome(6, [1, 0, 0]), "内閣総辞職");
  assert.equal(outcome(6, [90, 75, 0]), "首都機能の崩壊");
  assert.equal(outcome(6, [70, 75, 65]), "暮らしを守った共和国");
  assert.equal(outcome(6, [70, 74, 65]), "嵐に強い共和国");
  assert.equal(outcome(6, [70, 74, 64]), "貿易で栄えた共和国");
  assert.equal(outcome(6, [69, 74, 64]), "再出発の共和国");
});
test("壊れた保存データは初期化し、体験版の記録は選択順で復元する", () => {
  for (const raw of [
    "{",
    "null",
    "[]",
    JSON.stringify({ version: 1, actions: [0, 5] }),
    JSON.stringify({ version: 1, actions: ["grant", "grant"] }),
  ])
    assert.deepEqual(restore(raw), newGame());
  const old = [
    1,
    [],
    [
      "4月　造船所の最後の日<br>海辺の防災公園にする → 海浜公園<br>",
      "5月　電源車を配備",
    ],
  ];
  assert.deepEqual(restore(JSON.stringify(old)), play(2, "power"));
});
test("全選択順で状態を復元でき、終了後は操作できない", () => {
  const tally = {};
  let total = 0;
  function visit(g) {
    assert.deepEqual(
      restore(JSON.stringify({ version: 1, actions: g.actions })),
      g,
    );
    if (g.ending) {
      total++;
      if (g.actions.length === g.turn)
        tally[g.ending] = (tally[g.ending] || 0) + 1;
      assert.equal(applyAction(g, 0), false);
      assert.equal(applyAction(g, "power"), false);
      return;
    }
    const choices = agenda(g)
      .slice(3)
      .map((_, i) => i);
    if (g.stock[0]) choices.push("grant");
    if (g.stock[1]) choices.push("power");
    for (const a of choices) {
      const child = structuredClone(g);
      assert.ok(applyAction(child, a));
      visit(child);
    }
  }
  visit(newGame());
  assert.equal(total, 15120);
  assert.deepEqual(tally, {
    財政破綻: 33,
    内閣総辞職: 7,
    首都機能の崩壊: 16,
    暮らしを守った共和国: 54,
    嵐に強い共和国: 29,
    貿易で栄えた共和国: 15,
    再出発の共和国: 93,
  });
});
test("静的ファイルの参照、WebP形式、UI構文を確認する", () => {
  const dir = new URL("../public/classic/", import.meta.url);
  const files = readdirSync(dir);
  const read = (name) => readFileSync(new URL(name, dir));
  const html = read("index.html").toString();
  for (const asset of ["game.js", "ui.js", "style.css"])
    assert.ok(html.includes("./" + asset));
  new Script(read("ui.js").toString());
  for (const name of ["bay.webp", "0.webp", "1.webp", "2.webp"]) {
    assert.ok(files.includes(name));
    const image = read(name);
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    assert.equal(image.readUInt32LE(4) + 8, image.length);
  }
  assert.ok(!files.some((x) => x.startsWith(".env") || x.endsWith(".zip")));
});
