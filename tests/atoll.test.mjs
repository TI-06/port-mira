import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = file => readFileSync(new URL("../public/tideways/" + file, import.meta.url), "utf8");
const harbour = read("guidance.js").split("function createHarbour()")[1].split("function startSample()")[0];
const { base, startTown, createHarbour, newReef, buildReef, reefWork, reefLinks, reefCount,
  reefSchedule, validReef, inspect, tick, terms, plots, place } = new Function(
    read("economy.js") + "\nfunction createHarbour()" + harbour +
    "\nreturn {base,startTown,createHarbour,newReef,buildReef,reefWork,reefLinks,reefCount,reefSchedule,validReef,inspect,tick,terms,plots,place}"
  )();
const sum = values => values.reduce((n, v) => n + reefCount(v), 0);
const placeAt = (s, i, k) => assert.equal(buildReef(s, "place", i, k), true);

test("沖合は貿易港から。下見も無効な操作も記録を変更せず、未開発なら従来の収支を保つ", () => {
  const empty = base();
  assert.equal(reefWork(empty, "place", 0, 0), null);
  const s = createHarbour(), save = JSON.stringify(s);
  const before = inspect(s), plan = reefWork(s, "place", 1, 0);
  assert.equal(plan.cost, 760);
  assert.equal(plan.next.t, s.t);
  assert.equal(inspect({...s,reef:newReef()}).net, before.net);
  assert.equal(before.reef, null);
  const poor = {...s, cash: 759};
  assert(!buildReef(poor, "place", 1, 0));
  assert(!poor.reef);
  for (const [a,b,c] of [["flag",0],["place",6,0],["move",1,3],["place",0,4],["place",2,1.5]]) {
    assert(!buildReef(s,a,b,c));
  }
  assert.equal(JSON.stringify(s),save);
  const bad = newReef();
  bad.gold[0] = 1;
  assert(!validReef(bad));
  placeAt(s,1,0);
  assert.deepEqual(s,plan.next);
  assert.equal(s.t,plan.next.t);
  assert.equal(reefWork(s,"place",1,-1).cost,-304);
  placeAt(s,1,-1);
  assert.equal(s.cash,JSON.parse(save).cash-456);
  const age = s.reef.age;
  assert(tick(s));
  assert.equal(s.reef.age,age);
});

test("AとFも隣接。重複する組合せは1回分。入替の下見と実際の費用が一致", () => {
  const s = createHarbour(), before = inspect(s);
  placeAt(s,0,0); placeAt(s,5,1); placeAt(s,1,1);
  const m = inspect(s);
  assert.deepEqual([...m.reef.links],[0]);
  assert.equal(m.reef.fee,43);
  assert.equal(m.need-before.need,26);
  assert.equal(m.city.fare-before.city.fare,5);
  s.rp=40;
  const plan=reefWork(s,"move",0,3);
  assert.equal(plan.points,40);
  assert.equal(plan.cost,0);
  assert.equal(inspect(plan.next).reef.links.size,0);
  assert(buildReef(s,"move",0,3));
  assert.equal(s.rp,0);
  assert.equal(s.cash,plan.next.cash);
  const cash=s.cash;
  assert(buildReef(s,"move",3,1));
  assert.equal(s.cash,cash-120);
  assert.deepEqual(s.reef.sites,[-1,0,-1,1,-1,1]);
  assert(!buildReef(s,"move",5,3));
});

test("寄港を翌月に繰り越し、達成後の進捗は満了で止まる。旗艦の効果は選択した1隻だけ", () => {
  let s = createHarbour();
  for(let k=0;k<4;k++)placeAt(s,k,k);
  s.focus=1;
  for(let i=0;i<5;i++)assert(tick(s));
  assert.deepEqual(s.reef.hits,[5,5]);
  assert.equal(s.reef.flag,-1);
  s=JSON.parse(JSON.stringify(s));
  assert(validReef(s.reef));
  assert(tick(s));
  assert.deepEqual(s.reef.stamps,[1,2,0,0,0,0]);
  assert.equal(s.reef.flag,0);
  const m=inspect(s);
  assert(buildReef(s,"flag",1));
  const after=inspect(s);
  assert.equal(after.slots,m.slots+2);
  assert.equal(after.city.demand,m.city.demand-5);
  for(let i=0;i<17;i++)assert(tick(s));
  assert.deepEqual(s.reef.hits,[6,6]);
  assert.deepEqual(s.reef.last,[]);
  assert(tick(s));
  assert.equal(s.reef.age,24);
  assert.deepEqual(s.reef.hits,[0,0]);
  assert.deepEqual(reefSchedule(s.reef).map(x=>x.pair),[2,3]);
});

test("2隻の組合せに重複なし。18期で各船が全6条件を1度ずつ巡る", () => {
  const r = newReef();
  for(let cycle=0;cycle<90;cycle++){
    const seen=new Set();
    for(let round=0;round<18;round++){
      const [a,b]=reefSchedule(r,cycle*18+round);
      assert.notEqual(a.pair,b.pair);
      for(const v of [a,b]){
        assert.equal(v.master,cycle>0);
        seen.add(v.pair*6+v.goal);
      }
    }
    assert.equal(seen.size,36);
  }
});

