"use strict";

// regatta-art
// The harbour, storefronts and boats are drawn locally. Only the active panel moves.
const fleetColors=['#ffba3f','#eb674d','#5886e4','#42b98d'];
function coastalSky(q){
 const sky=[['#3578af','#b9ebeb','#ffecb5'],['#59bed6','#a5e6f4','#ffebbe'],['#238cd1','#7cdfee','#fff0ca'],['#6e77b2','#ffac77','#ffddb0']][q];
 rect(grad(0,0,0,75,...sky),0,0,480,88);
 oval('#ffefb3',355,38,19);oval('#fff8c8',355,38,14);
 for(let j=0;j<9;j++){
  let x=j*67-43,y=14+rnd(j*7)*20;
  oval('#fff9e4ac',x,y,36,2.4);oval('#fffbee9d',x-8,y-3,15,4.5);oval('#fffbe6ba',x+2,y-1,14,4)
 }
 for(let h=0;h<2;h++)for(let j=-2;j<13;j++){
  let x=j*51-7+26*h,y=29+19*rnd(j*23+h)+10*h;
  poly(h?'#467b88':'#6492a5a6',[x-56,68,x-18,y+9,x-5,y,x+5,y+1,x+39,61,x+61,67]);
  if(!q)poly('#eaf4ed',[x-18,y+9,x-5,y,x+5,y+1,x+16,y+10,x+1,y+6,x-4,y+8,x-10,y+6]);
 }
 for(let j=0;j<32;j++){
  const x=8+j*10,y=59+sin(j*.36)*4;
  const h=rnd(j*233)*10+5;
  rect(j%3?'#ffe5b2':'#fff7ce',x,y-h,10,h+5);
  poly(j%2?'#b85b44':'#398795',[x-2,y-h,x+5,y-h-4,x+11,y-h]);rect('#387079',x+3,y-h+3,2,3)
 }
 for(let j=0;j<8;j++)tree(93+j*16,60,8+rnd(j+23)*13);
 poly('#305e60',[388,64,428,51,480,44,480,69]);poly('#78a664',[387,63,428,49,480,42,480,49,427,54]);
 for(let j=0;j<6;j++)tree(439+j*9,52,10+9*rnd(j*2));
 lightHouse(427,55,.83);
 rect(grad(0,61,0,245,...(q===3?['#509fa6','#237183','#124e71']:['#52c9c8','#168fa9','#066485'])),0,62,480,184);
 for(let j=0;j<245;j++){
  let y=62+180*rnd(j+7),x=rnd(j*2+6)*510-20;
  line('#daf7ea57',.7,x,y,x+3+15*rnd(j*17),y)
 }
 for(let j=0;j<95;j++){
  let y=65+rnd(j+8)*144,x=355+(rnd(j*17)-.5)*(24+y*.45);
  line('#fff1b86a',1.1,x,y,x+18*rnd(5*j),y)
 }
}
function regattaBase(q){
 coastalSky(q);
 for(let j=0;j<4;j++){
  const y=102+j*43;
  for(let x=104;x<420;x+=18){oval('#eff9eb8a',x,y+6,1.2,.7)}
 }
 for(let j=0;j<16;j++){
  let x=409,y=70+j*10;
  rect(j%2?'#0a4e67aa':'#fff9e9bf',x,y,5,10);rect(j%2?'#fff9e9bf':'#0a4e67aa',x+5,y,5,10)
 }
 line('#34576a',2,409,45,409,74);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)rect((i+j)%2?'#fff6d5':'#213e51',410+i*5,45+j*5,5,5);
 oval('#f78b46',409,74,4,2.6);oval('#ffc35c',409,230,5,3)
}
function racer(x,y,t,j,scale=1){
 const v=fleetColors[j];move(x,y,scale);
 for(let i=0;i<8;i++){
  const a=(t*1.42+i*.125+j*.2)%1;
  let x=-13-29*a,y=sin(i*19+t)*2.5+6*a*(i%2===1?-1:1);
  line('#fff9dda1',1.45,x,y,x+2+4*(1-a),y-.4)
 }
 c.rotate(sin(t*2.5+j)*.045);
 oval('#17486d9a',0,1,19,2.5);
 poly('#103b50',[-20,-7,21,-9,14,-1,7,1,-14,1]);poly(v,[-19,-7,21,-9,18,-5,-18,-4]);
 line('#ffebbb',1.25,-19,-7,21,-9);line('#314756',1.3,-2,-7,-2,-33);
 let b=sin(t*4+j)*1.45;
 poly('#fcf8dd',[-3,-32,-3,-10,-19,-11,-15+b,-22]);
 poly(v,[-3,-29,-3,-23,-13+b,-21]);poly(v,[0,-30,17,-11,1,-11,2+b,-19]);
 poly('#fffbde',[3,-23,9,-16,3,-16]);poly(v,[-2,-34,-15,-33+b,-2,-30]);
 oval('#49362d',-9,-10,1.8);rect('#fff4b4',-10.5,-9,3,2);
 line('#fffefa',1.4,6,0,16,-1,22,-5);back()
}
function raceFront(t,elapsed,start,finish,q,celebrate,ratio=1,fromRatio=1){
 const max=Math.max(1,...finish),prior=Math.max(1,...start);
 const f=motion?ease(elapsed/1.12):1;
 for(let j=0;j<4;j++){
  let old=start[j]/prior*fromRatio,now=finish[j]/max*ratio;
  let x=131+259*(old+(now-old)*f);
  racer(x+1.35*sin(t*1.6+j),95+43*j+1.25*sin(t*2.8+j),t,j,1.05)
 }
 for(let j=0;j<9;j++){
  let a=(t*13+183*j)%520-20,y=20+cos(j)*13,b=2.2*sin(t*3+j);
  line('#fffdf5',1.5,a-5,y-b,a,y+1,a+5,y-b)
 }
 if(celebrate)for(let j=0;j<48;j++){
  let y=(t*(36+15*rnd(j+5))+rnd(j+2)*260)%260;
  move(rnd(j+4)*480+8*cos(y*.05),y);c.rotate(t*3.3+j);rect(['#ffd476','#f9ead6','#fc6c4c'][j%3],-2,-3,4,6);back()
 }
}
function drawPanel(id,h,base,front){
 const el=$(id);if(!el)return;
 const d=liteView?1:2;
 const old=c,ctx=el.getContext('2d',{alpha:false}),backdrop=buildSurface(480,h,base,d);
 el.width=480*d;el.height=h*d;ctx.scale(d,d);ctx.lineJoin=ctx.lineCap='round';
 let start=performance.now(),last=0;
 function loop(now){
  if(!dlg.open||!el.isConnected)return;
  if(motion)requestAnimationFrame(loop);
  if(document.hidden||last&&now-last<(compactDraw?54:40))return;
  last=now;const prev=c;c=ctx;
  try{
   c.drawImage(backdrop,0,0,480,h);
   front(motion?now/1000:0,(now-start)/1000)
  }finally{c=prev}
 }
 loop(start);c=old
}
function shopAwning(x,y,scale,j,opened){
 move(x,y,scale);
 const tone=['#e65b43','#138579','#df912c','#4a72af'][j%4];
 rect('#523d33',-46,-54,92,58);rect('#8a5541',-43,-50,86,52);
 for(let z=0;z<8;z++){
  let x=-43+z*10.75,col=opened?z%2?'#ffeed1':tone:'#857f72';
  poly(col,[x,-51,x+11,-51,x+14+(z-4)*.7,-34,x+(z-4)*.7,-34]);
  oval(col,x+5.5+(z-4)*.7,-34,5.9,4.6)
 }
 if(opened){
  rect('#ffd78c',-37,-29,74,26);
  for(let i=0;i<3;i++){
   rect('#784838',-38+i*28,-31,3,29);
   oval('#fffbd7',-24+26*i,-23,3.2);shine(-24+26*i,-23,12,'#ffc561')
  }
  rect('#b66a39',-42,-10,84,14);
  for(let k=0;k<3;k++){
   rect('#eab475',-42+28*k,-10,27,3);
   for(let a=0;a<7;a++)oval(['#fa883e','#98bd4d','#e65139'][(k+j)%3],-36+28*k+(a%4)*5+(a>3?2:0),-12-(a>3?4:0),2.9)
  }
 }else{
  rect('#52666b',-38,-30,76,33);
  for(let i=0;i<7;i++)rect('#a4b2af',-38,-30+i*4.8,76,3.2)
 }
 back()
}
function marketBase(q,n){
 coastalSky(q);
 rect('#dbcba7',0,109,480,90);rect('#bcaa91',0,137,480,4);
 for(let j=0;j<10;j++){
  const x=j*54,y=78+sin(j*2)*5;
  if(n.population){rect(j%3?'#e9bc81':'#ffe2aa',x-8,y,56,46);poly(j%2?'#4f7681':'#bc593c',[x-15,y,x+21,y-18,x+63,y])}
  if(!n.population||j%4===2)tree(x,114,22+rnd(j+55)*40)
 }
 for(let j=0;j<4;j++){
  const x=52+j*119;
  if(n.stores.length)shopAwning(x,117,1.13,j,j<Math.min(4,n.stores.reduce((a,v)=>a+v.tier,0)));
  else {tree(x+12,117,30);streetGarden(x-16,119,2)}
 }
 rect('#53636b',0,144,480,48);rect('#efead1',0,142,480,2);
 for(let j=0;j<17;j++)rect('#ffebb3',j*34,165,17,2);
 for(let j=0;j<10;j++)rect('#f6f4e3',211,144+5*j,49,2.7);
 for(let i=0;i<3;i++)streetPole(6+234*i,140);
 if(n.open)for(let i=0;i<24;i++){
  let x=i*21,y=5+24*Math.abs(sin(x/72));
  line('#554b40',1.3,x,y,x+21,5+24*Math.abs(sin((x+21)/72)));
  poly(i%2?'#e04f34':'#ffbf43',[x,y,x+13,y+2,x+6,y+14]);
 }
}
function marketFront(t,n){
 if(n.locals){
  move(562-(t*46)%650,168,2.45);vehicleBody(7,'bus',-1,0,0);back()
 }
 for(let j=0;j<Math.min(n.population,2+Math.round(n.customers/4),26);j++){
  let dir=j%2?1:-1;
  let x=((t*(14+rnd(j+1)*11)+rnd(231+j)*516)%516)-18;
  move(dir===1?x:480-x,125+13*rnd(j+13),1.7+rnd(j+83)*.68);
  walker(j,x*.36,dir,walkers[j%7],m.wx==='長雨'||m.rough);back()
 }
}

