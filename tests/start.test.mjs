import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = file => readFileSync(new URL("../public/" + file, import.meta.url), "utf8");
const ui = read("tideways/islands.js");
const prefix = "mira:tideways:1:";
test("通常URLと群島編は同じ入口と配信資産を使い、旧島は別画面に残る", () => {
  const index = read("index.html");
  assert.equal(index.replaceAll('"./tideways/', '"./'), read("tideways/index.html"));
  assert.match(index, /群島編/);
  assert.match(ui, /href="\/harbor"/);
  assert.match(ui, /href="\/classic\/"/);
  assert.match(read("harbor.html"), /id="newSea"/);
  assert.match(read("classic/index.html"), /モード選択/);
  assert.doesNotMatch(ui, /type="file"|createObjectURL|\.download\s*=/);
});

test("建物ゼロでも初回は地形を描き、同じ島は再描画しない", () => {
  const world = read("tideways/world.js");
  const cache = world.slice(world.indexOf("let townLayers="),world.indexOf("let streetStamp="));
  const draw = new Function(`
    const s={b:{129:"port"}},m={ids:[]};
    let draws=0;
    const redrawArt=()=>draws++,lotFor=()=>null,rankOf=()=>0;
    ${cache}
    return ids=>{m.ids=ids;refreshScenery();return draws};
  `)();
  assert.equal(draw([]),1);
  assert.equal(draw([]),1);
  assert.equal(draw([129]),2);
  assert.equal(draw([129]),2);
  assert.equal(draw([]),3);
  assert.equal(draw([]),3);
});

// Exercise the game's actual data functions with storage confined to a test map.
function setup() {
  const values = new Map();
  const writes = [];
  const db = {
    getItem(k) { return values.get(k) ?? null; },
    setItem(k,v) { writes.push(k); values.set(k,v); },
  };
  const logic = ui.slice(ui.indexOf("// logbook"),ui.indexOf("// ui\n"));
  const saves = ui.slice(ui.indexOf("let persistent="),ui.indexOf("function say("));
  const model = new Function("localStorage", "key", read("tideways/economy.js") + `
    const matchMedia=()=>({matches:false}),showcase=false,practice=false;
    const playTitles=["A","B","C","D","E"];
    const speed=()=>{},say=()=>{},favourites={},switchTo=()=>{};
    ${logic}
    ${saves}
    return {startTown,base,makeBook,openBook,readTown,bookWrite,restoreTown,
      recent:()=>recentIsland(journeys())?.i,
      run:(state,active)=>{s=state;playing=active;save()},
      blocked:()=>protectedSlots.has(0)}
  `)(db,prefix);
  return {...model,writes,set:(k,v)=>values.set(prefix+k,v),get:k=>db.getItem(prefix+k)};
}

test("旧版の未操作の鉄道枠は消さず、プレイ済みの島を優先する", () => {
  const x=setup(), initial=JSON.stringify(x.startTown());
  x.set(1,initial); x.set("slot","1");
  assert.equal(x.recent(),undefined);
  x.set(0,JSON.stringify(x.base()));
  assert.equal(x.recent(),0);
  x.set("seen:1","1");
  assert.equal(x.recent(),1);
  assert.equal(x.get(1),initial);
  assert.equal(x.writes.length,0);
});

test("起動時と同じ状態の再描画では保存しない。別タブの変更は保護する", () => {
  const x=setup(), town=x.base();
  x.run(town,false);
  assert.equal(x.writes.length,0);
  x.run(town,true);
  for(let i=0;i<30;i++)x.run(town,true);
  assert.deepEqual(x.writes,[prefix+"0"]);
  const other=JSON.stringify(x.startTown());
  x.set(0,other); town.cash-=100;
  x.run(town,true);
  assert.ok(x.blocked());
  assert.equal(x.get(0),other);
});

test("手動記録と直前の控えを分離し、破損・古い画面からの上書きを拒む", () => {
  const x=setup(), town=x.startTown();
  const manual=JSON.stringify(x.makeBook(1,town));
  assert.equal(x.openBook(manual).state.t,24);
  for(const raw of ["{bad",null,"{}",JSON.stringify({...x.makeBook(1,town),v:2}),
    JSON.stringify(x.makeBook(8,town)), JSON.stringify(x.makeBook(1,{...town,b:{9999:"port"}}))]){
    assert.equal(x.openBook(raw),null);
  }
  assert(x.bookWrite("book:0",null,manual));
  assert(!x.bookWrite("book:0",null,"stale"));
  const prior=JSON.stringify({...town,t:36});
  x.set(1,prior);
  assert(!x.restoreTown(1,town,"stale",null));
  assert(x.restoreTown(1,town,prior,null));
  assert.equal(x.openBook(x.get("prev:1")).state.t,36);
  assert.equal(x.get("book:0"),manual);
  assert.equal(JSON.parse(x.get(1)).t,24);
  x.set("prev:1","bad");
  assert(!x.restoreTown(1,{...town,t:48},x.get(1),"bad"));
  assert.equal(x.get("prev:1"),"bad");
  assert.equal(JSON.parse(x.get(1)).t,24);
});
