import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read = name => readFileSync(new URL("../public/tideways/"+name+".js",import.meta.url),"utf8");
const harbour = read("guidance").split("function createHarbour()")[1].split("function startSample()")[0];
const ui = read("islands");
const storage = ui.slice(ui.indexOf("function readTown("),ui.indexOf("function load(n,"));
const {base,inspect,place,tick,readTown,createHarbour,signPort,requestRelief,openStory,localPlan} =
 new Function(read("economy")+"\nfunction createHarbour()"+harbour+"\n"+storage+
 "\nreturn {base,inspect,place,tick,readTown,createHarbour,signPort,requestRelief,openStory,localPlan}")();

function fishery(homes=true){
 const s=base();
 for(const [k,i] of [["port",129],["boat",150],["can",108]])assert(place(s,k,i));
 if(homes){assert(place(s,"road",130));assert(place(s,"home",109))}
 return s;
}
function pass(s,n){for(let j=0;j<n;j++)assert(tick(s))}
const roundTrip=s=>readTown(JSON.stringify(s));

test("地図の5名所は接続済みの2区画以内だけ。下見・道路の遮断・復旧で褒賞を増やさない",()=>{
 const a=base();
 assert(!signPort(a,0));
 assert.deepEqual(inspect(a).places.list,[]);
 const s=createHarbour();
 assert(place(s,"mine",155));assert(place(s,"lab",199));
 const orig=structuredClone(s),m=inspect(s);
 assert.deepEqual(m.places.list.map(z=>z.p),[0,1,2,3,4]);
 assert.deepEqual(s,orig);
 for(const {i,j,p} of m.places.list){
  assert.equal(m.places.atLot[i],p);
  assert(m.connected.has(i)&&m.connected.has(j));
  assert(Math.abs(i%21-j%21)+Math.abs(Math.floor(i/21)-Math.floor(j/21))<=2);
 }
 const x=fishery();
 delete x.b[108];assert(place(x,"can",131));
 assert.equal(inspect(x).places.list.length,0);
 delete x.b[131];assert(place(x,"can",108));
 const before=structuredClone(x);
 for(let j=0;j<7;j++){
  delete x.b[129];assert.equal(inspect(x).places.list.length,0);
  x.b[129]="port";assert.equal(inspect(x).places.list.length,1);
 }
 assert.deepEqual(x,before);
});

test("姉妹港は1か国。名所による条件、月の費用、提携交代、解消、未接続中の停止",()=>{
 const s=fishery(),normal=inspect(s);
 for(const k of [-1,3,1.5])assert(!signPort(s,k));
 assert(signPort(s,0));const x=inspect(s);
 assert.equal(x.price[0],normal.price[0]+9);
 assert.equal(x.slots,normal.slots-1);
 assert(x.net>normal.net);
 assert(!signPort(s,0));pass(s,2);
 assert(signPort(s,1));assert.equal(s.pact.trust,0);
 let y=inspect(s),standalone=inspect({...s,pact:null});
 assert.equal(y.net,standalone.net-18);
 assert.equal(y.slots,standalone.slots);
 assert.equal(y.power,standalone.power+54);
 delete s.b[108];let lost=inspect(s);
 assert(!lost.partner);assert.equal(lost.net,inspect({...s,pact:null}).net);
 pass(s,2);assert.equal(s.pact.trust,0);
 s.b[108]="can";assert(inspect(s).partner);
 assert(signPort(s,2));assert.equal(inspect(s).partner.eco,-4);
 assert(signPort(s,-1));assert(!s.pact);
 assert(!signPort(s,-1));
 const h=createHarbour();
 assert(signPort(h,2));assert.equal(inspect(h).partner.eco,-2);
 assert(place(h,"mine",155));assert(signPort(h,1));assert.equal(inspect(h).partner.fee,9);
});