// The pennants fly only for medals actually won. The boats are moored at the main port.
function harbourColours(t){
 let x=s.cup;if(!x||m.ports[0]==null)return;
 const [u,v]=point(m.ports[0]);if(!onMap(u,v,115))return;
 const flags=x.wins.map((n,k)=>n?k:-1).filter(k=>k>=0),r=x.race;
 if(!flags.length&&!r)return;
 if(r&&!flags.includes(r.k))flags.push(r.k);
 move(u+20,v+3);
 for(let j=0;j<flags.length;j++){
  const k=flags[j];let h=60-j*5,base=j*8-6,phase=t*3-j*1.2;
  line('#604139',2,base,3,base,-h);line('#f9e8a3',.8,base+.4,2,base+.4,-h);
  oval('#ffd365',base,-h,1.8);
  move(base,-h+2);
  let v=sin(phase)*1.2,w=sin(phase+1.2)*1.75;
  poly(cupFlags[k],[0,0,6,v,15,w,12,w+4,15,w+8,6,v+8,0,8],'#ffeeb2',.52);
  if(x.wins[k]){oval('#fce376',4,4+v,2.3);oval('#fffcdb',4,4+v,1.1)}
  back()
 }
 back();
 const h=x.history[0];
 if(h&&h.rank===1&&s.t-h.quarter*3<=5){
  for(let j=0;j<13;j++){
   const a=j/12;
   let y=v-34+sin(a*Math.PI)*12+1.6*sin(j*.78+t*3),x=u-43+j*6;
   line('#703929',.74,x,y,x+6,v-34+sin((j+1)/12*Math.PI)*12+1.6*sin((j+1)*.78+t*3));
   poly(['#ffcc43','#ef6542','#fff6dc'][j%3],[x,y,x+5,y+sin(j*.62+1),x+3.5,y+7])
  }
 }
}
function storefrontLife(t,L){
 for(const shop of m.market.stores){
  if(!shop.tier)continue;
  const [x,y]=point(shop.i);if(!onMap(x,y))continue;
  move(x-5,y+16,.95);
  let count=shop.tier;
  if(cam.scale>.55){
   for(let j=0;j<count;j++){
    move(10*j-4,1-Math.abs(10*j-10)*.44);
    rect('#93522c',-4,-4,9,4);rect('#fbb85c',-4,-5,9,2);
    for(let k=0;k<4;k++)rect((j+k)%2?'#fff3cd':j%2?'#248677':'#de5445',-4.5+2.4*k,-10,2.45,4);
    if(L.dark>.3)shine(0,-6,6,'#ffc653',L.dark);
    back()
   }
   move(6*sin(t+shop.i),4,1);walker(shop.i,sin(t*2.3)*1.7,cos(t+shop.i)>0?1:-1,walkers[shop.i%7],m.rough);back()
  }else{
   rect('#ffdfab',-5,-6,count*5,4);rect('#ce5130',-5,-6,count*5,2)
  }
  back()
 }
}

// regatta
const cupIcons=['guest','kiln','park'],cupFlags=['#f19144','#338bb5','#20a477'];
function cupTab(){
 const tab=$('cupTab'),r=s.cup?.race,recent=s.cup?.history?.[0];
 tab.hidden=!m.has||!!planLine||!!hotSite||!!practice||wideView;
 $('frame').classList.toggle('cupsOn',!tab.hidden);
 let title=r?cupTitles[r.k]+' '+(3-s.t%3)+'月':recent&&s.t-recent.quarter*3<=5?recent.rank+'位':'群島杯';
 tab.classList.toggle('entered',!!r);
 updateBar('cupTab',cupIcon()+(r?'あと'+(3-s.t%3)+'か月':title));
 tab.setAttribute('aria-label',r?'群島杯 '+cupTitles[r.k]+' 残り'+(3-s.t%3)+'か月':'群島杯を開く')
}
function cupIcon(){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l-1 7a5 5 0 0 1-10 0L6 3Zm6 12v6m-5 0h10M6 5H2q0 7 6 7m10-7h4q0 7-6 7"/><path stroke="none" fill="currentColor" d="m12 5 1 2 2 .3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1L9 7.3l2-.3Z"/></svg>'
}
function marketLink(){
 const n=m.market;
 return passBtn('market','home','島の商店街',n.open?'営業 '+n.open+'街区　月＋'+n.sales+'万':n.locals?'地元で働く人 '+n.locals+'人':'住民を迎えよう')
}
function marketPanel(){
 const n=m.market,t=m.city,shops=n.stores.slice().sort((a,b)=>b.shop-a.shop||b.traffic-a.traffic);
 let tease=!t.population?(t.homes?'月を進めて最初の住民を迎えよう':'港か道路の隣に住宅を置こう'):!n.jobs?'宿や漁港を建てて働き口をつくろう':n.away?'島外からの応援 '+n.away+'人':n.open?'今日も開店！':'商店街の開店準備';
 let shelf='<div class="windowView"><canvas id="marketArt" aria-label="島の商店街"></canvas><strong>'+tease+'</strong></div>'+
 plates(['地元の雇用',n.locals+' / '+n.jobs+'人'],['買い物客',n.customers+'人'],['店の収入',coinVal(n.sales)])+
 '<div class="workBand"><div><b>港の応援 '+n.away+'人</b><strong>'+(n.grace?'開拓支援 あと'+n.grace+'か月':n.fee?'利益の分配 −'+n.fee+'万':'分配 0万')+'</strong></div>'+bar(n.locals,n.jobs||1)+'</div>'+
 '<div class="alleyActs">'+btn('tool:home',pic('home')+'住宅','soft')+btn('tool:park',pic('park')+'公園','soft')+btn('tool:inn',pic('inn')+'宿','soft')+'</div>';
 const all=shops.map(o=>{
  const stage=rankOf(lotFor(s,o.i)),benefit=[o.green?'緑地':'',o.linked?'鉄道':''].filter(Boolean);
  const next=!stage?'街区の発展を待とう':o.tier===3?'にぎわい最高潮':o.traffic<[5,14,28][o.tier]?'次まで客＋'+([5,14,28][o.tier]-o.traffic)+'人':o.tier>=stage?'街区の発展を待とう':'開店準備';
  const icon=o.tier===3?'#f8b546':o.tier===2?'#009489':'#89aca0';
  return btn('shopLot:'+o.i,'<i style="background:'+icon+'"></i><span><b>'+coord(o.i)+'　'+shopNames[o.tier]+'</b><small>雇用 '+o.local+'人 ・ 客 '+o.traffic+'人'+(benefit.length?' ・ '+benefit.join('＋'):'')+'</small></span><span><b>＋'+o.shop+'万</b><small>'+next+'</small></span>'+ic('go'),'shopLine')
 }).join('');
 modal('market','島の商店街',shelf+
 (all?sub('住宅街',pill(n.open+'街区で営業'))+all:'')+
 fold('お店が育つ条件',para('住民の約6割が働き手。仕事が増えるほど、地元のお店にお客さんが来ます。2区画以内の緑地と鉄道で客数がそれぞれ25％増えます。')+para('発展2段階で客5人から露店が開き、3段階で島の収入になります。客14人で商店、4段階で客28人なら商店街に。')+para('最初の12か月は港が応援費を負担。その後6か月かけて、島外の働き手の割合に応じ、黒字の一部を分けます。'))+stepBack('town','街の暮らし'));
 drawPanel('marketArt',188,()=>marketBase(cupQuarter(s.t),{...n,population:t.population}),t=>marketFront(t,{...n,population:m.city.population}))
}
function cupRecord(){
 const cup=s.cup;
 if(!cup?.history.length)return '';
 return fold('優勝旗　'+cup.best.filter(v=>v===4).length+' / 12　・　これまでの大会',
 '<div class="trophyShelf"><i></i>'+cupSeasons.map(n=>'<b>'+n+'</b>').join('')+cupTitles.map((n,k)=>'<b>'+n+'</b>'+cup.best.slice(k*4,k*4+4).map((v,i)=>'<span class="trophy'+v+'" title="'+cupTest(s,m,k,i*3).title+'">'+(v===4?cupIcon():v?5-v+'位':'–')+'</span>').join('')).join('')+'</div>'+
 cup.history.map(h=>fact(month(h.start)+'　'+h.name,h.scores[0]+'点 ・ '+h.rank+'位')).join(''))
}
function cupRaceArt(scores,label){
 return '<div class="cupWater"><canvas id="raceArt" aria-label="4か国の順位を表す帆船"></canvas><div class="raceLabel">'+label+'</div>'+
 cupFleets.map((n,i)=>'<div class="lane" style="top:'+(34.6+i*18.25)+'%;--sail:'+fleetColors[i]+'"><span>'+n+'</span><strong>'+scores[i]+'</strong></div>').join('')+'</div>'
}
function drawRace(start,end,q,won=false,ratio=1,fromRatio=1){
 drawPanel('raceArt',236,()=>regattaBase(q),(t,age)=>raceFront(t,age,start,end,q,won,ratio,fromRatio))
}
function raceLog(h){
 if(!h.stops?.length)return '';
 const signalMonth=h.boost<0?0:h.boost%12+1;
 const best=h.stops.reduce((a,b)=>a.star>=b.star?a:b);
 const gain=best.star-(h.stops.find(p=>p.month===signalMonth)?.star||0);
 const message=h.rank!==1&&gain>0?'<small class="raceTip">'+best.month+'月に勝負なら、さらに'+gain+'点</small>':'';
 return '<div class="regLog">'+h.stops.map(p=>'<div class="'+(p.month===signalMonth?'raised':'')+'"><small>'+p.month+'月'+(p.month===signalMonth?' ★×2':'')+'</small><b>'+p.total+'点</b></div>').join('')+'</div>'+message
}
function cupOutcome(before){
 const h=s.cup?.history[0];if(!h)return cupPanel();
 let q=h.quarter%4,win=h.rank===1,delta=Math.max(...h.scores)-h.scores[0];
 modal('podium',cupSeasons[q]+'の群島杯',cupRaceArt(h.scores,h.name+'　'+(win?'優勝！':h.rank+'位'))+
 '<div class="resultTitle">'+jewel(win?'medal':cupIcons[h.k])+'<div><b>'+(win?'港に優勝旗が立ちました':'首位まであと'+delta+'点')+'</b><small>'+cupTitles[h.k]+'部門　'+cupTierNames[h.league]+'級　'+h.scores[0]+'点</small></div></div>'+
 raceLog(h)+keepHarbourButton()+btn('cupBack',ic('eye')+'島に戻る',showcase?'soft block':'key block')+btn('cup','次の大会を見る '+ic('go'),'go block')+cupRecord());
 drawRace(before||h.scores,h.scores,q,win,1,before?1-1/(3-h.start%3):1)
}
function starChart(s,m,k){
 const month=s.t%3;
 const sail=[];
 for(let j=month;j<3;j++){
  const time=s.t+j-month,f=cupTest(s,m,k,time),now=j===month;
  const title=f.rows[2].name,pts=f.rows[2].max;
  sail.push('<div class="'+(now?'now':'')+'"><small>'+(now?'今月':(time%12+1)+'月')+'　★'+pts+'</small><b>'+title+'</b></div>')
 }
 if(sail.length===1)return '';
 return '<div class="starChart" aria-label="大会の予定">'+sail.join('')+'</div>'
}
function cupPanel(k,from,keep=false){
 if(!m.has){closeModal();select('port');say('貿易港を置くと群島杯に参加できます');return}
 const r=s.cup?.race,last=s.cup?.history?.[0],q=cupQuarter(s.t),left=3-s.t%3;
 const scores=r?r.scores:[0,0,0,0],f=r?cupForecast(s,m):null;
 k=r?r.k:k??(last?(last.k+1)%3:0);
 if(![0,1,2].includes(k))k=0;
 const trial=f?.trial||cupTest(s,m,k),level=r?r.league:cupLeague(s,k),isSet=r?.boost===s.t,used=r?.boost>=0&&!isSet;
 const rank=r&&s.t>r.start?1+scores.slice(1).filter(n=>n>scores[0]).length:0;
 let label=cupSeasons[q]+'の群島杯　'+(rank?rank+'位 ・ ':'')+'残り'+left+'か月';
 let html=cupRaceArt(scores,label);
 if(!r){
  html+='<div class="courses">'+cupTitles.map((title,j)=>choice('course:'+j,picture(cupIcons[j])+'<b>'+title+'</b><small>'+cupTest(s,m,j).base+'点</small>',k===j,'track')).join('')+'</div>';
 }else{
  html+='<div class="priorityLine"><b>島の船便を変更</b><span>月収支 '+coinVal(m.net)+'</span></div><div class="cupOrder">'+['おまかせ','水産','鉱工','観光'].map((n,i)=>{
   const focus=i-1,z=s.focus===focus?m:inspect({...s,focus}),score=cupForecast(s,z).pts[0];
   return btn('cupFocus:'+focus,'<span>'+n+'</span><small>'+score+'点</small>',s.focus===i-1?'chosen':'',false,n+(i?'優先':'')+'で船便を配分')}).join('')+'</div>';
 }
 const tag=r?'今月 ＋'+f.pts[0]+'点':'今月 '+trial.base+'点';
 html+='<div class="cupTask"><div class="testHead"><b>'+trial.special+'</b><small>'+cupTierNames[level]+'級</small><strong>'+tag+'</strong></div>'+
 trial.rows.map((w,i)=>btn('cupGoal:'+i+'.'+k,'<span>'+(i===2?'★ ':'')+w.name+'</span>'+bar(w.points,w.max)+'<small>'+w.read+'</small><b>＋'+(w.points*(isSet&&i===2?2:1))+'</b>'+ic('go'),'testRow',false,w.name+'の対策を開く')).join('')+'</div>';
 if(r){
  const leftNow=3-s.t%3;
  html+=starChart(s,m,k)+'<div class="signal">'+btn('signal',ic('flag')+(used?'使用済み':isSet?'勝負を取り消す':'今月で勝負'),isSet?'lit':'',used||!isSet&&trial.boost===0)+
  '<div><b>'+(used?'勝負は使用済み':isSet?'★ 今月は2倍！':'★ 一度だけ2倍')+'</b><small>'+(used?'残り'+leftNow+'か月':isSet?'加点 ＋'+trial.boost+'点':trial.boost?'いま使うと ＋'+trial.boost+'点':'★の条件を満たそう')+'</small></div></div>'+
  '<div class="cupBtns">'+btn('cupBack',ic('map')+'島へ','soft')+btn('cupNext',left===1?'今月の結果を見る '+ic('go'):'翌月へ '+ic('go'),'key')+'</div>';
 }else{
  html+=starChart(s,m,k)+btn('enterCup:'+k,cupIcon()+cupTitles[k]+'で参加する','key block')+
   '<div class="cupHint">'+(showcase?'保存なしの見本':'参加無料')+' ・ 4か国で'+left+'か月勝負</div>';
  if(last)html+=btn('podium',cupIcon()+' 前回　'+last.name+'　'+last.rank+'位 ›','soft block')
 }
 html+=cupRecord()+fold('群島杯の遊び方',para('春夏秋冬の3か月ごとの大会。途中参加なら、ライバルも同じ月からスタート。成績は得点の合計で、同点は同順位です。')+
 para('★はその月の満点。月ごとに変わる注文と配点を見て、一度だけ★の得点を2倍にできます。船便の配分や島づくりで今月の点数が変化。島での自動進行や翌月でも大会が進みます。')+
 para('各部門で2勝か議案1件の実現で近海級、4勝か議案3件の実現で外洋級へ。優勝すると港に旗が立ちます。次の大会への参加は自由です。')+
 (k===2?para('海の得点は月末の豊かさ65％から100％までで計算。'):''));
 modal('cup',r?'群島杯 ・ '+cupTitles[k]:'群島杯',html,keep);
 const progress=r?(s.t-r.start)/(3-r.start%3):0;
 drawRace(from||scores,scores,q,false,progress,from?Math.max(0,progress-1/(3-r.start%3)):progress)
}
function cupAction(f,id){
 const k=Number(id),r=s.cup?.race;
 switch(f){
 case 'market':marketPanel();break;
 case 'shopLot':if(m.a.home.includes(k)){select('see');focusTile(k);hover=k;inspectTile(k)}break;
 case 'cupSample':startSample();$('toast').hidden=true;cupPanel(0);break;
 case 'cup':cupPanel();break;
 case 'podium':cupOutcome();break;
 case 'cupQuick':if(!r&&s.cup?.history[0]&&s.t-s.cup.history[0].quarter*3<=5)cupOutcome();else cupPanel();break;
 case 'cupBack':closeModal();break;
 case 'course':cupPanel(k,null,true);break;
 case 'cupGoal':{
  let [j,subject]=id.split('.').map(Number);
  const row=cupTest(s,m,subject).rows[j];if(!row)break;
  let [a,b]=row.action.split(':');
  if(a==='market')marketPanel();else if(a==='project')openPanel(+b);
  else if(a==='trade')trade();else if(a==='policy')policy();else if(a==='tool')select(b);
  break
 }
 case 'enterCup':
  stash();if(!enterCup(s,k)){undo.pop();break}
  refresh(false);cupPanel(k);break;
 case 'signal':
  if(!r||r.boost!==s.t&&!cupTest(s,m,r.k).boost)break;stash();if(!signalCup(s)){undo.pop();break}
  refresh(false);cupPanel(r.k,null,true);break;
 case 'cupFocus':if(r&&[-1,0,1,2].includes(k)&&s.focus!==k){stash();s.focus=k;refresh(false);cupPanel(r.k,null,true)}break;
 case 'cupNext':{
  if(!r)break;
  const before=r.scores.slice(),time=s.t;
  speed(0);advance();
  if(time===s.t){budget();break}
  if(s.cup.race)cupPanel(r.k,before,true);else cupOutcome(before);break
 }
 default:return false
 }
 return true
}

