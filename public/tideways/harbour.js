"use strict";

// quay
// Postcards are drawn from the current month's allocations. No timer or simulated turns.
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tokenArt={
 fish:'<path fill="#bd7038" d="M5 32l33-10 20 9-4 17-31 11-17-9z"/><path fill="#925032" d="M6 32l18 9-1 18-17-9z"/><path fill="#ffce72" d="M4 31l34-10 21 9-35 12z"/><path fill="#714e3a" d="M11 31l26-7 15 6-28 8z"/><path stroke="#f3a94a" stroke-width="4" d="M24 45l33-11M24 52l32-11"/><g transform="rotate(-23 30 28)"><path fill="#dffdf8" d="M5 23Q19 5 40 20L54 11 51 25 55 35 39 28Q18 42 5 23"/><path fill="#257b96" d="M5 23Q17 7 37 19L54 11 51 23 44 25Q25 18 5 23"/><path fill="#1e617d" d="M16 16L27 8 32 15M29 29l11-4-7 9Z"/><path fill="#83cfda" d="M19 24l7-2 9 4-12 2z"/><circle cx="14" cy="22" r="3" fill="white"/><circle cx="14" cy="22" r="1.7" fill="#16374e"/></g><path fill="#e5f9f7" d="M2 13l2-6 3 5-3 6zm44 0l2-7 2 6-2 6z"/>',
 ore:'<path d="M4 45l12-17 30-6 14 25-27 12z" fill="#654445"/><path d="M4 45l39-6 18 8-28 10z" fill="#a55e33"/><path d="M22 42l-6-21L29 5l13 11-6 28z" fill="#dd762e"/><path d="M16 21L29 5l13 11-14 5z" fill="#ffe8a7"/><path d="M28 21L29 5l13 11z" fill="#ffd068"/><path d="M16 21h12l1 22-7-1z" fill="#ffb848"/><path d="M28 21l8 23-7-1z" fill="#f9912a"/><path d="M31 46l9-19 13-5 4 12-13 12-9 4z" fill="#b25522"/><path d="M31 46l9-19 13-5-8 12z" fill="#ffd66a"/><path d="M31 46l14-12 12 0-13 12-9 4z" fill="#f69336"/><path d="M53 22l-8 12h12z" fill="#fff2b5"/><path d="M9 25l11 9 4 15-13-6-5-9z" fill="#f48829"/><path d="M9 25l2 18-5-9z" fill="#fff5bc"/><path d="M22 44l9-6 5 7-7 7-6-3z" fill="#ffda73"/><path d="M47 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>',
 guest:'<path fill="#166a68" d="M37 5q18 6 20 23L44 19l2 10-14-20-14 8q3-17 19-12"/><path stroke="#965139" stroke-width="3" d="M37 10q-7 14-4 26M12 30l1-8h11l1 6" fill="none"/><rect x="5" y="28" width="36" height="25" rx="5" fill="#633e37"/><rect x="3" y="26" width="34" height="25" rx="4" fill="#db563c"/><path fill="#ff9470" d="M6 26h27l-2 4H4z"/><path fill="#ffe79c" d="M10 26h4v25h-4zm17 0h4v25h-4z"/><circle cx="20" cy="39" r="5" fill="#fef5d7"/><path d="M15 40l5-4 5 5-7 2Z" fill="#178597"/><g transform="rotate(19 45 42)"><ellipse cx="44" cy="45" rx="20" ry="9" fill="#c77e2e"/><ellipse cx="44" cy="43" rx="20" ry="9" fill="#ffe7a0"/><path d="M32 42q0-17 12-17t12 17q-10 5-24 0" fill="#f5b339"/><path d="M32 36q14 4 24 0v5q-10 5-24 0Z" fill="#186e87"/></g>',
 coin:'<path fill="#ae5825" d="M6 33h35v15a18 7 0 0 1-35 0Z"/><ellipse cx="23.5" cy="34" rx="17.5" ry="7" fill="#ffe386"/><path d="M7 42q17 8 33 0M7 47q14 8 32 0" stroke="#f7aa3b" stroke-width="3" fill="none"/><g transform="rotate(24 39 30)"><ellipse cx="37" cy="31" rx="17" ry="23" fill="#aa582a"/><ellipse cx="41" cy="30" rx="17" ry="23" fill="#fff09a"/><ellipse cx="41" cy="31" rx="15" ry="21" fill="#ef9d23"/><ellipse cx="42" cy="32" rx="12" ry="17" fill="#ffc954"/><path d="M42 18l4 10 6 2-7 5-3 9-4-9-6-4 6-4z" fill="#fff3bb"/></g><path d="M9 5l3 8 7 3-7 3-3 9-3-9-6-3 6-3z" fill="#fff6b6"/>',
 seal:'<path d="M8 27L22 4l37 5-6 12-3 29-13 5-30-4Z" fill="#a8673b"/><path d="M9 44l6-31q1-9 7-9l33 4q-6 0-6 10l-5 31-8 6-24-3z" fill="#fff1c8"/><path fill="none" stroke="#b6814e" stroke-width="2.3" d="M22 15l20 3M21 21l19 3M19 27l13 2"/><path fill="#ecac50" d="M9 40l34 5q-3 10 4 9l-34-3q-7 0-4-11"/><path fill="#b63e29" d="M41 40l-9 18 7-1 1 5 6-18 4 16 3-5 5 1-7-18z"/><circle cx="46" cy="36" r="11" fill="#ee6b35"/><circle cx="46" cy="36" r="8" fill="#bc3928"/><path fill="#ffe488" d="M39 36l6-5v5h7l-5 4h-5z"/>',
 medal:'<path d="M12 5h14l14 20-13 9z" fill="#358996"/><path d="M40 5h14L36 33 24 26z" fill="#155675"/><circle cx="32" cy="38" r="21" fill="#bf6931"/><circle cx="32" cy="36" r="20" fill="#ffdf7c"/><circle cx="32" cy="36" r="15" fill="#ef992b"/><path d="M32 21l5 10 11 2-8 8 2 10-10-5-10 5 2-10-8-8 11-2z" fill="#fff7bf"/>',
 map:'<path fill="#be843d" d="M3 14l17-7 22 7 17-7 2 43-18 7-23-6-17 6z"/><path fill="#fff1bd" d="M3 12l17-7 22 7 17-7 2 42-18 7-23-6-17 6z"/><path fill="#b8ded0" d="M6 15l14-6 20 6 16-6 1 34-14 7-21-6-16 6z"/><path d="M20 10l1 36M41 15l2 36" stroke="#72ac9e" stroke-width="1.6"/><path d="M5 33l12-2 5 4-4 9-13 6zM36 24l9-11 11-4v13l-8 3z" fill="#75a451"/><path d="M14 39C43 40 23 19 49 17" stroke="#b73d2a" stroke-width="2.5" stroke-dasharray="4 2" fill="none"/><circle cx="49" cy="17" r="4" fill="#c64530"/><circle cx="46" cy="43" r="14" fill="#99532e"/><circle cx="46" cy="42" r="12" fill="#ffcf60"/><circle cx="46" cy="42" r="9" fill="#fff1cd"/><path d="M42 44l9-9-4 10z" fill="#d84937"/><path d="M42 44l-1 5 6-4z" fill="#1c5061"/>'
};
const goods=['fish','ore','guest'];
function jewel(k){
 if(!tokenArt[k])return pic(k);
 return '<svg class="jewel" viewBox="0 0 64 64" aria-hidden="true">'+tokenArt[k]+'</svg>'
}
function picture(kind){
 return '<span class="miniature">'+jewel(kind)+'</span>'
}
function deckCargo(x){
 const crates=[];
 for(let k=0;k<3;k++)for(let i=0;i<x.ship[k]-(k===2?x.air:0);i++)crates.push(k);
 const count=Math.min(8,x.slots),pitch=Math.min(35,213/Math.max(count,1)),scale=pitch/28;
 return series(x.slots,j=>{
  let k=crates[j],ox=302+(j%count-(count-1)/2)*pitch,oy=140-Math.floor(j/count)*23;
  let fill=['#0687ab','#d5712e','#be4530','#166576','#458b63','#795189'][j%6],cap=['#e35538','#f9be41','#334767','#f1dfb4'][j%4];
  const crate=k===undefined?'<path d="M-11 -3H11" stroke="#f6d388" stroke-dasharray="3 2" stroke-width="2"/>':k===2?
   '<path d="M-6-7v7m7-7v7" stroke="#193e51" stroke-width="3"/><rect x="-9" y="-14" width="14" height="10" rx="3" fill="'+fill+'"/><circle cx="-2" cy="-17" r="5.2" fill="#ffcf91"/><path d="M-8-17q0-8 8-6l3 4H6v2z" fill="'+cap+'"/><path d="M-3-18l6-1" stroke="#754130" stroke-width="1"/><rect x="5" y="-10" width="7" height="10" rx="1.3" fill="#e49c3f"/><path d="M8-10v9" stroke="#ffeaba" stroke-width="2"/>':
   '<rect x="-13" y="-21" width="26" height="21" rx="1" fill="'+(k?'#934829':'#204c68')+'"/><path d="M-12-20h22v18h-22z" fill="'+(k?'#e3802f':'#10a1ba')+'"/><path d="M-13-21H12" stroke="'+(k?'#ffd46a':'#87f2ff')+'" stroke-width="2"/><path d="M-10-19V-2M8-19V-2" stroke="#0d2c432d" stroke-width="2"/><path fill="#fff4cd" d="'+(k?'M-9-10l3-6 8-1 4 6-7 7Z':'M-9-11q5-7 11-1l4-3v9l-4-3q-7 5-11-2')+'"/>';
  return '<g transform="translate('+ox+' '+oy+') scale('+scale+' 1)"><g class="loading" style="--lag:'+Math.min(j*39,410)+'ms">'+crate+'</g></g>'
 })
}

