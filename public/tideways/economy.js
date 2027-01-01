"use strict";

// ways
// 岸壁までの実際の経路。路線の途中を撤去すると開通時のルートを再建するまで運休。
const lineKinds=['boat','mine','inn'], lineNames=['漁場線','山麓線','白浜線'], inks=['#008491','#cc6331','#8463ad'];
const harbours=[
 {name:'潮見島',cargo:[4,0],desc:'海藻の苗を持ち帰り、海の豊かさが10回復。',return:'藻場の再生',cash:94},
 {name:'灯ノ瀬島',cargo:[0,4],desc:'精製した蓄電材を受け取る。次の4か月は電力＋30。',return:'蓄電材',cash:86},
 {name:'星見島',cargo:[3,3],desc:'島の灯台を共同修復。研究＋6点。初回から台風の減便を1枠軽減。',return:'レンズ技術',cash:175}
];
const bills=[
 {name:'港の第二岸壁',group:'流通',goal:10,condition:'加工品とガラスを合計10箱輸出',effect:'毎月の船便＋2。海の回復は毎月1低下。',cost:180},
 {name:'海の国立公園',group:'環境',goal:5,condition:'漁獲を2箱以内、海を85％以上にした月が5回',effect:'海が毎月2回復。観光単価＋4万円。',cost:150},
 {name:'空と海の研究院',group:'科学',goal:9,condition:'月々の研究で9点獲得',effect:'研究＋2点／月。風車1基ごとに電力＋12。',cost:200}
];
const caucus=['港湾組合','沿岸漁協','商店連合'],voteReq=['輸送の混雑ゼロ または 鉱工品2箱以上を輸出','海80％以上 かつ 漁獲3箱以内','観光客3組以上 または 月の経常黒字40万円以上'];
const seedWays=()=>({lines:[],railTrips:0,traffic:0,service:-1,mode:0,stock:[0,0],seaTrip:null,deliveries:[0,0,0],battery:0,pledge:null,built:[],referendum:null,trust:0,left:0,first:null,memo:[],age:0,festival:false,discover:[],peak:0});
function notice(s,body){
 log(s,body);let w=s.ways;w.memo.unshift([s.t,body]);w.memo.length=Math.min(w.memo.length,24)
}
const seasonStorm=t=>t%12===7;
function pathTo(i,parent){
 let path=[i];while(parent[i]!=null){i=parent[i];path.push(i)}return path
}
function lineOpen(s,l){
 return s.b[l.i]===lineKinds[l.k]&&s.b[l.path.at(-1)]==='port'&&l.path.slice(1,-1).every(i=>s.b[i]==='road')
}
function priceLine(s,rail){
 const used=new Set(s.ways.lines.flatMap(l=>l.path.slice(1,-1)));
 return 88+rail.path.slice(1,-1).filter(i=>!used.has(i)).length*15;
}
function optionsRail(s,m){
 return lineKinds.flatMap((k,sector)=>m.a[k].filter(i=>!s.ways.lines.some(l=>l.i===i)).map(i=>{
 let path=pathTo(i,m.parent),l={i,k:sector,path};l.cost=priceLine(s,l);return l
 })).filter(l=>l.path.length>=3)
}
function openLine(s,i){
 let l=optionsRail(s,inspect(s)).find(l=>l.i===i);if(!l||l.cost>s.cash)return false;
 s.ways.lines.push(l);s.cash-=l.cost;notice(s,lineNames[l.k]+'が開通。'+coord(i)+' から '+coord(l.path.at(-1))+' へ直通。');return true
}
function freightPlan(s,m,available,after){
 // 「余りから」の時は通常便の積み込み後にだけ実行。
 let out=[0,0],w=s.ways;
 if(!m||!w||w.seaTrip||w.service<0||Number(after)!==w.mode)return out;
 const needed=harbours[w.service].cargo;
 let cap=2;
 for(let k of [0,1]){
  out[k]=Math.min(cap,available[k],Math.max(0,needed[k]-w.stock[k]));cap-=out[k]
 }
 return out
}
function sail(s,k){
 const w=s.ways;if(!Number.isInteger(k)||k< -1||k>2||k===2&&!(w.deliveries[0]&&w.deliveries[1])||!Object.values(s.b).includes('port'))return false;
 w.service=k;notice(s,k<0?'次の積み込みを休止しました。':harbours[k].name+'への定期便を設定しました。');return true
}
function resolveTraffic(s,groups,parent,ship,pack,flights,catchN,isLow,tech,city,craft){
 const w=s.ways,board=s.b,load={},served={},vehicles=[],active=w.lines.filter(l=>lineOpen(s,l)),onRail=new Set(active.map(l=>l.i));
 let jams=0,rides=0;
 for(let k=0;k<3;k++){
  let left=ship[k]+(pack[k]||0)-(k===2?flights:0);
  const origins=groups[lineKinds[k]].slice().sort((i,j)=>Number(onRail.has(j))-Number(onRail.has(i))||pathTo(i,parent).length-pathTo(j,parent).length);
  if(k===2)origins.push(...groups.tower,...Object.keys(city.visits).map(Number));
  for(let i of origins){
   if(!left)break;
   let supply;
   if(k===0)supply=(lotFor(s,i)?.form===2?2:0)+(fish.includes(i)?4:2)+(weather(s.t)[0]==='豊漁'?1:0);
   if(k===1)supply=lotFor(s,i)?.form===2?5:3;
   if(k===2)supply=ownVisitors(s,i,craft,city.green);
   let n=Math.min(left,supply);left-=n;served[i]=n;
   if(onRail.has(i)){rides+=n;continue}
   let route=pathTo(i,parent).slice(1,-1);
   for(let u=0;u<n;u++){
    if(route.some(j=>load[j]>=(lotFor(s,j)?.form===2?6:3)))jams++;
    for(let j of route)load[j]=(load[j]||0)+1
   }
   if(n&&route.length)vehicles.push([...route,parent[route.at(-1)]]);
  }
 }
 const busy=Object.keys(load).map(Number).filter(i=>load[i]>(lotFor(s,i)?.form===2?6:3));
 const toll=rides*8, cost=jams*11+w.lines.length*4;
 return {vehicles,active,served,load,jams,busy,rides,cost,toll,net:toll-cost}
}
function assembly(s,m){
 let catchAll=m.ship[0]+m.pack[0], refined=Math.min(m.fine[0],m.ship[0])+Math.min(m.fine[1],m.ship[1]);
 return {votes:[!m.transit.jams||m.ship[1]>=2, s.eco>=80&&catchAll<=3,m.ship[2]>=3||m.rate>=40],
  progress:[refined,Number(catchAll<=2&&s.eco>=85),m.rp]}
}
function runFor(s,k){
 let bill=bills[k],w=s.ways;
 if(!bill||w.pledge||s.cash<bill.cost||w.built.includes(k)||!Object.values(s.b).includes('port'))return false;
 s.cash-=bill.cost;
 w.pledge={k,left:6,votes:[0,0,0],progress:0};
 notice(s,bill.name+'を公約に掲げました。半年後に議会が採決します。');return true
}
function report(s,m){
 return {cash:s.cash,debt:s.debt,eco:s.eco,support:m.support,rail:s.ways.railTrips,jams:s.ways.traffic,trips:total(s.ways.deliveries),bills:s.ways.built.length,tech:s.tech.length}
}
function waysMonth(s,m){
 let w=s.ways;w.age++;w.railTrips+=m.transit.rides;w.traffic+=m.transit.jams;
 w.peak=Math.max(w.peak,m.sum);
 if(w.battery)w.battery--;
 if(w.left>0&&!--w.left)w.trust=0;
 if(w.seaTrip){
  if(!m.rough||w.deliveries[2]){
   let k=w.seaTrip.k,h=harbours[k];w.deliveries[k]++;w.seaTrip=null;
   if(k===0)s.eco=Math.min(100,s.eco+10);
   if(k===1)w.battery=4;
   if(k===2)s.rp=Math.min(999,s.rp+6);
   notice(s,h.name+'から帰港。'+h.return+'と'+h.cash+'万円を受け取りました。');
   if(k<2&&w.deliveries[k]===1&&w.deliveries[1-k])notice(s,'二島との交易が成立。星見島への共同航路が開きました。');
  }else notice(s,'台風で連絡船が避難。次の穏やかな月に帰港します。')
 }else if(w.service>=0){
  let h=harbours[w.service];
  w.stock=w.stock.map((v,k)=>v+m.pack[k]);
  if(h.cargo.every((v,k)=>w.stock[k]>=v)){
   if(!m.rough||w.deliveries[2]){
    w.stock=w.stock.map((v,k)=>v-h.cargo[k]);w.seaTrip={k:w.service};
    notice(s,h.name+'へ出港しました。翌月に帰港予定です。')
   }else notice(s,'台風のため定期便は港で待機中。積み荷は残ります。')
  }
 }
 let p=w.pledge;
 if(p){
  let a=assembly({...s,eco:m.oceanBefore},m);p.progress+=a.progress[p.k];
  for(let j of [0,1,2])p.votes[j]+=Number(a.votes[j]);
  if(!--p.left){
   let seats=p.votes.filter(n=>n>=4).length,h=bills[p.k],pass=seats>=2&&p.progress>=h.goal;
   if(pass)w.built.push(p.k);w.trust=pass?6:-8;w.left=6;
   w.referendum={...p,pass,seats,t:s.t};
   w.pledge=null;
   notice(s,h.name+'は'+seats+'票で'+(pass?'可決。'+h.effect:'見送り。'+(p.progress<h.goal?'公約未達。':'賛成が過半数に届きません。')+'半年間、支持率−8。'))
  }
 }
 let triggers=[w.railTrips>=12,total(w.deliveries)>=2,w.built.length>=1],idx=[0,2,4];
 triggers.forEach((ok,k)=>{
  if(!ok||w.discover.includes(k))return;
  w.discover.push(k);let j=idx[k],earned=s.tech.includes(j);
  if(!earned)s.tech.push(j);else s.rp=Math.min(999,s.rp+6);
  notice(s,['鉄道輸送12枠','定期便の帰港2回','議案の初可決'][k]+'を達成。'+(earned?'研究＋6点。':'「'+labs[j][0]+'」を実用化しました。'))
 });
 if(!w.festival&&w.deliveries[2]&&w.built.includes(1)){
  w.festival=true;
  notice(s,'星渡りの夜。星見島から公園に灯りの船が集まりました。地図の「夜景」でいつでも眺められます。')
 }
 if(s.t%12===5)notice(s,'8月に台風が接近する予報です。定期便の備蓄や航路を確認できます。');
 if(w.age===12){w.first=report(s,inspect(s));notice(s,'1年目の成績を保存しました。島の切替から、ほかの港町と比較できます。')}
}