// atoll
// All tentative changes live outside the saved town.
const reefLetter=i=>'ABCDEF'[i];
const islandLabel=k=>k<0?'空き':reefKits[k].name;
const reefOfferName=p=>reefLinks[p.pair].ends.map(islandLabel).join(' ＋ ');
const hasReefUndo=()=>undo.length&&(undo.at(-1).focus!==s.focus||JSON.stringify(undo.at(-1).reef)!==JSON.stringify(s.reef));
let reefView=null;
function reefChoice(i=-1){
 const r=s.reef||newReef();
 if(!reefIndex(i))i=Math.max(0,r.sites.indexOf(-1));
 return {i,op:'',k:-1,help:-1}
}
function reefCallsNow(r,model){
 if(model.reef)return model.reef.calls;
 const preview={bonus:0,links:new Set()};
 reefTrade({reef:r},preview,model.ship[2],model.ship[1],clamp(s.eco+model.ecoChange,18,100),model.market.locals,model.power-model.need,model.market.customers);
 return preview.calls
}
function offerChoice(p,r){
 // Prefer an empty neighbour to a replacement. A hint never authorizes a purchase.
 let picks=[];
 for(let a=0;a<6;a++)for(const ends of [reefLinks[p.pair].ends,reefLinks[p.pair].ends.slice().reverse()]){
  const pair=[a,(a+1)%6],need=pair.map((i,n)=>({i,k:ends[n]})).filter(v=>r.sites[v.i]!==v.k);
  picks.push({pair,need,score:need.length+need.filter(v=>r.sites[v.i]>=0).length*6})
 }
 const best=picks.sort((a,b)=>a.score-b.score)[0];
 // Reuse existing platforms instead of proposing a second purchase.
 if(best.need.length===1){
  const dst=best.need[0];
  const src=r.sites.findIndex((k,i)=>k===dst.k&&!best.pair.includes(i));
  if(src>=0)return {move:true,need:[{i:src,k:dst.i}]}
 }
 return best
}
function reefPriority(p){
 if(!p.linked||!m.market.locals||p.ready||p.goal>1||p.hits>=p.months)return null;
 const focus=p.goal===0?2:1;
 if(s.focus===focus)return null;
 const next=inspect({...s,focus});
 return next.ship[focus]>m.ship[focus]?{focus,next}:null
}
function reefRequest(p,j){
 const who=reefLinks[p.pair],test=reefCalls[p.goal],done=p.hits>=p.months;
 let status=done?'達成！':p.ready?'＋'+(36+p.level*12)+'万':!p.linked?'隣に置く':!m.market.locals?'雇用が必要':test[3];
 if(p.linked&&!done&&!p.ready&&m.market.locals&&p.goal<2){
  const k=p.goal===0?2:1;
  if(m.ship[k]>=m.made[k])status=p.goal===0?'宿を増やす':'工房を増やす';
  else if(m.ship[k]>=m.want[k])status='需要不足';
  else if(s.focus===k)status='船便を増やす'
 }
 return btn('reefCall:'+j,sketch(flagSprite(p.pair))+
 '<span><b>'+reefOfferName(p)+'</b><small>'+test[0]+' '+Math.max(0,p.value)+' / '+p.target+test[2]+'　'+(done?who.ship:status)+'</small></span>'+
 '<span class="mooring"><b>'+(done?(p.gold?'金印':'★ 達成'):p.hits+'/'+p.months+'か月')+'</b>'+bar(p.hits,p.months)+'</span>'+ic('go'),'refOrder'+(p.ready?' ready':''),false,who.ship+'　'+reefOfferName(p)+'　'+status)
}
function reefPanel(i=-1,opts=null,keep=false){
 if(!m.has||practice)return;
 const r=s.reef||newReef(),v=reefView=opts||reefChoice(i),index=v.i,old=r.sites[index];
 const calls=reefCallsNow(r,m);
 const tuning=v.op==='priority'?reefPriority(calls[v.help]):null;
 const moving=v.op==='move',plan=v.op&&!tuning?reefWork(s,v.op,index,v.k):null;
 const map=plan?plan.next.reef:r,look=plan?inspect(plan.next):m;
 const paid=plan?.points?plan.points+' pt':plan?.cost<0?'＋'+(-plan.cost)+'万':(plan?.cost||0)+'万';
 const occupied=old>=0;
 let title=reefLetter(index)+'　'+islandLabel(old);
 const target=plan?.next.reef.sites[index];
 if(plan)title+=' → '+(moving?reefLetter(v.k):target<0?'撤去':islandLabel(target));
 const active=look.reef?.links||new Set();
 const marks=total(r.stamps.map(reefCount));
 const around=[(index+5)%6,(index+1)%6];
 let html='<div class="refMap"><canvas id="seaRing" aria-label="沖合の6区画"></canvas>'+
 chartWater.map(([x,y],j)=>{
  const name=map.sites[j]<0?'＋':islandLabel(map.sites[j]);
  return '<button class="refPin'+(map.sites[j]<0?' empty':'')+(j===index?' chosen':'')+(moving&&j===v.k?' dest':'')+'" data-do="reefSite:'+j+'" aria-label="'+reefLetter(j)+'　'+islandLabel(map.sites[j])+'" aria-pressed="'+(j===index)+'" style="left:'+x/4.8+'%;top:'+y/2.8+'%"><b>'+reefLetter(j)+'</b><span>'+name+'</span></button>'
 }).join('')+'</div>';
 html+='<div class="refHead"><b>'+title+'</b><small>資金 '+fmt(s.cash)+'万</small></div>';
 if(!moving&&!tuning){
  html+='<div class="refKits">'+reefKits.map((d,k)=>choice('reefKit:'+k,sketch(reefSprite(k))+'<b>'+d.name+'</b><small>'+(old===k?'建設済み':d.price+'万')+'</small>',plan?target===k:k===old,'refKit',k===old)).join('')+'</div>';
 }
 if(tuning){
  const {focus,next}=tuning;
  html+='<div class="refPlan"><b>船便　'+namesPriority[s.focus+1]+' → '+sectors[focus]+'を優先</b>'+
   '鉱工 '+m.ship[1]+' → '+next.ship[1]+'箱　宿泊 '+m.ship[2]+' → '+next.ship[2]+'組'+
   '<div>月収支 '+coinVal(m.net)+' → '+coinVal(next.net)+'</div>'+
   '<b>'+next.reef.calls.map(q=>reefLinks[q.pair].ship+' '+(q.ready?'寄港':'待機')).join('　')+'</b></div>'+
   '<div class="refCommit">'+btn('reefCancel','戻る','soft')+btn('reefPriority',sectors[focus]+'を優先する','key')+'</div>'
 }else if(plan){
  const b=moving?(old!==map.sites[index]&&map.sites[index]>=0?'入れ替える':'移す'):v.k===-1?'撤去する':occupied?'建て替える':'建てる';
  const change=[...active].filter(k=>!m.reef?.links.has(k));
  const lost=[...(m.reef?.links||[])].filter(k=>!active.has(k));
  const items=change.map(k=>'＋ '+reefLinks[k].name+'　'+reefLinks[k].perk).concat(lost.map(k=>'− '+reefLinks[k].name));
  const d=reefKits[target];
  html+='<div class="refPlan">'+(v.help>=0?'<b>'+reefLinks[calls[v.help].pair].ship+'　'+reefOfferName(calls[v.help])+'</b>':'')+(moving?'移設先を選び直せます':d?d.tip+'・雇用'+d.jobs+'人・維持'+d.up+'万／月':'建設費の4割を回収')+
   items.map(t=>'<b>'+t+'</b>').join('')+
   '<div>月収支 '+sign(m.net)+' → '+coinVal(look.net)+'　電力余裕 '+sign(look.power-look.need)+'</div></div>'+
   '<div class="refCommit">'+btn('reefCancel','戻る','soft')+btn('reefCommit',plan.ok?paid+'　'+b:'資金不足　あと'+fmt(-plan.next.cash)+'万','key',!plan.ok)+'</div>'
 }else{
  let context=moving?'移したい先を地図で選ぶ':occupied?reefKits[old].tip+'・維持'+reefKits[old].up+'万／月':'海の＋を選んで、建てたい施設をタップ';
  if(!moving&&v.help>=0)context=reefLinks[calls[v.help].pair].name+'　'+reefOfferName(calls[v.help])+'を隣同士に';
  const nearby=around.map(n=>reefPair(old,r.sites[n])).filter(n=>n>=0);
  html+='<div class="refInfo">'+context+(!moving&&nearby.length?'<b>'+[...new Set(nearby)].map(k=>reefLinks[k].perk).join('・')+'</b>':'')+'</div>';
  if(moving)html+=btn('reefCancel','移設をやめる','soft block');
  else if(occupied)html+='<div class="refMoves">'+btn('reefMove','移設・入替　'+(s.rp>=40?'40 pt':'120万'),'soft')+btn('reefKit:-1','撤去','hollow')+'</div>'
 }
 if(!plan&&!moving&&!tuning)html+='<div class="refRow">'+btn('reefFleet',ic('flag')+' 船団 '+r.stamps.filter(Boolean).length+'/6','soft')+btn('reefUndo',ic('undo')+' 戻す','hollow',!hasReefUndo())+btn('reefNext','翌月 '+ic('go'),'go')+'</div>';
 html+='<div class="refHead"><b>寄港のリクエスト</b><small>'+(m.reef?.count?'あと'+(24-r.age%24)+'か月':'開発から24か月')+'</small></div>'+
 (calls[0].master?'<div class="refDuo">金印　各船の目標達成 ＋ 同時寄港 '+r.together+' / 6か月</div>':'')+
 calls.map((p,j)=>reefRequest(p,j)).join('');
 if(s.reef?.last?.length){
  const win=reefSchedule(r,Math.floor((r.age-1)/24)).filter(p=>r.last.includes(p.pair));
  html+=btn('reefFleet',r.last.map(i=>reefLinks[i].ship+'　'+(win.find(p=>p.pair===i)?.gold?'金印':reefCount(r.stamps[i])===1?'仲間入り！':'海印')).join('・')+' ›','key block')
 }
 html+=fold('次の寄港先・遊び方',para(reefSchedule(r,Math.floor(r.age/24)+1).map(p=>reefOfferName(p)+' ＋ '+reefCalls[p.goal][0]+p.target+reefCalls[p.goal][2]).join('<br>'))+
  para('2施設を隣同士に。島で住民が働き、その月の条件を満たすと毎月36〜60万円。途中で途切れても、その期の達成月数は残ります。')+
  para('初達成で船が仲間入り。船を1隻選ぶと島に特典がつきます。6隻×6つの条件で海印は全36種。現在 '+marks+'個です。')+
  para('2巡目からは各船の目標を達成し、同じ期間中に2隻が一緒に6か月寄港すると金印に変わります。')+
  para('24か月で寄港する船と条件が交代。依頼を見送っても罰金はありません。移設は研究点40pt、足りない時は120万円。')+
  para('隣同士の特典は種類ごとに1回。撤去・建て替えは建設費の4割を回収。月収支には購入後の配当を反映し、整備と契約の精算は含みません。'));
 modal('reef','沖合開発',html,keep);drawPanel('seaRing',280,()=>reefBase(map),t=>reefFront(t,map,index))
}
function inviteChoices(r){
 const options=[];
 if(!r.stamps.every(Boolean))return options;
 for(let pair=0;pair<6;pair++)for(let goal=0;goal<6;goal++){
  if(reefBooking(r,pair,goal))options.push({pair,goal,earned:!!(r.stamps[pair]&(1<<goal))})
 }
 return options.sort((a,b)=>Number(a.earned)-Number(b.earned))
}
function invitationLabel(r){
 const round=Math.floor(r.age/24);
 if(r.booking&&r.booking[0]>=round){
  const [when,,p,g]=r.booking;
  return '<div class="refDuo">'+(when===round?'招待中':'次回の招待')+'　'+reefLinks[p].ship+'・'+reefCalls[g][0]+'</div>'
 }
 return inviteChoices(r).length?btn('reefInvite','次の寄港に招く　'+reefInviteCost+'万 ›','soft block'):''
}
let invitePick=null;
function invitePanel(ship=-1,target=-1){
 const r=s.reef;if(!r)return;
 const list=inviteChoices(r);
 const v=list.find(p=>p.pair===ship&&p.goal===target)||list.find(p=>p.pair===ship)||list[0];
 if(!v)return;
 const plan=reefWork(s,'invite',v.pair,v.goal);if(!plan)return;
 invitePick=v;
 const [round,slot]=plan.next.reef.booking,old=reefSchedule(r,round)[slot],next=reefSchedule(plan.next.reef,round)[slot];
 const button=(action,label,on,off)=>'<button data-do="'+action+'" aria-pressed="'+on+'" '+(off?'disabled':'')+'>'+label+'</button>';
 const board='<div class="refHead"><b>次の寄港まで '+(round*24-r.age)+'か月</b><small>資金 '+fmt(s.cash)+'万</small></div>'+
 '<div class="inviteBoats">'+reefLinks.map((o,i)=>button('reefShip:'+i,sketch(flagSprite(i))+'<b>'+o.ship+'</b>',i===v.pair,!list.some(p=>p.pair===i))).join('')+'</div>'+
 '<div class="refHead"><b>狙う印</b><small>今期・次期の依頼を除く</small></div>'+
 '<div class="inviteGoals">'+reefCalls.map((o,i)=>{
  const found=list.find(p=>p.pair===v.pair&&p.goal===i),bit=1<<i;
  const label=found?(found.earned?'金印へ':'海印へ'):r.gold[v.pair]&bit?'金印済':round<18&&r.stamps[v.pair]&bit?'海印済':'予定あり';
  return button('reefGoal:'+i,'<b>'+o[0]+'</b><small>'+label+'</small>',i===v.goal,!found)
 }).join('')+'</div>'+
 '<div class="refPlan">'+reefLinks[old.pair].ship+'・'+reefCalls[old.goal][0]+' に代えて'+
 '<b>'+reefLinks[v.pair].ship+'　'+reefOfferName(next)+'</b>'+
 '目安　'+reefCalls[v.goal][0]+(v.goal===4?'＋':' ')+next.target+reefCalls[v.goal][2]+'以上を'+next.months+'か月'+
 (v.earned?'<br>金印には2隻同時に6か月の寄港も必要':'')+'</div>'+
 '<div class="refCommit">'+btn('reefFleet','戻る','hollow')+btn('reefReserve',plan.ok?reefInviteCost+'万で招く':'あと'+fmt(-plan.next.cash)+'万','key',!plan.ok)+'</div>';
 modal('invite','船を招待',board,true)
}
function reefFleetPanel(){
 const r=s.reef||newReef();
 const html='<div class="refHead"><b>旗艦を1隻選ぶ</b><small>海印 '+total(r.stamps.map(reefCount))+' / 36'+(r.age>=432?'・金印 '+total(r.gold.map(reefCount)):'')+'</small></div>'+invitationLabel(r)+
 reefLinks.map((link,i)=>{
  const active=r.flag===i,open=!!r.stamps[i];
  const seals=['宿','鉱','海','職','電','店'].map((v,n)=>'<i class="'+(r.gold[i]&(1<<n)?'gold':r.stamps[i]&(1<<n)?'stamp':'')+'">'+v+'</i>').join('');
  return btn('reefFlag:'+i,sketch(flagSprite(i))+'<span><b>'+link.ship+'　'+(active?'運航中':open?'':'未獲得')+'</b><small>'+link.gift+'</small><small>'+link.ends.map(islandLabel).join(' ＋ ')+'</small><span class="refSeals">'+seals+'</span></span><b>'+reefCount(r.stamps[i])+'/6</b>','refShip'+(active?' flying':''),active||!open)
 }).join('')+stepBack('reef','沖合開発へ');
 modal('fleet','ミラの船団',html)
}
function reefAction(f,id){
 if(!f.startsWith('reef'))return false;
 const k=Number(id),v=reefView,r=s.reef||newReef();
 if(!m.has||practice)return true;
 if(f==='reef'){reefPanel();return true}
 if(f==='reefFleet'){reefFleetPanel();return true}
 if(f==='reefInvite'&&view==='fleet'){invitePanel();return true}
 if(view==='invite'&&invitePick){
  const {pair,goal}=invitePick;
  if(f==='reefShip')invitePanel(k);
  if(f==='reefGoal')invitePanel(pair,k);
  if(f==='reefReserve'&&reefWork(s,'invite',pair,goal)?.ok){
   stash();buildReef(s,'invite',pair,goal);invitePick=null;refresh();reefFleetPanel()
  }
  return true
 }
 if(f==='reefFlag'&&view==='fleet'){
  if(reefWork(s,'flag',k)?.ok){stash();buildReef(s,'flag',k);refresh();reefFleetPanel()}return true
 }
 if(!v||view!=='reef')return true;
 if(f==='reefSite'&&reefIndex(k)){
  if(v.op==='move')reefPanel(v.i,{...v,k},true);
  else if(v.op==='place'&&v.k>=0&&r.sites[k]!==v.k)reefPanel(k,{...v,i:k},true);
  else reefPanel(k,null,true)
 }else if(f==='reefKit')reefPanel(v.i,{...v,op:'place',k,help:-1},true);
 else if(f==='reefMove')reefPanel(v.i,{...v,op:'move',k:-1,help:-1},true);
 else if(f==='reefCancel')reefPanel(v.i,null,true);
 else if(f==='reefPriority'&&v.op==='priority'){
  const pick=reefPriority(m.reef.calls[v.help]);
  if(pick){stash();s.focus=pick.focus;refresh(false);reefPanel(v.i)}
 }else if(f==='reefCommit'){
  if(!reefWork(s,v.op,v.i,v.k)?.ok)return true;
  stash();buildReef(s,v.op,v.i,v.k);refresh();
  reefPanel(v.op==='move'?v.k:v.i)
 }else if(f==='reefUndo'&&hasReefUndo()){
  s=undo.pop();refresh();reefPanel(v.i)
 }else if(f==='reefCall'&&callsIndex(k)){
  const p=reefCallsNow(r,m)[k],pick=offerChoice(p,r),next=pick.need[0];
  if(p.hits>=p.months&&(!p.master||p.gold||p.ready))reefFleetPanel();
  else if(next)reefPanel(next.i,{...reefChoice(next.i),op:pick.move?'move':'place',k:next.k,help:k});
  else if(reefPriority(p))reefPanel(pick.pair[0],{...reefChoice(pick.pair[0]),op:'priority',help:k});
  else if(!p.ready&&m.market.locals&&p.goal<2){
   const dest=r.sites.indexOf(-1),type=p.goal===0?0:3,sector=p.goal===0?2:1;
   if(dest>=0&&m.ship[sector]>=m.made[sector])reefPanel(dest,{...reefChoice(dest),op:'place',k:type});
   else trade()
  }
  else if(!p.ready&&m.market.locals&&p.goal===2)policy();
  else if(!p.ready&&m.market.locals&&p.goal===4){const i=r.sites.indexOf(-1);if(i>=0)reefPanel(i,{...reefChoice(i),op:'place',k:2});else policy()}
  else if(!p.ready)marketPanel();
  else reefFleetPanel()
 }else if(f==='reefNext'){
  const now=s.t;speed(0);advance();if(now===s.t)budget();else reefPanel(v.i,null,true)
 }
 return true
}
function callsIndex(k){return k===0||k===1}