test("陸地が全て埋まっていても開発でき、地上の建設場所を変えない", () => {
  const s = startTown(); s.cash=100000;
  for(const i of plots)if(!s.b[i])assert(place(s,"road",i));
  const saved=structuredClone(s.b);
  for(let i=0;i<6;i++)placeAt(s,i,i%4);
  assert.equal(inspect(s).reef.count,6);
  assert.equal(Object.keys(saved).length,195);
  assert.deepEqual(s.b,saved);
});

test("白浜で寄港に合わせて入替・出荷。735か月以降の獲得と全36種の金印、保存量を検証", () => {
  const s=createHarbour();
  let later=0;
  for(let month=1;month<=2369;month++){
    if((month-1)%24===0){
      const pair=reefSchedule(s.reef||newReef());
      const shape=pair.flatMap(p=>reefLinks[p.pair].ends);
      for(let i=0;i<4;i++){
        const sites=(s.reef||newReef()).sites;
        if(sites[i]===shape[i])continue;
        const pos=sites.indexOf(shape[i],i+1);
        if(pos>=0)assert(buildReef(s,"move",pos,i));
        else placeAt(s,i,shape[i]);
      }
      s.focus=pair.some(p=>p.goal===1)?1:2;
      if(s.reef.stamps[1]&&s.reef.flag!==1)assert(buildReef(s,"flag",1));
    }
    if(s.focus===1&&!s.deal&&inspect(s).made[1]>=6)s.deal=terms(s,1);
    assert(tick(s));
    assert(validReef(s.reef));
    if(month<=432)assert.equal(sum(s.reef.gold),0);
    if(month>735&&s.reef.last.length)later++;
    assert(s.cash>=0&&s.cash<=15000);
    assert(s.eco>=18&&s.eco<=100);
  }
  assert(later>0);
  assert.equal(sum(s.reef.stamps),36);
  assert.equal(sum(s.reef.gold),36);
  assert(Buffer.byteLength(JSON.stringify(s.reef))<300);
  assert(Buffer.byteLength(JSON.stringify(s))<24000);
});

test("地元での雇用がなければ、宿とサンゴ園だけで寄港収入を得られない", () => {
  const s=base();
  s.cash=5000;
  const i=plots.find(i=>place(s,"port",i));
  assert(i!==undefined);
  placeAt(s,0,0);
  placeAt(s,1,1);
  for(let month=0;month<12;month++){
    const m=inspect(s);
    assert.equal(m.market.locals,0);
    assert.equal(m.reef.bonus,0);
    assert(tick(s,m));
  }
  assert.deepEqual(s.reef.hits,[0,0]);
  assert.equal(s.reef.flag,-1);
});

test("2巡目の金印には両船の同時寄港が必要。達成回数を超えても単独では受け取れない", () => {
  const s=createHarbour();
  for(let i=0;i<4;i++)placeAt(s,i,i);
  s.reef.age=432;
  const [a,b]=reefSchedule(s.reef);
  for(const p of [a,b])s.reef.stamps[p.pair]=1<<p.goal;
  s.reef.hits=[6,6];
  s.reef.flag=a.pair;
  const pair=reefLinks[a.pair].ends;
  s.reef.sites=[...pair,-1,-1,-1,-1];
  for(let i=0;i<9;i++)assert(tick(s));
  assert.equal(s.reef.together,0);
  assert.equal(sum(s.reef.gold),0);
});

test("船団の招待は未獲得の条件に限定。予約しても今の2隻、成績、月は変わらない", () => {
  const s=createHarbour();
  placeAt(s,0,1);placeAt(s,1,3);
  assert(!reefWork(s,"invite",5,4));
  const r=s.reef;
  r.age=735;
  r.stamps=[63,63,63,63,63,47];
  r.gold=[7,0,0,0,0,0];
  const now=reefSchedule(r),later=reefSchedule(r,31);
  for(const item of [...now,...later])assert(!reefWork(s,"invite",item.pair,item.goal));
  assert(!reefWork(s,"invite",0,2));
  const before=structuredClone(s);
  const plan=reefWork(s,"invite",5,4);
  assert(plan.ok);
  assert.deepEqual(before,s);
  assert(!buildReef({...s,cash:599},"invite",5,4));
  assert(buildReef(s,"invite",5,4));
  assert.equal(s.cash,before.cash-600);
  assert.equal(s.t,before.t);
  assert.deepEqual(reefSchedule(s.reef),now);
  assert.deepEqual(s.reef.stamps,before.reef.stamps);
  assert(!buildReef(s,"invite",1,4));
  const saved=JSON.parse(JSON.stringify(s));
  assert(validReef(saved.reef));
  assert(!validReef({...saved.reef,booking:[31,2,5,4]}));
  for(let i=0;i<9;i++)assert(tick(saved));
  assert.equal(saved.reef.age,744);
  const ships=reefSchedule(saved.reef);
  assert(ships.some(p=>p.pair===5&&p.goal===4));
  assert.notEqual(ships[0].pair,ships[1].pair);
  assert(!buildReef(saved,"invite",1,4));
  const target=state=>inspect(state).reef.calls.find(p=>p.pair===5);
  assert(!target(saved).ready);
  // The invitation alone cannot satisfy the 95 spare-power requirement.
  placeAt(saved,2,2);
  assert(target(saved).ready);
  for(let i=0;i<24;i++)assert(tick(saved));
  assert.deepEqual(reefSchedule(saved.reef),reefSchedule({...saved.reef,booking:undefined}));
  assert(saved.reef.stamps[5]&16);
  assert(validReef(saved.reef));
});