// model
const N=21, coords=Array.from({length:N*N},(_,i)=>i), X=i=>i%N, Y=i=>Math.floor(i/N), at=(x,y)=>y*N+x, adj=i=>[i-1,i+1,i-N,i+N], dist=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j)), near=(a,i,r)=>a.some(j=>dist(i,j)<=r),clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),rnd=i=>{let v=Math.sin(i*75.73+43)*83718.231;return v-Math.floor(v)};
const isLand=i=>{
let x=X(i)-10,y=Y(i)-10;
return x*x/81+y*y/64+0.07*Math.sin(x*1.35+y*.78)+0.06*Math.cos(y*1.85-x*.2)<1 && !(x>=2&&x<=5&&y>=4+Math.abs(x-4)*.78) && !(x<=-6&&y<0&&y>=-2);
};
const land=coords.filter(isLand).sort((a,b)=>X(a)+Y(a)-X(b)-Y(b)),coast=i=>adj(i).some(j=>!isLand(j)),rocks=[[5,7],[6,7],[5,8],[7,6],[6,6],[7,5],[8,5],[8,6],[13,6],[14,6],[14,7],[13,5],[8,12],[7,12]].map(([x,y])=>at(x,y)),sand=land.filter(i=>coast(i)&&((X(i)>13&&Y(i)>8)||(Y(i)>=15&&X(i)<=8))),fish=land.filter(i=>coast(i)&&((X(i)<7&&Y(i)>=7&&Y(i)<=14)||(X(i)>7&&Y(i)<5))),quartz=land.filter(i=>!rocks.includes(i)&&near(rocks,i,1)),plots=land.filter(i=>!rocks.includes(i));
const defs={
 port:['貿易港',390,7,0,0,'海岸に建設。最初の港は船便4枠、応援52人、電力40を供給。1年後から島外の働き手と利益を分けます。増港は船便＋2。'],
 road:['道路',8,0,0,0,'港から縦横につなぎます。タップで1区画、なぞると連続で敷設できます。'],
 home:['住宅街',160,5,0,3,'働き手＋48。2区画以内に森の公園があればさらに＋12。住民が働くと商店が育ちます。'],
 wind:['風車',190,5,0,0,'海沿いなら電力＋42、内陸は＋26。技術で供給量を増やせます。'],
 park:['森の公園',115,4,2,0,'2区画以内の宿と住宅を支援。島の支持も上がります。'],
 boat:['漁港',130,4,10,4,'海沿いで毎月2箱、魚影のある好漁場は4箱。乱獲で漁獲量が下がります。'],
 can:['加工場',225,8,16,9,'鮮魚を月3箱まで加工。1箱の単価＋14万円。漁港と同じ道路網に接続します。'],
 mine:['採石場',150,6,12,5,'山沿いの石英を毎月3箱採掘。近くの宿に騒音が届きます。'],
 kiln:['ガラス工房',290,10,22,19,'石英を月3箱までガラスに加工。単価＋29万円。近くの宿には煙害が出ます。'],
 inn:['海辺の宿',245,9,14,7,'基本1組。砂浜なら＋2組。公園が近いと＋1組。工房・採石場が3区画以内にあると−2組。'],
 lab:['研究棟',350,12,10,7,'毎月の研究点＋2。輸出や観光がなくても研究を進められます。'],
 pier:['桟橋',310,8,4,3,'海沿いに建てると船便＋3枠。通常枠は最大16枠。技術「浮き桟橋」が必要。'],
 tower:['海洋博物館',1450,21,10,12,'島に1つ。観光需要＋4、来客＋3組。島でガラスを加工すると観光単価＋8万円。技術「海洋文化」が必要。']
};
const labs=[
 ['浮き桟橋',12,'桟橋を建設可能に。港を増やさずに船便を3枠追加できます。'],
 ['定置網',14,'漁で減る資源を半減。加工場の処理量も3箱から5箱に。'],
 ['電気炉',16,'工房の消費電力を半減。煙害を除去し、ガラス単価＋5万円。採石場の騒音は残ります。'],
 ['島内蓄電網',16,'各風車の電力＋22。荒天で失う船便を1枠に軽減。'],
 ['珊瑚の養殖',19,'海の自然回復量＋1。砂浜の宿は通年で受入数＋1組。'],
 ['海洋文化',32,'海洋博物館を建設可能に。観光とガラス工芸の両立で特別料金を得ます。']
];
const sectors=['水産','鉱工','観光'], names=['ノト港','ソラ連邦','リーフ諸島'], icons=['boat','kiln','inn'], units=['箱','箱','組'];
const reward=['共同養殖','専用貨物船','水上機航路'], special=['漁港の2区画以内に公園があれば、毎月2箱までは海を消耗しません。','港の3区画以内にガラス工房を置いてガラスを生産すると、船便が毎月2枠増えます。','砂浜の宿から2区画以内に公園があると、月2組まで船便を使わずに運べます。台風時は欠航します。'];
const policies=[
 ['自由交易','規制なし。輸出と観光の配分は港で決められます。'],
 ['海の保護区','島全体で漁を月2箱に制限。海の回復＋3、観光単価＋5万円。'],
 ['輸出特区','水産・鉱工の単価＋6万円。観光需要−2組、支持−10。'],
 ['近隣国と送電協定','毎月16万円で電力＋65。海底ケーブルの荷役に船便1枠を使います。']
];
const fmt=v=>v.toLocaleString('ja-JP'), sign=v=>(v>0?'+':'')+fmt(v), month=t=>Math.floor(t/12)+1+'年目 '+(t%12+1)+'月', coord=i=>String.fromCharCode(64+X(i))+Y(i);
const base=()=>({ways:seedWays(),t:0,b:{},wear:{},cash:2350,eco:95,auto:true,policy:0,focus:-1,tech:[],rp:0,sent:[0,0,0],wins:[0,0,0],rep:[0,0,0],deal:null,news:[],debt:0,last:null,ledger:[],awards:[],until:0});
function startTown(){
 const s=base();s.t=24;s.cash=1500;
 function put(x,y,k='road'){s.b[at(x,y)]=k}
 put(11,16,'port');for(let y=10;y<16;y++)put(11,y);
 for(let x=5;x<11;x++)put(x,11);put(5,10);for(let x=12;x<=16;x++)put(x,12);
 put(5,9,'boat');put(9,12,'mine');put(14,13,'inn');put(10,14,'home');put(12,15,'wind');
 return s;
}
function allowed(k,i,s){
 if(!isLand(i))return '海の上には建設できません';
 if(rocks.includes(i)) return 'ここは岩山です。麓の石英を利用できます';
 if(s.b[i])return '建設済みです';
 if(['port','boat','pier'].includes(k)&&!coast(i))return '海に面した区画を選んでください';
 if(k==='mine'&&!quartz.includes(i))return '山沿いの石英を選んでください';
 if(k==='pier'&&!s.tech.includes(0))return '「研究」で浮き桟橋を解放してください';
 if(k==='tower'&&!s.tech.includes(5))return '「研究」で海洋文化を解放してください';
 if(k==='tower'&&Object.values(s.b).includes('tower'))return '博物館は島に1つです';
 if(s.cash<defs[k][1])return 'あと'+fmt(defs[k][1]-s.cash)+'万円必要です';
 return '';
}
function place(s,k,i){
 if(!defs[k]||!plots.includes(i)||allowed(k,i,s))return false;
 s.b[i]=k;s.cash-=defs[k][1];return true
}
function log(s,body){s.news.unshift([s.t,body]);s.news.length=Math.min(s.news.length,32)}
const zones=['春','夏','秋','冬'];
function weather(t){
 let mon=t%12,yr=Math.floor(t/12);
 if(seasonStorm(t))return ['台風','海が荒れています。船便と沿岸の備えを確認しましょう'];
 if(mon===5&&yr%2===0)return ['長雨','今月の宿泊需要は2組減少'];
 if(mon===9&&yr%3===0)return ['工芸市','鉱工の単価＋10万円、需要＋3箱'];
 if(mon===3&&yr%3===2)return ['船旅ブーム','観光需要＋4組、単価＋8万円'];
 if(mon===0&&yr%3===1)return ['豊漁','今月は漁港ごとに＋1箱'];
 return [mon<2||mon===11?'冬晴れ':mon<5?'春風':mon<8?'夏空':'秋晴れ','']
}
// Scenic pairs are derived from the port network. One landmark per type, no saved tile ids.
const sights=[
 {name:'潮風の魚市場',host:'can',nearby:'boat',story:0},
 {name:'夕凪の観覧車',host:'park',nearby:'inn',story:1},
 {name:'瑠璃の塔',host:'kiln',nearby:'mine',story:2},
 {name:'風待ちの気球港',host:'lab',nearby:'wind'},
 {name:'花時計広場',host:'home',nearby:'park',story:3}
];
function islandPlaces(a){
 const atLot={},list=[];
 for(let p=0;p<sights.length;p++){
  const {host,nearby}=sights[p];
  for(const i of a[host]){
   const j=a[nearby].find(v=>dist(i,v)<=2);
   if(j===undefined)continue;
   atLot[i]=p;list.push({p,i,j});break
  }
 }
 return {list,atLot}
}