// logbook
// A boot preview must never create a save or silently pick a scenario.
let resetBackup=null,playing=false,bookTab='manual',pendingBook=null,bookList=[];
function releaseBooks(){bookList=[];pendingBook=null}
const bookIcon=()=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v6h9V3M7 21v-8h10v8M13 5v2"/></svg>';
const validSlot=n=>Number.isInteger(n)&&n>=0&&n<5;
const hasRun=()=>playing&&!showcase&&!practice;
const sailMark='<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle cx="28" cy="28" r="26" stroke="currentColor" stroke-width="1.8"/><path d="M26 9V32H11ZM30 15V32H45Z" fill="currentColor"/><path d="M11 36Q16 40 22 37T33 37T45 36M17 43Q20 45 26 42T39 43" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
function journeySummary(state){
 const x=inspect(state);
 return month(state.t)+'　'+fmt(x.city.population)+'人　'+fmt(state.cash)+'万'
}
function journeys(){
 return playTitles.map((title,i)=>{
  const raw=get(i),state=raw===null?null:readTown(raw);
  // 0.6.1 opened and saved the untouched railway before a player made a choice.
  const untouched=i===1&&state?.t===24&&!get('seen:1')&&raw===JSON.stringify(startTown());
  return {i,title,raw,state,bad:raw!==null&&!state,resume:!!state&&!untouched}
 })
}
function recentIsland(rows){
 const last=get('slot'),picked=last===null?null:rows[Number(last)];
 if(picked?.resume)return picked;
 return rows.filter(r=>r.resume).sort((a,b)=>b.state.t-a.state.t)[0]
}
function welcome(){
 const rows=journeys(),recent=recentIsland(rows),first=recent||rows[0];
 const option=(id,k,title,sub)=>btn(id,sketch(k,'',232)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+ic('go'),'modeTile',!!(id.startsWith('switch:')&&rows[Number(id.slice(7))].bad));
 const paths=[
  first.i!==0?option('switch:0',art.park,rows[0].resume?'無人島の続き':'無人島から',rows[0].bad?'保存データを保護中':rows[0].resume?month(rows[0].state.t):'港から自由に造る'):'',
  option('ports',art.rail,'港町から','鉄道・交易・議会'),
  first.i!==4?option('switch:4',art.tower,rows[4].resume?'白浜の街の続き':'白浜の街から',rows[4].bad?'保存データを保護中':rows[4].resume?month(rows[4].state.t):'発展した街で遊ぶ'):''
 ];
 const lead=recent?'つづきから　'+recent.title:'無人島から始める';
 let html='<div class="opening"><div class="islandView"><div class="islandTitle">'+sailMark+'<div><div>PORT MIRA</div><h1>澪の共和国</h1></div></div>'+
 '<div class="chapter">群島編<span>v0.8.0</span></div><span class="flock" aria-hidden="true"><i></i><i></i><i></i></span></div>';
 html+='<div class="voyageMenu"><div class="modeHead"><b>'+(recent?'前回の島':'スタート')+'</b><small>'+(!persistent?'この端末では保存できません':bookIcon()+' 自動セーブ')+'</small></div>'+
 btn('switch:'+first.i,ic(recent?'play':'map')+'<span><b>'+lead+'</b><small>'+(recent?journeySummary(recent.state):first.bad?'保存データを保護中':'海岸に港を建てて、自分だけの島へ')+'</small></span>'+ic('go'),'setSail',first.bad)+
 '<div class="modeCards">'+paths.join('')+'</div>'+
 '<div class="menuLinks">'+btn('books',bookIcon()+'セーブ・ロード','logOpen')+btn('trials',cupIcon()+'お試し・練習','tryOpen')+'</div>'+
 (location.protocol==='file:'?'':'<div class="retro"><a class="toPort" href="/harbor">旧版の島を開く'+ic('go')+'</a><a href="/classic/">独立までの半年'+ic('go')+'</a></div>')+
 (rows.some(r=>r.bad)?note('開けない自動セーブは変更せず保護しています。',true):'')+'</div></div>';
 modal('choose','澪の共和国　群島編',html)
}
function startingPorts(){
 const rows=journeys();
 const choices=[1,2,3].map(i=>{
  const r=rows[i],label=r.bad?'記録を保護中':r.resume?'続きから　'+month(r.state.t):learnTitles[i];
  return btn('switch:'+i,'<span class="startCover" aria-hidden="true"></span><div class="introText"><small>0'+i+'　'+english[i]+'</small><h2>'+playTitles[i]+'</h2><div>'+captions[i]+'</div><b>'+label+ic('go')+'</b></div>','postcard',r.bad)
 }).join('');
 modal('ports','港町から',para('3年目の港町から始めます。どのコースでも鉄道・交易・議会を遊べます。')+'<div class="covers">'+choices+'</div>'+stepBack('choose','モード選択へ'));
 content.querySelectorAll('.startCover').forEach((e,i)=>e.replaceWith(covers[i+1]))
}
function trialMenu(){
 modal('trials','お試し・練習',note('練習中は自分の島のセーブは変わりません。')+
 btn('sample',ic('eye')+'発展した街を見る','go block')+
 btn('cupSample',cupIcon()+'群島杯を試す','key block')+
 btn('practice:0',shieldIcon()+'危機ガイドを試す','soft block')+
 liteButton()+stepBack('choose','モード選択へ'))
}
function exitSheet(){
 if(!playing&&!showcase&&!practice){
  if(view!=='choose')choose();
  return
 }
 closeModal()
}
function bookDate(stamp){
 const d=new Date(stamp),pad=n=>String(n).padStart(2,'0');
 return (d.getMonth()+1)+'/'+d.getDate()+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
const makeBook=(i,state)=>({format:'port-mira/tideways',v:1,i,date:Date.now(),state});
function openBook(raw){
 if(!raw)return null;
 try{
  const record=JSON.parse(raw);
  if(record.format!=='port-mira/tideways'||record.v!==1||!validSlot(record.i)||!Number.isSafeInteger(record.date)||!Number.isFinite(new Date(record.date).getTime()))return null;
  const state=readTown(JSON.stringify(record.state));
  return state?{...record,state}:null
 }catch{return null}
}
const bookError='保存に失敗しました。ほかのタブでの更新や空き容量を確認してください。';
function bookInfo(rec){
 return '<b>'+playTitles[rec.i]+'　'+month(rec.state.t)+'</b><small>'+fmt(inspect(rec.state).city.population)+'人 ・ 資金 '+fmt(rec.state.cash)+'万</small>'
}
function books(tab='manual',message='',problem=false){
 if(showcase){journal();return}
 if(practice){showAdvice();return}
 releaseBooks();bookTab=tab;
 const active=hasRun(),blocked=!persistent||protectedSlots.has(slot);
 const tabs=[['manual','手動セーブ'],['auto','自動セーブ']];
 const nav='<div class="bookTabs">'+tabs.map(([n,t])=>btn('bookTab:'+n,t,n===tab?'current':'')).join('')+'</div>';
 let html=(message?'<div role="status">'+note(message,problem)+'</div>':'')+nav;
 if(!persistent)html+=note('このブラウザには保存できません。閉じると今回の変更を失います。',true);
 if(active&&protectedSlots.has(slot))html+=note('別の画面の記録を保護中です。再読み込みして最新の記録を開いてください。',true);
 if(tab==='manual'){
  if(active)html+='<div class="bookNow">'+bookIcon()+'<span><b>'+playTitles[slot]+'　'+month(s.t)+'</b><small>'+(blocked?'自動セーブ停止中':'自動セーブ済み ・ このブラウザに保存')+'</small></span></div>';
  let any=false;
  for(let j=0;j<3;j++){
   const k='book:'+j,raw=get(k),rec=openBook(raw);
   bookList.push({k,raw,rec});if(rec)any=true;
   const text=rec?bookInfo(rec)+'<small>'+bookDate(rec.date)+' 保存</small>':raw===null?'<b>空きスロット</b>':'<b>読み込めない記録を保護中</b>';
   html+='<div class="logSlot"><em>0'+(j+1)+'</em><span>'+text+'</span><div>'+
    (active?btn('writeBook:'+j,rec?'上書き':'セーブ',rec?'hollow':'go',blocked||(raw!==null&&!rec)):'')+
    (rec?btn('readBook:'+j,'ロード','key',!persistent):'')+'</div></div>'
  }
  if(!active&&!any)html+=para('島を始めると、「セーブ」から好きな時点を残せます。')+btn('bookTab:auto','島ごとの続きへ','soft block')
 }else{
  const rows=journeys();
  for(const r of rows.filter(a=>a.resume||a.bad)){
   const info=r.bad?'読み込めない記録を保護中':journeySummary(r.state);
   html+='<div class="logSlot"><span><b>'+r.title+'</b><small>'+info+'</small></span>'+btn('switch:'+r.i,active&&slot===r.i?'プレイ中':'続きから','go',r.bad||active&&slot===r.i)+'</div>';
   const k='prev:'+r.i,raw=get(k),rec=openBook(raw);
   if(rec){const n=bookList.push({k,raw,rec})-1;html+='<div class="logSlot prior"><span><b>ロード・再出発の直前</b><small>'+journeySummary(rec.state)+'</small></span>'+btn('readBook:'+n,'戻す','hollow',r.bad||!persistent)+'</div>'}
  }
  if(!rows.some(r=>r.resume||r.bad))html+=note('島を選ぶと、このブラウザに自動で保存されます。好きな時点を残すには、プレイ中に「セーブ」を押してください。');
  if(active)html+=btn('slots','島の設定・やり直し','soft block')
 }
 html+=btn('choose','モード選択へ','hollow block');
 modal('books','セーブ・ロード',html);
}

function manualBook(index,confirmed=false){
 const item=bookList[index];
 if(!hasRun()||!item||item.k!=='book:'+index||!persistent||protectedSlots.has(slot)||item.raw!==null&&!item.rec)return;
 if(!confirmed&&item.rec){
  pendingBook={mode:'save',index};
  modal('bookCheck','セーブ '+(index+1)+' に上書き',note(bookInfo(item.rec))+
   para('この記録を今の「'+playTitles[slot]+'」の状態に入れ替えます。')+
   '<div class="refCommit">'+btn('bookBack','戻る','soft')+btn('confirmBook','上書きする','key')+'</div>');
  return
 }
 if(get(slot)!==loadedRaw||!bookWrite(item.k,item.raw,JSON.stringify(makeBook(slot,s))))return books('manual',bookError,true);
 books('manual','セーブ '+(index+1)+' に保存しました')
}
function confirmRestore(rec,source){
 if(!rec||!persistent||showcase||practice)return;
 const n=rec.i,prev=get(n),previous=prev===null?null:readTown(prev);
 if((prev!==null&&!previous)||(playing&&slot===n&&prev!==loadedRaw))return books(bookTab,'この島の自動セーブを保護中です。画面を開き直してください。',true);
 const backup=get('prev:'+n);
 if(backup!==null&&!openBook(backup))return books(bookTab,'直前のバックアップを読み取れないため、変更しませんでした。',true);
 pendingBook={mode:'load',rec,prev,backup,source};
 modal('bookCheck','この記録から再開しますか？',
  (previous?sub('現在の自動セーブ')+note(bookInfo({i:n,state:previous})):'')+
  sub('ロードする記録')+note(bookInfo(rec))+
  para(previous?'この島の自動セーブを入れ替えます。直前の状態は「自動セーブ」に1件残ります。':'ほかの島と手動セーブはそのまま残ります。')+
  '<div class="refCommit">'+btn('bookBack','戻る','soft')+btn('confirmBook','ロードする','key')+'</div>')
}
function restoreTown(n,state,prev,backup){
 // Never write over a more recent tab or over unreadable data.
 const prior=prev===null?null:readTown(prev),target='prev:'+n;
 if(!persistent||get(n)!==prev||get(target)!==backup||prev!==null&&!prior||
    playing&&slot===n&&prev!==loadedRaw||backup!==null&&!openBook(backup))return false;
 const raw=JSON.stringify(state);if(!readTown(raw))return false;
 if(prev!==raw){
  const copy=prior?JSON.stringify(makeBook(n,prior)):null;
  if(prior&&!bookWrite(target,backup,copy))return false;
  if(!bookWrite(n,prev,raw)){
   if(prior&&backup!==null)bookWrite(target,copy,backup);
   return false
  }
 }
 pendingBook=null;delete favourites[n];switchTo(n);return true
}
function acceptBook(){
 const p=pendingBook;
 if(!p||view!=='bookCheck')return;
 if(p.mode==='save'){manualBook(p.index,true);return}
 if(p.mode!=='load'||p.source&&get(p.source.k)!==p.source.raw||!restoreTown(p.rec.i,p.rec.state,p.prev,p.backup)){
  books(bookTab,bookError,true);return
 }
 say(playTitles[p.rec.i]+'　'+month(s.t)+'から再開しました')
}
function bookAction(f,id){
 const i=Number(id);
 switch(f){
 case 'ports':startingPorts();break;
 case 'trials':trialMenu();break;
 case 'books':books(hasRun()?'manual':'auto');break;
 case 'bookTab':books(id);break;
 case 'bookBack':books(bookTab);break;
 case 'writeBook':if(view==='books')manualBook(i);break;
 case 'readBook':if(view==='books'&&bookList[i])confirmRestore(bookList[i].rec,bookList[i]);break;
 case 'confirmBook':acceptBook();break;
 default:return false
 }
 return true
}

// ui
const $=id=>document.getElementById(id),dlg=$('dlg'),content=$('content'),key='mira:tideways:1:',slotTitles=playTitles;
const symbols={plus:'M12 4v16M4 12h16',minus:'M4 12h16',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',undo:'M9 4L3 10l6 6M4 10h11a6 6 0 010 12h-3',play:'M6 4l13 8L6 20Z',pause:'M8 5v14m8-14v14',go:'M4 12h16m-7-7 7 7-7 7',book:'M12 6Q6 3 2 5v15q4-2 10 1 6-3 10-1V5q-4-2-10 1v15',trade:'M3 13l9 3 9-3-3 6H6zM6 13V8h12v5M9 8V4h6v4M2 22h20',lab:'M8 2h8m-6 0v8L4 19q-1 3 2 3h12q3 0 2-3l-6-9V2M7 15h10',eye:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 11-6 0 3 3 0 116 0',policy:'M2 8l10-6 10 6zM3 21h18M5 18h14M6 10v6m6-6v6m6-6v6',help:'M21 12a9 9 0 11-18 0 9 9 0 1118 0ZM9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.1',money:'M3 6L17 2v4M3 6h18v14H3zM21 10h-6v6h6',eco:'M4 17C0 9 9 6 20 3c0 10-1 18-12 16M3 22l12-12',up:'M3 17l7-8 4 5 7-10m-6 0h6v6',flag:'M5 22V3m0 1c5-4 9 4 15 0v11c-6 4-10-4-15 0',map:'M3 4l6 2 6-2 6 2v14l-6-2-6 2-6-2ZM9 6v14m6-16v14',more:'M4 6h16M4 12h16M4 18h16'};
const ic=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>';
const btn=(act,label,cls='',off=false,title='')=>'<button data-do="'+act+'" class="'+cls+'" '+(off?'disabled ':'')+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>',
fact=(t,v)=>'<div class="fact"><span>'+t+'</span><b>'+v+'</b></div>',tone=v=>'<b class="'+(v<0?'red':'teal')+'">'+sign(v)+'</b>',bar=(v,t)=>'<div class="meter"><div style="width:'+clamp(v/t*100,0,100)+'%"></div></div>',note=(str,w=false)=>'<div class="note'+(w?' warm':'')+'">'+str+'</div>',card=(str,on=false)=>'<div class="card'+(on?' focus':'')+'">'+str+'</div>',sub=(t,b='')=>'<div class="section"><h3>'+t+'</h3>'+b+'</div>',para=str=>'<p>'+str+'</p>',pill=(str,red=false)=>'<span class="badge'+(red?' red':'')+'">'+str+'</span>',hero=(k,title,desc)=>'<div class="hero">'+pic(k)+'<div><h3>'+title+'</h3>'+desc+'</div></div>';
const art={};for(let k of Object.keys(defs)){let tile=document.createElement('canvas');tile.width=172;tile.height=142;c=tile.getContext('2d');c.scale(1.8,1.8);c.translate(48,55);c.lineJoin='round';building(k);if(k==='wind')blades(0);art[k]=tile}
Object.defineProperties(art,{rail:{get(){return postcards[1]}},parliament:{get(){return postcards[3]}}});
// Copy local illustrations without data URLs, external downloads or inline script.
const sceneTiles=new Map();
let sketchID=0;
function sketch(source,alt='',limit=source.width){
 const id=++sketchID,width=Math.min(source.width,limit),height=Math.max(1,Math.round(width*source.height/source.width));
 sceneTiles.set(id,source);
 return '<canvas class="sketch" width="'+width+'" height="'+height+'" data-art="'+id+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+'></canvas>'
}
function showArt(node){
 for(let target of node.querySelectorAll('canvas[data-art]')){
  let id=+target.dataset.art,source=sceneTiles.get(id);
  if(!source)continue;
  target.getContext('2d').drawImage(source,0,0,target.width,target.height);target.removeAttribute('data-art');sceneTiles.delete(id)
 }
}
const pic=k=>sketch(art[k]),tools=['see','port','road','home','wind','boat','can','mine','kiln','inn','park','lab','pier','tower'];
let persistent=true,local={},slot=0,undo=[],s,m,tool='port',motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,view='',sel=-1,timer=0,pace=0,sayId,over=false;
const protectedSlots=new Set();
let loadedRaw=null;
// All autosaves and bookmarks share a single browser-local namespace.
function get(k){if(!persistent&&Object.hasOwn(local,k))return local[k];try{return localStorage.getItem(key+k)}catch{persistent=false;return local[k]||null}}
function set(k,v){local[k]=v;try{localStorage.setItem(key+k,v)}catch{persistent=false}}
function bookWrite(k,expected,contents){
 if(!persistent)return false;
 try{
  if(localStorage.getItem(key+k)!==expected)return false;
  localStorage.setItem(key+k,contents);
  if(localStorage.getItem(key+k)!==contents)return false;
  local[k]=contents;return true
 }catch{return false}
}
function freshIsland(n){return n===4?createHarbour():n?startTown():base()}
function readTown(v){
 if(v!==null){
  try{
   let a=JSON.parse(v);
   const arrays=[a.news,a.ledger,a.sent,a.rep,a.tech,a.wins,a.awards,a.ways.memo,a.ways.lines,a.ways.stock,a.ways.built];
   if(!arrays.every(Array.isArray)||!Number.isSafeInteger(a.t)||a.t<0||!Number.isFinite(a.cash)||!a.wear||
    !Object.keys(a.b).every(i=>plots.includes(+i)&&Object.hasOwn(defs,a.b[i])))throw Error();
   if(a.reef!=null&&!validReef(a.reef))throw Error();
   if(a.pact!=null&&!validPartnership(a.pact))throw Error();
   if(a.city?.traditions!=null&&!Object.entries(a.city.traditions).every(([n,p])=>/^[0-7]$/.test(n)&&(p===0||p===1)))throw Error();
   if(a.cup&&(!Array.isArray(a.cup.history)||!Array.isArray(a.cup.best)||!Array.isArray(a.cup.wins)))throw Error();
   const info=inspect(a);if(a.cup?.race)cupForecast(a,info);return a
  }catch{}
 }
 return null
}
function load(n,v=get(n)){
 const data=readTown(v);
 if(v!==null&&!data)protectedSlots.add(n);else if(n!==slot||v===loadedRaw)protectedSlots.delete(n);
 return data||freshIsland(n)
}
function save(){
 if(!playing||practice||showcase||protectedSlots.has(slot))return;
 if(get(slot)!==loadedRaw){
  protectedSlots.add(slot);speed(0);
  say('他の画面で更新されました。保存を止めました。開き直してください');return
 }
 const before=persistent,raw=JSON.stringify(s);
 if(loadedRaw!==raw){set(slot,raw);loadedRaw=raw}
 if(before&&!persistent)say('保存できませんでした。閉じると今回の変更が失われます')
}
function say(str){let e=$('toast');e.hidden=false;e.textContent=str;clearTimeout(sayId);sayId=setTimeout(()=>e.hidden=true,2700)}
function modal(name,title,html,keep=false){
 hideAdvice();
 const old=keep&&name===view,scroll=old?content.scrollTop:0;
 const selected=old&&content.contains(document.activeElement)?document.activeElement.dataset.do:null;
 if(name!=='books'&&name!=='bookCheck')releaseBooks();
 view=name;boardSkin(name);
 $('dtitle').textContent=title;content.innerHTML=html;showArt(content);
 dlg.classList.toggle('boot',!playing);dlg.classList.toggle('lobby',name==='choose');if(!dlg.open)dlg.showModal();content.scrollTop=scroll;
 if(!old&&name==='choose'){content.tabIndex=-1;content.focus({preventScroll:true})}
 if(selected)Array.from(content.querySelectorAll('button')).find(b=>b.dataset.do===selected)?.focus({preventScroll:true})
}
function closeModal(){releaseBooks();view='';if(dlg.open)dlg.close();lastPaint=0}
function stash(){undo.push(structuredClone(s));if(undo.length>48)undo.shift()}
function switchTo(n,reset=false,preview=false){
 if(!validSlot(n))return;
 if(reset){
  if(n!==slot||!hasRun()||protectedSlots.has(n)||get(n)!==loadedRaw||!restoreTown(n,freshIsland(n),loadedRaw,resetBackup))books('auto',bookError,true);
  return
 }
 if(showcase)endSample();if(wideView)wide(false);
 clearMarker();
 if(practice)leavePractice();hideAdvice();resetWatch();$('toast').hidden=true;
 closeModal();speed(0);if(s&&n!==slot)save();cancelPlan();slot=n;panel=n>=1&&n<=3?n:1;night=false;loadedRaw=preview?null:get(slot);
 playing=!preview;
 s=load(n,loadedRaw);
 tool=s.b&&Object.values(s.b).includes('port')?'see':'port';hover=-1;fx=[];undo=[];cam.z=1;cam.x=cam.y=0;rescale();refresh();$('tray').scrollLeft=$('tray').scrollTop=0;
 if(hasRun()&&!protectedSlots.has(slot)){
  if(slot===1&&!get('seen:1'))set('seen:1','1');
  if(get('slot')!==String(slot))set('slot',String(slot))
 }
 if(playing&&protectedSlots.has(slot))say('この枠は記録を保護中です。変更は保存されません')
}
function speed(next){
 clearInterval(timer);pace=next;if(pace&&planLine){cancelPlan();side()}if(pace)timer=setInterval(()=>{if(!document.hidden&&!dlg.open&&!drag)advance()},pace===1?2450:760);
 if(m){header();showPace()}
}
function advance(){
 cancelPlan();
 let prev=s.ways.memo[0],lit=s.ways.festival;
 if(!tick(s)){speed(0);say(m.has?'追加融資が停止中。財政から再建を検討してください。':'先に海岸に貿易港を置いてください');return}
 let opening=!lit&&s.ways.festival;
 if(opening&&tool==='see'){night=true;nightPin=performance.now()+8300}
 undo=[];refresh(false);
 if(!dlg.open&&s.city?.episode?.hosted&&s.city.episode.left===12){
  const e=s.city.episode;say('住民主催　'+stories[e.n].results[e.out][0]);return
 }
 const result=s.cup?.history[0];
 if(result&&s.t===result.quarter*3+3&&!dlg.open){say('群島杯「'+result.name+'」 '+result.rank+'位　'+(result.rank===1?'港に優勝旗が届きました！':'結果はカップのボタンから'));return}
 if(s.reef?.last?.length&&!dlg.open){say('沖合　'+s.reef.last.map(i=>reefLinks[i].ship).join('・')+'が新しい印を獲得！');return}
 if(m.reef?.count&&s.reef.age%24===0&&!dlg.open&&!m.rough&&m.net>=0){say('沖合　'+m.reef.calls.map(p=>reefLinks[p.pair].ship).join('と')+'から新しい依頼');return}
 if(opening){say('星渡りの夜　港に灯りの船が集まりました');return}
 let latest=s.ways.memo[0];if(latest&&latest!==prev&&(/実用化|帰港。|開きました|見送り|可決|成績|予報/).test(latest[1]))say(latest[1]);
}
function refresh(rebuild=true){
 if(!s.ways.festival)night=false;
 m=inspect(s);updateMarker();updateWatch();save();
 // The opening menu has no visible map. Build the selected island on its first frame.
 if(playing||showcase||practice){refreshScenery();flowMap()}
 header();side();dock();lastPaint=0;
}
// Preserve a focused button and its event target across identical monthly updates.
const stableMarkup=new WeakMap();
function updateBar(id,html){
 const node=$(id);
 if(stableMarkup.get(node)===html)return;
 node.innerHTML=html;stableMarkup.set(node,html)
}
function header(){
 let stat=(i,n,value,action)=>btn(action,'<small>'+ic(i)+n+'</small><b>'+value+'</b>','stat');
 updateBar('stats',stat('money','資金',fmt(s.cash)+'万','budget')+stat('up','月の見込',tone(m.net)+'万','budget')+stat('trade','船便',(m.sum-m.air)+' / '+m.slots,'trade')+stat('eco','海の豊かさ',s.eco+'%','policy')+stat('flag','支持率',m.support+'%','policy'));
 updateBar('clock','<time>'+month(s.t)+'<small>'+m.wx+'　'+(pace?pace===1?'自動':'早送り':'停止中')+'</small></time>'+btn('play',ic(pace?'pause':'play')+(pace?'停止':'自動'),'ctrl',!m.has)+btn('faster','×3',pace===3?'key':'ctrl',!m.has,'3倍速の切り替え')+btn('step','翌月'+ic('go'),'key',!m.has));
}
const namesPriority=['高値順','水産','鉱工','観光'];
function selectors(){return '<div class="pick">'+namesPriority.map((name,i)=>btn('priority:'+ (i-1),name,s.focus===i-1?'on':'')).join('')+'</div>'}
function delivery(){
 let d=s.deal;if(!d)return '';
 return '<b>'+names[d.k]+'　残り'+d.left+'か月</b>'+bar(d.done,d.goal)+'納入 '+d.done+' / '+d.goal+units[d.k]+(d.quality?'　'+['加工品','ガラス','支持75%以上'][d.k]+' '+d.best+'/'+d.quality:'')
}
function hint(){
 if(!m.has)return ['港をどこに置く？','金色の点から1区画。漁場・石英・砂浜のどこを選ぶ？'];
 if(s.debt>=1800&&s.cash+m.net<0)return ['追加融資を停止','「資金」で再建するか、維持費を抑えてください。'];
 if(m.ids.length!==m.connected.size)return ['未接続 '+(m.ids.length-m.connected.size)+'区画','「！」の建物の隣まで、港から縦横に道路を。'];
 if(m.fuel||m.staff)return ['応援費 月'+m.outsourcing+'万',m.fuel?'電力不足。風車か送電協定で補えます。':'人手不足。住宅を置くか設備を減らせます。'];
 if(m.dirty)return ['宿の近くで騒音・煙害','3区画以内の採石場・工房で客足が低下。'];
 if(!total(m.made))return ['最初の産業を選ぼう','漁港、採石場、海辺の宿。貿易港か道路の隣へ。'];
 if(s.news[0]?.[0]===s.t&&s.news[0][1].includes('解放'))return ['協力事業が解放されました',s.news[0][1]];
 if(s.eco<70)return ['魚が減っています','保護区を設けるか、ほかの積荷を優先できます。'];
 if(m.remark)return [m.wx,m.remark];
 if(s.deal)return [names[s.deal.k]+'との契約',s.deal.done+'/'+s.deal.goal+units[s.deal.k]+'　残り'+s.deal.left+'か月'];
 if(s.news.length&&s.news[0][0]===s.t)return ['島だより',s.news[0][1]];
 if(m.capacity===0&&total(m.made)>m.sum)return ['船便は満枠','優先順を変えるか、増港・桟橋で枠を増やせます。'];
 return ['島だより',s.last?'前月の資金増減 '+sign(s.last.delta)+'万円。記録で確認できます。':'船便の内訳は「取引」で調整できます。']
}
const narrowMap=matchMedia('(max-width:960px), (max-height:540px)');
narrowMap.addEventListener('change',()=>{if(m)side()});
function side(){
 updateBar('helpBtn',ic('help'));
 updateBar('controls',btn('wide',wideView?'戻る':ic('eye')+'<span>眺める</span>','viewMode',false,wideView?'通常の画面へ':'街を眺める')+btn('undo',ic('undo'),'',!undo.length,'当月の操作を戻す')+btn('zoomOut',ic('minus'),'',false,'縮小')+btn('fit',ic('fit'),'',false,'全景')+btn('zoomIn',ic('plus'),'',false,'拡大'));
 quick();townQuick();cupTab();
 if(!narrowMap.matches){
  let p=s.deal;
  let tiles=m.ship.flatMap((n,k)=>Array(n-(k===2?m.air:0)).fill(['#208e9c','#dd8743','#70a153'][k])).concat(Array(m.capacity).fill('#d8dfd4'));
  let board=projectTile()+'<div class="eyebrow">HARBOUR　/　'+(slot?slotTitles[slot]:'MIRA')+'</div><div class="spread"><h2>今月の船便</h2><b class="num">'+(m.sum-m.air)+' <small>/ '+m.slots+' 枠</small></b></div>';
  if(m.has) board+='<div class="slots">'+tiles.map(v=>'<i style="background:'+v+'"></i>').join('')+'</div><div class="spread"><strong>優先する荷と人</strong>'+btn('trade','取引へ ›','mini')+'</div>'+selectors();
  else board+='<p class="keytext">最初の貿易港で毎月4枠。1枠には荷物1箱か、旅行客1組が乗れます。</p><b>最初に何を運ぶ？</b>';
  board+=sectors.map((n,k)=>btn(m.has?'priority:'+k:'help',pic(icons[k])+'<span>'+n+(m.has?'　'+m.ship[k]+' / '+m.made[k]+units[k]:'')+'<small>'+(m.has?['鮮魚・加工品','石英・ガラス',m.air?'水上機 '+m.air+'組を含む':'宿泊客'][k]:['好漁場で水揚げ','山の石英をガラスに','白砂の浜をリゾートに'][k])+'</small></span>'+(m.has?'<b>'+m.income[k]+'万</b>':'›'),'offer '+(s.focus===k?'chosen':''))).join('');
  board+=m.has?'<p class="keytext">'+(m.sum<total(m.made)?'出港枠の配分は「取引」へ':'残りの船便は'+m.capacity+'枠です。')+'</p>':btn('choose','3年目の港町から試す →','go block');
  if(p)board+=note(delivery());else if(m.has)board+=btn('trade','年間契約を選ぶ →','go block');
  if(m.has)board+=townButton();
  board+='<hr>'+sub('島の運営',btn('budget','財政 ›','mini'))+fact('働き手 <small>必要 / 確保</small>',m.hands+' / '+m.labor)+fact('電力 <small>消費 / 供給</small>',m.need+' / '+m.power)+fact('研究点',s.rp+' pt')+fact('設備の整備',s.auto?'自動':'手動');
  if(!persistent)board+=note('この環境では保存ができません。',true);
  $('detail').innerHTML=board;showArt($('detail'));
 }else if($('detail').childElementCount)$('detail').replaceChildren();
 updateBar('bar',btn('trade','優先　' +namesPriority[s.focus+1]+' ▾')+btn('budget','働き手 '+m.hands+'/'+m.labor+'　電力 '+m.need+'/'+m.power,'',false,'財政・整備'));
 updateBar('actions',btn('growth',lightbulb()+'ヒント','getHint')+btn('trade',ic('trade')+'取引')+btn('policy',ic('policy')+'政策')+btn('lab',ic('lab')+'研究',labs.some((l,i)=>l[1]<=s.rp&&!s.tech.includes(i))?'dot':'')+btn('journal',ic('book')+'記録')+btn('books',bookIcon()+(showcase?'見本':practice?'練習':'セーブ'),'saveTab',!!practice));
}
function dock(){
 gridHints=sightSpots(tool);
 let d=defs[tool],tray=$('tray');
 $('deck').innerHTML='<b>'+(d?d[0]+'　'+d[1]+'万':'調べる')+'</b><span>'+toolSuffix(tool)+'</span>'+btn('catalog','建設一覧 '+ic('more'));
 if(!tray.children.length){tray.innerHTML=tools.map(k=>btn('tool:'+k,(k==='see'?ic('eye'):pic(k))+'<span>'+(k==='see'?'調査':defs[k][0])+'</span><small>'+(k==='see'?'撤去':defs[k][1]+'万')+'</small>','build')).join('');showArt(tray)}
 tools.forEach((k,i)=>tray.children[i].className='build'+(k===tool?' on':'')+(locked(k)?' lock':''))
}
function locked(k){return k==='pier'&&!s.tech.includes(0)||k==='tower'&&!s.tech.includes(5)}
function select(k){
 if(wideView)wide(false);
 clearMarker();
 hideAdvice();
 cancelPlan();
 if(locked(k)){research();return}
 closeModal();tool=k;dock();side();let el=$('tray').children[tools.indexOf(k)];el.scrollIntoView({block:'nearest',inline:'nearest'});lastPaint=0;
}
function slots(){if(showcase){townPanel();return}if(practice){closeModal();showAdvice();return}savedCities()}
function guide(){instructions()}
function inspectTile(i){
 sel=i;let k=s.b[i],p=defs[k],y=plots.includes(i);
 let placeType=fish.includes(i)?'好漁場':sand.includes(i)?'白砂の浜':quartz.includes(i)?'石英の産地':coast(i)?'海岸':'内陸';
 if(!p){modal('tile',placeType+'　'+coord(i),para('建てたい施設を選択後、地図の区画を押すと建設します。')+tools.slice(1).filter(k=>!allowed(k,i,s)).map(k=>btn('tool:'+k,defs[k][0]+' '+defs[k][1]+'万','soft')).join(' '));return}
 let test=structuredClone(s);loseLot(test,i);delete test.b[i];let forecast=inspect(test),lost=m.connected.size-forecast.connected.size-1;
 const localSite=m.places.list.find(v=>v.i===i||v.j===i);
 modal('tile',p[0]+'　'+coord(i),'<div class="landmark">'+parcelPic(i)+'<div>'+pill(m.connected.has(i)?'港に接続':'未接続',!m.connected.has(i))+'<h3>'+placeType+'</h3><small>維持費 月'+p[2]+'万 ・ 傷み '+(s.wear[i]||0)+'％</small></div></div>'+(localSite?placeButton(localSite):'')+parcelStatus(i)+fold('この施設の働き',para(p[5]))+
 (s.wear[i]?btn('fix','修理する　'+(k==='road'?3:18)+'万円','soft block',s.cash<(k==='road'?3:18)):'')+
 fold('撤去を検討する',lotFor(s,i)?.work?para('再開発が終わると撤去できます。'):s.ways.lines.some(l=>l.path.includes(i))?para('路線で使う区画です。撤去する場合は、先に鉄道の画面で線路を撤去してください。'):
 note('撤去した場合　月の見込 '+sign(m.net)+' → '+sign(forecast.net)+'万円'+(lost>0?'<br>新たに未接続となる区画 '+lost+'件':''),lost>0)+
 (k==='port'&&m.ports.length===1?para('最後の貿易港は残します。移転するときは新しい港を先に建ててください。'):btn('clear','撤去する（＋'+Math.floor(p[1]*.4)+'万円）','hollow block'))))
}
document.addEventListener('click',e=>{
 let button=e.target.closest('button[data-do]');if(!button||button.disabled)return;
 let [f,id]=button.dataset.do.split(':'),i=Number(id);
 if(planLine&&!['buildLine','backPlan','zoomIn','zoomOut','fit','cancelPlan'].includes(f)){cancelPlan();side()}
 if(bookAction(f,id)||reefAction(f,id)||cupAction(f,id)||townAction(f,id)||growthAction(f,id)||handleAdvice(f,id))return;
 switch(f){
 default:projectAction(f,i);break;
 case 'play':speed(pace?0:1);break;
 case 'faster':speed(pace===3?0:3);break;
 case 'step':speed(0);advance();break;
 case 'zoomIn':zoom(cam.z*1.36);break;
 case 'zoomOut':zoom(cam.z/1.36);break;
 case 'fit':cam.x=cam.y=0;zoom(1);break;
 case 'undo':if(undo.length){s=undo.pop();speed(0);fx=[];refresh();say('当月の操作を戻しました')}break;
 case 'tool':select(id);break;
 case 'catalog':catalog();break;
 case 'help':guide();break;
 case 'journal':journal();break;
 case 'badge':showBadge(i);break;
 case 'lab':research();break;
 case 'discovery':discovery(i);break;
 case 'policy':
  if(id!=null&&m.has&&s.t>=s.until&&i!==s.policy){stash();s.policy=i;s.until=s.t+6;log(s,policies[i][0]+'を採用。半年後に再検討できます。');refresh(false)}
  policy();break;
 case 'budget':budget();break;
 case 'aid':if(s.debt>=1800)modal('aid','財政再建',para('建物を残したまま借入を整理し、最低600万円を確保します。取引先との信用と研究点はゼロになり、現在の契約は終了します。獲得した技術と協力事業は残ります。')+'<div class="flex">'+btn('budget','戻る','soft')+btn('resolve','条件を受け入れる','key')+'</div>');break;
 case 'resolve':if(s.debt>=1800){stash();s.debt=0;s.cash=Math.max(600,s.cash);s.rep=[0,0,0];s.deal=null;s.policy=0;s.until=0;s.rp=0;log(s,'財政再建を実施。信用を失いましたが、島は残りました。');refresh();budget()}break;
 case 'trade':trade();break;
 case 'castOff':castOff();break;
 case 'list':routeDetail();break;
 case 'bonds':bonds();break;
 case 'offer':offerSheet(i);break;
 case 'slots':slots();break;
 case 'switch':switchTo(i);break;
 case 'lite':toggleLite();if(view==='help')instructions();else if(view==='trials')trialMenu();else slots();break;
 case 'motion':motion=!motion;lastPaint=0;slots();break;
 case 'reset':if(!hasRun())break;resetBackup=get('prev:'+slot);modal('confirm',playTitles[slot]+'を最初からやり直しますか？',para('この島だけを初期状態に戻します。直前の記録は「自動セーブ」に1件残ります。')+'<div class="flex">'+btn('slots','戻る','soft')+btn('start:'+slot,'やり直す','key')+'</div>');break;
 case 'start':switchTo(i,true);break;
 case 'close':exitSheet();break;
 case 'priority':{
  const before=m.net;if(s.focus===i)break;
  stash();s.focus=i;refresh(false);
  if(dlg.open)trade(true,before);break}
 case 'deal':
  if(!s.deal&&m.has&&m.made[i]){
   stash();s.deal=terms(s,i);s.focus=i;log(s,names[i]+'と年間契約を締結。'+sectors[i]+'を優先します。');refresh(false);bonds()
  }break;
 case 'tech':
  if(!s.tech.includes(i)&&s.rp>=labs[i][1]){
   stash();s.rp-=labs[i][1];s.tech.push(i);log(s,labs[i][0]+'の研究が完了しました。');refresh();discovery(i)
  }break;
 case 'maintenance':stash();s.auto=!s.auto;refresh(false);budget(true);break;
 case 'repairAll':stash();m.worn.forEach(j=>fix(s,j));refresh(false);budget(true);break;
 case 'fix':stash();fix(s,sel);refresh(false);inspectTile(sel);break;
 case 'clear':{
  let k=s.b[sel];if(!k||lotFor(s,sel)?.work||s.ways.lines.some(l=>l.path.includes(sel))||k==='port'&&m.ports.length===1)break;
  stash();s.cash+=Math.floor(defs[k][1]*.4);loseLot(s,sel);delete s.b[sel];delete s.wear[sel];closeModal();refresh();break}
 }
});
dlg.addEventListener('cancel',e=>{e.preventDefault();exitSheet()});
dlg.addEventListener('close',()=>{if(!dlg.open)view='';lastPaint=0});
dlg.addEventListener('click',e=>{if(e.target!==dlg)return;let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)exitSheet()});
function celebratePlace(previous){
 const first=m.places.list.find(v=>!previous.list.some(z=>z.p===v.p));
 if(!first)return false;
 if(!fx.some(v=>v.i===first.i))fx.push({i:first.i,time:performance.now()});
 say('「'+sights[first.p].name+'」が誕生！　人口ボタンから名所へ');return true
}
function plot(i){
 if(planLine||wideView)return;
 if(!plots.includes(i)){say(rocks.includes(i)?'岩山の隣に採石場を建てられます':'島の上を選んでください');return}
 if(s.b[i]||tool==='see'){if(hotSite)clearMarker(true);inspectTile(i);return}
 let reason=allowed(tool,i,s);if(reason){say(reason);return}
 let before=m.net,k=tool,previous=m.places;stash();place(s,k,i);if(hotSite&&k!=='road')clearMarker();fx.push({i,time:performance.now()});
 if(k==='port'&&m.ports.length===0)tool='road';
 refresh();
 if(celebratePlace(previous))return;
 if(!m.connected.has(i))say('未接続です。隣まで道路を延ばしてください');
 else if(k==='port'){if(cam.scale<.58)focusTile(i);say('貿易港が開きました。船便は月'+m.slots+'枠です。')}
 else if(k!=='road')say(defs[k][0]+'　月の収支 '+sign(before)+' → '+sign(m.net)+'万円')
}
function focusTile(i){
 let [x,y]=point(i);cam.z=Math.min(3.5,Math.max(cam.z,cam.z*.87/cam.scale));rescale();cam.x=-x*cam.scale;cam.y=-y*cam.scale;rescale()
}
function route(i,j){
 if(i===j)return [i];
 let q=[i],prev=new Map([[i,null]]);
 for(let a of q){
  if(a===j)break;
  for(let b of adj(a).sort((a,b)=>dist(a,j)-dist(b,j)))if(plots.includes(b)&&!prev.has(b)&&(!s.b[b]||s.b[b]==='road'||s.b[b]==='port')){q.push(b);prev.set(b,a)}
 }
 if(!prev.has(j))return [];
 let r=[];for(let n=j;n!=null;n=prev.get(n))r.unshift(n);return r
}
const pointers=new Map();
let pinch=null,roadPreview=[];
function eventPos(e){let rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top]}
function pinchInfo(){let [[x,y],[a,b]]=[...pointers.values()];return {d:Math.hypot(x-a,y-b)||1,x:(x+a)/2,y:(y+b)/2}}
// A successful pointerup can reveal a button under the same finger.
canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
canvas.onpointerdown=e=>{
 if(!motion)lastPaint=0;
 if(e.button!==0)return;
 let [x,y]=eventPos(e);pointers.set(e.pointerId,[x,y]);canvas.setPointerCapture(e.pointerId);
 if(pointers.size>1){stopHold();pinch=pinchInfo();drag=null;roadPreview=[];hover=-1;return}
 let i=tileAt(...toWorld(x,y));drag={x,y,ox:cam.x,oy:cam.y,i,road:tool==='road'&&plots.includes(i)&&(!s.b[i]||['road','port'].includes(s.b[i]))};hover=i;startHold(e);
};
canvas.onpointermove=e=>{
 if(!motion)lastPaint=0;
 let [x,y]=eventPos(e);if(pointers.has(e.pointerId))pointers.set(e.pointerId,[x,y]);
 if(pinch&&pointers.size>=2){let a=pinchInfo();zoom(cam.z*a.d/pinch.d,a.x,a.y);pinch=a;return}
 const prev=hover;hover=tileAt(...toWorld(x,y));
 if(!drag){if(!motion)lastPaint=0;if(e.pointerType==='mouse'&&hover!==prev)deckPreview(hover);return}
 if(drag.held){previewPlacement(x<0||x>=cam.w||y<0||y>=cam.h?-1:hover,x,y);return}
 let dx=x-drag.x,dy=y-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<7)return;
 clearTimeout(holdID);drag.moved=true;
 if(drag.road){roadPreview=plots.includes(hover)?route(drag.i,hover).filter(n=>!s.b[n]):[];return}
 canvas.classList.add('drag');cam.x=drag.ox+dx;cam.y=drag.oy+dy;hover=-1;rescale()
};
function release(e){
 if(!motion)lastPaint=0;
 pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
 if(drag&&e.type==='pointerup'){
  if(drag.held){
   const [x,y]=eventPos(e),i=tileAt(...toWorld(x,y));
   if(x>=0&&x<cam.w&&y>=0&&y<cam.h&&planPreview?.ok&&planPreview.i===i&&planPreview.tool===tool&&!s.b[i]&&!dlg.open)plot(i)
  }else if(!drag.moved){if(e.pointerType==='touch'&&cam.scale<.59&&tool!=='port'&&plots.includes(drag.i)&&tool!=='see'&&!s.b[drag.i]){focusTile(drag.i);say('拡大しました。建設する区画をタップ。')}else if(!pickReef(drag.x,drag.y))plot(drag.i)}
  else if(drag.road){
   if(roadPreview.length&&roadPreview.length*defs.road[1]<=s.cash){
    const previous=m.places;stash();roadPreview.forEach(i=>{place(s,'road',i);fx.push({i,time:performance.now()})});refresh();celebratePlace(previous)
   }else say(roadPreview.length?'道路を敷く資金が足りません':'終点は建物のない土地を選んでください')
  }
 }
 stopHold();canvas.classList.remove('drag');drag=null;hover=-1;roadPreview=[]
}
canvas.onpointerup=canvas.onpointercancel=release;canvas.onpointerleave=()=>{if(!drag){hover=-1;deckPreview(-1);if(!motion)lastPaint=0}};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onlostpointercapture=e=>{if(pointers.has(e.pointerId))release(e)};
canvas.onwheel=e=>{e.preventDefault();zoom(cam.z*(e.deltaY<0?1.14:1/1.14),...eventPos(e))};
canvas.onkeydown=e=>{
 let key=e.key;
 if(key==='Enter'&&hover>=0){plot(hover);return}
 if(key==='Escape'){if(wideView)wide(false);else if(hotSite){clearMarker(true);side()}else select('see');return}
 let d={ArrowUp:-N,ArrowDown:N,ArrowRight:1,ArrowLeft:-1}[key];if(!d)return;
 e.preventDefault();let p=hover<0?at(11,16):hover+d;if(isLand(p)){hover=p;lastPaint=0}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopHold();drag=null;pointers.clear();pinch=null;roadPreview=[];hover=-1;speed(0);lastPaint=0}});
new ResizeObserver(resize).observe(frame);
resize();
switchTo(0,false,true);
requestAnimationFrame(paint);choose();$('game').classList.remove('preStart');