function portView(x){
 const rain=x.rough||x.wx==='長雨',sky=rain?['#486480','#899994','#dce5d3']:['#48b6dd','#8dddde','#fff0c9'];
 const waves=series(82,i=>{
   let q=rnd(i+128),u=rnd(i+11)*581-20,v=111+q*90;
   return '<path d="M'+u+' '+v+'h'+(q*rnd(i*5)*26+3)+'" stroke="'+(i%4?'#ebffef66':'#08738b80')+'" stroke-width="'+(q*1.7+.5)+'"/>'
 });
 const village=series(17,k=>{
   let x=k*9-4,y=103-rnd(38+k)*21;
   return '<g transform="translate('+x+' '+y+')"><path fill="#fff2c8" d="M0 0h13v10H0z"/><path d="M0 0h5v10H0z" fill="#b88f71"/><path d="M-2 0l5-6h8l5 6z" fill="'+['#ad5737','#ce6237','#256779'][k%3]+'"/><path d="M8 2v4m4-4v4" stroke="#206079" stroke-width="2"/></g>'
 });
 const ship='<ellipse cx="277" cy="171" rx="208" ry="15" fill="#00486880"/><g class="steam">'+series(4,i=>'<ellipse cx="'+(88-i*18)+'" cy="'+(65-i*7)+'" rx="'+(7+i*4)+'" ry="'+(6+i)+'" fill="#fffdf3" opacity="'+(.68-i*.14)+'"/>')+'</g>'+
 '<g class="miraBoat"><path d="M88 146V99h37V84h52v47h13v14" fill="#aeb9a8"/><path d="M90 100h18V76H88Z" fill="#bd4126"/><path d="M88 83h20l1-9H88z" fill="#173c4d"/><path d="M71 145h378l25-15-18 29-25 12H101l-22-10Z" fill="#0a384f"/><path d="M78 155h352l32-10-10 16-22 10H101l-18-7z" fill="#cd4d31"/><path d="M76 149l317-1 53-13 32-4-4 10-53 10H77z" fill="#1c5870"/><path d="M70 144h309q34-1 66-15l33-2-4 6-30 3-49 12H72Z" fill="#f9e3a4"/><path d="M90 158h319l45-9" stroke="#ffcb7f" fill="none" stroke-width="2"/>'+
 '<path d="M153 90V50M134 59h39m-34 10h27" stroke="#224754" stroke-width="2.4"/><path d="M155 52q11-8 27-1l-3 4 3 5q-12-7-27 0Z" fill="#ed5a32"/><path d="M155 51q15-5 26 0" fill="none" stroke="#ffe498" stroke-width="2"/><circle cx="153" cy="50" r="2.5" fill="#ffdc68"/><path fill="#fff7d0" d="M85 143V106h35V87h60v17h-5v21h10v18Z"/><path fill="#b8d1bf" d="M85 106h27v37H85zm35-19h17v17h-17z"/><path d="M115 85H186v5h-71zm-34 20h100v5H81zm0 18h107v4H81z" fill="#137584"/><path d="M115 84h71m-105 20h100m-100 18h107" stroke="#fff8de" stroke-width="2"/>'+
 series(6,i=>'<path fill="#18546b" d="M'+(125+i*9)+' 93h7v8h-7z"/>')+series(8,i=>'<rect x="'+(90+i*11)+'" y="113" width="7" height="6" rx="1" fill="#1e4f64"/>')+
 '<path d="M117 143v-13h11v13m29 0v-13h11v13" fill="#3a6c79"/><circle cx="143" cy="134" r="6" stroke="#d55537" stroke-width="4" fill="none"/><path d="M143 126v16M135 134h16" stroke="#fff5de" stroke-width="2"/>'+
 '<path d="M425 135L425 91m-10 9h22M427 102l27 28m-29-30-22 39" stroke="#294852" fill="none" stroke-width="1.4"/><path d="M427 92l20 3-20 6z" fill="#e8492b"/><circle cx="452" cy="143" r="3" fill="#fff2c0"/>'+
 deckCargo(x)+
 '<path d="M85 138H382l47-8" fill="none" stroke="#f9efd4" stroke-width="1.6"/>'+series(22,i=>'<path d="M'+(89+i*14)+' 138v6" stroke="#e9dfc6" stroke-width="1.6"/>')+
 series(12,i=>'<circle cx="'+(137+21*i)+'" cy="152" r="2.2" fill="#b9e1ca"/>')+
 '<path d="M411 146q13 4 17-2m-13-2 5-6v9h-8z" fill="#ffda7b"/></g><g class="surf"><path fill="#cdffed" d="M12 174l49-4-18-3 34 2-17-7 27 6 40 4 256-2 39-3 24-4 10 1 19-5-11 9-37 7-58 1-90-1-95 3-60-2-42 2-29-3z"/><path stroke="white" fill="none" stroke-width="2" d="M53 183l46-2m260 0h45m20-1 32-4m-370 8h67"/></g>';
 let plane=x.air?'<g class="fly"><path d="M246 37h52l-3-4-13-3-5-4-8 1-3 5-11 1-4-9-5 1 1 9z" fill="#fffbe7"/><path d="M260 32h22l-7 2-6 7h-8l5-7h-6zm-13 4h49l-6 2h-32zm0-8-2-4h6l2 4z" fill="#ea6b32"/><path d="M268 31l2-3h6l3 3Z" fill="#21506c"/><path d="M298 25v20m-22-2h14" stroke="#39687e" stroke-width="1.7"/></g>':'';
 return '<div class="portView"><svg aria-hidden="true" viewBox="0 0 540 202" class="portScene"><defs><linearGradient id="pmSky" x2="0" y2="1">'+series(3,i=>'<stop offset="'+i/2+'" stop-color="'+sky[i]+'"/>')+'</linearGradient><linearGradient id="pmSea" x2=".1" y2="1"><stop stop-color="#73e5d1"/><stop offset=".42" stop-color="#1db0b1"/><stop offset="1" stop-color="#08618a"/></linearGradient></defs>'+
 '<rect fill="url(#pmSky)" width="540" height="116"/><circle cx="378" cy="53" r="30" fill="#fff4bd8c"/><circle cx="378" cy="53" r="23" fill="#fff6c7"/><g class="puff" fill="#fffbe8e6">'+series(6,i=>'<path transform="translate('+(i*112-36)+' '+(i%2?49:30)+') scale('+(i%2?.85:.6)+')" d="M0 0q5-9 17-10 8-24 28-14 10 3 15 15 19-2 23 8Z"/>')+'</g>'+
 '<path d="M0 86l95-44 70 27 43-10 35 12 69-15 70 26 66-15 92-17v72H0Z" fill="#8bc1b1"/><path fill="#589b92" d="M0 49l54 14 29-2 34 15 34-8 51 26 55-9 50 11 57-21 18 2 43-11 14 6 57-28 44 14v57H0z"/><path d="M0 43l44 22 31 2 64 34 33-10 44 16 91 6 80-24 30-1 55-11 68-19v62H0z" fill="#2b7973"/>'+
 '<rect fill="url(#pmSea)" y="111" width="540" height="95"/><g class="wind">'+waves+'</g><path d="M379 110l-41 15 38-2-42 15 58-2-36-6 54-6-31-5 19-6z" fill="#fffac971"/>'+village+
 '<path d="M0 110l153 1 14 4H0Z" fill="#725a44"/><path d="M412 113l29-12 21-4 26-12 61-3v46l-39-7-56-4z" fill="#33745c"/><path d="M403 114l23-5 37 5 36-2 41 10v5z" fill="#dfbe87"/>'+
 '<g transform="translate(483 97)"><path d="M-9 2l4-40H5L10 2z" fill="#fff8d8"/><path d="M-8-12L-6-23H7l1 11z" fill="#e56642"/><path d="M0-37H5L10 2H1Z" fill="#65410542"/><path d="M-9-36H8v-4H-9Z" fill="#163d53"/><path d="M-6-41h12v-9H-6Z" fill="#ffe18a" stroke="#29485a" stroke-width="2"/><path d="M-9-50l9-7 9 7" fill="#ce532c"/><path d="M-4 0v-8h5v8" fill="#204557"/></g>'+
 series(7,j=>'<g transform="translate('+(508+Math.sin(j*2.8)*36)+' '+(97+Math.sin(j)*12)+')"><path d="M0-12v15" stroke="#775638" stroke-width="2"/><ellipse fill="'+(j%2?'#8db851':'#65a354')+'" cy="-13" rx="6" ry="11"/></g>')+
 '<g fill="none" stroke="#235368" stroke-width="2" class="gulls">'+series(4,i=>'<path transform="translate('+(195+i*37)+' '+(42+11*sin(2*i))+')" d="M-7-2q6-1 7 3 3-5 8-5"/>')+'</g>'+plane+
 (x.has?ship:'<path d="M0 135h147v9H0m0 11h103v9H0z" fill="#a46946"/>')+
 (rain?'<g class="showers" stroke="#edffff96">'+series(88,i=>'<path d="M'+(rnd(i*6)*600)+' '+(rnd(i*7)*250-24)+'l-5 13"/>')+'</g>':'')+'</svg>'+
 '<span class="capacity">'+ic('trade')+(x.has?(x.capacity?'空き '+x.capacity+'枠':'満船')+' <b>'+(x.sum-x.air)+' / '+x.slots+'</b>':'港は未建設')+'</span>'+
 (x.air?'<span class="airlift">水上機　'+x.air+'組</span>':rain?'<span class="airlift">'+x.wx+'</span>':'')+'</div>'
}