// A sister port needs six months of actual cooperation to send one relief mission.
const sisterPorts=[
 {trade:'共同漁場',sites:[0]},
 {trade:'海底送電線',sites:[2,3]},
 {trade:'大陸周遊便',sites:[1,4]}
];
const reliefTeams=['護衛船団','復旧隊'];
function validPartnership(p){
 return Number.isInteger(p.k)&&p.k>=0&&p.k<sisterPorts.length&&
  Number.isInteger(p.trust)&&p.trust>=0&&p.trust<=6&&Number.isInteger(p.left)&&p.left>=0&&p.left<=3&&
  (p.left?p.trust===0&&(p.team===0||p.team===1):p.team===-1)
}
function sisterTerms(places,k){
 const special=places.list.some(v=>sisterPorts[k].sites.includes(v.p));
 const offer={special,slots:0,eco:0,energy:0,fee:0,fish:0,fare:0,demand:0,rp:0};
 if(k===0)Object.assign(offer,{slots:-1,eco:3,fish:special?9:6});
 if(k===1)Object.assign(offer,{energy:54,rp:2,fee:special?9:18});
 if(k===2)Object.assign(offer,{slots:2,eco:special?-2:-4,fare:5,demand:2});
 return offer
}
function sisterEffects(s,places){
 if(!s.pact||!places.list.length)return null;
 const {k,team}=s.pact,r=sisterTerms(places,k);
 r.crew=0;r.escort=team===0;
 if(r.escort)r.slots+=3;
 if(team===1){r.crew=40;r.energy+=64;r.eco+=4}
 return r
}
function signPort(s,k,m=inspect(s)){
 if(!Number.isInteger(k)||k< -1||k>=sisterPorts.length||k===s.pact?.k)return false;
 if(k===-1){
  if(!s.pact)return false;
  historyLine(s,names[s.pact.k]+'との提携を終了。');delete s.pact;return true
 }
 if(!m.places.list.length)return false;
 s.pact={k,trust:0,left:0,team:-1};
 historyLine(s,names[k]+'と姉妹港に。「'+sisterPorts[k].trade+'」が始まりました。');return true
}
function reliefNeeded(s,m){
 return !!m.partner&&s.pact.trust===6&&(m.rough||m.staff>0||m.fuel>0||m.net<0||s.eco<70||
  m.ship.some((n,k)=>n<Math.min(m.made[k],m.want[k])))
}
function requestRelief(s,team,m=inspect(s)){
 if((team!==0&&team!==1)||!reliefNeeded(s,m)||s.pact.trust!==6)return false;
 Object.assign(s.pact,{team,trust:0,left:3});
 historyLine(s,names[s.pact.k]+'の'+reliefTeams[team]+'が到着。今月から3か月間の応援です。');return true
}
function sisterMonth(s,m){
 if(!m.partner)return;
 const p=s.pact;
 if(p.left){
  if(!--p.left)p.team=-1
 }else p.trust=Math.min(6,p.trust+1)
}

// Residents host a local tradition if the island still meets its real conditions.
// Capital projects (8+) always require a player decision.
function localPlan(s,m,e){
 if(!e||e.n>=8||e.part!==0||!m.city.population||s.city?.selfRun===false)return -1;
 const known=s.city?.traditions?.[e.n];
 if(known===0||known===1)return known;
 const site=m.places.list.find(v=>sights[v.p].story===e.n&&(v.i===e.i||v.j===e.i));
 return site?0:-1
}
function followTradition(s,m,e){
 const choice=localPlan(s,m,e);
 if(choice<0){delete e.local;delete e.progress;return}
 if(e.local!==choice){e.local=choice;e.progress=0}
 if(stories[e.n].paths[choice][3]({...s,eco:m.oceanBefore},m,e.i))e.progress=Math.min(2,e.progress+1)
}

function inspect(s){
 let w=s.ways,council=k=>w.built.includes(k),b=s.b,ids=Object.keys(b).map(Number),ports=ids.filter(i=>b[i]==='port'),connected=new Set(ports),parent={},roads=[...ports];
 for(let i of roads)for(let j of adj(i))if(b[j]&&!connected.has(j)){connected.add(j);parent[j]=i;if(b[j]==='road')roads.push(j)}
 let a={},up=0,hands=0,need=0,tech=i=>s.tech.includes(i);
 for(let k in defs)a[k]=[];
 for(let i of ids){let k=b[i],d=defs[k];up+=d[2];if(!connected.has(i))continue;a[k].push(i);hands+=d[3];need+=k==='kiln'&&tech(2)?10:d[4]}
 const places=islandPlaces(a),partner=sisterEffects(s,places);
 const city=districtEffects(s,a),reef=s.reef&&ports.length?reefEffects(s,city):null;
 if(reef)up+=reef.fee;
 hands+=city.work;need+=city.load;
 const n=k=>a[k].length, has=n('port')>0,auto=s.auto,actor=i=>near(city.green,i,2);
 let craft=a.kiln.filter(()=>!tech(2)).concat(city.mines),
 labor=has?52+city.crew+(partner?.crew||0)+a.home.reduce((v,i)=>v+48+12*actor(i),0):0,
 power=has?40+city.energy+(partner?.energy||0)+a.wind.reduce((v,i)=>v+(coast(i)?42:26)+(tech(3)?22:0),0)+(s.policy===3?65:0)+(w.battery?30:0)+Number(council(2))*n("wind")*12:0;
 const [wx,remark]=weather(s.t),rough=wx==='台風',good=s.eco>=70,low=s.eco<40;
 const farms=s.wins[0]>0&&a.boat.some(actor),freight=s.wins[1]>0&&n("mine")>0&&a.kiln.some(i=>near(ports,i,3)),flights=s.wins[2]>0&&a.inn.some(i=>sand.includes(i)&&actor(i))&&!rough;
 const slots=has?Math.max(0,Math.min(16,city.slots+2+2*n('port')+3*n('pier')+2*freight+2*council(0))+(reef?.extra||0)+(partner?.slots||0)-(s.policy===3?1:0)-(rough?Math.max(0,2-Number(tech(3))-Number(w.deliveries[2]>0)):0)):0;
 const rawFish=city.fish+a.boat.reduce((v,i)=>v+(fish.includes(i)?4:2)+(wx==='豊漁'?1:0),0);
 let catchN=Math.min(s.policy===1?2:99,Math.floor(rawFish*(good?1:low?.3:.65)));
 let dirty=a.inn.filter(i=>near(craft,i,3)).length;
 let visitors=a.inn.reduce((v,i)=>v+ownVisitors(s,i,craft,city.green),0)+n('tower')*3+city.guests;
 let output=[catchN,n('mine')*3+city.mine,visitors],pack=freightPlan(s,has,output,false);
 let made=[output[0]-pack[0],output[1]-pack[1],visitors],fine=[Math.min(made[0],n('can')*(tech(1)?5:3)+city.can),Math.min(made[1],n('kiln')*3+city.kiln),0];
 let season=s.t%12, tariff=s.policy===2?6:0,year=Math.floor(s.t/12),wave=Math.floor(s.t/3)%4;
 let price=[10+[3,-1,1,0][wave]+tariff,8+[0,2,-1,3][wave]+tariff+(wx==='工芸市'?10:0),
  21+city.fare+Number(council(1))*4+(season>=5&&season<=7?7:0)+(s.policy===1?5:0)+(good?2:low?-6:0)+(wx==='船旅ブーム'?8:0)+(n('tower')&&fine[1]?8:0)];
 let bonus=[14,(tech(2)?34:29)+(reef?.links.has(3)?10:0),0];
 if(partner){price[0]+=partner.fish;price[2]+=partner.fare}
 if(reef?.flag===5)price[0]+=8;
 if(reef?.flag===3)price[1]+=6;
 let want=[5+(year+1)%3,4+year%3+(wx==='工芸市'?3:0),Math.max(1,city.demand+(partner?.demand||0)+(season>=5&&season<=7?7:4)+n('tower')*4-(s.policy===2?2:0)+(wx==='船旅ブーム'?4:wx==='長雨'?-2:0))];
 let order=[0,1,2],ship=[0,0,0],income=[0,0,0],capacity=slots;
 const premium=k=>s.deal?.k===k?6:0;
 for(let k of order){price[k]+=premium(k)+Math.floor(s.rep[k]/2);want[k]+=(premium(k)?3:0)+Math.floor(s.rep[k]/3)}
 const air=flights?Math.min(2,made[2],want[2]):0;
 ship[2]=air;income[2]=air*price[2];
 const offer=k=>price[k]+(fine[k]>ship[k]?bonus[k]:0);
 while(capacity){
  let ready=order.filter(k=>made[k]>ship[k]&&want[k]>ship[k]);
  if(!ready.length)break;
  let pick=ready.includes(s.focus)?s.focus:ready.sort((a,b)=>offer(b)-offer(a))[0];income[pick]+=offer(pick);ship[pick]++;capacity--
 }
 if(w.mode===1)pack=freightPlan(s,has,output.map((v,k)=>v-ship[k]),true);
 let transit=resolveTraffic(s,a,parent,ship,pack,air,catchN,low,tech,city,craft);
 let incomeTrade=has&&w.seaTrip&&(!rough||w.deliveries[2])?harbours[w.seaTrip.k].cash:0;
 let gross=income.reduce((a,b)=>a+b,0),sum=ship.reduce((a,b)=>a+b,0),ecoChange=clamp(4+city.eco+(partner?.eco||0)+Number(tech(4))+2*council(1)-Number(council(0))+(s.policy===1?3:0)-Math.ceil(Math.max(0,ship[0]+pack[0]-(farms?2:0))*(tech(1)?.8:1.6))-n('mine')-(tech(2)?0:n('kiln')*4),-14,7);
 let staff=Math.max(0,hands-labor),fuel=Math.max(0,need-power);
 let support=clamp(Math.round(48+city.support+w.trust-Math.min(16,transit.jams*3)+s.eco*.34+Math.min(14,n('park')*4)+Math.min(6,sum)-n('mine')*3-(tech(2)?0:n('kiln')*4)-dirty*7-(s.policy===2?10:0)-Math.min(22,staff+fuel)),12,100);
 let aid=has?7:0,outsourcing=staff*2+fuel*2+(s.policy===3&&has?16:0);
 let worn=ids.filter(i=>(s.wear[i]||0)>=65),waste=worn.reduce((v,i)=>v+(b[i]==='road'?1:6),0);
 let shipping=(sum-air)*8+air*5;
 const market=localTrade(s,a,city,hands,labor,transit);
 if(reef)reefTrade(s,reef,ship[2],ship[1],clamp(s.eco+ecoChange,18,100),market.locals,power-need,market.customers);
 city.cash+=market.sales+(reef?.bonus||0);
 let rate=gross+city.cash+aid-up-outsourcing-waste-shipping+transit.net-(partner?.fee||0);
 market.fee=Math.round(Math.max(0,rate+incomeTrade)*market.share);
 rate-=market.fee;
 let balance=rate+incomeTrade;
 let bond=Math.min(s.debt,Math.max(0,Math.ceil(balance*.35)));
 let dividend=Math.min(Math.max(balance-bond,0),Math.round(Math.max(0,s.cash-4200)*.15));
 let net=balance-bond-dividend, rp=city.rp+(partner?.rp||0)+(sum?1:0)+Number(sum>=6)+n('lab')*2+2*council(2);
 return {places,partner,reef,market,city,craft,output,rate,transit,pack,incomeTrade,oceanBefore:s.eco,shipping,perks:[farms,freight,flights],air,a,parent,connected,ports,roads,ids,has,up,hands,labor,power,need,slots,made,fine,ship,price,income,gross,bonus,want,sum,ecoChange,net,rp,wx,remark:rough&&partner?.escort?'護衛船団が沿岸を保護中。台風による塩害はありません。':remark,dirty,support,aid,staff,fuel,outsourcing,waste,worn,bond,dividend,capacity,rough};
}