test("台風を挽回。護衛と復旧の違い、塩害、3か月、信頼の再充填。二重出動なし",()=>{
 const s=fishery();assert(signPort(s,0));
 pass(s,5);s.eco=65;assert(!requestRelief(s,0));s.eco=95;
 pass(s,2);const old=structuredClone(s),storm=inspect(s);
 assert(storm.rough);assert.equal(s.pact.trust,6);
 const support=roundTrip(s);
 assert(!requestRelief(s,8));assert(requestRelief(s,0));
 assert(!requestRelief(s,1));assert(!requestRelief(s,1,storm));
 const next=inspect(s);
 assert.equal(next.slots,storm.slots+3);assert(next.net>storm.net);
 assert(requestRelief(support,1));const help=inspect(support);
 assert.equal(help.power,storm.power+64);assert.equal(help.labor,storm.labor+40);
 assert.equal(help.slots,storm.slots);
 pass(s,1);pass(old,1);
 assert.equal(s.cash-old.cash,next.net-storm.net);
 assert.equal(old.wear[129]-s.wear[129],20);
 assert.deepEqual(roundTrip(s),s);
 pass(s,2);assert.equal(s.pact.left,0);assert.equal(s.pact.team,-1);
 pass(s,5);assert.equal(s.pact.trust,5);assert(!requestRelief(s,0));
 pass(s,1);assert.equal(s.pact.trust,6);assert(signPort(s,1));assert(!requestRelief(s,0));
});

test("住民主催は無償。無人・手動・条件不足・永続事業では勝手に開催しない",()=>{
 const a=fishery(),b=fishery(false),c=fishery(),d=fishery();
 for(const x of [a,b,c,d])pass(x,3);
 c.city.selfRun=false;
 assert.equal(localPlan(a,inspect(a),a.city.episode),0);
 const before=a.cash;
 assert(!a.city.episode.progress);assert(!inspect(a).partner);assert.equal(a.cash,before);
 delete d.b[108];
 for(const x of [a,b,c,d])pass(x,6);
 assert(a.city.episode.hosted);
 assert.equal(a.cash,c.cash);assert.equal(a.city.episode.out,0);
 for(const x of [b,c,d])assert.equal(x.city.episode.out,2);
 pass(a,15);assert.equal(a.city.episode.n,8);assert.equal(localPlan(a,inspect(a),a.city.episode),-1);
 pass(a,12);assert.equal(a.city.episode.out,2);assert(!a.city.landmarks);
});

test("別案が成功したら次の開催を住民に引継ぐ。失敗した案と二重に計上しない",()=>{
 const s=fishery();pass(s,5);s.policy=1;
 const episode=s.city.episode,cash=s.cash;
 assert.equal(episode.progress,2);
 assert(openStory(s,episode.id,1));assert.equal(s.cash,cash-25);
 assert(!openStory(s,episode.id,0));assert.equal(episode.progress,undefined);
 const fail=roundTrip(s);fail.policy=0;pass(fail,4);
 assert.equal(fail.city.episode.out,2);assert(!fail.city.traditions);
 pass(s,4);assert.equal(episode.out,1);assert.equal(s.city.traditions[0],1);
 const town=roundTrip(s);let repeated=false;
 for(let j=0;j<100;j++){
  assert(tick(town));const e=town.city.episode;
  if(e?.n===0&&e.part===2&&e.hosted){assert.equal(e.out,1);repeated=true;break}
 }
 assert(repeated);
});

test("旧記録に新規項目不要。無効な信頼・救援・履歴のある保存枠は保護",()=>{
 const s=fishery();
 assert.deepEqual(roundTrip(s),s);pass(s,3);
 assert.deepEqual(roundTrip(s),s);
 assert(signPort(s,1));assert.deepEqual(roundTrip(s),s);
 for(const bad of [{trust:-1},{trust:7},{k:3},{k:"1"},{left:2},{team:0},{team:1,left:4},{team:1,left:3,trust:6}]){
  assert.equal(roundTrip({...s,pact:{...s.pact,...bad}}),null)
 }
 s.city.traditions={9:1};assert.equal(roundTrip(s),null)
});

test("全名所と姉妹港で300年。毎年救援を使い、台帳とセーブ容量が増え続けない",()=>{
 const s=createHarbour();assert(place(s,"mine",155));assert(place(s,"lab",199));
 assert(signPort(s,1));let count=0;
 for(let i=0;i<3600;i++){
  const m=inspect(s);
  if(m.rough&&requestRelief(s,count%2,m))count++;
  assert(tick(s));assert(s.eco>=18&&s.eco<=100);
  assert(s.cash>=0&&s.cash<12000);assert(s.pact.trust<=6);
  if(i%120===119){
   assert(s.city.trail.length<=16&&s.ledger.length<=48);
   assert(Buffer.byteLength(JSON.stringify(s))<20000);
   assert.deepEqual(roundTrip(s),s);
  }
 }
 assert.equal(count,300);
});