// ports
// Cargo, annual contracts and manifests share the monthly model.
const coasts=['海産物','鉱工品','観光客'],checkMark='<svg class="okMark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 6" stroke="currentColor" fill="none" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const choice=(act,html,sel,style='',off=false)=>'<button class="tileChoice '+style+(sel?' selected':'')+'" data-do="'+act+'" aria-pressed="'+(!!sel)+'" '+(off?'disabled':'')+'>'+html+(sel?'<span class="picked">'+checkMark+'</span>':'')+'</button>';
const fold=(title,html,open=false)=>'<details class="moreInfo"'+(open?' open':'')+'><summary>'+title+'</summary><div class="inside">'+html+'</div></details>';
const strip=(k,n,b)=>'<div class="strip">'+picture(k)+'<div><b>'+n+'</b><small>'+b+'</small></div></div>';
const passBtn=(act,k,n,b='')=>btn(act,strip(k,n,b)+ic('go'),'passBtn');
const plates=(...items)=>'<div class="plates">'+items.map(([title,num,cls])=>'<div class="'+(cls||'')+'"><small>'+title+'</small><b>'+num+'</b></div>').join('')+'</div>';
const coinVal=n=>'<span class="'+(n<0?'red':'teal')+'">'+sign(n)+'万</span>';
const stamp=(n,goal,tag)=>'<div class="stamp"><span>'+tag+'</span><b>'+n+' / '+goal+'</b>'+bar(n,goal)+'</div>';
const stepBack=(a,t)=>btn(a,'‹　'+t,'hollow block');
const autoName=()=>s.focus<0?'おまかせ':sectors[s.focus]+'優先';
function boardSkin(name){
 const dep={sights:'map',ports:'map',trials:'flag',books:'book',bookCheck:'book',reef:'map',fleet:'flag',invite:'flag',market:'money',cup:'flag',podium:'flag',trade:'trade',bonds:'seal',offer:'seal',list:'book',policy:'policy',lab:'lab',budget:'money',rail:'map',sea:'map',house:'flag',journal:'book',catalog:'plus',town:'flag',tile:'eye',renew:'up',rebuild:'up',badge:'flag',aid:'money',tech:'lab',slots:'book',routeBill:'flag',help:'help',confirm:'help',price:'money'};
 const on=dep[name];dlg.dataset.scene=name;dlg.classList.toggle('theatre',!!on);dlg.classList.toggle('still',!motion);
 const top=$('head').firstElementChild,em=top.querySelector('.eyebrow');
 if(!on){em.textContent='MIRA';return}
 em.innerHTML=on==='seal'?ic('book'):ic(on);
 $('dateChip').textContent=month(s.t)
}
function portLetter(){
 const d=s.deal;
 return passBtn('bonds','seal',d?names[d.k]+'との契約':'年間契約',d?d.done+'/'+d.goal+units[d.k]+' ・ 残り'+d.left+'か月':!s.wins.some(Boolean)?'初達成で新事業':'達成 '+total(s.wins)+'回')
}
function trade(keep=false,delta=null){
 const x=m,w=s.ways;
 let focus=s.focus;
 const sel=goods.map((k,i)=>{
  const aboard=x.ship[i]-(i===2?x.air:0);
  return choice('priority:'+i,picture(k)+'<strong>'+sectors[i]+'</strong><b>'+aboard+'<small>'+units[i]+'</small></b>',focus===i,'freight fre'+i,!x.has)
 }).join('');
 const boat=portView(x);
 if(!x.has){modal('trade','海上取引',boat+'<div class="dispatch">'+strip('port','海岸に貿易港を','はじめの船は4枠')+btn('tool:port','港を建てる　390万','key block')+'</div>');return}
 const q=risks.find(r=>r.urgent||r.key==='limit'||r.key==='cash'&&r.priority>=100);
 const unsent=x.made.map((a,i)=>Math.min(a-(i<2&&w.mode?x.pack[i]:0),x.want[i])-x.ship[i]);
 const waiting=unsent.map((u,k)=>u>0?sectors[k]+u+units[k]:'').filter(Boolean);
 const reason=focus>=0&&x.made[focus]===0?(x.pack[focus]?'離島便に積み込み中':coasts[focus]+'の用意がありません'):waiting.length?'見送り　'+waiting.map(x=>'<span>'+x+'</span>').join(' '):x.capacity?'積める荷はすべて手配済み':'積み込み完了';
 const ad=delta!==null?'収支の差 '+sign(x.net-delta)+'万':null;
 const status='<div class="manifest"><div><small>島の月収支見込</small><strong aria-live="polite">'+coinVal(x.net)+'</strong></div>'+
 '<div class="notice" aria-live="polite"><b>'+autoName()+(ad?'　'+ad:'')+'</b><small>'+reason+'</small></div></div>';
 const info='<div class="cargoTitle"><h3>何を優先する？</h3>'+choice('priority:-1',ic('trade')+'おまかせ',focus===-1,'autoPick')+'</div><div class="goods">'+sel+'</div>';
 const sailBtn=btn('castOff',ic('trade')+(x.sum?'出港して翌月へ':'翌月へ')+ic('go'),'key block sailNow',!!outlook.first?.block);
 const paths='<div class="twin">'+portLetter()+passBtn('project:2','map','離島便',w.seaTrip?harbours[w.seaTrip.k].name+'へ航行中':w.service>=0?harbours[w.service].name+'行き':'航路を選ぶ')+'</div>';
 modal('trade','海上取引',boat+'<div class="dispatch">'+info+status+(q?btn('advice:'+q.key,shieldIcon(true)+q.title+' ›','dangerBtn block'):'')+sailBtn+paths+btn('list',ic('book')+'売上・単価・船便の内訳　›','ledgerLink block')+'</div>',keep)
}
function routeDetail(){
 let x=m;
 let list=plates(['船の売上',fmt(x.gross-x.air*x.price[2])+'万'],['水上機',fmt(x.air*x.price[2])+'万'],['運賃',coinVal(-x.shipping)])+
 '<table><tr><th>部門</th><th>供給</th><th>需要</th><th>船</th><th>空</th><th>売上</th></tr>'+sectors.map((n,k)=>'<tr><td>'+n+'</td><td>'+x.made[k]+'</td><td>'+x.want[k]+'</td><td>'+ (x.ship[k]-(k===2?x.air:0))+units[k]+'</td><td>'+(k===2?x.air+'組':'—')+'</td><td>'+x.income[k]+'万</td></tr>').join('')+'</table>'+
 sub('今月の単価',pill('海 '+sign(clamp(s.eco+x.ecoChange,18,100)-s.eco)))+
 fact('鮮魚 '+x.price[0]+'万','加工品 '+(x.price[0]+x.bonus[0])+'万')+fact('石英 '+x.price[1]+'万','ガラス '+(x.price[1]+x.bonus[1])+'万')+fact('宿泊客',x.price[2]+'万')+
 fact('離島便へ','鮮魚 '+x.pack[0]+'箱・石英 '+x.pack[1]+'箱')+
 para('船は1枠8万円、水上機は1組5万円。優先した部門から積み、残りは高値順。倉庫に残るのは離島便で確保した荷だけです。')+
 sub('協力事業')+sectors.map((v,k)=>fold(reward[k]+'　'+(!s.wins[k]?'契約で解放':x.perks[k]?'稼働中':'条件待ち'),para(special[k]))).join('')+stepBack('trade','海上取引に戻る');
 modal('list','今月の積み荷',list)
}
function bonds(){
 const d=s.deal;
 let h=d?strip(goods[d.k],names[d.k]+'　'+sectors[d.k]+'契約','残り'+d.left+'か月')+card(delivery()+fact('達成　＋'+d.pay+'万','未達　−'+d.pen+'万')+(!s.wins[d.k]?para('初達成で解放　'+reward[d.k]):''),true):
 sub('どの国と手を結ぶ？',pill('年間 1件'))+sectors.map((v,k)=>{
  let a=terms(s,k);
  return passBtn('offer:'+k,goods[k],names[k]+'　'+v+' '+a.goal+units[k],'達成で ＋'+a.pay+'万'+(!s.wins[k]?' ・ '+reward[k]:''))
 }).join('');
 h+=sub('協力事業',pill(s.wins.filter(Boolean).length+' / 3'))+reward.map((n,k)=>fold(n+'　'+(!s.wins[k]?'未解放':m.perks[k]?'稼働中':'条件待ち'),para(special[k]))).join('');
 modal('bonds','年間契約',h+stepBack('trade','海上取引に戻る'))
}
function offerSheet(k){
 let a=terms(s,k),eligible=m.has&&m.made[k]>0,preview=inspect({...s,deal:a,focus:k});
 let support=projectMonths({...s,deal:a,focus:k}).contract;
 let text=strip(goods[k],names[k]+'　'+sectors[k]+'契約','12か月で '+a.goal+units[k])+
 (a.quality?note('うち'+a.quality+units[k]+'は'+['加工品','ガラス','支持率75％以上での受入'][k]):'')+
 plates(['達成報酬',coinVal(a.pay)],['違約金',coinVal(-a.pen)])+
 fact('契約期間中','単価 ＋6万 ・ 需要 ＋3')+fact('今月の見込',coinVal(m.net)+' → '+coinVal(preview.net))+
 (support?fact('このまま1年',pill(support.done+units[k]+' ・ '+(support.pass?'達成見込':'未達見込'),!support.pass)):'')+
 (!s.wins[k]?sub('初達成で '+reward[k])+para(special[k]):'')+
 (eligible?btn('deal:'+k,sectors[k]+'優先で契約する','key block'):btn('tool:'+(!m.has?'port':lineKinds[k]),defs[!m.has?'port':lineKinds[k]][0]+'を選ぶ','soft block'))+stepBack('bonds','契約一覧へ');
 modal('offer','契約の条件',text)
}
function castOff(){
 if(view!=='trade'||!m.has||outlook.first?.block||content.querySelector('.sailed'))return;
 let before=s.t,was=s.deal,old=s.wins.slice(),loads=m.sum-m.air;
 speed(0);advance();if(s.t===before)return;
 const resolved=was&&!s.deal?names[was.k]+(s.wins[was.k]>old[was.k]?' 契約達成！':' 契約未達'):loads?'ミラ号が出港！':'月末の決算';
 const done=()=>{if(view==='trade'&&dlg.open){closeModal();say(resolved+'　前月の資金 '+sign(s.last.delta)+'万円')}};
 if(!motion||!loads)return done();
 const el=content.querySelector('.miraBoat');
 if(!el||typeof el.animate!=='function')return done();
 const pane=content.querySelector('.dispatch');
 pane.inert=true;
 const label=document.createElement('div');
 label.className='sailed';label.setAttribute('role','status');label.textContent='出港！　'+sign(s.last.delta)+'万円';
 content.querySelector('.portView').append(label);
 const anim=el.animate([{transform:'translateX(0)'},{transform:'translateX(530px)'}],{duration:920,easing:'cubic-bezier(.35,.06,.77,.8)',fill:'forwards'});
 anim.onfinish=()=>{if(el.isConnected)done()}
}