const total=a=>a.reduce((x,y)=>x+y,0);
function terms(s,k){
 let stage=Math.min(2,s.wins[k]),goal=[30,42,54][stage];
 return {k,goal,quality:stage>0?Math.floor(goal/2):0,pay:150+stage*110,pen:65+stage*35,left:12,done:0,best:0};
}
const targets=['水産都市','工芸都市','海洋リゾート','自由貿易港','海の保護区','文化の都'];
function levels(s,m){
 return [[s.sent[0],60],[s.sent[1],60],[s.sent[2],60],[Math.min(...s.sent),30],[s.eco>=85&&m.support>=80?s.streak||0:0,12],[m.a.tower.length&&m.fine[1]?m.ship[2]:0,5]];
}
function fix(s,i){
 let cost=s.b[i]==='road'?3:18;
 if(!s.b[i]||!s.wear[i]||s.cash<cost)return false;
 s.cash-=cost;delete s.wear[i];return true;
}
function tick(s,m=inspect(s)){
 if(!m.has||s.debt>=1800&&s.cash+m.net<0)return false;
 let end=s.t,pre=s.cash,oldEco=s.eco;s.t++;
 s.cash+=m.net;s.debt-=m.bond;s.rp=Math.min(999,s.rp+m.rp);s.eco=clamp(s.eco+m.ecoChange,18,100);
 for(let k=0;k<3;k++)s.sent[k]+=m.ship[k];
 s.streak=m.support>=80&&s.eco>=85?(s.streak||0)+1:0;
 let cost=0;
 for(let i of m.ids){
  let k=s.b[i];s.wear[i]=Math.min(100,(s.wear[i]||0)+(k==='road'?1:2)+(m.rough&&!m.partner?.escort&&coast(i)?20:0));
 }
 if(s.auto)for(let i of m.ids.filter(i=>s.wear[i]>=62).sort((i,j)=>s.wear[j]-s.wear[i])){
  let price=s.b[i]==='road'?3:18;
  if(cost+price<=36&&s.cash>=price&&fix(s,i))cost+=price
 }
 if(cost)log(s,'自動整備に'+cost+'万円を支出しました。');
 if(!s.auto&&!m.worn.length&&Object.values(s.wear).some(v=>v>=65))log(s,'一部の設備に傷み。財政からまとめて修理できます。');
 if(s.eco<70&&oldEco>=70)log(s,'近海の魚群が減り、漁獲量が低下。水産の出荷を控えるか、保護区を設けられます。');
 if(s.eco>=70&&oldEco<70)log(s,'群れが戻り、漁港の生産量が回復しました。');
 let d=s.deal;
 if(d){
  let k=d.k; d.done+=m.ship[k];d.best+=k===2?(m.support>=75?m.ship[k]:0):Math.min(m.ship[k],m.fine[k]);
  if(!--d.left){
   let pass=d.done>=d.goal&&d.best>=d.quality;
   s.rep[k]=clamp(s.rep[k]+(pass?2:-1),0,8);s.wins[k]+=Number(pass);
   let bonusDividend=pass?Math.min(d.pay,Math.max(0,Math.round(Math.max(0,s.cash-4200)*.15)-m.dividend)):0;
   s.cash+=pass?d.pay-bonusDividend:-d.pen;
   log(s,names[k]+(pass?'との契約を達成。＋'+d.pay+'万円。'+(bonusDividend?'うち島民配当 '+bonusDividend+'万円。':'')+'次の取引条件が改善しました。':'との契約は未達。違約金 '+d.pen+'万円。')+' 実績 '+d.done+'/'+d.goal+units[k]);if(pass&&s.wins[k]===1)log(s,'新たな協力事業「'+reward[k]+'」が解放。'+special[k]);s.deal=null
  }
 }
 if(m.city.population)levels(s,m).forEach(([v,t],k)=>{if(v>=t&&!s.awards.includes(k)){s.awards.push(k);log(s,'称号「'+targets[k]+'」を獲得しました。')}});
 let w=weather(s.t);if(w[1]) log(s,w[0]+'　'+w[1]);
 if(s.t%12===0&&!d)log(s,'年が替わり、水産物と鉱工品の需要が変わりました。取引から確認できます。');
 if(s.t%12===6)log(s,'翌月は台風の予報。船便の割り当てと整備を確認できます。');
 if(s.cash<0){let credit=300-s.cash;s.debt+=credit;s.cash=300;log(s,'つなぎ融資'+credit+'万円。毎月の黒字の35％を返済に充てます。')}
 settleCup(s,m,end);
 waysMonth(s,m);cityMonth(s,m);reefMonth(s,m.reef);sisterMonth(s,m);
 if(s.ways.age===10&&m.market.away>0)log(s,'あと2か月で開拓支援が終了。住宅街に人が住むと島に残る利益が増えます。');
 if(s.ways.age===13&&m.market.away>0)log(s,'港の応援と利益を分けるようになりました。財政から分配額を確認できます。');
 s.last={delta:s.cash-pre,repair:cost,ship:m.ship,net:m.net,eco:s.eco};
 s.ledger.push([s.cash,s.eco,m.support,m.sum]);if(s.ledger.length>48)s.ledger.shift();
 return true
}

