import {test} from "node:test";
import assert from "node:assert/strict";
import M from "../public/town.js";
function clear(s){
  if(s.ev) M.decide(s,M.choices(s).find(c=>!c.need).i);
  if(s.bad) M.recover(s);
}
function island(){
  const s=M.example(3);
  while(s.t<168){clear(s);M.tick(s)}
  clear(s);
  s.cash=30000;
  for(const j of M.ids)if(!s.board[j])assert.ok(M.build(s,"road",j).ok);
  s.cash=14000;
  return s;
}
test("15年目の満島・旧セーブから全地区を開き、道路を保存",()=>{
  let s=island();
  delete s.civic;
  s=M.restore(JSON.stringify(s));
  assert.equal(M.land(s).length,125);
  for(const [i,d] of M.districts.entries()){
    assert.ok(!M.build(s,"road",d.sites[0]).ok);
    const start=s.cash;
    assert.ok(M.invest(s,i));
    assert.ok(!M.invest(s,4));
    assert.equal(s.cash,start-d.cost);
    for(let j=0;j<d.months;j++){
      assert.ok(!M.available(s,d.sites[0]));
      M.tick(s);clear(s);
      s=M.restore(JSON.stringify(s));assert.ok(s);
    }
    assert.ok(!M.invest(s,i));
    for(const id of d.sites)assert.ok(M.build(s,"road",id).ok);
  }
  assert.equal(M.restore(JSON.stringify(s)).board.filter(Boolean).length,153);
});
test("暮らしの3年計画を繰り返して運営",()=>{
  let s=island();
  for(const i of [4,5,6,4]){
    assert.ok(M.invest(s,i));
    for(let j=0;j<36;j++){
      M.tick(s);clear(s);
      s=M.restore(JSON.stringify(s));assert.ok(s);
    }
    assert.equal(s.civic.job,-1);
  }
  assert.equal(s.civic.rounds,4);
});
test("余剰金の境界と還元額",()=>{
  const s=island();
  for(const [excess,refund] of [[-1,0],[3000,270],[4000,520]]){
    s.cash=4400+2*s.pop+excess;
    assert.equal(M.inspect(s).refund,refund);
  }
});