// island-ui
// Illustrated decision screens. The long rules remain within the relevant disclosure.
function mural(k,over,h,small=''){
 let image=postcards[k]||art[k],bg=postcards[k]?'post':'mini';
 return '<div class="mural '+bg+'">'+sketch(image)+'<div><small>'+over+'</small><h3>'+h+'</h3>'+(small?'<span>'+small+'</span>':'')+'</div></div>'
}
const buildNote={port:'船便を増やす',road:'港と街をつなぐ',home:'働き手 ＋48',wind:'電力 ＋26〜',boat:'鮮魚を水揚げ',can:'魚の単価 ＋14万',mine:'石英 月3箱',kiln:'ガラスを生産',inn:'旅行客を迎える',park:'近くの宿・家を育成',lab:'研究 月＋2pt',pier:'船便 ＋3枠',tower:'観光需要 ＋4組'};
const labIcons=['pier','boat','kiln','wind','park','tower'],labNotes=['船便 ＋3枠','海の消耗を半減','煙をなくす','風車 ＋22電力','海の回復 ＋1','博物館を解放'];
function catalog(){
 const cards=tools.slice(1).map(k=>choice('tool:'+k,picture(k)+'<strong>'+defs[k][0]+'</strong><small>'+buildNote[k]+'</small><b>'+(locked(k)?'研究で解放':defs[k][1]+'万')+'</b>',k===tool,'buildToken'+(locked(k)?' muted':''))).join('');
 modal('catalog','建設一覧',sub('何を造る？',pill('資金 '+fmt(s.cash)+'万'))+'<div class="collect">'+cards+'</div>'+fold('建設条件と毎月の維持費',tools.slice(1).map(k=>{let [name,p,up,j,e,desc]=defs[k];return strip(k,name+'　維持 '+up+'万','働き手 '+j+'人 ・ 電力 '+(k==='kiln'&&s.tech.includes(2)?10:e))+para(desc)}).join('')))
}
function policy(){
 let active=s.policy,locked=s.until>s.t;
 const short=['すべての産業を自由に','海 ＋3 ・ 漁獲上限2箱','輸出単価 ＋6万 ・ 支持 −10','電力 ＋65 ・ 月16万と船1枠'];
 let a=plates(['海の豊かさ',s.eco+'%'],['支持率',m.support+'%'],['月の見込',coinVal(m.net)])+
 sub('島の方針',pill(!m.has?'貿易港が必要':locked?'変更まで '+(s.until-s.t)+'か月':'選ぶと半年間固定'))+
 '<div class="pair">'+policies.map(([n,desc],k)=>{
  const p=inspect({...s,policy:k}),on=active===k;
  return choice('policy:'+k,picture(['port','park','kiln','wind'][k])+'<strong>'+n+'</strong><small>'+short[k]+'</small><b>'+coinVal(p.net)+' <em>海 '+clamp(s.eco+p.ecoChange,18,100)+'%</em></b><span class="foot">'+(on?'採用中':locked||!m.has?'支持 '+p.support+'%':'採用　支持 '+p.support+'%')+'</span>',on,'decision',on||locked||!m.has)
 }).join('')+'</div>'+
 fold('政策ごとの効果と注意点',policies.map(([n,desc])=>'<b>'+n+'</b>'+para(desc)).join('')+para('海が70％未満になると漁獲が減り、40％未満で観光にも影響します。鉱工業や人手不足は支持を下げ、緑地と海の回復は支持を上げます。'));
 modal('policy','島の政策',a)
}
function research(){
 let w=s.ways;
 let a=mural('lab','研究点　毎月 ＋'+m.rp+' pt',s.rp+' pt','開発した技術　'+s.tech.length+' / '+labs.length)+
 '<div class="collect">'+labs.map(([n,cost],i)=>{
  const has=s.tech.includes(i);
  return choice('discovery:'+i,picture(labIcons[i])+'<strong>'+n+'</strong><small>'+labNotes[i]+'</small><b>'+(has?'開発済み':s.rp>=cost?cost+' pt':'あと '+(cost-s.rp)+' pt')+'</b>',has,'buildToken'+(!has&&s.rp<cost?' muted':''))
 }).join('')+'</div>'+
 passBtn('tool:lab','lab','研究棟を建てる','350万　毎月 ＋2 pt')+
 fold('実績で手に入る技術',stamp(Math.min(w.railTrips,12),12,'浮き桟橋　鉄道輸送')+stamp(Math.min(total(w.deliveries),2),2,'電気炉　定期便の帰港')+stamp(Math.min(w.built.length,1),1,'珊瑚の養殖　可決')+para('開発済みなら6点獲得。月に1枠以上の出荷で1点、6枠以上でさらに1点。研究点の上限は999点。'));
 modal('lab','研究所',a)
}
function discovery(k){
 const [name,cost,desc]=labs[k],has=s.tech.includes(k);
 const req=[['鉄道輸送',s.ways.railTrips,12,1],null,['離島便の帰港',total(s.ways.deliveries),2,2],null,['議会での可決',s.ways.built.length,1,3],null][k];
 const x=has?m:inspect({...s,tech:s.tech.concat(k)});
 const h=mural(labIcons[k],has?'開発済み':'研究費 '+cost+' pt',name,'所持 '+s.rp+' pt')+para(desc)+
 (!has&&x.net!==m.net?fact('今月の収支',coinVal(m.net)+' → '+coinVal(x.net)):'')+
 (has?([0,5].includes(k)?btn('tool:'+labIcons[k],defs[labIcons[k]][0]+'を建設','key block'):''):btn('tech:'+k,s.rp>=cost?cost+' pt で開発':'あと '+(cost-s.rp)+' pt','key block',s.rp<cost))+
 (!has&&req?stamp(req[1],req[2],req[0]+'でも開発')+btn('project:'+req[3],playTitles[req[3]]+'へ','soft block'):'')+
 stepBack('lab','研究所へ');
 modal('tech','研究所',h)
}
function budget(keep=false){
 const cost=m.worn.reduce((a,i)=>a+(s.b[i]==='road'?3:18),0);
 const rows=[['船便・水上機の売上',m.gross],['運賃',-m.shipping],['離島からの帰港',m.incomeTrade],['鉄道運賃',m.transit.toll],['鉄道維持・臨時輸送',-m.transit.cost],['航路補助',m.aid],['島の商店街',m.market.sales],['地区・催し',m.city.cash-m.market.sales-(m.reef?.bonus||0)],...(m.reef?[['沖合への寄港',m.reef.bonus],['沖合の維持',-m.reef.fee]]:[]),['島外の働き手への分配',-m.market.fee],...(m.partner?.fee?[[names[s.pact.k]+'への送電料',-m.partner.fee]]:[]),['施設維持',-m.up+(m.reef?.fee||0)],['人手・電力・協定',-m.outsourcing],['整備の遅れ',-m.waste],['借入返済（残高 '+fmt(s.debt)+'万）',-m.bond],['島民配当',-m.dividend]];
 const gain=total(rows.map(r=>Math.max(0,r[1]))),pay=gain-m.net;
 let a=mural(2,'国庫',fmt(s.cash)+' 万円',s.debt?'借入 '+fmt(s.debt)+'万':s.last?'前月 '+sign(s.last.delta)+'万':'借入なし')+
 (s.debt>=1800?note('追加融資は停止中です。',true)+btn('aid','財政再建の条件を見る','key block'):'')+
 plates(['収入',coinVal(gain)],['支出',coinVal(-pay)],['月の見込',coinVal(m.net)])+
 (m.has?passBtn('market','home','地元の雇用　'+m.market.locals+' / '+m.hands+'人','商店街 ＋'+m.market.sales+'万　'+(m.market.grace?'開拓支援 残り'+m.market.grace+'か月':'島外に分配 −'+m.market.fee+'万')):'')+
 fold('今月の内訳・整備費は別精算',rows.map(([label,num])=>fact(label,coinVal(num))).join('')+
 (s.last?para('前月の整備費 '+s.last.repair+'万'):'')+para('契約の精算と整備費は別計算。資金4,200万を超えた分の15％を黒字から島民に配当。不足すると融資を受け、黒字の35％で借入を返済します。'))+
 '<div class="pair">'+[['home','働き手',m.hands,m.labor,m.staff],['wind','電力',m.need,m.power,m.fuel]].map(([k,n,a,b,loss])=>btn('tool:'+k,picture(k)+'<strong>'+n+'</strong><b>'+a+' / '+b+'</b><small>'+(loss?'調達費 月'+loss*2+'万':'余裕 ＋'+(b-a))+'</small><span class="foot">'+defs[k][0]+'を選ぶ</span>','tileChoice decision')).join('')+'</div>'+
 sub('設備の整備',btn('maintenance',s.auto?'✓ 自動整備':'手動整備',s.auto?'go':'soft'))+
 (cost?btn('repairAll','傷んだ'+m.worn.length+'区画を修理　'+cost+'万','key block',s.cash<cost):'<div class="calm">✓ 修理が必要な設備はありません</div>')+
 fold('自動整備の範囲',para('傷み65％から維持費が増えます。自動なら62％から月36万円まで修理します。建設・撤去は行いません。'))+btn('policy','政策を変える','soft block');
 modal('budget','財政と整備',a,keep)
}