// civic
// Monthly neighbourhood simulation. Legacy towns acquire a district ledger on the next actual turn.
function townLedger(s){
 return s.city??={lots:{},episode:null,next:0,last:{},trail:[],runs:0}
}
function lotFor(s,i){
 const o=s.city?.lots[i];
 return o?.k===s.b[i]?o:null
}
function keepLot(s,i){
 let city=townLedger(s);
 return lotFor(s,i)||(city.lots[i]={k:s.b[i],xp:0,pop:0,form:0})
}
function loseLot(s,i){
 const city=s.city;if(!city)return;
 delete city.lots[i];
 if(city.episode?.i===i){historyLine(s,'再開発に伴い「'+stories[city.episode.n].title+'」は終了。');city.episode=null;city.next=s.t+2}
}
const stages=[0,4,12,26],rankOf=o=>!o?0:o.xp>=26?3:o.xp>=12?2:o.xp>=4?1:0;
const forms={
 home:[['庭つきの家並み',175,2,'低層を保ち、緑地を兼ねます。働き手＋12。'],['駅前の複合住宅',340,4,'働き手＋40。働く住民が増えると、商店の売上が最大で月＋6万円。電力を6消費。']],
 road:[['街路樹の遊歩道',55,2,'街路樹とベンチを整備。近くの住宅や宿が育ちます。'],['バス通り',95,3,'この区画の混雑が始まる基準を3枠から6枠へ。バスが通ります。']],
 port:[['旅客ターミナル',330,3,'観光需要＋3組、船便＋1枠。'],['コンテナ埠頭',450,4,'船便＋3枠。荷役の電力を5消費。']],
 inn:[['海辺のヴィラ',245,3,'この宿の定員＋1組。海の豊かさが70％以上なら観光単価＋4万円。'],['展望ホテル',395,4,'この宿の定員＋3組。働き手を8人、電力を6消費。']],
 boat:[['藻場のある漁港',205,3,'海の自然回復が毎月＋2。'],['沖合船団の基地',270,3,'漁獲の基準を月2箱増加。働き手を6人増員。']],
 mine:[['緑化採石場',225,3,'この採石場の騒音と海への負荷を解消。'],['深層採掘場',290,4,'採掘量＋2箱。電力を6消費し、海への負荷が毎月1増加。']],
 kiln:[['ガラス工芸館',275,3,'来館者が月1組増え、観光需要も＋1組。'],['連続炉',320,4,'ガラス加工能力＋2箱。電力を7消費。']],
 can:[['直売食堂',210,2,'旅行客を月1組迎え、観光需要も＋1組。'],['冷凍加工棟',265,3,'加工能力＋2箱。電力を4消費。']],
 wind:[['蓄電公園',215,3,'発電量＋16。近くの住宅や宿が育ちます。'],['大型風車',285,4,'発電量＋38。']],
 park:[['水辺の庭園',155,2,'海の自然回復が毎月＋2。'],['野外音楽堂',210,3,'観光需要＋3組。旅行客を月1組迎えます。']],
 lab:[['海洋研究所',250,3,'海の自然回復が毎月＋2。研究も毎月＋1点。'],['先端研究塔',295,4,'毎月の研究＋4点。電力を5消費。']],
 pier:[['遊覧船の桟橋',245,3,'旅行客を月1組迎え、観光需要も＋1組。'],['貨物専用桟橋',290,3,'船便＋2枠。']],
 tower:[['海中展示室',390,4,'海の自然回復が毎月＋2。観光需要＋2組。'],['星空展望台',490,5,'観光の定員と需要を各3組増加。電力を8消費。']]
};
const districtNames={
 home:['小さな家並み','住宅街','商店のある街区','街の中心街'],port:['貿易港','港の市場','波止場の倉庫街','国際港'],
 inn:['海辺の宿','花のペンション','海辺のホテル','海辺のリゾート'],park:['森の公園','花の広場','噴水公園','中央公園'],
 boat:['漁港','魚の朝市','水産市場','海の食堂街'],road:['道路','街灯のある道','街路樹の道','大通り'],
 mine:['採石場','採石場と集積所','採掘事務所','石英の鉱山'],lab:['研究棟','大学の研究棟','研究所','学術街'],
 kiln:['ガラス工房','工房街','工芸の工場街','ガラスの産地'],can:['加工場','加工場と倉庫','水産工場','食品産業の中心'],
 wind:['風車','風車と変電所','風力発電所','風の丘'],pier:['桟橋','待合所のある桟橋','船着き場','海の玄関'],
 tower:['海洋博物館','海洋資料館','文化の広場','海洋文化の中心']
};
function lotName(s,i){
 const o=lotFor(s,i),k=s.b[i];
 if(o?.form)return forms[k][o.form-1][0];
 return districtNames[k]?.[rankOf(o)]||defs[k]?.[0]||''
}
function renewal(s,i,f){
 let set=forms[s.b[i]],p=set?.[f-1],o=lotFor(s,i);
 if(!p||o?.work||o?.form===f||!inspect(s).connected.has(i)||s.cash<p[1])return false;
 let lot=keepLot(s,i);
 lot.work={f,left:p[2]};s.cash-=p[1];
 historyLine(s,coord(i)+' で「'+p[0]+'」の工事が始まりました。');
 return true
}
function rebuildCost(s,i,k){
 let old=s.b[i];
 if(!old||!defs[k]||k===old||lotFor(s,i)?.work)return null;
 if(old==='port'&&Object.values(s.b).filter(v=>v==='port').length<=1)return null;
 if(s.ways.lines.some(l=>l.path.includes(i)))return null;
 const b={...s.b};delete b[i];
 if(allowed(k,i,{...s,cash:1e8,b}))return null;
 return Math.max(0,defs[k][1]-Math.floor(defs[old][1]*.4))
}
function replaceOnLot(s,i,k){
 const cost=rebuildCost(s,i,k);
 if(cost===null||cost>s.cash)return false;
 const old=lotName(s,i);
 loseLot(s,i);s.cash-=cost;delete s.wear[i];s.b[i]=k;
 historyLine(s,coord(i)+' を'+old+'から'+defs[k][0]+'に建て替えました。');return true
}
function districtEffects(s,a){
 let d={population:0,beds:0,homes:0,crew:0,energy:0,work:0,load:0,guests:0,demand:0,fare:0,slots:0,eco:0,rp:0,
  fish:0,mine:0,can:0,kiln:0,support:0,cash:0,commerce:0,visits:{},mines:[],green:[...a.park],mature:0,worksites:0,streets:0,formCount:0,clean:0};
 for(let k in a)for(let i of a[k]){
  const lot=lotFor(s,i),f=lot?.form||0,r=rankOf(lot);
  if(lot?.work)d.worksites++;
  if(f)d.formCount++;
  if(r>=2&&k!=='road')d.mature++;
  if(k==='home'){
   d.homes++;d.population+=lot?.pop||0;d.beds+=homeSize(r,f);
   d.crew+=r*4+(f===2?40:f===1?12:0);
   if(f===1)d.green.push(i);
   if(f===2)d.load+=6
   if(r>=2)d.commerce++
  }
  if(k==='port'){
   if(f===1){d.demand+=3;d.slots++}
   if(f===2){d.slots+=3;d.load+=5}
  }
  if(k==='road'){if(f===1)d.green.push(i);if(f===2)d.streets++}
  if(k==='wind'){d.energy+=f===2?38:f===1?16:0;if(f===1)d.green.push(i)}
  if(k==='boat'){if(f===1)d.eco+=2;if(f===2){d.work+=6;d.fish+=2}}
  if(k==='mine'){
   if(f===1){d.clean++;d.eco++}else d.mines.push(i);
   if(f===2){d.load+=6;d.mine+=2;d.eco--}
  }
  if(k==='inn'){
   if(f===1&&s.eco>=70)d.fare+=4;
   if(f===2){d.work+=8;d.load+=6}
  }
  if(k==='lab'){if(f===1){d.eco+=2;d.rp++}if(f===2){d.rp+=4;d.load+=5}}
  if(k==='park'&&f===1)d.eco+=2;
  if(k==='kiln'&&f===2){d.kiln+=2;d.load+=7}
  if(k==='can'&&f===2){d.can+=2;d.load+=4}
  if(k==='pier'&&f===2)d.slots+=2;
  if(((k==='kiln'||k==='can'||k==='pier')&&f===1)||(k==='park'&&f===2)){
    d.visits[i]=1;d.guests++;d.demand+=k==='park'?3:1
  }
  if(k==='tower'){if(f===1){d.eco+=2;d.demand+=2}if(f===2){d.demand+=3;d.load+=8;d.guests+=3}}
 }

 d.support+=Math.min(5,Math.floor(d.mature/3));
 d.fare=Math.min(8,d.fare);
 for(let [n,out] of Object.entries(s.city?.landmarks||{})){
  if(!a.port.length)continue;
  for(let [key,v] of Object.entries(stories[n].results[out][2]))d[key]+=v
 }
 const e=s.city?.episode;
 if(e?.part===2&&(e.n<8||e.out===2)&&a[s.b[e.i]]?.includes(e.i)){
  const v=stories[e.n].results[e.out];
  for(let [key,n] of Object.entries(v[2]))d[key]+=n
 }
 return d
}
const homeSize=(r,f)=>[48,68,96,128][r]+(f===1?12:f===2?60:0);
function ownVisitors(s,i,craft,parks){
 const kind=s.b[i],f=lotFor(s,i)?.form;
 if(kind==='tower')return f===2?6:3;
 if(kind!=='inn')return 1;
 return Math.max(0,1+(sand.includes(i)?(s.tech.includes(4)?3:2):0)+Number(near(parks,i,2))-2*near(craft,i,3)-(s.eco<40?1:0)+(f===1?1:f===2?3:0))
}
function growthCheck(s,m,i){
 const k=s.b[i],o=lotFor(s,i),r=rankOf(o);
 if(!m.connected.has(i))return '港まで道をつなぐ';
 if(o?.work)return '再開発の完成を待つ';
 if(r===3)return '';
 if((s.wear[i]||0)>=65)return '傷んだ設備を修理する';
 if(!r)return '';
 if(k==='road')return (m.transit.load[i]||m.transit.active.some(l=>l.path.includes(i))||near(m.a.home,i,2)||o?.form)?'':'沿道に住宅や交通が必要';
 if(k==='home'){
  if(!m.hands||o?.pop<12)return '雇用を増やし入居者を12人に';
  if(r>=2&&!near(m.city.green,i,2)&&!m.transit.active.some(l=>near(l.path,i,2)))return '2区画以内に公園、遊歩道か鉄道を'
 }
 if(k==='inn'&&(!m.ship[2]||near(m.craft,i,3)))return '宿泊客の確保と煙・騒音の解消';
 if(k==='boat'&&s.eco<60)return '海を60％まで回復させる';
 if((k==='mine'||k==='kiln')&&(!m.ship[1]||r===2&&s.eco<50))return '鉱工品の輸出と海の回復が必要';
 if(k==='can'&&!m.fine[0])return '漁港を稼働させる';
 if(k==='park'&&!near(m.a.home.concat(m.a.inn),i,3))return '3区画以内に住宅か宿を';
 if(k==='port'&&!m.sum)return '取引先と荷や人を運ぶ';
 if(r===2){
  if(m.staff||m.fuel)return '働き手と電力の不足を解消する';
  if(m.support<65)return '支持率を65％以上に';
  if(k!=='home'&&!m.city.population)return '住宅街で住民を迎える'
 }
 return ''
}
function historyLine(s,text){
 const city=townLedger(s);
 city.trail.unshift([s.t,text]);city.trail.length=Math.min(16,city.trail.length);
 log(s,text)
}
function cityMonth(s,m){
 const city=townLedger(s),totalHomes=m.a.home.length;
 let raised=[];
 for(let i of m.ids){
  let k=s.b[i],o=keepLot(s,i);
  if(o.work){
   if(m.connected.has(i)&&!--o.work.left){
    o.form=o.work.f;delete o.work;
    historyLine(s,coord(i)+'　'+lotName(s,i)+'が完成しました。')
   }
   continue
  }
  if(k==='home'){
   const r=rankOf(o),cap=homeSize(r,o.form),garden=near(m.city.green,i,2),quiet=!near(m.craft,i,3);
   const jobs=m.hands+Math.min(18,m.sum*3),demand=Math.ceil((jobs*2.4+12)/Math.max(1,totalHomes));
   let target=m.connected.has(i)?clamp(demand+(garden?15:0)-(quiet?0:14)-Math.ceil((m.fuel+m.staff)*.6)-(m.support<60?9:0),0,cap):0;
   o.pop=clamp(o.pop+clamp(target-o.pop,-5,7),0,cap)
  }
  if(!growthCheck(s,m,i)&&o.xp<26){
   let old=rankOf(o);o.xp++;
   if(k!=='road'&&rankOf(o)>old)raised.push(i)
  }
 }
 if(raised.length){
  const i=raised.find(i=>s.b[i]==='home')??raised[0];
  historyLine(s,coord(i)+' の'+defs[s.b[i]][0]+(raised.length>1?'など'+raised.length+'区画':'')+'が発展しました。')
 }
 districtStory(s,m)
}

// Residents get first choice of the jobs. The local share of operating profit
// increases with actual employment. Port support keeps a new settlement viable.
function localTrade(s,a,d,jobs,labor,transit){
 const locals=Math.max(0,Math.min(jobs,Math.floor(d.population*.62),labor-52));
 const away=jobs-locals,age=s.ways.age||0,grace=Math.max(0,12-age);
 const share=jobs?away/jobs*clamp((age-11)/6,0,1):0;
 let stores=[],sales=0,customers=0,workers=0,heads=0;
 // Integer allocation by cumulative share prevents creating fictitious shoppers.
 for(const i of a.home){
  const o=lotFor(s,i),pop=o?.pop||0,r=rankOf(o);
  heads+=pop;
  const local=Math.round(heads*locals/Math.max(1,d.population))-workers;
  workers+=local;
  const linked=transit.active.some(l=>near(l.path,i,2)),green=near(d.green,i,2);
  const traffic=local?Math.round(local*(1+.25*green+.25*linked)):0;
  const tier=!r||traffic<5?0:traffic<14||r<2?1:traffic<28||r<3?2:3;
  const shop=tier?Math.min([0,r>=2?2:0,5,9][tier],Math.floor(traffic/4))+(o?.form===2?Math.min(6,Math.floor(traffic/4)):0):0;
  stores.push({i,pop,local,traffic,tier,shop,linked,green});
  if(tier)customers+=traffic;sales+=shop;
 }
 return {locals,jobs,away,share,grace,stores,customers,sales,fee:0,open:stores.filter(o=>o.tier).length}
}
const shopNames=['開店準備','青空の露店','通りの商店','にぎわう商店街'];

