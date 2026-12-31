"use strict";

// projects
let planLine=null,panel=1,railOrigin=false;
const covers=[null,panorama(1),panorama(2),panorama(3)],postcards=covers;
const playTitles=['無人島','海岸鉄道','群島交易','共和国議会','白浜の街'],english=['SANDBOX','RAILWAY','TRADE WINDS','ASSEMBLY'];
const learnTitles=['','鉄道を敷く','航路を結ぶ','公約を選ぶ'];
const captions=['','漁港、採石場、宿。どの渋滞から解消する？','荷物を今売るか、貯めて離島に届けるか。','半年後の採決で、3団体のうち2票を取ろう。'];
function returnLink(){
 return location.protocol==='file:'?'':'<a class="toPort" href="/">‹　港から育つ島に戻る</a>'
}
function choose(live=false){
 if(showcase)endSample();if(wideView)wide(false);
 if(practice)leavePractice();
 hideAdvice();
 let choices=[1,2,3].map(i=>{
  let state=i===slot?s:load(i), label=protectedSlots.has(i)?'記録を保護中':get(i)&&(state.ways.age>0||state.cash!==1500)?'続きから　'+month(state.t):learnTitles[i];
  return btn('switch:'+i,'<span class="startCover" aria-hidden="true"></span><div class="introText"><small>0'+i+'　'+english[i]+'</small><h2>'+playTitles[i]+'</h2><div>'+captions[i]+'</div><b>'+label+ic('go')+'</b></div>','postcard')
 }).join('');
 modal('choose','港町の分岐点','<div class="introHead"><div class="eyebrow">PORT MIRA　 /　 群島編</div><h2>澪の共和国</h2><p>同じ港町を、違う未来へ。<br class="narrow">島ごとに自動保存します。</p></div><div class="covers">'+choices+'</div><div class="startRow">'+btn('switch:0',ic('map')+(load(0).ways.age?'無人島の続きから':'無人島から自由に造る'),'soft')+(get(4)!==null?btn('switch:4',ic('map')+'白浜の街の続き','sampleStart'):btn('sample',ic('eye')+'発展した街を見る','sampleStart'))+btn('cupSample',cupIcon()+'群島杯を試す','cupDemo')+btn('practice:0',shieldIcon()+'危機ガイドを試す','lessonStart')+btn('slots','成績と保存枠','hollow')+btn('help','遊び方','hollow')+'</div>'+returnLink()+(protectedSlots.size?note('読み込めない枠は上書きしません。他の島は遊べます。',true):'')+(persistent?'':note('この環境では閉じるとセーブは失われます。',true)));
 content.querySelectorAll('.startCover').forEach((e,i)=>e.replaceWith(covers[i+1]))
}
function waysMenu(i=panel){
 if(i===1)railPanel();if(i===2)seaPanel();if(i===3)housePanel();
}
function openPanel(i){
 panel=i;cancelPlan();side();waysMenu()
}
function topic(){
 let w=s.ways,r=m.transit,p=w.pledge;
 if(!m.has)return ['港を建てよう','最初の貿易港を海沿いに置くと、鉄道・航路・議会が使えます。','遊び方'];
 if(panel===1){
  let paying=r.jams?'臨時輸送費 月'+r.jams*11+'万':'道路の混雑なし';
  if(!w.lines.length)return [paying,'赤い道は輸送量が月3枠を超えています。線路の建設前に収支を比較できます。','路線を見比べる'];
  return ['鉄道輸送　今月'+r.rides+'枠',paying+'。'+(w.railTrips<12?'累計 '+w.railTrips+' / 12枠で桟橋を開発。':'輸送を増やすには「取引」で優先順を変更。'),'鉄道を管理する']
 }
 if(panel===2){
  let h=harbours[w.service];
  return [w.seaTrip?harbours[w.seaTrip.k].name+'へ航行中':h?h.name+'へ積み込み':'船倉は空いています',
    h||w.seaTrip?'鮮魚 '+w.stock[0]+'箱・石英 '+w.stock[1]+'箱　帰港 '+total(w.deliveries)+'回。'+(total(w.deliveries)<2?'2回で電気炉を開発。':''):'鮮魚は潮見島、石英は灯ノ瀬島へ。両方に届けると星見島が開きます。',
    '海図と定期便']
 }
 if(p)return ['採決まで '+p.left+'か月',bills[p.k].name+'　'+(p.progress>=bills[p.k].goal?'公約達成':'公約 '+p.progress+' / '+bills[p.k].goal)+'　確定 '+p.votes.filter(v=>v>=4).length+'票','票の内訳を確認'];
 let v=w.referendum;
 return [v?bills[v.k].name+'　'+(v.pass?'可決':'見送り'):'半年後の島を決める',v?'賛成 '+v.seats+' / 3票　'+(v.progress>=bills[v.k].goal?'公約達成':'公約 '+v.progress+' / '+bills[v.k].goal):'議案を選び、公約を果たして賛成を2票集めよう。初可決で珊瑚の養殖が解放。','議会を開く']
}
function festivalHelp(){
 let w=s.ways;
 if(w.festival)return para('国立公園の灯台に、星見島から船が集まりました。')+btn('lanterns',night&&tool==='see'?'昼の港に戻る':'星渡りの夜を見る','go block');
 return para('星見島の灯台を直し、海の国立公園を開くと港で光の祭りが始まります。')+fact('星見島の灯台',w.deliveries[2]?'修復済み':btn('project:2','海図を開く','mini'))+fact('海の国立公園',w.built.includes(1)?'開園済み':btn('project:3','議会へ','mini'))
}
function voteForecast(p){
 let a=assembly(s,m),n=a.progress[p.k],want=bills[p.k].goal;
 let fish=m.ship[0]+m.pack[0];
 let msg=['加工品・ガラスの輸出 '+n+'箱。','通常便 '+m.ship[0]+'箱と離島便 '+m.pack[0]+'箱で漁獲 '+fish+'箱。海 '+s.eco+'％。','今月得られる研究点は '+n+'点。'][p.k];
 if(p.progress>=want)return note('公約は達成済み。賛成2票で可決されます。');
 if(p.k===1){
  msg+=n?'今月は条件達成。':(fish>2?'漁獲が2箱を超えています。政策「海の保護区」で漁獲を抑えられます。':'海の豊かさが85％に届きません。');
  if(p.progress+p.left<want)msg+='今回は達成できません。採決後に再挑戦できます。';
 }else if(!n)msg+=p.k===0?'加工場かガラス工房を道路につなぎ、出荷を優先しましょう。':'産業を港につなぐか、研究棟を建てましょう。';
 return note(msg,!n)
}
function quick(){
 $('lanterns').hidden=!s.ways.festival||tool!=='see'||!!planLine;
 $('lanterns').textContent=night?'昼へ':'夜景';$('lanterns').setAttribute('aria-pressed',String(night));
 let [t,d,act]=topic(),w=s.ways;let news=w.memo.find(n=>n[0]===s.t);
 let what=!m.has?'help':'project:'+panel;
 $('tools').innerHTML=(practice?btn('backHome','練習終了','endLesson'):btn('choose',showcase?'見本を終了':ic('map')+playTitles[slot]+' ▾'))+'<div class="wayTabs">'+['鉄道','航路','議会'].map((n,i)=>btn('project:'+(i+1),n,panel===i+1?'here':'')).join('')+'</div>';
 if(planLine){
  $('guide').dataset.do='cancelPlan';$('guide').innerHTML='<b>経路の下見中　×</b>　敷設前の収支を確認できます';
 }else{
  let noteVisible=news&&(news[1].includes('実用化')||news[1].includes('採決')||news[1].includes('可決')||news[1].includes('見送り')||news[1].includes('成績')||news[1].includes('航路が')||news[1].includes('予報'));
  if(!m.has||s.debt>=1800||m.ids.length!==m.connected.size||m.staff||m.fuel){let a=hint();t=a[0];d=a[1];what=m.has?'budget':'help'}
  else if(noteVisible){t=news[1];d='島の記録を見る';what='journal'}
  else if(m.rough){t='台風　運航 '+m.slots+'枠';d='今月は沿岸設備に塩害。'+(w.deliveries[2]?'灯台を頼りに定期便は航行中。':'定期便は港で待機します。');what='project:2'}
  else if(night&&tool==='see'){t='星渡りの夜';d='灯台と船に灯りがともりました。';what='journal'}
  else if(innerWidth>960&&w.age>0){[t,d]=hint();what='journal'}
  $('guide').dataset.do=what;$('guide').innerHTML='<b>'+t+' ›</b>'+(innerWidth<620&&innerHeight<660?'':d)
 }
 renderWarning();
 $('guide').hidden=!risks.length&&!planLine;
 $('tryPanel').hidden=!planLine;
 if(planLine){
  let l=planLine,copy=structuredClone(s);copy.ways.lines.push(l);copy.cash-=l.cost;
  let next=inspect(copy);$('tryPanel').innerHTML='<div><b>'+lineNames[l.k]+'　'+l.cost+'万円</b><small>月の見込 '+sign(m.net)+' → '+sign(next.net)+'万　混雑 '+m.transit.jams+' → '+next.transit.jams+'枠</small></div><div>'+btn('backPlan','戻る','soft')+btn('buildLine','着工する','key',s.cash<l.cost)+'</div>'
 }
}
function projectTile(){
 if(!m.has)return '';
 let [h,t,n]=topic();
 return '<section class="project"><div class="eyebrow">'+english[panel]+'　/　'+playTitles[panel]+'</div><h3>'+h+'</h3><div>'+t+'</div>'+btn('project:'+panel,n+ic('go'),'go block')+'</section>'
}
function focusPlan(l){
 let pts=l.path.map(point),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 let left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 let availableH=cam.h-60-$('tryPanel').offsetHeight-(innerWidth>760?70:14);
 let scale=Math.min((cam.w-100)/(right-left+72),(availableH-34)/(bottom-top+52),1.2);
 cam.z=1;cam.x=cam.y=0;rescale();
 cam.z=clamp(scale/cam.scale,1,3.5);rescale();
 cam.x=-(left+right)/2*cam.scale;
 cam.y=60+availableH/2-cam.h/2-(top+bottom)/2*cam.scale+12;
 rescale();
}
function cancelPlan(){planLine=null;$('tryPanel').hidden=true;lastPaint=0}
function projectAction(f,i){
 let w=s.ways;
 switch(f){
  case 'choose':speed(0);cancelPlan();choose();break;
  case 'project':openPanel(i);break;
  case 'preview':{
   let l=optionsRail(s,m).find(v=>v.i===i);if(!l)break;
   closeModal();speed(0);tool='see';hover=-1;planLine=l;side();dock();focusPlan(l);break
  }
  case 'cancelPlan':cancelPlan();side();break;
  case 'backPlan':cancelPlan();side();railPanel();break;
  case 'buildLine':{
   if(planLine){stash();if(openLine(s,planLine.i))say(lineNames[planLine.k]+'を開通しました');else undo.pop();cancelPlan();refresh()}break
  }
  case 'scrap':stash();w.lines=w.lines.filter(l=>l.i!==i);refresh();railPanel();break;
  case 'sail':stash();if(!sail(s,i))undo.pop();refresh(false);seaPanel();break;
  case 'pack':stash();w.mode=i;refresh(false);seaPanel(true);break;
  case 'pledge':stash();if(!runFor(s,i))undo.pop();refresh(false);housePanel();break;
  case 'lanterns':if(w.festival){
   closeModal();night=tool!=='see'||!night;
   nightPin=false;if(night){tool='see';dock();say('星渡りの夜')}
   side();lastPaint=0
  }break;
 }
}
function compare(){
 let rows=[1,2,3].map(j=>j===slot?s:load(j)),scores=rows.map(st=>st.ways.first);
 return sub('最初の12か月',pill('同じ港町で比較'))+'<table><tr><th>初期資金 1,500万</th><th>鉄道</th><th>交易</th><th>議会</th></tr>'+
 [['cash','資金','万'],['debt','借入','万'],['eco','海','%'],['support','支持','%'],['jams','累計混雑','枠'],['rail','鉄道輸送','枠'],['trips','帰港','回'],['bills','可決','件']].map(([k,n,u])=>'<tr><td>'+n+'</td>'+scores.map(v=>'<td>'+(v?fmt(v[k])+u:'—')+'</td>').join('')+'</tr>').join('')+'</table>'+para('各枠の開始から12か月満了時に記録します。以降も運営できます。')
}
function savedCities(){
 if(practice){showAdvice();return}
 modal('slots','成績と保存枠',compare()+(get(4)!==null?[4,1,2,3,0]:[1,2,3,0]).map(i=>{
  let a=i===slot?s:load(i);
  return card((protectedSlots.has(i)?note('元の記録を保護中です。変更は保存されません。',true):'')+sub(playTitles[i],i===slot?pill('選択中'):btn('switch:'+i,'この島へ','go'))+fact(month(a.t),fmt(a.cash)+'万円')+fact('水産 ／ 鉱工 ／ 観光',a.sent.join(' ／ '))+
   (i===slot?'<div class="flex">'+btn('reset','この枠を最初から','hollow')+'</div>':''),slot===i)
 }).join('')+note(persistent?'群島編の記録は、このブラウザの中に保存されます。以前の港町とは別の島です。':'閉じると記録を失います。',!persistent)+btn('motion',motion?'アニメを止める':'アニメを動かす','soft block')+btn('choose','スタート画面へ','hollow block'))
}
function instructions(){
 modal('help','港町の分岐点',para('3年目の同じ港町から、別々の枠で実験できます。どの街でも鉄道・航路・議会を自由に組み合わせられます。')+
  sub('群島杯')+para('トロフィーから参加。船便を選び、★の得点が高い月に「今月で勝負」を押そう。島に戻って建設もできます。')+(m.has?btn('cup',cupIcon()+'群島杯を見る','go block'):'')+
  sub('街の暮らしと再開発')+para('朝・昼・夕・夜は、月を止めても約80秒で一巡します。地図の時刻と人口から街の出来事へ。建物や道路を押すと発展の条件、改修、建て替えを確認できます。地図右下の目の印で街を広く眺められます。')+
  sub('島の育て方')+para('画面下の「ヒント」から今の島に合う次の一手を見られます。地図の候補は「×」で消せます。')+btn('growth',lightbulb()+'ヒントを見る','soft block')+
  sub('危機ガイド')+para('盾のボタンから、今月を含めた3か月の見通しと対策を確認できます。自動進行中も時間は流れ、対策を選んだときだけ反映します。')+btn('advice',shieldIcon()+'危機ガイドを開く','soft block')+
  hero('rail','海岸鉄道','赤い道は混雑中です。「鉄道」から経路を選び、着工前の収支を比べましょう。')+
  hero('port','群島交易','倉庫に先に積むか、余った荷だけ回すか。定期便は設定後に自動運航します。')+
  hero('parliament','共和国議会','半年の公約と団体の支持が必要です。海の国立公園は初めての議案におすすめです。')+
  sub('研究を早める3つの実績')+para('鉄道輸送12枠で桟橋、定期便の帰港2回で電気炉、議案の可決で珊瑚の養殖を開発します。先に開発した場合は研究＋6点です。')+
  sub('港の祭り「星渡りの夜」')+para('国立公園の開園と星見島の灯台修復を両立すると、夜景を楽しめます。国立公園の公約には離島便の魚も数えます。')+
  sub('建設と時間')+para('施設を選び、マップをタップして配置します。長押しで完成後の見込みを表示。指を滑らせて離すと建設、海へ動かすと取り消せます。道路は1区画ずつ、またはなぞって敷設。建物の隣を縦横の道路で港につなぎます。地図の＋−やピンチで拡縮。建物を押すと修理や撤去ができます。')+
  para('建設や契約で月は進みません。「翌月」か自動進行で実績が確定します。同じ月なら元に戻せます。画面上の資金で整備の自動化、島名で保存枠の切替、記録で成績の比較ができます。')+
  sub('無人島から')+para('まず海岸の金色の点に貿易港を置きます。漁港・採石場・海辺の宿から産業を選び、道路で港につないでください。')+
  btn('choose','遊び方を選ぶ','go block')+btn('close','島に戻る','soft block'))
}