// voyage
// Transport and the council. Keep the same commands as the map and existing saves.
function railPanel(){
 const r=m.transit,w=s.ways,opts=optionsRail(s,m);
 let b=mural(1,'今月の臨時輸送費',r.jams?r.jams*11+' 万円':'混雑なし',r.rides+'枠を鉄道で輸送')+
 (w.railTrips<12?stamp(w.railTrips,12,'浮き桟橋まで　鉄道輸送'):sub('浮き桟橋',pill('開発済み')));
 if(!opts.length&&!w.lines.length)b+=passBtn('tool:'+(!m.has?'port':'road'),!m.has?'port':'road',!m.has?'港を建てる':'港と産業をつなぐ','港 → 道路 → 漁港・採石場・宿');
 if(opts.length)b+=sub('どの路線を通す？',pill('経路を下見'))+
 opts.sort((a,b)=>(r.served[b.i]||0)-(r.served[a.i]||0)||b.k-a.k).map(l=>{
  const other=structuredClone(s);other.ways.lines.push(l);other.cash-=l.cost;let next=inspect(other);
  return '<button data-do="preview:'+l.i+'" class="ticket" style="--ink:'+inks[l.k]+'">'+picture(lineKinds[l.k])+
  '<span class="course"><b>'+lineNames[l.k]+'　'+coord(l.i)+' → '+coord(l.path.at(-1))+'</b><small>混雑 '+r.jams+' → '+next.transit.jams+'枠 ・ 月収支 '+coinVal(next.net)+'</small></span>'+
  '<span class="ticketFare">'+l.cost+'万<small>'+(l.cost>s.cash?'資金不足':'下見 ›')+'</small></span></button>'
 }).join('');
 if(w.lines.length)b+=sub('敷設済み',pill(w.lines.length+'路線'))+w.lines.map(l=>fold(lineNames[l.k]+'　'+coord(l.i)+'　'+(lineOpen(s,l)?'運行中 '+(r.served[l.i]||0)+'枠':'運休中'),para(l.path.map(coord).join(' → '))+btn('scrap:'+l.i,'線路を撤去　返金なし','hollow block'))).join('');
 b+=btn('trade',ic('trade')+' 積み荷を選ぶ','soft block')+fold('運賃と混雑のしくみ',para('同じ道に4枠以上、バス通りなら7枠以上集まると、超過1枠につき11万円。線路は道路の上に敷きます。輸送1枠で8万円の収入。維持費は月4万円です。'));
 modal('rail','海岸鉄道',b)
}
function seaPanel(keep=false){
 const w=s.ways,k=w.service,current=w.seaTrip?.k??k,h=harbours[current],now=!!w.seaTrip,atSea=now&&current!==k;
 const locked=i=>i===2&&!(w.deliveries[0]&&w.deliveries[1]);
 const spots=[['17%','48%'],['80%','48%'],['49%','28%']];
 const onRoute=now?'<div class="chartShip p'+w.seaTrip.k+'" aria-hidden="true"><svg viewBox="0 0 64 38"><path fill="#c2f9ef" d="M0 34l24-7 36 4-8 4-32 1z"/><path fill="#163554" d="M8 22h37l16-4-8 13H15z"/><path d="M13 28h42l-3 4H16z" fill="#ee7241"/><path d="M13 22V9h14v13m-16-8h18v4H11Z" fill="#fff4cc"/><path d="M12 10h16v3H12Z" fill="#168095"/><path d="M17 9V2h6v7m9 4h9v9h-9" fill="#ef8032"/><path d="M42 12h10v9H42" fill="#ffdc6b"/></svg></div>':'';
 const chart='<div class="seaChart">'+sketch(nautical(w),'定期便の海図')+onRoute+harbours.map((isle,i)=>'<button data-do="sail:'+i+'" style="left:'+spots[i][0]+';top:'+spots[i][1]+'" class="islet '+(i===k?'here':'')+'" aria-pressed="'+(i===k)+'" '+(locked(i)||k===i||!m.has?'disabled':'')+'><b>'+(k===i?'✓ ':'')+isle.name+'</b><small>'+(locked(i)?'両島と交易で解放':isle.cargo.map((v,g)=>v?['魚','石英'][g]+v:'').filter(Boolean).join('・')+'　'+isle.cash+'万')+'</small></button>').join('')+'</div>';
 const cargo=h?h.cargo.map((n,j)=>!n?'':stamp(Math.min(n,now?n:w.stock[j]),n,['鮮魚','石英'][j]+(now?' 積載中':'　今月 ＋'+m.pack[j]+'箱'))).join(''):'';
 let call=h?h.name+(now?'へ航行中':'へ積み込み'):'海図で行き先を選ぼう';
 let b=chart+sub(call,pill('帰港 '+total(w.deliveries)+'回'))+
 (h?'<div class="islandGain">'+jewel('coin')+'<b>＋'+h.cash+'万</b>　'+['海 ＋10','4か月 電力 ＋30','研究 ＋6 pt ・ 灯台の修復'][current]+'</div>'+cargo:'')+
 (atSea?para('次便　'+(k===-1?'休止':harbours[k].name+'へ')):'')+
 (!m.has?btn('tool:port','先に貿易港を建てる','key block'):'')+
 (m.rough&&!w.deliveries[2]?note('台風で定期便は待機中。荷物は残ります。',true):'')+
 '<div class="pick pack">'+btn('pack:0','先に確保',!w.mode?'on':'')+btn('pack:1','余りだけ',w.mode?'on':'')+btn('sail:-1',k<0?'次便休止中':'次便を休む',k<0?'on':'',!m.has||k<0)+'</div>'+
 fact('倉庫','鮮魚 '+w.stock[0]+'箱　石英 '+w.stock[1]+'箱')+
 (w.pledge?.k===1?fold('国立公園の公約',voteForecast(w.pledge)):'')+
 fold('航路とおみやげ',harbours.map((a,i)=>strip(['fish','ore','tower'][i],a.name+'　帰港 '+w.deliveries[i]+'回',a.desc)).join('')+para('月2箱まで集荷し、満載で出港。翌月に帰港します。行き先の変更は次便から。台風中は灯台修復まで待機します。帰港2回で電気炉を開発。')+(w.battery?pill('蓄電材　残り '+w.battery+'か月'):''))+
 fold('星渡りの夜',festivalHelp())+btn('trade',ic('trade')+' 海上取引へ','soft block');
 modal('sea','群島交易',b,keep)
}
function housePanel(){
 const w=s.ways,p=w.pledge,a=assembly(s,m),v=w.referendum;
 let seats=p?p.votes.filter(n=>n>=4).length:total(a.votes.map(Number));
 let b=mural(3,p?'採決まで '+p.left+'か月':'公約達成と賛成2票で可決',p?bills[p.k].name:'共和国議会',p?'確定 '+seats+' / 3票':'今月は '+seats+'団体が賛成')+
 (p?stamp(p.progress,bills[p.k].goal,bills[p.k].condition)+voteForecast(p):'')+
 (v&&!p?note('前回　'+bills[v.k].name+'　'+(v.pass?'可決':'見送り')+'　'+v.seats+'票'+(w.left?' ・ 支持 '+sign(w.trust)+' 残り'+w.left+'か月':''),!v.pass):'')+
 '<div class="votes">'+caucus.map((n,i)=>{
   const sure=p&&p.votes[i]>=4,yes=sure||a.votes[i];
   return '<div class="'+(yes?'yes':'no')+'">'+picture(['port','boat','home'][i])+'<span>'+n+'</span><b>'+(sure?'確定':yes?'賛成':'反対')+'</b>'+(p?'<div class="pips">'+series(4,j=>'<i class="'+(j<p.votes[i]?'lit':'')+'"></i>')+'</div>':'')+'</div>'
 }).join('')+'</div>'+
 fold('票を集めるには',para('6か月のうち4か月条件を満たすと1票確定。準備費は採決結果にかかわらず消費します。初可決で珊瑚の養殖が解放。')+caucus.map((n,i)=>strip(['port','boat','home'][i],n,voteReq[i])).join('')+(v?para('前回の公約 '+v.progress+' / '+bills[v.k].goal):''));
 if(!p){
  b+=sub('半年の公約を選ぶ',pill('準備費は先払い'));
  b+=[1,0,2].map(k=>{
   let q=bills[k],done=w.built.includes(k);
   return '<div class="motionBill">'+strip(['pier','park','lab'][k],q.name,['加工品・ガラス 合計10箱','漁獲2箱以内・海85%以上を5回','研究で9点獲得'][k])+'<div class="payoff">'+['船便＋2枠、海の回復−1','海の回復＋2、観光単価＋4万','毎月研究＋2、各風車の電力＋12'][k]+'</div>'+
    (done?pill('可決済み'):btn('pledge:'+k,'公約にする　'+q.cost+'万','go',s.cash<q.cost||!m.has))+'</div>'
  }).join('');
  if(!m.has)b+=btn('tool:port','貿易港を建てる','key block')
 }else b+=note('可決後　'+bills[p.k].effect)+'<div class="twin">'+btn('policy','政策を見直す','soft')+btn('trade','取引を見直す','soft')+'</div>';
 modal('house','共和国議会',b+fold('星渡りの夜',festivalHelp()))
}