// No calendar jobs or wall timers. Competitors race only the same turns as the island.
const cupTitles=['観光','産業','自然保護'],cupSeasons=['冬','春','夏','秋'],cupFleets=['澪の共和国','ノト港','ソラ連邦','リーフ諸島'];
const cupTierNames=['湾内','近海','外洋'];
function cupLeague(s,k){return Math.min(2,Math.max(Math.floor((s.cup?.wins[k]||0)/2),s.ways.built.length>=3?2:s.ways.built.length>=1?1:0))}
function cupQuarter(t){return Math.floor(t/3)%4}
function starValue(t,k){
 // Each complete season has 54 stars. The visiting fleet's favourite leg is worth twice the quiet one.
 const order=Math.floor(rnd(Math.floor(t/3)*71+k*37+117)*3);
 return [12,18,24][(order+t%3)%3]
}
function cupTest(s,m,k,t=s.t){
 const q=cupQuarter(t),n=m.market,x=m.ship,c=m.city;
 const level=s.cup?.race?.league??cupLeague(s,k);
 const guests=x[2],box=x[0]+x[1],quality=Math.min(x[0],m.fine[0])+Math.min(x[1],m.fine[1]);
 const sea=clamp(m.oceanBefore+m.ecoChange,18,100);
 const served=m.transit.rides,shore=c.green.filter(i=>coast(i)).length;
 let task=[
  [['冬の湯宿',m.a.inn.filter(i=>near(c.green,i,2)).length,2,'緑のそばの宿','tool:park','公園を置く'],
   ['花の商店街',n.open,2,'店のある街区','market','店を見る'],
   ['波乗り列車',served,3,'鉄道輸送','project:1','鉄道を敷く'],
   ['灯りの街',m.power-m.need,36,'余剰電力','tool:wind','風車を置く']],
  [['冬の食卓',Math.min(x[0],m.fine[0]),3,'加工品の輸出','tool:can','加工場を置く'],
   ['春の荷運び',m.transit.jams===0?box:0,5,'渋滞なしで輸出','project:1','鉄道を敷く'],
   ['港の職人',n.locals,48,'地元の雇用','market','仕事を見る'],
   ['ガラスの市',Math.min(x[1],m.fine[1]),3,'ガラスの輸出','tool:kiln','工房を置く']],
  [['冬鳥の浜',shore,2,'海沿いの緑地','tool:park','公園を置く'],
   ['花咲く小径',m.a.home.filter(i=>near(c.green,i,2)).length,3,'緑のそばの住宅','tool:park','公園を置く'],
   ['稚魚の海',x[0]+m.pack[0]<=2?m.output[0]:0,2,'漁獲を2箱以内に','policy','保護区を選ぶ'],
   ['潮の研究所',m.rp,5,'毎月の研究点','tool:lab','研究棟を置く']]
 ][k][q];
 const bonuses=[
  ['浜の朝食',x[0],4,'水産を出荷','trade','水産を優先'],
  ['ガラスの土産',Math.min(x[1],m.fine[1]),3,'ガラスを出荷','trade','鉱工を優先'],
  ['工場見学',x[2],5,'宿泊客','trade','観光を優先'],
  ['港の工芸展',x[1],3,'鉱工品を出荷','trade','鉱工を優先'],
  ['朝市の日',x[0],3,'水産を出荷','trade','水産を優先'],
  ['静かな入江',Math.max(0,5-x[0]-m.pack[0]),5,'休漁度','policy','保護区を選ぶ'],
  ['森の散歩会',Math.min(c.green.length,x[2]),4,'緑地と宿泊客','tool:park','公園を置く'],
  ['海辺の収穫祭',Math.min(x[0],n.open),3,'店と水産の出荷','market','店を見る'],
  ['工房めぐり',Math.min(x[1],x[2]),3,'鉱工と宿泊の組数','trade','鉱工を優先'],
  ['漁師の休み',x[0]+m.pack[0]>0?0:x[1],3,'休漁中の鉱工品','trade','鉱工を優先'],
  ['岬の探鳥会',Math.min(shore,x[2]),2,'海岸緑地と宿泊','tool:park','公園を置く'],
  ['朝獲れの直売',Math.min(x[0],n.locals),4,'地元雇用と水産','trade','水産を優先']
 ];
 // Rotate the first two calls every year. Use the same calendar for the forecast and settlement.
 const tour=(Math.floor(t/12)+1)%3;
 const itinerary=[[
  [[0,1],[4,3],[1,0],[3,4]],
  [[2,3],[0,2],[3,0],[2,4]],
  [[6,5],[5,6],[6,5],[5,6]]
 ],[
  [[8,7],[0,8],[7,1],[0,3]],
  [[11,3],[8,4],[2,11],[3,2]],
  [[10,9],[9,5],[5,10],[6,9]]
 ],[
  [[7,3],[8,0],[3,11],[1,7]],
  [[3,11],[2,8],[0,3],[11,2]],
  [[9,6],[10,9],[9,5],[5,10]]
 ]][tour][k][q];
 const seasonTitle=task[0];
 const idx=t%3;
 if(idx<2)task=bonuses[itinerary[idx]];
 const a=[
  [['宿泊客',guests,[5,10,18][level],'trade'],['島の店の客数',n.customers,[25,70,185][level],'market']],
  [['輸出した箱',box,[3,4,6][level],'trade'],['加工品・ガラス',quality,[1,2,4][level],'trade']],
  [['月末の海',Math.max(0,sea-65),35,'policy'],['緑地',c.green.length,[4,7,12][level],'tool:park']]
 ][k];
 const rows=[...a,[task[3],task[1],task[2],task[4]]].map(([name,num,goal,action],j)=>{
  const max=[24,18,starValue(t,k)][j];
  const points=Math.floor(clamp(num/goal,0,1)*max);
  return {name,num,goal,action,max,points,read:k===2&&!j?sea+'%':Math.max(0,num)+' / '+goal}
 });
 return {title:seasonTitle,special:task[0],tip:task[5],rows,base:total(rows.map(r=>r.points)),boost:rows[2].points}
}
function enterCup(s,k){
 if(![0,1,2].includes(k)||s.cup?.race||!Object.values(s.b).includes('port')||s.cup?.history?.[0]?.quarter===Math.floor(s.t/3))return false;
 const cup=s.cup??={race:null,wins:[0,0,0],best:Array(12).fill(0),history:[],starts:0};
 cup.race={k,start:s.t,league:cupLeague(s,k),scores:[0,0,0,0],boost:-1};cup.starts++;
 return true
}
function signalCup(s){
 const r=s.cup?.race;
 if(!r||r.boost>=0&&r.boost!==s.t)return false;
 r.boost=r.boost<0?s.t:-1;return true
}
function cupForecast(s,m,t=s.t){
 const r=s.cup?.race;if(!r)return null;
 const {k,start,league,scores,boost}=r,trial=cupTest(s,m,k,t);
 const current=t%3,seed=Math.floor(t/3)*913+k*27;
 const pts=[trial.base+(boost===t?trial.boost:0)];
 for(let j=1;j<=3;j++){
  const specialty=(j+cupQuarter(t))%3;
  const base=[19,32,49][league]+(specialty===k?5:0)+(j===1&&k===1||j===3&&k===2||j===2&&k===0?2:0);
  const gust= Math.floor(rnd(seed+9*j)*(3-start%3))+start%3;
  pts.push(base+Math.floor(rnd(18*t+j*67)*9)-4+(current===gust?[6,11,16][league]:0))
 }
 const next=scores.map((a,i)=>a+pts[i]);
 return {trial,pts,next,rank:1+next.slice(1).filter(v=>v>next[0]).length}
}
function settleCup(s,m,t){
 const r=s.cup?.race;if(!r)return;
 const step=cupForecast(s,m,t);
 const stops=r.stops??=[];
 stops.push({month:t%12+1,star:step.trial.boost,total:step.pts[0]});
 r.scores=step.next;
 if(t%3!==2)return;
 const cup=s.cup,rank=step.rank,k=r.k,index=k*4+cupQuarter(t);
 const prize=5-rank;
 cup.best[index]=Math.max(cup.best[index],prize);
 if(rank===1)cup.wins[k]++;
 const name=step.trial.title;
 cup.history.unshift({quarter:Math.floor(t/3),start:r.start,k,name,league:r.league,scores:r.scores,rank,boost:r.boost,stops});
 cup.history.length=Math.min(8,cup.history.length);
 cup.race=null;
 log(s,'群島杯「'+name+'」'+rank+'位　'+r.scores[0]+'点'+(rank===1?'。港に優勝旗が届きました！':'。次の季節へ。'))
}