// forecast
// Run the actual monthly settlement on a disposable copy. Nothing here saves or advances the live town.
function projectMonths(source){
 const town=structuredClone(source),rows=[];
 const length=Math.max(3,town.deal?.left||0,town.ways.pledge?.left||0);
 let contract=null,vote=null;
 for(let i=0;i<length;i++){
  const x=inspect(town),d=town.deal,p=town.ways.pledge;
  if(!x.has)break;
  const row={t:town.t,open:town.cash,slots:x.slots,forecast:x.net,rough:x.rough,
    sheltered:!!town.ways.deliveries[2],limited:x.rough?Math.max(0,2-Number(town.tech.includes(3))-Number(!!town.ways.deliveries[2])):0,
    sea:town.eco,stock:town.ways.service>=0||!!town.ways.seaTrip};
  const debt=town.debt;
  rows.push(row);
  if(!tick(town,x)){row.block=true;row.gap=-(row.open+x.net);break}
  row.credit=Math.max(0,town.debt-debt+x.bond);
  row.cash=town.cash;row.free=town.cash-row.credit;row.debt=town.debt;row.eco=town.eco;
  row.repair=town.last.repair;row.takings=town.cash-town.debt-(row.open-debt);
  if(d&&!town.deal)contract={...d,pass:d.done>=d.goal&&d.best>=d.quality};
  if(p&&!town.ways.pledge)vote=town.ways.referendum;
 }
 const near=rows.slice(0,3);
 return {rows,near,contract,vote,storm:near.find(r=>r.rough),loan:near.find(r=>r.credit||r.block),first:rows[0]}
}
const whenDue=(s,t)=>t===s.t?'今月':t===s.t+1?'来月':t%12+1+'月';
const cashText=n=>fmt(n)+'万円';
function alertsFor(s,m,f){
 let out=[];
 const add=(key,priority,title,brief,why,help,links,extra={})=>out.push({key,priority,title,brief,why,help,links,...extra});
 if(!m.has)return out;
 const p=s.ways.pledge,d=s.deal,first=f.first,z=f.loan;
 if(z){
  const gap=z.block?z.gap:-z.free,now=z.t===s.t,when=whenDue(s,z.t);
  let why=z.block?'借入が1,800万円以上あり、追加融資を受けられません。':'資金が尽きると、残高を300万円に戻すため'+cashText(z.credit)+'を借り入れます。';
  if(z.repair)why+=' 自動整備に'+cashText(z.repair)+'かかります。';
  if(f.contract&&!f.contract.pass&&s.t+d.left-1===z.t)why+=' 違約金'+cashText(d.pen)+'も含みます。';
  add('cash',now?110:83,when+'の資金が'+fmt(gap)+'万円不足',z.block?'融資の上限です。財政再建か収支の改善を。':'このままだと借入 ＋'+cashText(z.credit),
    why,(z.block?'財政再建の条件を確認するか、':'施設の維持費を確認するか、')+'積み荷を見直して収入を増やしましょう。',
    [['trade','取引を見直す'],['budget',z.block?'再建の条件へ':'収支の内訳']],{urgent:now,deadline:z.t,short:'資金不足',stamp:'cash'});
 }else if(s.debt>=1800){
  add('limit',68,'追加融資の上限です','借入残高 '+cashText(s.debt),'1,800万円以上の借入があり、残高で月の赤字を補えない場合は進行が止まります。','黒字の35％で返済します。財政から再建の条件も確認できます。',[['budget','財政を見る']],{short:'借入上限'})
 }
 if(!m.a.home.length&&m.market.away>0&&m.market.grace<=3&&m.market.grace>0){
  const left=m.market.grace;
  add('local',left===1?79:42,'開拓支援 あと'+left+'か月','道路の隣に住宅を置こう','港の応援は続きます。支援が終わると、島外の働き手と黒字を分けます。','住民が入居すると、地元で働く人の割合に応じて島の取り分が増えます。',[['tool:home','住宅を選ぶ'],['market','雇用を見る']],{short:'開拓支援',stamp:'support',deadline:s.t+left-1})
 }
 if(p&&f.vote&&!f.vote.pass){
  let h=bills[p.k],a=assembly(s,m),v=f.vote;
  let maxSeats=p.votes.filter(n=>n+p.left>=4).length,afterSeats=p.votes.filter((n,j)=>n+Number(a.votes[j])+p.left-1>=4).length;
  const failed=maxSeats<2||p.k===1&&p.progress+p.left-Number(s.eco<85)<h.goal;
  const last=!failed&&(p.left===1||afterSeats<2||p.k===1&&p.progress+Number(a.progress[1])+p.left-1<h.goal);
  const unit=['箱','か月','点'][p.k];
  const result='公約 '+v.progress+' / '+h.goal+unit+'、賛成 '+v.seats+'票';
  const cause=p.k===1?'漁獲は月2箱まで。今月は通常便'+m.ship[0]+'箱＋離島便'+m.pack[0]+'箱で計'+(m.ship[0]+m.pack[0])+'箱、海は'+s.eco+'％です。':p.k===0?'今月の加工品とガラスは合計'+a.progress[0]+'箱です。':'今月の研究は'+a.progress[2]+'点です。';
  let tip=v.seats<2?'議会で各団体の条件を確認し、4か月以上の賛成を2団体から集めます。':'';
  if(v.progress<h.goal)tip+=['加工場かガラス工房を港につなぎ、加工品を優先しましょう。','漁獲は離島便を含め月2箱まで。海85％以上の月が5回必要です。','研究棟を港につなぐと毎月2点増えます。'][p.k];
  add('vote',failed?27:last?105:72,failed?'今回の可決は困難です':last?'可決には今月の対策が必要です':'このままでは議案が見送りに',h.name+'　採決まで'+p.left+'か月',
   cause+' 採決時は'+result+'の見込み。見送りで半年間、支持率が8下がります。',
   failed?'残りの月数で条件を満たせません。採決後に再提案できます。':tip,
   [['project:3','賛否と条件'],...(failed?[]:p.k===1?[['project:2','離島便を確認']]:p.k===2?[['tool:lab','研究棟を選ぶ']]:[['trade','取引へ']])],
   {short:'議会の採決',urgent:last,deadline:s.t+p.left-1,exhausted:failed,stamp:'vote'+(s.t+p.left)})
 }
 if(d&&f.contract&&!f.contract.pass){
  let q=f.contract,k=d.k,missing=Math.max(0,q.goal-q.done),quality=Math.max(0,q.quality-q.best);
  let remain=(missing?(k===2?'観光客が':'納入が')+missing+units[k]:'')+(missing&&quality?'、':'')+(quality?['加工品','ガラス','支持率75％以上の受入'][k]+'が'+quality+units[k]:'');
  let last=d.left===1;
  add('deal',last?106:d.left<=2?86:65,names[k]+'の契約が未達の見込み','残り'+d.left+'か月　違約金 '+cashText(d.pen),
   (f.rows.slice(0,d.left).some(r=>r.rough&&r.limited)?'8月の台風で船便が'+f.rows.find(r=>r.rough&&r.limited).slots+'枠に減ります。':'')+'期限までに'+q.done+' / '+d.goal+units[k]+'の見込みで、'+remain+'不足します。',
   (quality?['加工場','ガラス工房','公園などで支持率を上げる対策'][k]+'が必要です。':'')+sectors[k]+'を優先するか、船便の枠と生産量を見直しましょう。',
   [['trade','契約と出荷'],['lab','船便の研究']],{short:'契約の未達',urgent:last,deadline:s.t+d.left-1,stamp:'deal'+(s.t+d.left)})
 }
 const limit=s.eco>=70?70:40;
 let crossing=f.near.find(r=>r.eco<limit),ecoNow=s.eco<70,immediate=crossing&&crossing.t===s.t&&s.eco>=limit;
 if(crossing||ecoNow){
  const critical=(crossing&&limit===40)||s.eco<40,target=critical?40:70;
  const r=crossing||first;
  const loss=critical?'魚が大幅に減り、宿の客足と観光単価も下がります。':'漁獲できる量が約3分の2に減ります。';
  if(!first.block)add('sea',immediate?critical?103:97:crossing?76:61,
   s.eco<target?(first.eco>s.eco?'海が回復中です':'海の豊かさが低い状態です'):whenDue(s,r.t)+'末に海が'+target+'％を下回ります',
   '海 '+s.eco+'％ → '+r.eco+'％　'+(critical?'観光にも影響':'漁獲量が低下'),
   '今月は通常便と離島便を合わせて'+(m.ship[0]+m.pack[0])+'箱を漁獲。'+(m.a.mine.length||m.a.kiln.length&&!s.tech.includes(2)?'鉱工業の負荷もあります。':'')+target+'％を下回ると'+loss,
   '魚を積む量を減らすか、政策「海の保護区」で回復を促しましょう。',
   [['trade','出荷を調整'],['policy','政策を見る']],{short:'海の悪化',urgent:!!immediate,deadline:r.t,target,stamp:'sea'+target})
 }
 const g=f.storm;
 if(g){
  const when=whenDue(s,g.t),blocked=!g.sheltered&&g.stock;
  const warn=g.limited||blocked;
  add('storm',warn?g.t===s.t?73:g.t===s.t+1?69:50:24,(g.t===s.t?'台風が接近中':when+'の台風に備える'),
   '8月の船便 '+g.slots+'枠'+(blocked?'・離島便は待機':'・沿岸に塩害'),
   (g.limited?'通常より'+g.limited+'枠減り、':'減便は防げますが、')+'海岸の施設の傷みが通常より20ポイント増えます。'+(blocked?'離島便は出港も帰港も延期。積み荷は残ります。':g.sheltered?'灯台のおかげで離島便は運航できます。':''),
   (g.limited&&!s.tech.includes(3)?'「島内蓄電網」の研究で減便を1枠抑えられます。':'')+'契約中の荷を優先し、沿岸の整備費に備えましょう。',
   [['trade','積み荷を選ぶ'],['budget','整備を確認'],['lab','研究へ']],{short:'台風の接近',deadline:g.t,stamp:'storm'+g.t})
 }
 const broken=s.ways.lines.filter(l=>!lineOpen(s,l)),away=m.ids.filter(i=>!m.connected.has(i));
 if(away.length||broken.length){
  const cut=broken[0]?.path.find(i=>!s.b[i]),atSite=cut??away.find(i=>s.b[i]!=='road')??away[0]??broken[0].i;
  const miss=broken.length?lineNames[broken[0].k]+'の経路を復旧すると運転が再開します。':'未接続の施設は維持費だけがかかります。';
  add('road',78,broken.length?broken.length+'路線が運休中':away.length+'区画が港から孤立',coord(atSite)+' 付近の接続を確認',miss,'港から道路を縦横につなぎ、施設の隣まで延ばしてください。鉄道は元の経路が必要です。',
   [['locate:'+atSite,'地図で場所を見る'],['tool:road','道路を選ぶ']],{short:'交通が寸断'})
 }
 if(m.fuel||m.staff){
  const problem=[m.fuel?'電力 '+m.fuel:'',m.staff?'働き手 '+m.staff+'人':''].filter(Boolean).join('・');
  add('supply',71,problem+'不足','追加費用は月'+cashText((m.staff+m.fuel)*2),
   '足りない分を島外から調達しています。'+(m.fuel?'電力は'+m.need+'必要で、供給は'+m.power+'。':'')+(m.staff?'働き手は'+m.hands+'人必要で、確保できるのは'+m.labor+'人。':''),
   (m.fuel?'海岸の風車は電力＋42。':'')+(m.staff?'住宅街は働き手＋48人。':'')+'建設後は道路で港につなぎましょう。',
   [...(m.fuel?[['tool:wind','風車を選ぶ'],['policy','送電協定へ']]:[]),...(m.staff?[['tool:home','住宅街を選ぶ']]:[])],{short:'供給不足'})
 }
 if(m.worn.length&&(!s.auto||m.waste>=12)){
  add('wear',56,'修理が必要な区画があります',m.worn.length+'区画・追加費用 月'+cashText(m.waste),
   '傷みが65％以上の設備では、毎月の費用が増えます。','財政からまとめて修理できます。自動整備の上限は月36万円です。',[['budget','修理と整備へ'],['locate:'+m.worn[0],'地図へ']],{short:'設備の傷み'})
 }
 if(!z&&f.near.length===3&&f.near.every(r=>r.takings<0)){
  add('loss',59,'3か月続けて赤字の見込み','3か月の実質損失 '+cashText(-total(f.near.map(r=>r.takings))),
  '整備費や契約の精算も含めた試算です。'+(m.transit.jams?'今月は混雑による臨時輸送費が'+cashText(m.transit.jams*11)+'かかります。':''),
  '出荷の優先順や施設維持費を見直しましょう。',[['budget','収支を見る'],['trade','取引へ']],{short:'赤字が継続'})
 }
 return out.sort((a,b)=>b.priority-a.priority)
}
// Each suggestion is a single legal action. Reuse this validator when the player actually chooses it.
function availableChanges(t){
 const opts=[];
 const candidate=(code,title,detail,perform)=>opts.push({code,title,detail,perform});
 for(let i of [-1,2,1,0])if(i!==t.focus)
  candidate('f'+(i+1),['高値順に戻す','水産を優先','鉱工を優先','観光を優先'][i+1],'取引の優先順を変更。いつでも戻せます。',a=>a.focus=i);
 if(t.ways.service>=0){
  if(!t.ways.mode)candidate('surplus','離島便は余りだけにする','通常の出荷を先にします。離島便が遅れることがあります。',a=>a.ways.mode=1);
  candidate('rest','離島便の集荷を休む','倉庫の荷と航行中の便はそのまま。再開は「航路」から。',a=>a.ways.service=-1)
 }
 if(t.t>=t.until)for(let i of [1,0,2,3])if(i!==t.policy)
  candidate('p'+i,'「'+policies[i][0]+'」を採用','政策は6か月固定。'+policies[i][1],a=>{a.policy=i;a.until=a.t+6});
 for(let i of [3,1,2,4])if(!t.tech.includes(i)&&t.rp>=labs[i][1])
  candidate('l'+i,labs[i][0]+'を開発',labs[i][1]+'研究点を使用。'+labs[i][2],a=>{a.rp-=labs[i][1];a.tech.push(i)});
 return opts
}
function outcomeText(k,f,t){
 let r=f.first;
 if(!r||r.block)return '進行できません';
 switch(k){
 case 'deal':return f.contract?(f.contract.pass?'達成 ＋'+f.contract.pay+'万':f.contract.done+'/'+f.contract.goal+units[f.contract.k]+'・未達'):'期限前に資金難';
 case 'vote':return f.vote?(f.vote.pass?'可決':'見送り')+'・'+f.vote.seats+'票':'採決前に資金難';
 case 'storm':return f.storm?f.storm.slots+'枠':'運航前に資金難';
 case 'cash':return f.loan?(f.near.some(v=>v.block)?'融資停止':'借入 ＋'+total(f.near.map(v=>v.credit))+'万'):'借入なし';
 case 'loss':return sign(total(f.near.map(v=>v.takings)))+'万';
 case 'sea':return Math.min(...f.near.filter(v=>!v.block).map(v=>v.eco))+'％';
 case 'supply':{let x=inspect(t);return (x.staff+x.fuel)*2+'万円'}
 default:return ''
 }
}
function compareChanges(t,warn,from){
 let k=warn.key;
 if(!['cash','loss','sea','storm','vote','deal','supply'].includes(k)||warn.exhausted)return [];
 const list=[],base=from.first,baseEnd=from.near.at(-1);
 const value=(f,t)=>outcomeText(k,f,t),was=value(from,t),q=inspect(t);
 for(let opt of availableChanges(t)){
  if(k==='storm'&&opt.code!=='l3')continue;
  if(k==='supply'&&!['p3','l2','l3'].includes(opt.code))continue;
  const next=structuredClone(t);opt.perform(next);
  const to=projectMonths(next),res=to.first,end=to.near.at(-1);
  if(!res||to.loan||to.near.length!==3)continue;
  if(from.contract?.pass&&!to.contract?.pass||from.vote?.pass&&!to.vote?.pass)continue;
  const delta=to.near.map((r,i)=>r.eco<70&&from.near[i]?.eco>=70||r.eco<40&&from.near[i]?.eco>=40);
  if(delta.some(Boolean))continue;
  let score=0;
  if(k==='cash')score=end.cash-end.debt;
  if(k==='loss'){
   const diff=end.cash-end.debt-(baseEnd.cash-baseEnd.debt);
   if(diff<=0)continue;
   score=diff
  }
  if(k==='sea'){
   const low=Math.min(...to.near.map(a=>a.eco));
   if(t.eco>=warn.target?low<warn.target:res.eco<=Math.max(t.eco,base.eco)||end.eco<=baseEnd.eco)continue;
   score=low*10+end.eco
  }
  if(k==='storm'&&(!to.storm||to.storm.slots<=from.storm.slots))continue;
  if(k==='vote'&&!to.vote?.pass||k==='deal'&&!to.contract?.pass)continue;
  if(k==='supply'){
   const x=inspect(next);if(x.staff+x.fuel>=q.staff+q.fuel||x.net<=q.net)continue;
  }
  let result=value(to,next),gain=res.cash-res.debt-(t.cash-t.debt);
  if(result===was&&k!=='sea')continue;
  const group=opt.code[0]==='p'?'policy':opt.code[0]==='f'?'focus':opt.code[0]==='l'?'tech':'sailing';
  const prefer=group==='focus'?3:group==='sailing'?2:group==='tech'?1:0;
  list.push({...opt,group,prefer,score,gain,result,was,monthEnd:res.cash,eco:res.eco,other:to})
 }
 list.sort((a,b)=>(k==='vote'||k==='deal'?b.gain-a.gain:0)||b.prefer-a.prefer||b.score-a.score||b.gain-a.gain);
 return list.filter((o,i,a)=>a.findIndex(u=>u.group===o.group)===i).slice(0,2)
}
function practiceTown(i){
 const t=startTown();
 if(i===0){t.focus=0;t.cash=15;t.eco=72}
 if(i===1){sail(t,0);runFor(t,1);tick(t)}
 if(i===2){t.t=30;t.rp=18;t.deal=terms(t,2);t.deal.left=2;t.deal.done=24}
 return t
}