// album
const emblems=['fish','ore','guest','map','park','tower'];
const badgeRules=['水産物を累計60箱輸出','石英・ガラスを累計60箱輸出','観光客を累計60組受け入れる','全部門でそれぞれ30枠以上出港','海85％・支持80％以上を12か月維持','博物館とガラス生産を両立し、月5組を迎える'];
function showBadge(i){
 const [n,g]=levels(s,m)[i];
 modal('badge','島の称号',strip(emblems[i],targets[i],s.awards.includes(i)?'獲得済み':'挑戦中')+
 stamp(n,g,'現在の記録')+para(badgeRules[i]+(!m.city.population&&!s.awards.includes(i)?'　称号の獲得には住民が必要です。':''))+stepBack('journal','島の記録へ'))
}
function journal(){
 const v=levels(s,m);
 let cards='<div class="collect badges">'+targets.map((n,k)=>{
  const hit=s.awards.includes(k);
  return btn('badge:'+k,picture(emblems[k])+'<strong>'+n+'</strong>'+(hit?'<b>獲得！</b>':'<small>'+v[k].join(' / ')+'</small>'+bar(...v[k])),'tileChoice buildToken '+(hit?'won':'seeking'))
 }).join('')+'</div>';
 const latest=s.news[0];
 let b=keepHarbourButton()+(!showcase&&!practice?btn('books',bookIcon()+'セーブ・ロード','go block'):'')+townButton()+(m.has?passBtn('cup','medal','群島杯',s.cup?'参加 '+s.cup.starts+'回 ・ 優勝 '+total(s.cup.wins)+'回':'観光・産業・自然保護'):'')+sub('島の称号',pill(s.awards.length+' / 6'))+cards+
 (!showcase&&!practice?passBtn('slots','medal','島の設定と成績','軽量表示・港町の3コースを比較'):'')+
 (s.ways.festival?passBtn('lanterns','tower',night?'昼の港へ':'星渡りの夜を見る','灯台と船の光の祭り'):fold('星渡りの夜　'+(Number(!!s.ways.deliveries[2])+Number(s.ways.built.includes(1)))+' / 2',festivalHelp()))+
 fold('島だより'+(latest?'　'+month(latest[0]):''),note(hint().join('<br>'))+(s.news.slice(0,8).map(([t,b])=>'<p class="eventLine"><small>'+month(t)+'</small>'+b+'</p>').join('')||para('海況や取引の変化がここに残ります。')))+
 fold('月ごとの記録',s.ledger.length?'<table><tr><th>年月</th><th>資金</th><th>海</th><th>支持</th><th>船便</th></tr>'+s.ledger.slice(-12).reverse().map(([cash,e,u,n],i)=>'<tr><td>'+month(s.t-i-1)+'</td><td>'+fmt(cash)+'万</td><td>'+e+'%</td><td>'+u+'%</td><td>'+n+'</td></tr>').join('')+'</table>':para('翌月から記録が残ります。'));
 modal('journal','島の記録',b)
}
const motifs=[['can','fish'],['park','guest'],['kiln','ore'],['home','road'],['park','lab'],['guest','fish'],['wind','boat'],['wind','pier'],['boat','home'],['kiln','park'],['park','port']];
function eventCard(e){
 if(!e)return '';
 const b=stories[e.n],title=e.part===2?b.results[e.out][0]:b.title;
 let h='<div class="portImage"><canvas id="cityArt"></canvas><span>'+b.tag+' ・ '+coord(e.i)+'</span></div>'+
 sub(title,pill(['相談','準備','開催'][e.part]+' 残り'+e.left+'か月'));
 if(e.part===0){
  const plan=localPlan(s,m,e);
  h+=localHosting(e)+(e.from?'<small>「'+e.from+'」からの続き</small>':'')+para(b.why)+
  '<div class="questGoal">'+(plan>=0?'2か月達成で':'4か月のうち2か月達成で')+(e.n>=8?'港に名所が残る':plan>=0?'1年間の特典':'1年間の特典。住民が覚えます')+'</div>'+
  '<div class="pair">'+b.paths.map(([n,cost,goal,ready],j)=>{
    const can=ready(s,m,e.i),win=b.results[j];
    if(plan===j)return '<div class="tileChoice decision quest selected">'+picture(motifs[e.n][j])+'<strong>'+n+'</strong><small>'+goal+'</small><span class="state '+(can?'yes':'')+'">'+(can?'✓ 今月は達成見込':'まだ条件が不足')+'</span><span class="benefit">'+win[1]+'</span><span class="foot localDone">住民主催</span></div>';
    return btn('story:'+e.id+'.'+j,picture(motifs[e.n][j])+'<strong>'+n+'</strong><small>'+goal+'</small><span class="state '+(can?'yes':'')+'">'+(can?'✓ 今月は達成見込':'まだ条件が不足')+'</span><span class="benefit">'+win[1]+'</span><span class="foot">'+(s.cash>=cost?'始める　'+cost+'万':'あと '+(cost-s.cash)+'万')+'</span>','tileChoice decision quest',s.cash<cost||!m.connected.has(e.i))
  }).join('')+'</div>'+fold('見守ったらどうなる？',para((plan>=0?'相談中に2か月達成すると住民が無料で開催。届かなければ':'')+'費用なしで「'+b.results[2][0]+'」へ。5か月間、'+b.results[2][1]+'。'))
 }else if(e.part===1){
  const p=b.paths[e.choice];
  h+=strip(motifs[e.n][e.choice],p[0],p[2])+stamp(Math.min(e.hits,2),2,'達成した月')+pill(p[3](s,m,e.i)?'今月は達成の見込み':'今月は条件が不足')+para('成功すると「'+b.results[e.choice][0]+'」　'+b.results[e.choice][1]);
 }else h+='<div class="calm">'+(e.hosted?'住民主催 ・ ':e.n<8&&e.out!==2?'住民が覚えました ・ ':'')+b.results[e.out][1]+(e.n>=8&&e.out!==2?' ・ 効果は永続':'')+'</div>'+bar(e.left,e.out===2?5:12);
 return '<section class="storyCard">'+h+'</section>'
}
function townPanel(){
 const t=m.city,e=s.city?.episode;
 const list=m.ids.filter(i=>s.b[i]!=='road'||lotFor(s,i)?.work).sort((i,j)=>Number(!!lotFor(s,j)?.work)-Number(!!lotFor(s,i)?.work));
 let html=reliefCard()+placeButton()+eventCard(e)+(!e?mural('home','島の人口',fmt(t.population)+'人','居住定員 '+fmt(t.beds)+'人'):'')+
 (e?plates(['住民',fmt(t.population)+'人'],['居住定員',fmt(t.beds)+'人'],['工事中',t.worksites+'件']):'')+
 btn('hosting','住民に催しを任せる　'+(s.city?.selfRun===false?'オフ':'オン'),'soft block')+
 marketLink()+btn('wide',ic('eye')+(wideView?'建設画面に戻る':'街を眺める'),'go block')+
 fold('街の様子　発展した街区 '+t.mature,fact('店と催しの売上',sign(t.cash)+'万')+fact('旅行客',m.ship[2]+'組')+fact('鉄道',m.transit.rides+'枠')+fact('工事中',t.worksites+'件')+para('働き口や緑が増えると人が移り住み、商店が開きます。朝夕は通勤、昼は観光でにぎわいます。港からの応援は人口に含みません。'))+
 (s.city?.landmarks?fold('港に残したもの',Object.entries(s.city.landmarks).map(([n,o])=>fact(stories[n].results[o][0],stories[n].results[o][1])).join('')):'')+
 (s.city?.trail.length?fold('街のあゆみ',s.city.trail.map(([t,v])=>'<p class="eventLine"><small>'+month(t)+'</small>'+v+'</p>').join('')):'')+
 (showcase?'<small>見本の街は自動保存されません。</small>':'')+
 sub('街区を選ぶ',pill('発展・再開発'));
 html+=list.length?'<div class="renewGrid">'+list.map(i=>btn('lot:'+i,pic(s.b[i])+'<span>'+lotName(s,i)+'<small>'+coord(i)+' ・ '+(lotFor(s,i)?.work?'工事中':'発展 '+(rankOf(lotFor(s,i))+1)+'/4')+'</small></span>','rebuild')).join('')+'</div>':btn('tool:port','貿易港を建てる','key block');
 modal('town','街の暮らし',html);if(e)paintPostcard($('cityArt'),e)
}