// The six floating docks form one ring. Each different link contributes once,
// even if a player repeats it around the entire coast.
const reefKits=[
 {name:'水上宿',price:760,jobs:16,energy:-18,up:25,tip:'宿泊枠と需要＋4組'},
 {name:'サンゴ園',price:480,jobs:5,energy:-4,up:9,tip:'海＋2・支持＋4'},
 {name:'潮力発電',price:640,jobs:6,energy:68,up:13,tip:'電力＋68・海−1'},
 {name:'海上工房',price:820,jobs:21,energy:-24,up:24,tip:'ガラス＋3箱・海−2'}
];
const reefLinks=[
 {ends:[0,1],name:'珊瑚の水路',perk:'宿泊単価＋5万',ship:'白帆号',gift:'宿泊需要＋5組'},
 {ends:[2,3],name:'造船ドック',perk:'船便＋2枠',ship:'鋼の波号',gift:'船便＋2枠'},
 {ends:[1,2],name:'潮の研究所',perk:'研究＋5pt／月',ship:'若潮号',gift:'毎月の海＋3'},
 {ends:[0,3],name:'ガラスの市',perk:'ガラス単価＋10万',ship:'琥珀号',gift:'鉱工の単価＋6万'},
 {ends:[0,2],name:'光の回廊',perk:'宿泊需要＋5組',ship:'夕凪号',gift:'電力＋45'},
 {ends:[1,3],name:'海の庭',perk:'海＋3・支持＋5',ship:'青葉号',gift:'水産の単価＋8万'}
];
const reefCalls=[
 ['宿泊客',[3,7,12],'組','観光を優先'],
 ['鉱工出荷',[2,4,6],'箱','鉱工を優先'],
 ['月末の海',[78,88,96],'％','漁獲を抑える'],
 ['地元の雇用',[30,65,110],'人','働き口を増やす'],
 ['電力の余裕',[20,50,95],'','発電を増やす'],
 ['買い物客',[20,65,125],'人','住宅のそばに公園']
];
const newReef=()=>({sites:Array(6).fill(-1),age:0,stamps:Array(6).fill(0),gold:Array(6).fill(0),together:0,hits:[0,0],flag:-1,last:[]});
const reefCount=mask=>mask.toString(2).replaceAll('0','').length;
const reefIndex=n=>Number.isInteger(n)&&n>=0&&n<6;
function validReef(r){
 const list=(arr,len,max,min=0)=>Array.isArray(arr)&&arr.length===len&&arr.every(n=>Number.isInteger(n)&&n>=min&&n<=max);
 return r&&(!Object.hasOwn(r,'booking')||(
  list(r.booking,4,Number.MAX_SAFE_INTEGER)&&[0,1].includes(r.booking[1])&&
  reefIndex(r.booking[2])&&reefIndex(r.booking[3])&&r.booking[0]<=Math.floor(r.age/24)+1))&&
 list(r.sites,6,3,-1)&&list(r.hits,2,24)&&list(r.stamps,6,63)&&list(r.gold,6,63)&&r.gold.every((v,i)=>(v&r.stamps[i])===v)&&
 Number.isInteger(r.together)&&r.together>=0&&r.together<=6&&Number.isSafeInteger(r.age)&&r.age>=0&&
 (r.flag===-1||reefIndex(r.flag)&&r.stamps[r.flag]>0)&&Array.isArray(r.last)&&r.last.length<=2&&r.last.every(n=>reefIndex(n))
}
function reefPair(a,b){
 return a===b||a<0||b<0?-1:reefLinks.findIndex(o=>o.ends.includes(a)&&o.ends.includes(b))
}
function reefWork(s,op,i,k){
 const r=s.reef||newReef();
 if(!Object.values(s.b).includes('port')||!validReef(r))return null;
 let cost=0,points=0,sites=r.sites.slice(),flag=r.flag;
 let booking;
 if(op==='invite'){
  booking=reefBooking(r,i,k);
  if(!booking)return null;
  cost=reefInviteCost
 }else if(op==='flag'){
  if(!reefIndex(i)||!r.stamps[i]||i===flag)return null;
  flag=i
 }else{
  if(!reefIndex(i))return null;
  const prev=sites[i];
  if(op==='move'){
   if(prev<0||!reefIndex(k)||prev===sites[k])return null;
   [sites[i],sites[k]]=[sites[k],prev];
   if(s.rp>=40)points=40;else cost=120
  }else if(op==='place'){
   if(!Number.isInteger(k)||k< -1||k>3||k===prev)return null;
   cost=(reefKits[k]?.price||0)-Math.floor((reefKits[prev]?.price||0)*.4);sites[i]=k
  }else return null
 }
 const next={...s,cash:s.cash-cost,rp:s.rp-points,reef:{...r,sites,flag}};
 if(booking)next.reef.booking=booking;
 return {cost,points,next,ok:next.cash>=0&&next.rp>=0}
}
function buildReef(s,op,i,k){
 const plan=reefWork(s,op,i,k);
 if(!plan?.ok)return false;
 const {cash,rp,reef}=plan.next;
 Object.assign(s,{cash,rp,reef});return true
}
function reefEffects(s,city){
 const r=s.reef,links=new Set(),sites=r.sites;
 let fee=0,count=0;
 for(let i=0;i<6;i++){
  const k=sites[i];if(k<0)continue;
  const d=reefKits[k];fee+=d.up;city.work+=d.jobs;count++;
  if(d.energy<0)city.load-=d.energy;else city.energy+=d.energy;
  if(k===0){city.guests+=4;city.demand+=4}
  if(k===1){city.eco+=2;city.support+=4}
  if(k===2)city.eco--;
  if(k===3){city.mine+=3;city.kiln+=3;city.eco-=2}
  const link=reefPair(k,sites[(i+1)%6]);if(link>=0)links.add(link)
 }
 if(links.has(0))city.fare+=5;
 if(links.has(2))city.rp+=5;
 if(links.has(4))city.demand+=5;
 if(links.has(5)){city.eco+=3;city.support+=5}
 const flag=r.flag;
 if(flag===0)city.demand+=5;
 if(flag===2)city.eco+=3;
 if(flag===4)city.energy+=45;
 return {links,fee,count,extra:2*Number(links.has(1))+2*Number(flag===1),flag,bonus:0}
}
// Both calls stay open for two years. In each 18-round cycle every ship sees
// all six requests. Shuffle partners on later voyages without a saved RNG.
function reefSchedule(r,round=Math.floor(r.age/24)){
 const cycle=Math.floor(round/18),block=Math.floor(round/3)%6;
 return [0,1].map(j=>{
  const pos=(round%3)*2+j;
  const booked=r.booking?.[0]===round&&r.booking[1]===j;
  const pair=booked?r.booking[2]:(pos+block+cycle+(pos%2?0:2*(cycle%3)))%6;
  const goal=booked?r.booking[3]:(pair+block+cycle)%6;
  const mark=r.stamps[pair],level=Math.min(2,Math.floor(reefCount(mark&~(1<<goal))/2));
  return {pair,goal,level,months:6+3*level,target:reefCalls[goal][1][level],earned:!!(mark&(1<<goal)),master:cycle>0,gold:!!(r.gold[pair]&(1<<goal))}
 })
}
// A charter replaces one future visit. It never advances the calendar or awards a seal.
const reefInviteCost=600;
function reefBooking(r,pair,goal){
 if(!reefIndex(pair)||!reefIndex(goal)||!r.stamps.every(Boolean)||!r.sites.some(i=>i>=0))return null;
 const round=Math.floor(r.age/24);
 if(r.booking&&r.booking[0]>=round)return null;
 const need=(round+1>=18?r.gold:r.stamps);
 if(need[pair]&(1<<goal))return null;
 const current=reefSchedule(r,round),next=reefSchedule(r,round+1);
 if([...current,...next].some(p=>p.pair===pair&&p.goal===goal))return null;
 // The same ship cannot occupy both berths. Prefer to keep unfinished routes.
 let slot=next.findIndex(p=>p.pair===pair);
 if(slot<0)slot=next.findIndex(p=>p.master?p.gold:p.earned);
 if(slot<0)slot=next.findIndex(p=>p.goal===goal);
 return [round+1,slot<0?1:slot,pair,goal]
}
function reefTrade(s,e,visitors,ore,sea,local,spare,buyers){
 const numbers=[visitors,ore,sea,local,spare,buyers];
 e.calls=reefSchedule(s.reef).map((p,j)=>{
  const linked=e.links.has(p.pair),value=numbers[p.goal],ready=linked&&value>=p.target&&local>0;
  if(ready)e.bonus+=36+p.level*12;
  return {...p,value,linked,ready,hits:s.reef.hits[j]}
 })
}
function reefMonth(s,e){
 const r=s.reef;if(!r||!e)return;
 r.last=[];if(!e.count)return;
 if(e.calls[0].master&&e.calls.every(p=>p.ready))r.together=Math.min(6,r.together+1);
 e.calls.forEach((p,j)=>{
  if(!p.ready)return;
  r.hits[j]=Math.min(p.months,r.hits[j]+1);
  if(r.hits[j]<p.months)return;
  const ship=reefLinks[p.pair].ship;
  if(!p.earned){
   const first=!r.stamps[p.pair];
   r.stamps[p.pair]|=1<<p.goal;
   if(r.flag<0)r.flag=p.pair;
   r.last.push(p.pair);
   notice(s,'沖合　'+(first?ship+'が仲間入り！':ship+'が新しい海印を獲得！'))
  }
  if(p.master&&!p.gold&&r.together===6){
   r.gold[p.pair]|=1<<p.goal;
   if(!r.last.includes(p.pair))r.last.push(p.pair);
   notice(s,'沖合　'+ship+'が同時寄港の金印を獲得！')
  }
 });
 if(++r.age%24===0){r.hits=[0,0];r.together=0}
}