// adviser
let outlook=null,risks=[],suggested=new Map(),selectedWarning='',practice=null,adviceNotice='',lastAdvisory=null,watchState=null,trialId=-1;
function shieldIcon(danger=false){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2.4 21 6v5.2c0 4.5-3.7 8-9 10.4-5.3-2.4-9-5.9-9-10.4V6Z"/><path d="'+(danger?'M12 7.3v5.2M12 16h.01':'m8.5 11.6 2.3 2.6 4.8-5.3')+'"/></svg>'
}
function resetWatch(){
 risks=[];selectedWarning='';adviceNotice='';lastAdvisory=null;watchState=null
}
function measures(a){
 if(!suggested.has(a.key))suggested.set(a.key,compareChanges(s,a,outlook));
 return suggested.get(a.key)
}
function urgentHint(a){
 const best=measures(a)[0];
 if(!best)return a.brief;
 if(a.key==='cash')return best.title+' → 月末 '+fmt(best.monthEnd)+'万円';
 if(a.key==='sea')return best.title+' → 月末 '+best.eco+'％';
 if(a.key==='vote')return best.title+' → 可決の見込み';
 if(a.key==='deal')return best.title+' → 達成の見込み';
 if(a.key==='storm')return best.title+' → 8月の船便 '+best.result;
 return a.brief
}
function updateWatch(){
 suggested.clear();
 const previous=risks[0];
 outlook=projectMonths(s);risks=alertsFor(s,m,outlook);
 if(watchState!==null&&watchState!==s.t){
  adviceNotice='';
  if(previous&&previous.priority>=65&&!risks.some(a=>a.key===previous.key)){
   const found=s.news.find(([month,text])=>month===s.t&&/見送り|可決|との契約|つなぎ融資|漁獲量が低下|漁港の生産量が回復/.test(text));
   lastAdvisory=[s.t,found?found[1]:month(watchState)+'　'+previous.title+'（前月の見込み）']
  }
 }
 watchState=s.t;
 if(lastAdvisory&&s.t-lastAdvisory[0]>3)lastAdvisory=null;
 if(!risks.some(a=>a.key===selectedWarning))selectedWarning='';
 if(!$('advicePanel').hidden)paintAdvice()
}
function renderWarning(){
 const b=$('adviceBtn'),g=$('guide'),first=risks[0],level=first?.urgent?'critical':first?'watch':'clear';
 b.innerHTML=shieldIcon(!!first)+'<span>ガイド</span>'+(first?'<b>'+risks.length+'</b>':'');
 b.dataset.level=level;b.title='危機ガイド・3か月の見通し';
 b.setAttribute('aria-expanded',String(!growthOpen&&!$('advicePanel').hidden));
 b.setAttribute('aria-label','危機ガイド'+(first?'　要確認'+risks.length+'件':''));
 g.removeAttribute('data-level');g.removeAttribute('title');
 if(planLine||!first)return;
 g.dataset.level=level;g.dataset.do='advice:'+first.key;
 const reminder=['cash','vote','deal','storm','sea'].includes(first.key)?urgentHint(first):first.brief;
 g.title=first.title+'。'+reminder+'。対策を見る';
 g.innerHTML=shieldIcon(true)+'<span><b>'+first.title+'</b><small>'+reminder+'</small><strong>'+first.short+' ›</strong></span><em>対策を見る ›</em>'
}
function hideAdvice(){
 growthOpen=false;viewIdea=null;$('advicePanel').setAttribute('aria-label','危機ガイド');
 $('advicePanel').hidden=true;$('adviceBtn').setAttribute('aria-expanded','false');
 selectedWarning='';adviceNotice=''
}
function showAdvice(id=''){
 growthOpen=false;viewIdea=null;$('advicePanel').setAttribute('aria-label','危機ガイド');
 if(dlg.open)closeModal();
 const box=$('advicePanel');box.hidden=false;selectedWarning=id;adviceNotice='';
 $('adviceBtn').setAttribute('aria-expanded','true');
 paintAdvice(true)
}
function showPace(){
 const e=$('adviceTime');if(e)e.textContent=(pace===3?'3倍速で進行中':pace?'自動進行中':'停止中')+'　'+month(s.t)
}
function timelineHTML(){
 const rows=outlook.near;
 if(!rows.length)return '';
 return '<div class="avTrend"><h3>3か月の見通し</h3><small>今の設定で進めた場合</small></div><div class="avMonths">'+rows.map((r,j)=>{
  let caution=r.block||r.credit||r.eco<70||r.rough;
  return '<div class="'+(caution?'issue':'')+'"><span>'+(j===0?'今月':(r.t%12+1)+'月')+(r.rough?' ・台風':'')+'</span><b>'+(r.block?'融資停止':fmt(r.cash)+'万')+'</b><small>'+(r.block?'資金不足':r.credit?'借入 ＋'+r.credit+'万':'海 '+r.eco+'％')+'</small></div>'
 }).join('')+'</div><p class="avMicro">月末資金は整備・契約の精算・融資を反映。'+(rows.length<3?'進行できる月まで表示。':'')+'実際の選択で変わります。</p>'
}
function remedyCard(a,opt){
 const labels={deal:'契約',vote:'採決',storm:'8月の船便',supply:'調達費／月',loss:'3か月の収支',cash:'3か月の借入',sea:'3か月の最低値'};
 let desc=opt.detail;
 let current=outlook.first;
 const changed=(current?.block?'進行不可':current?.credit?'融資前 '+fmt(current.free)+'万':fmt(current.cash)+'万');
 let before=changed===fmt(opt.monthEnd)+'万'?changed:changed+' → '+fmt(opt.monthEnd)+'万';
 if(a.key==='deal'&&opt.other.contract){
  let n=opt.other.rows[s.deal.left-1],old=outlook.rows[s.deal.left-1];
  if(n&&!n.block&&!old.block)before=fmt(old.free)+'万 → '+fmt(n.cash)+'万'
 }
 const effect=a.key==='vote'?'公約 '+outlook.vote.progress+' → '+opt.other.vote.progress+' / '+bills[s.ways.pledge.k].goal+'　':'';
 const detail=a.key==='deal'?'期限月末 '+before:effect+'今月末 '+before+(effect?'':'　海 '+opt.eco+'％');
 return '<section class="avOption">'+
 '<div class="avCompare"><small>'+labels[a.key]+'</small><span>'+opt.was+'</span> <b>→ '+opt.result+'</b></div>'+
 '<div class="avCalc">'+detail+'</div>'+
 '<p>'+desc+'</p>'+btn('remedy:'+a.key+'.'+opt.code,opt.title+' '+ic('go'),'go block')+'</section>'
}
function warningCard(a){
 const options=measures(a);
 const label=a.urgent?'今月中に確認':a.exhausted?'結果の見込み':'早めに確認';
 const links=a.links.filter(([f])=>!f.startsWith('tool:')||s.cash>=defs[f.split(':')[1]][1]);
 let content='<section class="avRisk '+(a.urgent?'critical':'')+'"><div class="avFlag">'+shieldIcon(true)+label+'</div><h3>'+a.title+'</h3><strong>'+a.brief+'</strong><p>'+a.why+'</p></section>';
 if(options.length)content+='<div class="avTrend"><h3>今できる対策</h3><small>一つ選んだ場合の試算</small></div>'+options.map(o=>remedyCard(a,o)).join('');
 if(!options.length||a.key==='vote'||a.key==='deal')content+='<p class="avHint">'+a.help+'</p>';
 if(s.until>s.t&&['sea','supply','vote','cash'].includes(a.key))content+='<p class="avMicro">政策の変更は'+month(s.until)+'から可能です。</p>';
 if(a.key==='cash'&&undo.length)content+=btn('avUndo','今月の操作を一つ戻す','soft block');
 if(links.length)content+='<div class="avLinks">'+links.map(([f,n])=>btn(f,n,'hollow')).join('')+'</div>';
 return content
}
function paintAdvice(reset=false){
 if(growthOpen){paintGrowth(reset);return}
 const panel=$('advicePanel');if(panel.hidden)return;
 let was=$('adviceBody'),scroll=reset?0:(was?.scrollTop||0),focus=panel.contains(document.activeElement)?document.activeElement.dataset.do:null;
 let selected=risks.find(a=>a.key===selectedWarning)||risks[0],html='';
 if(practice)html+='<div class="avTraining"><div class="spread"><b>練習用の島</b>'+btn('backHome','練習を終了 ›')+'</div><div class="avModes">'+['資金不足','公約','台風'].map((n,i)=>btn('practice:'+i,n,i===trialId?'chosen':'')).join('')+'</div><small>本編のセーブには影響しません。各ボタンでやり直せます。</small></div>';
 if(adviceNotice)html+='<div role="status" class="avDone">'+shieldIcon()+'<span>'+adviceNotice+'</span>'+(undo.length?btn('avUndo','元に戻す'):'')+'</div>';
 if(risks.length>1)html+='<div class="avTabs">'+risks.map(a=>btn('avTab:'+a.key,(a.urgent?'! ':'')+a.short,a===selected?'chosen':'')).join('')+'</div>';
 if(lastAdvisory&&!adviceNotice&&!selected)html+='<p class="avHint">直近のお知らせ<br>'+lastAdvisory[1]+'</p>';
 if(selected)html+=warningCard(selected);
 else if(!m.has)html+='<section class="avSafe">'+shieldIcon()+'<h3>海岸から始めよう</h3><p>金色の点に貿易港を1つ建てると、3か月の見通しを確認できます。</p>'+btn('tool:port','貿易港を選ぶ','go block')+'</section>';
 else html+='<section class="avSafe">'+shieldIcon()+'<h3>今のところ大きな危険はありません</h3><p>台風や資金不足が近づくと、この欄に影響と対策が出ます。</p></section>';
 html+=timelineHTML();
 if(lastAdvisory&&selected)html+='<p class="avHint">直近のお知らせ<br>'+lastAdvisory[1]+'</p>';
 html+='<p class="avMicro">ガイドを開いても時間は止まりません。公約と契約は期限まで試算します。対策は選んだときだけ反映されます。</p>';
 panel.innerHTML='<div class="avHead">'+shieldIcon()+'<div><h2>危機ガイド</h2><small id="adviceTime"></small></div>'+btn('avClose','✕','ctrl',false,'ガイドを閉じる')+'</div><div id="adviceBody">'+html+'</div>';
 showPace();$('adviceBody').scrollTop=scroll;
 if(focus)Array.from(panel.querySelectorAll('button')).find(b=>b.dataset.do===focus)?.focus({preventScroll:true})
}
function startPractice(i){
 if(!practice)practice={s,undo,panel,night,tool,cam:{...cam},lastAdvisory};
 closeModal();cancelPlan();resetWatch();trialId=i;speed(0);s=practiceTown(i);undo=[];panel=[1,3,2][i];tool='see';night=false;hover=-1;fx=[];cam.z=1;cam.x=cam.y=0;rescale();refresh();showAdvice()
}
function leavePractice(){
 if(!practice)return;
 const old=practice;hideAdvice();speed(0);cancelPlan();resetWatch();
 s=old.s;undo=old.undo;panel=old.panel;tool=old.tool;night=old.night;lastAdvisory=old.lastAdvisory;
 cam.x=old.cam.x;cam.y=old.cam.y;cam.z=old.cam.z;
 practice=null;trialId=-1;hover=-1;fx=[];rescale();refresh()
}
function handleAdvice(f,id){
 switch(f){
  case 'advice':showAdvice(id);return true;
  case 'avTab':selectedWarning=id;paintAdvice(true);return true;
  case 'avClose':hideAdvice();return true;
  case 'practice':startPractice(+id);return true;
  case 'backHome':leavePractice();choose();return true;
  case 'avUndo':if(undo.length){s=undo.pop();fx=[];adviceNotice='当月の操作を戻しました。';refresh();paintAdvice(true)}return true;
  case 'locate':{
   hideAdvice();tool='see';hover=+id;focusTile(+id);dock();side();say(coord(+id)+' 付近をご確認ください');return true
  }
  case 'remedy':{
   const [k,code]=id.split('.');
   const a=risks.find(r=>r.key===k);
   const opt=a&&compareChanges(s,a,outlook).find(o=>o.code===code);
   if(!opt){adviceNotice='状況が変わりました。最新の見通しをご確認ください。';paintAdvice(true);return true}
   stash();opt.perform(s);log(s,'危機ガイド　'+opt.title+'。');selectedWarning='';
   adviceNotice='「'+opt.title+'」を実行しました。';if(opt.title.startsWith('「'))adviceNotice=opt.title+'しました。';refresh();paintAdvice(true);return true
  }
 }
 return false
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('advicePanel').hidden)hideAdvice()});