function parcelPic(i,form){
 const ctx=c,cn=document.createElement('canvas');cn.width=280;cn.height=206;
 c=cn.getContext('2d');c.lineJoin='round';c.lineCap='round';
 try{
  const model=structuredClone(s),o=keepLot(model,i),k=s.b[i];
  if(form!==undefined){o.form=form;delete o.work}
  const high=['home','inn'].includes(k)&&(o.form===2||rankOf(o)===3&&o.form!==1);
  const z=high?1.65:k==='tower'||k==='wind'?2.2:2.78;
  c.translate(140,201-z*21);c.scale(z,z);
  if(k==='road'){poly('#a3ca8c',diamond);building('road',i)}
  plotArt(model,i);if(k==='wind')blades(0);
  return sketch(cn)
 }finally{c=ctx}
}
function renewalSheet(i){
 const k=s.b[i],o=lotFor(s,i);
 if(!k||o?.work)return;
 let html=sub(lotName(s,i),pill('資金 '+fmt(s.cash)+'万円'))+
 (!m.connected.has(i)?note('港までつなぐと改修できます。',true):'')+'<div class="pair upgrades">';
 for(let j of [1,2]){
  const [name,cost,duration,benefit]=forms[k][j-1],active=o?.form===j;
  let sim=structuredClone(s);keepLot(sim,i).form=j;sim.cash-=cost;
  let y=inspect(sim);
  html+='<section class="renovation">'+parcelPic(i,j)+'<strong>'+name+'</strong><small>'+benefit+'</small>'+
    (active?'<div class="calm">✓ 整備済み</div>':
    '<div class="timing">'+duration+'か月 ・ 収支 '+coinVal(y.net)+'</div>'+
    (k==='road'&&j===2?'<small>混雑 '+m.transit.jams+' → '+y.transit.jams+'枠</small>':'')+
    (y.staff>m.staff||y.fuel>m.fuel?'<small class="red">不足　働き手 '+y.staff+'人 ・ 電力 '+y.fuel+'</small>':'')+
    btn('startWork:'+i+'.'+j,(s.cash<cost?'あと'+fmt(cost-s.cash)+'万':fmt(cost)+'万で着工'),'go block',!m.connected.has(i)||s.cash<cost))+'</section>'
 }
 html+='</div>'+fold('改修と建て替えの違い',para('改修中も施設は稼働します。着工時に支払い、完成したら以前の改修効果と入れ替わります。収支は今の条件での月額です。建て替えは今の建設費の4割を充当し、余った差額の払い戻しはありません。'))+sub('同じ土地で建て替える',pill('選んで確認'));
 const keys=Object.keys(defs).filter(key=>rebuildCost(s,i,key)!==null);
 html+=keys.length?'<div class="renewGrid">'+keys.map(key=>btn('swapPlan:'+i+'.'+key,pic(key)+'<span>'+defs[key][0]+'<small>'+fmt(rebuildCost(s,i,key))+'万円</small></span>','rebuild')).join('')+'</div>':
 note(k==='port'&&m.ports.length<=1?'島に一つだけの貿易港は残します。':'鉄道路線に使う区画は、路線の撤去後に建て替えられます。');
 modal('renew','再開発　'+coord(i),html+stepBack('lot:'+i,'区画へ'))
}

