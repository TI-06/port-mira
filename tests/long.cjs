const M = require("../public/town.js"),
  assert = require("node:assert/strict");
const years = Number(process.argv[2] || 1000);
const results = [];
const counter = {};
for (let n = 0; n < 6; n++) {
  const s = n ? M.example([0, 1, 2, 3, 3, 1][n]) : M.start();
  let lo = s.price,
    hi = s.price,
    max = s.cash,
    min = s.cash,
    ended = 0,
    events = 0,
    last10 = new Set();
  if (n === 4) {
    s.tax = 18;
    for (let i of M.ids)
      if (
        ["shop", "power", "park", "aid", "refuge", "wall"].includes(
          s.board[i]?.k,
        )
      )
        s.board[i] = null;
  }
  if (n === 5) {
    s.tax = 6;
    for (let i of M.ids)
      if (!s.board[i] && M.row(i) < 8)
        s.board[i] = { k: "office", l: 2, damage: 0, left: 0, variant: 0 };
  }
  let prices = [];
  for (let i = 0; i < years * 12; i++) {
    assert.equal(M.tick(s), true);
    if (s.ev) {
      let choices = M.choices(s).filter((v) => !v.need);
      assert.ok(choices.length, s.ev);
      let pick =
        choices[
          n === 4 || n === 5
            ? choices.length - 1
            : n === 2
              ? 0
              : (i + events) % choices.length
        ];
      counter[s.ev] = 1 + (counter[s.ev] || 0);
      events++;
      assert.equal(M.decide(s, pick.i), true);
    }
    if (s.bad) {
      ended++;
      assert.equal(M.recover(s), true);
    }
    if (i % 600 === 0)
      assert.ok(M.restore(JSON.stringify(s)), "save invalid " + n + " " + i);
    lo = Math.min(lo, s.price);
    hi = Math.max(hi, s.price);
    max = Math.max(max, s.cash);
    min = Math.min(min, s.cash);
    if (i >= years * 12 - 120) prices.push(s.price);
  }
  assert.ok(
    hi <= 125 &&
      lo >= 82 &&
      max <= 500000 &&
      min >= -1200 &&
      s.log.length <= 60 &&
      s.history.length <= 120,
  );
  const out = {
    name: ["empty", "village", "medium", "urban", "shortage", "excess"][n],
    years,
    events,
    ended,
    lo,
    hi,
    min,
    max,
    pop: s.pop,
    mood: s.mood,
    price: s.price,
    tail: [Math.min(...prices), Math.max(...prices)],
    bytes: Buffer.byteLength(JSON.stringify(s)),
  };
  console.log(out);
  results.push(out);
}
console.log(
  "種類",
  Object.keys(counter).length,
  "未出現",
  Object.keys(M.Tales).filter((k) => !counter[k]),
);
if (process.argv[3])
  require("fs").writeFileSync(
    process.argv[3],
    JSON.stringify({ years, results, counter }, null, 2),
  );