// growth
// Advice uses the actual island. It never spends money, advances time or changes export priorities.
const islandPaths=[
 {name:'漁港の町',short:'水産',first:'boat',next:'can',area:'好漁場',special:fish,
 intro:'好漁場で水揚げした魚を加工して、少ない漁獲でも稼げる町に。',route:'漁港 → 加工場 → 共同養殖',introSite:'好漁場のそばに港を置くと、漁港からの道が短く済みます。'},
 {name:'ガラスの町',short:'工芸',first:'mine',next:'kiln',area:'石英の産地',special:quartz,
 intro:'石英をガラスに加工して輸出。宿から離せば、騒音や煙害を抑えられます。',route:'採石場 → ガラス工房 → 専用貨物船',introSite:'石英の採れる山の麓から港までの道を短くすると、工房に回せるお金が増えます。'},
 {name:'海辺の観光地',short:'観光',first:'inn',next:'park',area:'白砂の浜',special:sand,
 intro:'白砂の浜に宿を建て、公園と水上機で旅行客を呼び込む島に。',route:'海辺の宿 → 森の公園 → 水上機航路',introSite:'白砂の浜を宿のために残して、すぐ近くの海岸に港を置きます。'}
];
const field=new Set(plots);
// Minimize new paving. Existing disconnected stretches can be re-used, but no path may cross a facility.
function accessPaths(t,x){
 const steps=new Map(),q=[];
 for(let i of x.roads){steps.set(i,{roads:[],cost:0});q.push(i)}
 for(let u=0;u<q.length;u++){
  let i=q[u],prev=steps.get(i);
  for(let j of adj(i)){
   if(!field.has(j)||t.b[j]&&t.b[j]!=='road')continue;
   let empty=!t.b[j],cost=prev.cost+1+(empty?512:0);
   if((steps.get(j)?.cost??Infinity)<=cost)continue;
   steps.set(j,{cost,roads:empty?[...prev.roads,j]:prev.roads});q.push(j)
  }
 }
 return i=>{
  let best=null;
  for(let j of adj(i)){
   let e=steps.get(j);
   if(e&&(!best||e.cost<best.cost)&&!e.roads.includes(i))best=e
  }
  return best?.roads??null
 }
}
function pathTarget(k,j,t,x){
 const d=islandPaths[j];
 if(k==='park'){
  return (j===0?x.a.boat:x.a.inn).filter(i=>!near(x.city.green,i,2))
 }
 if(k==='kiln'||k==='pier')return x.ports;
 return []
}
function buildChoices(t,x,j,k,existing=null){
 let d=islandPaths[j],access=accessPaths(t,x),around=pathTarget(k,j,t,x),rich={boat:fish,inn:sand,mine:quartz}[k]||[];
 let free={...t,cash:1e9},arr=[],occupied=existing!==null;
 // A facility on the only way inland can cut off every future expansion.
 const outlets=new Set(x.roads.flatMap(adj).filter(i=>field.has(i)&&!t.b[i]));
 let craft=x.craft;
 for(let i of occupied?[existing]:plots){
  if(!occupied&&allowed(k,i,free))continue;
  let roads=k==='port'?[]:access(i);
  if(!roads||occupied&&!roads.length)continue;
  const noisy=(k==='mine'||k==='kiln'&&!t.tech.includes(2))&&near(x.a.inn,i,3)||k==='inn'&&near(craft,i,3);
  const sealsExit=!occupied&&k!=='port'&&outlets.size===1&&
   ![...outlets].some(n=>n!==i&&!roads.includes(n))&&
   !roads.some(n=>adj(n).some(v=>field.has(v)&&!t.b[v]&&v!==i&&!roads.includes(v)));
  let bonus=rich.includes(i)?(k==='inn'?144:115):0;
  if(sealsExit)bonus-=160;
  if(k==='port'){
   let features=d.special.filter(v=>v!==i&&!t.b[v]);
   const close=features.filter(v=>dist(v,i)<=2),neighbours=adj(i).filter(v=>field.has(v)&&!t.b[v]);
   if(!neighbours.length)continue;
   bonus+=Math.max(-80,100-23*Math.min(12,...features.map(v=>dist(i,v))))+neighbours.length*5+Math.min(3,close.length)*3-(d.special.includes(i)?6:0);
   if(neighbours.some(v=>!features.includes(v)))bonus+=7
  }
  if(k==='park'&&around.length&&!near(around,i,2))continue;
  if(k==='park')bonus+=16*around.filter(v=>dist(v,i)<=2).length;
  if(k==='kiln'&&near(x.ports,i,3))bonus+=40;
  if(k==='wind'&&coast(i))bonus+=36;
  if(['home','can','lab','kiln','park'].includes(k)&&(fish.includes(i)||sand.includes(i)||quartz.includes(i)))bonus-=8;
  if(noisy)bonus-=115;
  if(k==='inn'&&near(x.city.green,i,2))bonus+=15;
  else if(k==='inn'&&!occupied){
   // Leave room both for a nearby park and for the road inland.
   const available=plots.filter(v=>v!==i&&!t.b[v]&&dist(i,v)<=2&&!roads.includes(v));
   if(available.length<2)bonus-=70
  }
  const cost=roads.length*defs.road[1]+(occupied?0:defs[k][1]);
  const score=bonus-6*roads.length-(t.cash<cost?240:0);
  arr.push({i,k,roads,cost,score,occupied,rich:rich.includes(i),noisy,sealsExit})
 }
 arr.sort((a,b)=>b.score-a.score||a.i-b.i);
 let choices=[];
 for(let c of arr){
  if(!choices.length||choices.every(v=>dist(v.i,c.i)>=3)&&c.score>=arr[0].score-40)choices.push(c);
  if(choices.length===3)break
 }
 if(choices.length===1&&arr.length>1&&arr[1].score>=arr[0].score-15)choices.push(arr[1]);
 // A high-yield but distant site should have a less expensive option.
 if(choices[0]?.roads.length>=4&&!occupied){
  const cheap=arr.filter(c=>!c.noisy&&!c.sealsExit&&c.cost<choices[0].cost).sort((a,b)=>a.cost-b.cost)[0];
  if(cheap&&!choices.includes(cheap))choices[Math.min(2,choices.length)]=cheap
 }
 return choices
}
function assessSite(t,c){
 if(!c||c.cost>t.cash)return null;
 const sim=structuredClone(t);
 for(let i of c.roads)if(!place(sim,'road',i))return null;
 if(!c.occupied&&!place(sim,c.k,c.i))return null;
 const x=inspect(sim);
 if(!x.connected.has(c.i))return null;
 const f=projectMonths(sim);
 return {x,f,left:sim.cash}
}
function testedDeal(t,j){
 const sim=structuredClone(t);sim.focus=j;sim.deal=terms(sim,j);
 const r=projectMonths(sim);
 return r.contract
}
function suggestStep(t,x,j){
 let d=islandPaths[j],w=t.ways;
 const build=(kind,why,existing=null)=>({kind,why,existing,action:'site',title:existing===null?defs[kind][0]+'を建てよう':defs[kind][0]+'まで道を延ばそう'});
 const menu=(action,title,why,cta)=>({action,title,why,cta});
 if(x.ids.length>=plots.length)return menu('town','今ある区画を再開発しよう','すべての区画が埋まりました。建物や道路を選んで「再開発・建て替え」から、工事費や完成後の収支を比べてみましょう。','街の発展を見る');
 if(!x.has)return build('port',d.introSite);
 let off=x.ids.filter(i=>!x.connected.has(i)&&t.b[i]!=='road').sort((a,b)=>Number(t.b[b]===d.first)-Number(t.b[a]===d.first));
 if(off.length)return build(t.b[off[0]],coord(off[0])+'の'+defs[t.b[off[0]]][0]+'は港とつながっていません。道路が届けば稼働します。',off[0]);
 if(x.staff||x.fuel){
  if(x.staff>=x.fuel)return build('home','働き手が'+x.staff+'人不足し、毎月'+(x.staff*2)+'万円を追加で払っています。住宅街1区画で48人を確保できます。');
  return build('wind','電力が'+x.fuel+'不足し、毎月'+(x.fuel*2)+'万円を追加で払っています。海岸の風車なら電力を42以上供給できます。')
 }
 if(w.age>=9&&!x.a.home.length&&x.hands>0)return build('home','港の応援が'+x.market.away+'人。'+(x.market.grace?'開拓支援はあと'+x.market.grace+'か月です。':'島外に分ける利益は今月'+x.market.fee+'万円です。')+'住宅を道路の隣に置くと、住民が働き始めます。');
 if(!x.a[d.first].length){
  return build(d.first,[
   '好漁場なら通常月に4箱、ほかの海岸では2箱。海が痩せてきたら漁獲を抑えましょう。',
   '山沿いで石英を月3箱採れます。原石だけでは赤字の月もあるので、次の工房に290万円を残しましょう。',
   '白砂の浜なら通常の宿より'+(t.tech.includes(4)?3:2)+'組多く迎えられます。採石場や煙を出す工房から4区画以上離しましょう。'
  ][j])
 }
 if(j===0&&!x.a.can.length)return build('can','漁獲を増やさずに、1箱の売値を14万円上げられます。加工品も船便を1枠使います。');
 if(j===1&&!x.a.kiln.length)return build('kiln','石英をガラスに加工すると1箱の売値が29万円以上上がります。港の3区画以内なら将来の専用貨物船にも有利です。');
 if(j===2&&x.a.inn.some(i=>!near(x.city.green,i,2)))return build('park','宿から2区画以内の公園で、受け入れが1組増えます。島の支持も上がります。');
 if(j===0&&t.eco<75&&!t.tech.includes(1)&&t.rp>=14)return menu('lab','定置網を開発しよう','海の消耗を半分に抑え、加工場の能力を月5箱に増やせます。','研究を見る');
 if(t.deal){
  let c=t.deal;
  return menu('trade',names[c.k]+'との契約を進めよう','あと'+c.left+'か月で残り'+Math.max(0,c.goal-c.done)+units[c.k]+'。'+(c.k===j?(x.ship[j]?'今月は'+x.ship[j]+units[j]+'納入できます。':'今月の納入はゼロです。優先順を確認しましょう。'):'先に今の契約が終われば、新しい産業の契約を結べます。'),'納入の内訳を見る')
 }

 if(!t.wins[j]&&x.made[j]){
  const e=testedDeal(t,j);
  if(e?.pass)return menu('trade',names[j]+'と年間契約を検討しよう',sectors[j]+'を優先した場合、12か月で'+e.done+units[j]+'の見込み。目標は'+e.goal+units[j]+'です。初達成で「'+reward[j]+'」が開きます。','契約の条件を見る')
 }
 if(t.wins[j]&&j===0&&!x.perks[0])return build('park','漁港から2区画以内に公園を造ると、共同養殖で月2箱まで海を消耗せずに出荷できます。');
 if(t.wins[j]&&j===1&&!x.perks[1]&&!x.a.kiln.some(i=>near(x.ports,i,3)))return build('kiln','工房を港から3区画以内に置き、石英を供給すれば専用貨物船で船便が月2枠増えます。');
 if(x.ship[j]===0&&x.made[j]>0)return menu('trade',sectors[j]+'の出荷を優先しよう','今月の出荷はゼロです。船便の優先順を変えると、既存の施設をそのまま使えます。','優先順を比べる');
 if(x.transit.jams&&optionsRail(t,x).length)return menu('project:1','港までの混雑を減らそう','今月は混雑で'+x.transit.jams*11+'万円の追加費用がかかります。着工前に路線ごとの収支を比べられます。','鉄道を見比べる');
 if(!t.wins[j]&&x.made[j]<3&&x.capacity>0&&!x.rough&&j!==0&&x.want[j]>=3&&x.a[d.first].length<2)return build(d.first,'初回契約の目標は12か月で30'+units[j]+'。船便に余裕があるので、まず月3'+units[j]+'の供給を目指せます。');
 if(x.capacity===0&&x.sum<total(x.made)&&!x.rough&&x.slots<16&&t.tech.includes(0))return build('pier','積み切れない荷があるため、桟橋で船便を最大3枠増やす案です。維持費が月8万円かかります。');
 let tech=[1,2,4][j];
 if(!t.tech.includes(tech)&&t.rp>=labs[tech][1])return menu('lab',labs[tech][0]+'を開発しよう',labs[tech][2],'研究を見る');
 if(!w.built.includes(j===1?0:1)&&!w.pledge&&t.cash>=bills[j===1?0:1].cost&&x.sum){
  let k=j===1?0:1;
  return menu('project:3',bills[k].name+'の条件を見よう','可決には半年で「'+bills[k].condition+'」と2票以上の賛成が必要です。'+bills[k].effect,'議会を見る')
 }
 if(!w.festival&&j!==2&&w.service<0)return menu('project:2','余った荷を離島へ運ぼう','鮮魚は潮見島、石英は灯ノ瀬島に届けられます。「余りだけ」を選べば通常の出荷が先です。','航路を選ぶ');
 if(t.tech.includes(5)&&!x.a.tower.length&&t.cash>=1450)return build('tower','博物館で観光需要が増えます。島でガラスを加工できれば観光単価も上がります。');
 if(!t.tech.includes(5)&&t.rp>=32)return menu('lab','海洋文化を研究しよう','海洋博物館が建設可能になります。ガラス加工と観光を組み合わせて文化の都を目指せます。','研究を見る');
 return menu('journal','次の称号を目指そう','毎月の輸出や観光で称号に近づきます。未達の条件を確認したり、別の産業を組み合わせたりできます。','島の記録を見る')
}
function growthIdea(t,x,j,index=0){
 let step=suggestStep(t,x,j),d=islandPaths[j];
 if(!step.kind)return {step,d,j};
 let candidates=buildChoices(t,x,j,step.kind,step.existing);
 if(!candidates.length&&x.has&&!x.roads.some(i=>adj(i).some(v=>field.has(v)&&!t.b[v]))){
  const extra=buildChoices(t,x,j,'port');
  if(extra.length){
   step={kind:'port',existing:null,action:'site',title:'別の海岸から道を延ばそう',why:'今の港と道路の周りは埋まっています。空き地に面した新しい港なら、ここから別の地区を育てられます。'};
   candidates=extra
  }
 }
 if(!candidates.length){
  let maxed=plots.every(i=>t.b[i]),idle=x.ids.length!==x.connected.size;
  return {d,j,step:{title:idle?'道路のつなぎ方を確認しよう':maxed?'今の区画で収益を伸ばそう':'ほかの産業も比べてみよう',
  why:idle?'空き地と既存の道だけでは最寄りの港につなげません。地図の「！」を確認し、近くの港や別の道路を検討してください。':maxed?'島の区画がすべて埋まっています。輸出する品目や年間契約を見直すと、建設せずに収益を変えられます。':defs[step.kind][0]+'を建てる条件に合う場所が見つかりません。今の施設を生かす取引も選べます。',
  action:idle?'advice':'trade',cta:idle?'接続を調べる':'取引を比べる'}}
 }
 const site=candidates[index%candidates.length],plan=assessSite(t,site);
 let alerts=[],reason='',situation='';
 if(site.sealsExit)alerts.push('ここを建物で埋めると、港から先に道路を延ばせなくなります。');
 if(site.noisy)alerts.push('宿の近くです。騒音や煙で客足が減る可能性があります。');
 if(!plan){
  const gap=site.cost-t.cash;
  alerts.push(gap>0?'建設費があと'+fmt(gap)+'万円必要です。'+(x.net>0?'黒字を貯めるか、道路が短い候補を探してみましょう。':'維持費を見直し、今ある施設の出荷順も比べてみましょう。'):'道路の接続を確認してください。')
 }
 else{
  const {x:y,f,left}=plan;
  if(y.staff>x.staff||y.fuel>x.fuel)alerts.push('完成後は'+[y.staff?'働き手'+y.staff+'人':'',y.fuel?'電力'+y.fuel:''].filter(Boolean).join('と')+'が不足します。');
  if(f.loan)alerts.push('建設すると3か月以内に資金不足になる見込みです。');
  if(site.k==='mine'&&left<defs.kiln[1]&&!x.a.kiln.length)alerts.push('このままだと工房の資金が不足します。');
  if(y.net<0&&site.k!=='mine')alerts.push('完成しても今月は赤字の見込みです。');
  if(y.transit.jams>x.transit.jams)alerts.push('混雑で臨時輸送が'+(y.transit.jams-x.transit.jams)+'枠増えます。');
  if(f.contract&&!f.contract.pass)alerts.push('今の出荷順では年間契約に届かない見込みです。');
  if(f.vote&&!f.vote.pass)alerts.push('現在の公約はこのままでは可決に届きません。');
  if(t.eco>=70&&f.near.some(a=>a.eco<70))alerts.push('3か月以内に海が70％を切り、漁獲量が落ちる見込みです。');
  if(!x.has)situation='最初の港で働き手52人・電力40を確保。島に住民を迎えるには住宅街を建てます。';
  else if(site.k==='port')situation='船便 '+x.slots+'枠 → '+y.slots+'枠。増港しても働き手と電力は増えません。';
  else if(site.occupied)situation='今ある施設を利用します。必要なのは道路'+site.roads.length+'区画分の費用です。';
  else if(site.k==='boat'||site.k==='inn'||site.k==='mine')situation=(j===2?'今月の受け入れ ':'今月の供給 ')+x.output[j]+' → '+y.output[j]+units[j]+'。'+(y.output[j]>y.ship[j]?(j===2?'実際に迎えられるのは':'取引先へ出荷できるのは')+y.ship[j]+units[j]+'です。':'');
  else if(site.k==='can'||site.k==='kiln')situation='今月は'+y.fine[j]+'箱を加工し、うち'+Math.min(y.ship[j],y.fine[j])+'箱を出荷できる見込みです。';
  else if(site.k==='park')situation='支持率 '+x.support+'％ → '+y.support+'％。'+(j===0?'海の豊かさの増減 '+sign(x.ecoChange)+' → '+sign(y.ecoChange)+'。':'受け入れ '+x.output[2]+'組 → '+y.output[2]+'組。');
 }
 if(site.occupied)reason='既存の施設';
 else if(site.rich)reason=d.area;
 else if(site.k==='inn')reason='砂浜以外';
 else if(site.k==='boat')reason='通常の漁場';
 else if(site.k==='park')reason=j===0?'漁港のそば':'宿のそば';
 else if(site.k==='kiln'&&near(x.ports,site.i,3))reason='港から3区画以内';
 else if(site.k==='port')reason='海岸';
 else if(site.k==='wind')reason=coast(site.i)?'海沿い':'内陸';
 else reason=site.roads.length?'道路を延長':'港に接続可';
 return {j,d,step,candidates,site,plan,alerts,reason,situation}
}
function chooseSpeciality(t,x){
 if(t.deal)return t.deal.k;
 let scores=islandPaths.map((d,j)=>{
  if(!x.a[d.first].length)return -100;
  return 9*Number(!t.wins[j])+Math.min(5,x.a[d.first].length)+3*Number(!x.a[d.next].length)+Number(j===t.focus)
 });
 return Math.max(...scores)<0?2:scores.indexOf(Math.max(...scores))
}