// stories
// First an opportunity on a real lot, then four monthly observations and a visible local outcome.
const stories=[
 {title:'浜の朝市',tag:'水産',kind:'boat',why:'漁港に小さな露店が集まりました。島で味わう魚と、船に積む魚。朝市の先を選べます。',
  when:(s,m)=>m.ship[0]||m.pack[0],
  paths:[['加工品を島の名物に',45,'加工品を1箱以上輸出', (s,m)=>m.fine[0]&&m.ship[0]],['稚魚を育てる浜に',25,'総漁獲を2箱以内にする',(s,m)=>m.ship[0]+m.pack[0]<=2]],
  results:[['朝市から名物の缶詰が誕生','地元の売上＋16万円／月',{cash:16}],['海草の森に稚魚が戻る','海の回復＋3／月、支持＋4',{eco:3,support:4}],['小さな魚市が定着','支持＋2',{support:2}]]},
 {title:'白浜の夜市',tag:'観光',kind:'inn',why:'夕方の船を降りた人たちが、宿の前で足を止めています。海辺の夜をどう過ごしてもらいますか。',
  when:(s,m)=>m.ship[2]>=2,
  paths:[['ランタン通りを開く',45,'宿の2区画以内に公園か遊歩道がある',(s,m,i)=>near(m.city.green,i,2)],['夕方便を呼び込む',55,'観光客を3組以上迎える',(s,m)=>m.ship[2]>=3]],
  results:[['波打ち際の灯りまつり','観光単価＋5万円、支持＋4',{fare:5,support:4}],['夕暮れの定期船が就航','船便＋2枠、観光需要＋2組',{slots:2,demand:2}],['屋台に灯がともる','支持＋2',{support:2}]]},
 {title:'工房の窓明かり',tag:'工芸',kind:'kiln',why:'船に積む前の色ガラスが話題に。見学客を受け入れるか、島の工芸品を海外に広めるか、工房が準備を始めました。',
  when:(s,m)=>m.fine[1]>0,
  paths:[['海辺のガラス展を開く',35,'海の豊かさが70％以上で電気炉を使う',(s,m)=>s.eco>=70&&s.tech.includes(2)],['海外の注文を受ける',40,'ガラスを月3箱以上輸出',(s,m)=>Math.min(m.ship[1],m.fine[1])>=3]],
  results:[['ガラスの灯りが通りを彩る','観光単価＋6万円、地元の売上＋10万円／月',{fare:6,cash:10}],['工房街に夜勤の明かり','売上＋22万円／月、海の回復−1／月',{cash:22,eco:-1}],['軒先で小さな工芸展','支持＋2',{support:2}]]},
 {title:'通りにできた行列',tag:'暮らし',kind:'home',why:'朝の通勤客がパン屋の前に行列を作っています。歩いて楽しむ商店街と、遠くまで通える通勤路のどちらにも育ちそうです。',
  when:(s,m)=>m.city.population>=16,
  paths:[['週末の歩行者天国',35,'住宅の2区画以内に公園か遊歩道がある',(s,m,i)=>near(m.city.green,i,2)],['通勤便を増やす',45,'バス通りか稼働中の鉄道があり、渋滞ゼロ',(s,m)=>(m.city.streets||m.transit.rides)&&!m.transit.jams]],
  results:[['日曜の商店街がオープン','売上＋12万円／月、支持＋5',{cash:12,support:5}],['通勤圏が広がる','働き手＋24人、売上＋10万円／月',{crew:24,cash:10}],['朝のパン屋が定着','支持＋2',{support:2}]]},
 {title:'赤く濁った入り江',tag:'環境',kind:'port',why:'湾内から魚の姿が減り、港の水面が濁っています。海へ流れ込む負荷を減らせば、回復のきっかけが生まれます。',
  when:(s,m)=>s.eco<58,
  paths:[['藻場を植え直す',35,'海の豊かさが横ばいか上向き',(s,m)=>m.ecoChange>=0],['大学に調査を依頼',50,'研究点を毎月3点以上獲得',(s,m)=>m.rp>=3]],
  results:[['浅瀬に小魚が戻る','海の回復＋4／月、支持＋5',{eco:4,support:5}],['水質観測所が稼働','海の回復＋2／月、研究＋3点／月',{eco:2,rp:3}],['港の清掃が続く','海の回復＋1／月',{eco:1}]]},
 {title:'始発列車の旅',tag:'鉄道',kind:'port',why:'海を車窓から見たいという声が集まりました。鉄道を使う人が増えると、駅前の表情も変わります。',
  when:(s,m)=>m.transit.rides>0,
  paths:[['海岸の観光列車',50,'鉄道で宿から旅行客を運ぶ',(s,m)=>m.transit.active.some(l=>l.k===2&&m.transit.served[l.i])],['早朝の貨物列車',45,'鉄道で魚か石英を運ぶ',(s,m)=>m.transit.active.some(l=>l.k!==2&&m.transit.served[l.i])]],
  results:[['海岸列車が人気に','観光単価＋6万円、観光需要＋3組',{fare:6,demand:3}],['積み替えが速くなる','船便＋2枠、売上＋10万円／月',{slots:2,cash:10}],['駅に記念の旗が並ぶ','支持＋2',{support:2}]]},
 {title:'入江に届いた手紙',tag:'群島',kind:'port',why:'定期船が島の名産を持ち帰りました。今度はどの島と一緒に港を盛り上げますか。',
  when:(s,m)=>total(s.ways.deliveries)>0,
  paths:[['灯ノ瀬島の技師を招く',60,'蓄電材の供給中か、同島に定期便を設定',(s)=>s.ways.battery||s.ways.service===1],['潮見島と海辺を整備',35,'潮見島に定期便を設定し、魚を生産',(s,m)=>s.ways.service===0&&m.output[0]]],
  results:[['港に共同発電所が誕生','電力＋40、研究＋2点／月',{energy:40,rp:2}],['二島の海辺がつながる','海の回復＋2／月、観光単価＋4万円',{eco:2,fare:4}],['船着き場で物産市','支持＋2',{support:2}]]},
 {title:'嵐の前の波止場',tag:'防災',kind:'port',why:'台風を前に、港の倉庫と防波堤に整備の相談が届きました。備えが整えば、次の季節に役立ちます。',
  when:(s,m)=>s.t%12===5&&s.ways.age>=12,
  paths:[['停電に備えて蓄電',45,'余剰電力を30以上確保',(s,m)=>m.power-m.need>=30],['岸壁の共同点検',45,'港が2つ以上か桟橋があり、傷んだ設備ゼロ',(s,m)=>(m.ports.length>=2||m.a.pier.length)&&!m.worn.length]],
  results:[['港の予備電源が稼働','電力＋30、支持＋4',{energy:30,support:4}],['応援の船が到着','船便＋2枠、支持＋5',{slots:2,support:5}],['波止場の見回りを継続','支持＋2',{support:2}]]}
];
const legacyPlans=[
 {title:'港の台所をつくろう',tag:'食文化',kind:'port',why:'朝のにぎわいを、一年中使える場所に残す話が出ました。地元の食卓と島外の客、どちらを中心にしますか。',
  paths:[['魚市場の時計台',185,'魚を月2箱以上出荷',(s,m)=>m.ship[0]>=2],['商店街の焼き窯',160,'島に住民が30人以上暮らす',(s,m)=>m.city.population>=30]],
  results:[['市場の時計台','魚の加工能力＋2箱',{can:2}],['街角のパン工房','店の売上＋8万円／月',{cash:8}],['出張の朝市','支持＋2',{support:2}]]},
 {title:'海を望む光の回廊',tag:'観光と工芸',kind:'port',why:'海岸に光を残そうと、宿と職人たちから設計図が届きました。旅の玄関口の風景が変わります。',
  paths:[['色ガラスのアーチ',220,'ガラスを月1箱以上加工',(s,m)=>m.fine[1]>=1],['灯りの散歩道',195,'旅行客を月2組以上迎え、海が70％以上',(s,m)=>m.ship[2]>=2&&s.eco>=70]],
  results:[['港のガラスアーチ','観光単価＋3万円',{fare:3}],['海沿いの灯りの道','観光需要＋2組、支持＋3',{demand:2,support:3}],['海辺の小さな灯火','支持＋2',{support:2}]]},
 {title:'明日の波止場',tag:'港の未来',kind:'port',why:'港を使う人たちが集まり、次の世代のために残す施設を相談しています。',
  paths:[['渡り鳥の保護桟橋',215,'海の豊かさを80％以上に',(s)=>s.eco>=80],['鉄道と船の乗換所',240,'鉄道で月2枠以上輸送',(s,m)=>m.transit.rides>=2]],
  results:[['渡り鳥の保護桟橋','海の回復＋1／月、支持＋3',{eco:1,support:3}],['海と鉄道の乗換所','船便＋2枠',{slots:2}],['小さな待合室','支持＋2',{support:2}]]}
];
stories.push(...legacyPlans);
const legacyFor=[8,9,9,8,10,10,10,10];
function openStory(s,id,p){
 const e=s.city?.episode,b=stories[e?.n]?.paths[p];
 if(!e||e.id!==id||e.part!==0||!b||s.cash<b[1]||!inspect(s).connected.has(e.i))return false;
 delete e.local;delete e.progress;
 s.cash-=b[1];e.part=1;e.choice=p;e.left=4;e.hits=0;
 historyLine(s,stories[e.n].title+'　'+b[0]+'準備に着手。');return true
}
function districtStory(s,m){
 const city=s.city,e=city.episode;
 if(e){
  if(!s.b[e.i]||!m.connected.has(e.i)){
   historyLine(s,stories[e.n].title+'　港との接続が途切れ、催しは終了しました。');city.episode=null;city.next=s.t+2;return
  }
  const b=stories[e.n];
  if(e.part===0&&e.n<8)followTradition(s,m,e);
  if(e.part===1&&b.paths[e.choice][3]({...s,eco:m.oceanBefore},m,e.i))e.hits++;
  if(--e.left>0)return;
  if(e.part===2){
   city.last[e.n]=s.t;city.next=s.t+3;city.episode=null;
   const link=legacyFor[e.n];
   if(e.out!==2&&link!=null&&city.landmarks?.[link]==null)city.invite={n:link,from:b.title};
   return
  }
  e.out=e.part===1&&e.hits>=2?e.choice:e.part===0&&e.n<8&&e.progress>=2&&(e.local===0||e.local===1)?e.local:2;
  if(e.n<8&&e.out!==2){
   if(e.part===1)(city.traditions??={})[e.n]=e.choice;
   else e.hosted=true
  }
  delete e.progress;delete e.local;
  e.part=2;e.left=e.out===2?5:12;
  if(e.n>=8&&e.out!==2){
   (city.landmarks??={})[e.n]=e.out;
   historyLine(s,b.results[e.out][0]+'が完成。これからも島に残ります。');return
  }
  historyLine(s,coord(e.i)+'　'+(e.hosted?'住民主催・':'')+b.results[e.out][0]+'。'+(e.choice!=null&&e.out===2?'条件に届かず、島の人たちが引き継ぎました。':'')+'期間は'+e.left+'か月。');
  return
 }
 if(s.t<city.next||s.ways.age<3)return;
 if(city.invite&&m.ports.length){
  const {n,from}=city.invite;delete city.invite;
  city.episode={n,i:m.ports[0],from,part:0,left:12,id:++city.runs};historyLine(s,from+'から、新しい計画「'+stories[n].title+'」が生まれました。');return
 }
 const eligible=stories.slice(0,8).map((b,n)=>({n,i:m.a[b.kind][0],priority:(city.last[n]??-100)+(n===4?-14:n===7?-12:0)}))
 .filter(z=>z.i!=null&&s.t-(city.last[z.n]??-99)>=10&&stories[z.n].when(s,m))
 .sort((a,b)=>a.priority-b.priority||a.n-b.n);
 const pick=eligible[0];if(!pick)return;
 const {n}=pick,site=m.places.list.find(v=>sights[v.p].story===n);
 const i=site?(s.b[site.i]===stories[n].kind?site.i:site.j):pick.i;
 city.episode={n,i,part:0,left:6,id:++city.runs};historyLine(s,coord(i)+'　'+stories[n].title+'。')
}