// The map, town card and the partner offers use the same connected pairs.
function placeButton(place){
 const n=m.places.list.length,p=s.pact;
 const title=place?sights[place.p].name:'名所と姉妹港';
 const label=p?names[p.k]+' ・ '+pactStatus():!n?'近くに建てると育つ名所を探す':n+'か所発見　姉妹港の誘いが届きました';
 return passBtn(place?'stamp:'+place.p:'sights','map',title,label)
}
function pactStatus(){
 const p=s.pact;
 return !m.partner?'休止中':p.left?reliefTeams[p.team]+' あと'+p.left+'か月':p.trust<6?'信頼 '+p.trust+'/6':reliefNeeded(s,m)?'救援を呼べます':'救援待機中'
}
function reliefCard(){
 if(!reliefNeeded(s,m))return '';
 return '<div class="rescueDeck">'+sub(names[s.pact.k]+'から救援の申し出',pill('今月から3か月'))+
 '<small>信頼6を使う ・ 今月の見込 '+sign(m.net)+'万</small><div class="pair">'+reliefTeams.map((label,k)=>{
  const forecast=inspect({...s,pact:{...s.pact,team:k,left:3,trust:0}});
  return btn('rescue:'+k,picture(k?'wind':'port')+'<strong>'+label+'</strong><small>'+(k?'電力＋64・働き手＋40人<br>海の回復＋4':'船便＋3枠<br>台風の塩害を防ぐ')+'</small><b>'+coinVal(forecast.net)+'</b><span class="foot">呼ぶ</span>','tileChoice decision')
 }).join('')+'</div></div>'
}
function pactOffer(k){
 const active=s.pact?.k===k,terms=sisterTerms(m.places,k);
 const delta=active?m:inspect({...s,pact:{k,trust:0,team:-1,left:0}});
 const perks=['水産＋'+terms.fish+'万／箱 ・ 海＋3','電力＋54 ・ 研究＋2','船便＋2 ・ 需要＋2組 ・ 観光＋5万'][k];
 const cost=['船便−1枠','月'+terms.fee+'万','海−'+(-terms.eco)][k];
 const caption=active?'提携中':s.pact?'切替える':'提携する';
 const body=picture(icons[k])+'<span><strong>'+names[k]+'</strong>'+(terms.special?'<em>名所特典</em>':'')+'<small>'+perks+'</small><small class="burden">'+cost+'</small></span>'+
 '<span class="quote">'+coinVal(delta.net)+'<b>'+caption+'</b></span>';
 return btn('ally:'+k,body,'offerPort'+(active?' sworn':''),active)
}
function sightsPanel(p=-1){
 const list=m.places.list,n=list.length,chosen=list.find(v=>v.p===p),partner=s.pact;
 let html=reliefCard()+sub('島の名所',pill(n+' / '+sights.length))+
 '<div class="sightStamps">'+sights.map((v,j)=>{
  const found=list.some(z=>z.p===j);
  return btn('stamp:'+j,'<canvas width="184" height="198" aria-hidden="true"></canvas><b>'+['魚市場','観覧車','瑠璃の塔','気球港','花時計'][j]+'</b>','sightStamp'+(found?' found':'')+(p===j?' chosen':''),false,v.name+(found?'を見る':'の造り方'))
 }).join('')+'</div>';
 if(sights[p]){
  const d=sights[p],k=!m.a[d.host].length?d.host:!m.a[d.nearby].length?d.nearby:d.host;
  html+='<div class="siteHint"><span><strong>'+d.name+'</strong><small>'+defs[d.host][0]+' と '+defs[d.nearby][0]+' を2区画以内に</small></span>'+
   (chosen?btn('visit:'+p,'見に行く','go'):btn('tool:'+k,defs[k][0]+'を選ぶ','soft'))+'</div>'
 }else html+='<small class="findHint">'+(n?'絵を選んで名所へ。薄い絵で造り方をチェック。':'絵を選ぶと、どの建物を近くに置くか分かります。')+'</small>';
 if(n){
  html+=sub(partner?names[partner.k]+'と提携中':'姉妹港をひとつ選ぶ',pill('今月 '+sign(m.net)+'万'));
  if(partner)html+=stamp(partner.trust,6,partner.left||partner.trust===6?pactStatus():'救援まであと'+(6-partner.trust)+'か月');
  html+='<div class="portOffers">'+sisterPorts.map((v,k)=>pactOffer(k)).join('')+'</div>'+
   '<small class="findHint">金額は提携後の月の見込。'+(partner?'切替・解消で信頼と救援はリセット。':'6か月続けると、ピンチに救援を呼べます。')+'</small>'
 }else if(partner)html+=note('名所が消えたため、'+names[partner.k]+'との提携は休止中。名所が戻ると再開します。');
 if(partner)html+=btn('ally:-1','提携を解消する','hollow block');
 html+=fold('名所と姉妹港のきまり',para('どちらの建物も貿易港か、港につながる道路に接すること。距離は縦横で数えます。同じ名所は島にひとつ。')+
  fact('魚市場','ノト港の水産単価 さらに＋3万')+fact('瑠璃の塔・気球港','ソラ連邦の送電料が半額')+fact('観覧車・花時計','リーフ諸島の海への負担が半分')+
  para('提携中は毎月、信頼＋1。6で台風、積み残し、赤字、人手・電力不足、海が70％未満のとき、どちらかの救援を選べます。救援中は信頼が増えません。名所がゼロになると費用も効果も休止します。'))+
  stepBack('town','街の暮らし');
 modal('sights','名所と姉妹港',html,true);
 content.querySelectorAll('.sightStamp canvas').forEach(stampArt)
}
function localHosting(e){
 const n=localPlan(s,m,e);
 if(n<0)return '';
 const b=stories[e.n];
 return '<div class="localParty"><b>住民が準備中　国費 0万</b><span>'+b.paths[n][0]+'　'+(e.progress||0)+'/2か月</span><small>相談中に2か月達成で開催。別案は国費で4か月準備。</small></div>'
}
function sightAction(f,id){
 const k=Number(id);
 if(f==='sights'||f==='stamp'){sightsPanel(f==='stamp'?k:-1);return true}
 if(f==='visit'){
  const z=m.places.list.find(v=>v.p===k);
  if(z)visitSight(z);
  return true
 }
 if(!['ally','rescue','hosting'].includes(f))return false;
 stash();
 if(f==='hosting'){
  const city=townLedger(s);
  city.selfRun=city.selfRun===false;
  if(city.episode?.part===0){delete city.episode.progress;delete city.episode.local}
  refresh(false);townPanel();return true
 }
 if(!(f==='ally'?signPort(s,k,m):requestRelief(s,k,m))){
  undo.pop();sightsPanel();return true
 }
 refresh(false);
 if(f==='ally'){sightsPanel();return true}
 closeModal();say(names[s.pact.k]+'の'+reliefTeams[k]+'が到着！　3か月間応援します');return true
}