// growth-ui
// Voluntary help only. Choices live in memory and never touch save slots.
let growthOpen=false,hotSite=null,peekIndex=0,viewIdea=null;
const favourites={};
const tasteKey=()=>showcase?'sample':practice?'practice':slot;
const taste=()=>favourites[tasteKey()]??chooseSpeciality(s,m);
const lightbulb=()=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 16c0-3-4-3.6-4-8a7 7 0 0 1 14 0c0 4.4-4 5-4 8Z M9 19h6 M11 22h2 M9 8a3 3 0 0 1 3-3"/></svg>';
function growthPanel(index){
 if(wideView)wide(false);
 if(dlg.open)closeModal();
 if(planLine){cancelPlan();side()}
 const returning=hotSite;
 clearMarker(true);
 if(index!==undefined)favourites[tasteKey()]=index;
 else if(returning)favourites[tasteKey()]=returning.j;
 growthOpen=true;peekIndex=returning&&index===undefined?returning.index:0;
 let box=$('advicePanel');box.hidden=false;box.setAttribute('aria-label','島の育て方');
 $('adviceBtn').setAttribute('aria-expanded','false');
 paintGrowth(true)
}
function exampleEffect(j,d){
 if(!m.has)return '港ができたら'+defs[d.first][0]+'を港か道路の隣に建て、最初の収入を作ります。';
 if(!m.a[d.first].length)return ['次に加工場を建てると、漁獲を増やさず魚の売値を上げられます。','工房でガラスにすれば、原石のまま出荷するより単価が29万円上がります。','近くの公園で宿の定員を増やし、観光客を受け入れます。'][j];
 if(!s.wins[j])return names[j]+'との年間契約を初めて達成すると「'+reward[j]+'」が使えます。'+special[j];
 if(!m.perks[j])return reward[j]+'は条件がそろうと動きます。'+special[j];
 if(!s.ways.festival)return '海の国立公園を開き、星見島の灯台も直すと「星渡りの夜」を見られます。';
 return '今の産業に別の産業を組み合わせると、新しい称号も狙えます。'
}
function siteSummary(a){
 const {site:q,step,plan,reason,alerts,situation,candidates}=a;
 let alt=candidates.length>1;
 let cost=fmt(q.cost)+'万',road=q.roads.length?'道路'+q.roads.length+'区画を含む':q.k==='port'?(m.has?'港を追加':'最初の港'):'道路の追加なし';
 let projection=plan?'<div class="gNumbers"><div><small>必要資金</small><b>'+cost+'</b><small>'+road+'</small></div><div><small>今月の収支見込</small><b>'+sign(m.net)+' → '+sign(plan.x.net)+'万</b><small>建設後の残高 '+fmt(plan.left)+'万</small></div></div>':'<p>必要資金 '+cost+'円（'+road+'）</p>';
 let text=(q.roads.length>=2?'<p class="growthExplain">金色の区画を順にタップするか、なぞって道路を敷けます。</p>':'')+(situation?'<p class="growthExplain">'+situation+'</p>':'')+(alerts.length?'<p class="growthWarn">'+alerts.join(' ')+'</p>':'');
 return '<div class="gSite"><div class="gRow"><span>候補 '+(peekIndex%candidates.length+1)+' / '+candidates.length+'</span><b>'+coord(q.i)+'　'+reason+'</b>'+(alt?btn('otherSite','別の場所 ›','mini'):'')+'</div>'+projection+text+
  (plan?btn('markSite:'+q.k+'.'+q.i,ic('map')+'地図で場所を選ぶ','go block'):btn('budget','資金の内訳を見る','soft block'))+
  (plan?'<small class="underBtn">場所は自由に選べます。候補を見ても資金は減りません。</small>':'')+'</div>'
}
function paintGrowth(reset=false){
 const panel=$('advicePanel'),old=$('adviceBody'),scroll=reset?0:old?.scrollTop||0;
 const active=panel.contains(document.activeElement)?document.activeElement.dataset.do:null;
 const j=taste(),a=growthIdea(s,m,j,peekIndex),{d,step}=a;viewIdea=a;
 let html='<div class="gTabs">'+[2,0,1].map(i=>'<button data-do="taste:'+i+'" aria-pressed="'+(i===j)+'">'+pic(islandPaths[i].first)+islandPaths[i].short+'</button>').join('')+'</div>';
 const top=risks.find(r=>r.urgent||r.key==='cash'||r.key==='limit');
 if(top)html+=btn('advice:'+top.key,shieldIcon(true)+'<span>'+top.title+'</span>対策を見る ›','gDanger');
 html+='<div class="gCaption">'+d.name+'　／　'+d.route+'</div>';
 let icon=step.kind||d.first;
 html+='<section class="gNext"><div class="gHero">'+pic(icon)+'<div><small>今の島なら</small><h3>'+step.title+'</h3></div></div><p>'+step.why+'</p>'+
 (a.site?siteSummary(a):btn(step.action,step.cta+' '+ic('go'),'go block'))+'</section>';
 html+='<div class="gAfter"><h3>その先の楽しみ</h3><p>'+exampleEffect(j,d)+'</p></div>';
 html+='<p class="avMicro">いつでもほかの育て方を試せます。ヒントを見ている間も自動進行は続きます。</p>';
 panel.innerHTML='<div class="avHead">'+lightbulb()+'<div><h2>島の育て方</h2><small id="adviceTime"></small></div>'+btn('avClose','✕','ctrl',false,'ヒントを閉じる')+'</div><div id="adviceBody" class="growthBody">'+html+'</div>';
 showArt(panel);showPace();$('adviceBody').scrollTop=scroll;
 if(active)Array.from(panel.querySelectorAll('button')).find(el=>el.dataset.do===active)?.focus({preventScroll:true})
}
function clearMarker(restore=false){
 const prev=hotSite;hotSite=null;$('siteGuide').hidden=true;
 if(prev&&restore){
  tool=prev.before;hover=-1;
  if(prev.view){cam.z=prev.view.z;cam.x=prev.view.x;cam.y=prev.view.y;rescale()}
  dock()
 }
 lastPaint=0
}
function focusAdvice(){
 if(!hotSite)return;
 const i=hotSite.roads[0]??hotSite.i,[x,y]=point(i);
 cam.z=1;rescale();cam.z=clamp(1.1/cam.scale,1,3.5);rescale();
 cam.x=-x*cam.scale;cam.y=-y*cam.scale+6;rescale();
 // Let a coastal plot sit in the middle even on a tall phone.
 cam.x=clamp(cam.x,-540*cam.scale,540*cam.scale);cam.y=clamp(-y*cam.scale+(cam.h<330?30:6),-335*cam.scale,335*cam.scale);
 lastPaint=0
}
function prepareLocation(id){
 if(!growthOpen||!viewIdea?.site)return;
 let a=growthIdea(s,m,viewIdea.j,peekIndex),q=a.site;
 if(!a.plan||q.k+'.'+q.i!==id){paintGrowth(true);return}
 const previous=tool,view={x:cam.x,y:cam.y,z:cam.z};
 hideAdvice();clearTimeout(sayId);$('toast').hidden=true;resize();hover=-1;
 hotSite={...q,view,j:a.j,index:peekIndex,before:previous,kind:q.roads.length?'road':q.k};
 tool=hotSite.kind;dock();updateMarker();side();
 $('tray').children[tools.indexOf(tool)]?.scrollIntoView({block:'nearest',inline:'nearest'});
 focusAdvice()
}
function updateMarker(){
 let h=hotSite;if(!h)return;
 if(h.occupied?s.b[h.i]!==h.k||m.connected.has(h.i):s.b[h.i]||allowed(h.k,h.i,s)){clearMarker();return}
 const roads=h.k==='port'?[]:accessPaths(s,m)(h.i);
 if(!roads||h.occupied&&!roads.length||s.cash<roads.length*defs.road[1]+(h.occupied?0:defs[h.k][1])){clearMarker();return}
 let old=h.roads[0];h.roads=roads;
 const required=roads.length?'road':h.k;
 if(h.kind!==required){
  tool=h.kind=required;hover=-1;
  $('tray').children[tools.indexOf(tool)]?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 if(old!==roads[0])focusAdvice();
 const name=defs[h.k][0],caption=roads.length?'道路をあと'+roads.length+'区画　'+roads.length*defs.road[1]+'万':name+'　'+defs[h.k][1]+'万';
 $('siteGuide').hidden=false;
 $('siteGuide').innerHTML='<div><b>'+caption+'</b><small>'+(roads.length?'金色の道で '+coord(h.i)+' の'+name+'へ':'候補 '+coord(h.i)+'　好きな場所をタップ')+'</small></div>'+btn('growth','候補に戻る','siteBack')+btn('unmark','✕','siteCancel',false,'候補表示を終える')
}
function drawMarker(t){
 const h=hotSite;if(!h)return;
 const first=h.roads[0]??h.i;
 for(let i of h.roads){
  move(...point(i));poly('#febd43a6',diamond,'#fff6a3',2);back()
 }
 let [tx,ty]=point(h.i);move(tx,ty);
 poly('#047f87aa',diamond,'#e7ffeb',2.5);
 if(!h.occupied){c.globalAlpha=.72;building(h.k,h.i);if(h.k==='wind')blades(t)}back();
 let [x,y]=point(first);
 move(x,y);
 poly('#f9d57050',diamond,'#633c1e',5);poly('#ffd05936',diamond,'#fff2a1',3);
 let r=27+3*sin(t*3);oval('#fff6d831',0,0,r,r*.48);
 c.strokeStyle='#fffad2';c.lineWidth=1.8;c.stroke();
 back();
 if(first!==h.i||cam.h>=330)label(x,y-(first===h.i?42:13)-2*sin(3*t),coord(first)+' 候補','#12635a')
}
function growthAction(f,id){
 if(f==='growth'){growthPanel();return true}
 if(f==='taste'){growthPanel(+id);return true}
 if(f==='otherSite'){
  if(growthOpen&&viewIdea?.candidates){peekIndex=(peekIndex+1)%viewIdea.candidates.length;paintGrowth()}return true
 }
 if(f==='markSite'){prepareLocation(id);return true}
 if(f==='unmark'){clearMarker(true);side();return true}
 if(hotSite&&!['play','faster','step','zoomIn','zoomOut','fit','undo'].includes(f))clearMarker(true);
 return false
}

// town-ui
// The existing tool strip, journal and parcel sheet remain the entry points.
let showcase=null,viewTool='see';
function wide(on){
 if(on===wideView)return;
 if(on){
  closeModal();hideAdvice();clearMarker(true);cancelPlan();
  viewTool=tool;tool='see'
 }else tool=viewTool;
 const scale=cam.scale,x=cam.x,y=cam.y;
 wideView=on;$('game').classList.toggle('survey',on);hover=-1;side();dock();
 resize();
 cam.z=1;rescale();cam.z=clamp(scale/cam.scale,1,11);rescale();cam.x=x*cam.scale/scale;cam.y=y*cam.scale/scale;rescale()
}
function townQuick(){
 const e=s.city?.episode,tab=$('townTab');
 tab.hidden=!m.has||!!planLine||!!hotSite||!!practice;
 tab.classList.toggle('inStory',!!e);
 $('townPop').textContent=fmt(m.city.population)+'人';
 tab.querySelector('i').textContent=e?(innerWidth>365?stories[e.n].title:['催し','準備中','開催中'][e.part]):'暮らし';
 tab.setAttribute('aria-label','街の暮らし　'+fmt(m.city.population)+'人'+(e?'　'+stories[e.n].title:''));
 if(lastLight)clockPaint(lastLight)
}
function townButton(){
 let e=s.city?.episode;
 return btn('town','<span>'+ic('flag')+'<b>'+(e?stories[e.n].title:'街の暮らし')+'</b><small>'+fmt(m.city.population)+'人'+(e?'　'+['相談','準備','開催'][e.part]+' 残り'+e.left+'か月':'　発展した街区 '+m.city.mature)+'</small></span>'+ic('go'),'townEntry')
}
function parcelStatus(i){
 const o=lotFor(s,i),r=rankOf(o),k=s.b[i],why=growthCheck(s,m,i),p=o?.work,form=p?forms[k][p.f-1]:null;
 let label=p?form[0]+' 工事中':lotName(s,i),num=r<3?stages[r+1]-(o?.xp||0):0;
 return '<div class="neighborhood">'+sub(label,pill(p?'あと'+p.left+'か月':'発展 '+(r+1)+'/4'))+
 (k==='home'?fact('入居者',fmt(o?.pop||0)+' / '+homeSize(r,o?.form)+'人'):'')+
 (o?.form?para(forms[k][o.form-1][3]):'')+
 (p?bar(form[2]-p.left,form[2])+para(m.connected.has(i)?form[3]:'港までの接続が戻ると工事が再開します。'):
 (num?bar((o?.xp||0)-stages[r],stages[r+1]-stages[r])+para(why||'このまま'+num+'か月で次の段階へ。'):para('この区画は最終段階です。'))+
 btn('renew:'+i,'再開発・建て替え '+ic('go'),'go block'))+'</div>'+
 (s.city?.episode?.i===i?townButton():'')
}
function swapPlan(i,k){
 let price=rebuildCost(s,i,k);if(price===null)return;
 const t=structuredClone(s);t.cash=Math.max(t.cash,price);replaceOnLot(t,i,k);
 const y=inspect(t),lost=[...m.connected].filter(j=>!y.connected.has(j)&&j!==i);
 modal('rebuild','建て替えの確認',hero(k,lotName(s,i)+' → '+defs[k][0],coord(i)+'　今の区画だけが変わります。')+
 fact('負担額',fmt(price)+'万円')+fact('月の収支見込',sign(m.net)+' → '+sign(y.net)+'万円')+
 fact('働き手の不足',m.staff+' → '+y.staff+'人')+fact('電力不足',m.fuel+' → '+y.fuel)+
 (lost.length?note('新たに港と切り離される区画 '+lost.length+'件。'+lost.slice(0,6).map(coord).join('、'),true):'')+
 (!y.connected.has(i)?note('新しい区画は港に未接続です。隣まで道路が必要です。',true):'')+
 note('この区画の発展・改修・入居の記録をリセットします。'+(s.city?.episode?.i===i?'開催中の催しも終了します。':'')+'月を進める前なら元に戻せます。',true)+
 btn('doSwap:'+i+'.'+k,s.cash>=price?'建て替える　'+price+'万円':'あと'+fmt(price-s.cash)+'万円必要','key block',s.cash<price)+btn('renew:'+i,'候補に戻る','hollow block'))
}
function paintPostcard(el,e){
 const old=c;el.width=1000;el.height=268;c=el.getContext('2d');c.scale(2,2);c.lineJoin='round';c.lineCap='round';
 let n=e?.n??3,evening=[1,2,6,9].includes(n),storm=n===7;
 rect(grad(0,0,0,100,...(storm?['#1d415f','#7d9eab','#b4c2bd']:evening?['#403663','#d96c69','#ffce86']:['#3897bd','#a7e6d9','#fff1b2'])),0,0,500,134);
 oval(evening?'#fff4c5':'#fff2af',387,43,22);
 for(let j=0;j<4;j++){
  let x=37+j*116;for(let p=-1;p<=1;p++)oval('#fffce44d',x+19*p,24+9*cos(j*8)+Math.abs(p)*7,24,8)
 }
 for(let pass=0;pass<2;pass++)for(let i=-40;i<=600;i+=29){
  let h=rnd(100+i+pass*6)*33+12-6*pass;poly(pass?'#336f7388':'#4e839286',[i-62,80,i,74-h,i+11,76-h,i+80,80])
 }
 rect(grad(0,70,0,134,evening?'#f7b176':'#8ad4cf',storm?'#23465e':'#166b81'),0,72,500,62);
 for(let j=0;j<160;j++){let x=rnd(77+j)*500,y=75+59*rnd(75+j);line('#fffada77',.8,x,y,x+5+rnd(j)*22,y)}
 for(let j=0;j<5;j++){let x=j*46,y=78+j*2;move(x,y,.89);block(0,3,23,23,16+rnd(j+10)*27,j%2?'#cb6543':'#23868a',j%2);back()}
 if(n===5){line('#183344',9,0,76,500,67);for(let j=0;j<7;j++){rect('#234355',20+j*73,74,5,34);coach(177+j*36,66-j*.65,1.12,'#f29233',j===6)}}
 else if(n===4||n===7){lightHouse(330,82,1.35);ferry(417,109,1,.76,true);if(storm)for(let j=0;j<77;j++){let x=rnd(j+1)*510,y=rnd(j+3)*150;line('#dceae8ac',1.1,x,y,x-6,y+9)}}
 else ferry(405,91,2,.72,n===6||n===0);
 poly('#f1d299',[0,83,116,67,358,135,0,135]);poly('#9fba75',[0,84,56,78,140,134,0,134]);
 for(let j=0;j<6;j++)tree(j*28,106+sin(j*6)*5,24+10*rnd(j+12));
 move(183,85,2.65);building(stories[n].kind);back();
 if(n>=8){move(282,113,3);memorial(n,e?.out===1?1:0);back()}
 if(n===3||n===1||n===0||n===2)for(let j=0;j<5;j++)kiosk(55+j*58,110+sin(j*1.8)*5,['#df5544','#20958b','#eda831'][j%3]);
 for(let j=0;j<12;j++){move(30+j*24,119+7*cos(j*7),1.66);walker(j,j*13,j%2?1:-1,walkers[j%7],storm);back()}
 if(evening||e?.part===2){
  for(let j=0;j<24;j++){
   let x=j*22,y=6+26*Math.abs(sin(x/84));line('#413b36',1,x,y,x+22,6+26*Math.abs(sin((x+22)/84)));
   oval(j%2?'#ff975c':'#d7392f',x,y+6,4,6);shine(x,y+6,13)
  }
 }
 c=old
}
function createHarbour(){
 const t=startTown();
 t.tech=[0,1,2,3,4,5];t.wins=[1,1,1];t.eco=97;t.ways.built=[0,1,2];t.ways.deliveries=[1,1,2];t.ways.festival=true;t.cash=4700;
 const put=(x,y,k='road',f=0)=>{
   let i=at(x,y);if(!plots.includes(i)||t.b[i]||allowed(k,i,t))return;
   t.b[i]=k;if(f)keepLot(t,i).form=f
 };
 for(let y=7;y<=9;y++)put(11,y);
 for(let x=6;x<=16;x++)if(x!==11)put(x,8);
 for(let y=9;y<=11;y++){put(16,y);if(y<11)put(7,y)}
 put(17,12);put(18,12,'pier',1);
 put(12,11,'home',2);put(8,10,'home');put(6,10,'can',1);put(10,10,'park',2);put(7,7,'kiln',1);
 put(12,7,'home');put(13,7,'park');put(10,7,'lab',2);put(9,9,'home',1);put(8,9,'park',1);
 put(15,9,'park');put(14,9,'home');put(13,9,'home',2);put(15,11,'tower',2);put(17,10,'inn',1);
 put(16,13,'inn');put(15,13,'park');put(10,13,'park',1);put(12,13,'home',1);
 put(9,10,'wind',1);put(13,11,'wind');put(5,11,'boat');put(4,11);put(3,11);put(2,11,'port',2);
 put(4,12,'boat',1);put(10,15,'park');put(16,7,'home');put(12,10,'park');
 keepLot(t,at(14,13)).form=2;keepLot(t,at(11,16)).form=1;keepLot(t,at(11,12)).form=2;
 keepLot(t,at(9,12)).form=1;
 openLine(t,287);openLine(t,194);t.focus=2;
 for(let j=0;j<36;j++)tick(t);
 // Stagger maintenance in the sample so a whole district does not come due at once.
 for(const i in t.b)t.wear[i]=(+i*17)%39;
 let city=t.city;
 city.episode={n:1,part:2,id:++city.runs,i:287,out:0,choice:0,left:10,hits:4};
 t.cash=2850;t.last=null;t.ledger=[];t.debt=0;t.news=[];t.ways.memo=[];city.trail=[];city.last={};
 historyLine(t,'白浜の夜市が開幕。海辺の宿と公園に人が集まっています。');
 keepLot(t,at(12,7)).work={f:2,left:4};return t
}
function startSample(){
 if(showcase)return;
 if(practice)leavePractice();if(wideView)wide(false);
 closeModal();cancelPlan();hideAdvice();clearMarker(true);speed(0);
 showcase={s,undo,panel,night,tool,x:cam.x,y:cam.y,z:cam.z};
 resetWatch();s=createHarbour();undo=[];night=false;nightPin=false;tool='see';hover=-1;fx=[];
 cam.z=1;cam.x=cam.y=0;rescale();refresh();
 say(get(4)===null&&persistent?'見本の街です。「記録」から自分の島にできます':'見本の街です。保存した島は変わりません')
}
function endSample(){
 if(!showcase)return;
 if(wideView)wide(false);hideAdvice();clearMarker();closeModal();speed(0);cancelPlan();resetWatch();
 $('toast').hidden=true;const old=showcase;s=old.s;undo=old.undo;panel=old.panel;night=old.night;tool=old.tool;
 hover=-1;fx=[];cam.z=old.z;cam.x=old.x;cam.y=old.y;rescale();
 refresh();showcase=null;side()
}
// A demo is read-only until explicitly kept. Never reuse an occupied game.
function keepHarbourButton(){
 if(!showcase||practice||!persistent||get(4)!==null)return '';
 return btn('keepHarbour',ic('map')+'白浜の街を保存して続ける','key block')
}
function keepHarbour(){
 if(!showcase||practice)return;
 if(!persistent||get(4)!==null){
  modal('harbourBusy','保存枠を確認',note(persistent?'白浜の街はすでに保存されています。スタート画面から続けられます。':'このブラウザでは保存できません。',true)+btn('close','見本に戻る','soft block'));return
 }
 const raw=JSON.stringify(s);
 try{
  if(localStorage.getItem(key+'4')!==null)throw Error();
  localStorage.setItem(key+'4',raw);
  if(localStorage.getItem(key+'4')!==raw)throw Error()
 }catch{
  modal('harbourBusy','保存を確認できません',note('空き容量と他のタブを確認してください。この見本は開いたままです。',true)+btn('close','見本に戻る','soft block'));return
 }
 const oldCamera={z:cam.z,x:cam.x,y:cam.y},oldPanel=panel;
 switchTo(4);panel=oldPanel;Object.assign(cam,oldCamera);rescale();side();
 say('白浜の街を保存しました。ここからは自動保存です')
}
function townAction(f,id){
 if(f==='keepHarbour'){keepHarbour();return true}
 if(f==='sample'){startSample();return true}
 if(f==='town'){townPanel();return true}
 if(f==='wide'){closeModal();wide(!wideView);return true}
 if(f==='lot'){inspectTile(+id);return true}
 if(f==='renew'){renewalSheet(+id);return true}
 if(!['startWork','story','swapPlan','doSwap'].includes(f))return false;
 let [num,v]=id.split('.'),i=+num;
 if(f==='swapPlan'){swapPlan(i,v);return true}
 stash();
 let ok=f==='story'?openStory(s,i,+v):f==='startWork'?renewal(s,i,+v):replaceOnLot(s,i,v);
 if(!ok){undo.pop();if(f==='story')townPanel();else renewalSheet(i);return true}
 closeModal();clearMarker(true);refresh();
 if(f!=='story')fx.push({i,time:performance.now()});
 say(f==='story'?'準備を始めました。4か月後に結果が決まります。':f==='startWork'?coord(i)+'　'+forms[s.b[i]][+v-1][0]+'の工事を開始':coord(i)+'　'+defs[v][0]+'に建て替えました');
 return true
}
