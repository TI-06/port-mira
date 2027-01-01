"use strict";

// art
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
let c;
function path(d){c.beginPath();c.moveTo(d[0],d[1]);for(let i=2;i<d.length;i+=2)c.lineTo(d[i],d[i+1])}
function poly(col,d,edge='',w=1){path(d);c.closePath();c.fillStyle=col;c.fill();if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
function line(col,w,...d){path(d);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function oval(col,x,y,r,h=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function move(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k)}
function back(){c.restore()}
function point(i){return [(X(i)-Y(i))*41,(X(i)+Y(i)-20)*22]}
function tileAt(x,y){let a=Math.round(10+x/82+y/44),b=Math.round(10-x/82+y/44);return a<0||b<0||a>=N||b>=N?-1:at(a,b)}
const diamond=[0,-22,41,0,0,22,-41,0],dEdges=[[-N,0,-22,41,0],[1,41,0,0,22],[N,0,22,-41,0],[-1,-41,0,0,-22]];
function tree(x,y,h,f=0){
 move(x,y,h/20);oval('#16423738',4,1,10,3);rect('#745338',-1,-6,2,7);
 if(f===1){for(let t of [0,-5,-10]){let w=8+t*.27;poly('#236450',[-w,t-3,0,t-15,w,t-3,1,t]);poly('#489353',[-w,t-3,0,t-15,1,t]);line('#8cbf54',.8,-w,t-3,-1,t-14)}}
 else{let a=f===2?['#734637','#c36724','#ef9e3e','#ffcf5c']:['#195948','#307849','#68a345','#b7cc56'];
 oval(a[0],1,-9,9,8);oval(a[1],4,-13,7,7);oval(a[2],-3,-14,7,7);oval(a[2],1,-18,6,5);oval(a[3],-2,-20,4,2.7);oval(a[3],-6,-16,2,2)}back()
}
function peak(x,y,h,w,n){
 move(x,y);
 oval('#164c3544',6,2,w*1.2,w*.42);
 const tip=n%5-4;
 poly('#5b7067',[-w,0,-w*.67,-h*.52,tip,-h,w*.49,-h*.7,w*.78,-h*.32,w,2,5,w*.46,-w*.75,w*.22]);
 poly('#91a18a',[-w,0,-w*.67,-h*.52,tip,-h,2,-h*.35,-9,4,-w*.6,5]);
 poly('#d4cb9d',[-w,0,-w*.67,-h*.52,tip,-h,-w*.42,-h*.4,-w*.65,-h*.26]);
 poly('#829189',[tip,-h,w*.49,-h*.7,w*.78,-h*.32,5,-h*.49]);
 poly('#435e60',[w*.49,-h*.7,w*.78,-h*.32,w,2,9,w*.29,w*.64,-h*.19]);
 poly('#495954',[tip,-h,3,-h*.35,-10,6,-3,-h*.46]);
 poly(h>48?'#f8edcd':'#acc85b',[-w*.67,-h*.52,tip,-h,w*.49,-h*.7,9,-h*.63,1,-h*.73,-7,-h*.5,-9,-h*.63]);
 for(let j=0;j<5;j++)tree((rnd(n+j*21)-.5)*w*1.85,rnd(n+j*11)*9+2,8+rnd(n+j)*13,1);
 back()
}
function stone(x,y,k){move(x,y,k);oval('#3d644957',1,1,6,2.3);poly('#81928a',[-6,0,-3,-5,3,-7,6,0,0,2]);poly('#c5c8ab',[-6,0,-3,-5,3,-7,0,-2]);back()}
function terrain(s){
 for(let [w,col] of [[110,'#40cac932'],[81,'#47ded453'],[53,'#68dfcbae'],[27,'#a5ecd2'],[19,'#d8f8da'],[15,'#70bfaa']]){
  c.lineJoin='round';c.beginPath();for(let i of land){let [x,y]=point(i);c.moveTo(x,y-22+9);for(let d of dEdges)c.lineTo(x+d[3],y+d[4]+9);c.closePath()}c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 for(let i of land){
  let [x,y]=point(i);move(x,y);
  let beach=sand.includes(i);
  for(let [j,a,b,d,e] of dEdges)if(!isLand(i+j)){
   let sea=beach?'#ede2bc':'#edcc8c',side=j===1;
   if(j===1||j===N){
    poly(beach?side?'#d0ab79':'#f2d493':side?'#657874':'#a9a982',[a,b,d,e,d,e+11,a,b+11]);
    for(let u=0;u<6;u++){
     let dx=(d-a)/6,dy=(e-b)/6,v=a+u*dx,h=b+u*dy;
     line(beach?'#d9b78280':'#2a545b70',1,v,h,v,h+11);
     if(!beach&&rnd(i+u)>.6)stone(v,h+9,.6+rnd(i*13+u));
    }
    line('#fff6d9',1.6,a,b+13,d,e+13);
    line('#fbffef9a',1.2,a*.84,b*.84+18,d*.84,e*.84+18);
   }
  }
  let green=grad(-20,-22,10,22,'#b4ce63','#81b958'),color=beach?'#fae5b1':coast(i)?'#e4d796':quartz.includes(i)?'#afb678':rnd(i)>.5?'#94c15b':green;
  poly(color,diamond,color,1.35);
  if(coast(i)&&!beach)poly('#a3c467',[0,-17,32,0,0,17,-32,0]);
  for(let u=1;u<17;u++){
   let a=(rnd(i*66+u)-.5)*36,b=(rnd(i*115+u)-.5)*36;
   oval(u%3?'#fff7c44a':'#3f6b3f35',a+b,(a-b)*.51,.8+rnd(i+u)*1.9,.7)
  }
  for(let [j,a,b,d,e] of dEdges)if(isLand(i+j)&&j>0)line('#34593928',.8,a,b,d,e);
  back()
 }
}
function vegetation(i){
 let r=rnd(i+301),n=2+Math.floor(r*4);
 if(rocks.includes(i)){peak(0,0,38+r*46,32+r*8,i);return}
 if(quartz.includes(i)){for(let h=0;h<5;h++)stone(rnd(i+h)*33-17,rnd(i+h*9)*12-6,.7+rnd(i*2+h));return}
 if(sand.includes(i)){if(r>.4){palm(-9,1,1.1);palm(4,6,.7)}return}
 if(r>.25&&!coast(i)||r>.72)for(let j=0;j<n;j++){
  let x=(rnd(i*9+j)-.5)*40,y=j*3-6;
  tree(x,y,11+rnd(i*4+j)*19,rnd(i+j)>.65?1:rnd(i-j)<.05?2:0)
 }else if(r>.17){tree(-11,-3,10+r*8);stone(2,2,.75)}
}
function palm(x,y,k){
 move(x,y,k);line('#946136',2.8,0,0,2,-13,-2,-24);
 for(let j=0;j<5;j++){let dx=(j-2)*6,dy=Math.abs(dx)*.9;poly(j%2?'#257a53':'#55a440',[-2,-23,dx*.68-4,-32+dy*.45,dx*1.1,-32+dy,dx*.7,-28+dy*.6]);line('#aec75b',.8,-2,-23,dx*.6-3,-30+dy*.42)}
 back()
}
function box(x,y,w,d,h,left='#fff0cd',right='#abac9f',top='#efe9d2'){
 let u=w*.54,v=d*.54;
 poly(left,[x,y,x-w,y-u,x-w,y-u-h,x,y-h]);
 poly(right,[x,y,x+d,y-v,x+d,y-v-h,x,y-h]);
 poly(top,[x,y-h,x-w,y-u-h,x+d-w,y-u-v-h,x+d,y-v-h],top,.45)
}
function block(x,y,w,d,h,roof,kind=0){
 move(x,y);box(0,0,w,d,h,kind===2?'#8aadb0':'#fff1c9',kind===2?'#385e72':'#c4b899',roof);
 for(let a of [-1,1])for(let j=3;j<(a<0?w:d)-1;j+=5)for(let l=3;l<h-2;l+=7){
  let b=-l-j*.54;
  poly(kind===2?'#b8f1ef':l>5&&j%2?'#53909e':'#344f58',[a*j,b,a*(j+2.6),b-1.4,a*(j+2.6),b-5,a*j,b-3.6]);
 }
 if(kind===0){
  poly('#ffdfb2',[0,-h,d/2,-h-d*.27-6,d,-h-d*.54]);
  poly(roof,[0,-h+1,-w-2,-h-w*.54,d/2-w,-h-w*.54-d*.27-6,d/2,-h-d*.27-6]);
  poly('#993e36',[d,-h-d*.54+1,d-w,-h-w*.54-d*.54,d/2-w,-h-w*.54-d*.27-6,d/2,-h-d*.27-6]);
  line('#ffd69c',1.25,d/2-w,-h-w*.54-d*.27-6,d/2,-h-d*.27-6)
 }else{
  line('#f7e7c7',1,-w,-h-w*.54,0,-h,d,-h-d*.54);box(-1,-h-4,5,6,2,'#d7c8ab','#77868c','#f7f3df')
 }
 back()
}
function flag(x,y,h,k='#f47943'){line('#f9efd4',1.5,x,y,x,y-h);poly(k,[x,y-h,x+12,y-h+3,x,y-h+7]);oval('#f8df88',x,y-h,1.3)}
function road(s,i){
 poly('#98b06b',diamond);
 let ds=adj(i).filter(j=>s.b[j]);if(!ds.length)ds=adj(i).filter(j=>Math.abs(j-i)===1);
 for(let [t,w] of [['#d1d2b6',19],['#516267',13],['#667779',10],['#fff4b0',1.1]]){
  for(let j of ds){let l=(X(j)-X(i))*21-(Y(j)-Y(i))*21,h=(X(j)-X(i)+Y(j)-Y(i))*11.3;if(w<2)c.setLineDash([4,4]);line(t,w,0,0,l,h);c.setLineDash([])}
 }
}
function building(k,i=0){
 if(k==='road'){line('#b6cbb8',24,-25,12,25,-12);line('#4d6470',19,-25,12,25,-12);line('#ffe5a2',1.8,-24,12,24,-12);return}
 poly('#ced0af',diamond,'#809d83',1);
 oval('#385c5b52',6,1,28,10);
 switch(k){
 case 'port':case 'pier':case 'boat':
  for(let j=-2;j<=2;j++){line('#87634e',5,j*5-21,-j*2.7-9,j*5+13,10-j*2.7);line('#d5aa72',3.6,j*5-21,-j*2.7-10,j*5+13,9-j*2.7)}
  block(-9,4,14,13,k==='boat'?9:13,k==='boat'?'#2191af':'#e9653e');
  if(k==='port'){
   for(let j=0;j<3;j++)box(-4+j*6,14-j*3,10,5,5,'#ffd478','#c27b3f',['#ee6345','#287490','#f9b958'][j]);
   line('#42596a',5,11,1,11,-32);line('#e69c26',3,10,0,10,-33);line('#ffc546',3,-2,-28,29,-44);
   line('#5c4e4b',1,11,-32,11,-43,29,-44,29,-27);box(13,-26,7,6,5,'#ffcf6b','#af743d','#ffdf77');
   line('#334d53',2,29,-28,29,-25,26,-25)
  }else if(k==='boat'){
   for(let j=0;j<3;j++)box(6+j*4,9-j*2,6,4,5,'#558da5','#325a68','#abe2eb');flag(10,1,26)
  }else{block(9,6,8,8,20,'#db633d');flag(11,-14,18)}break;
 case 'home':
  block(-9,-3,16,15,13,'#df623a');block(12,5,15,12,17,'#e78046');block(-6,14,13,11,10,'#dc5635');tree(23,3,15);tree(-23,2,13);break;
 case 'park':
  poly('#5ead64',diamond);oval('#ffe2ab',1,3,22,11);oval('#49c2c1',1,3,16,8);tree(13,-4,23);tree(-16,-1,28);tree(-2,-8,20,2);tree(17,6,14);line('white',2,0,3,0,-6);break;
 case 'wind':
  poly('#80b865',diamond);block(-9,6,10,10,7,'#467e86',1);poly('#fffbeb',[-1,4,5,4,3,-32,1,-32]);line('#a3b5b0',1.7,5,4,3,-32);tree(15,4,11);break;
 case 'mine':
  for(let j=0;j<4;j++)stone(-12+j*7,j%2*5,2.4);box(-4,11,10,7,7,'#ffbc45','#99663b','#ffe082');line('#db8433',4,0,3,8,-13,21,-10,23,0);oval('#465357',-10,9,3);oval('#465357',-4,12,3);break;
 case 'can':case 'kiln':
  for(let j=0;j<(k==='can'?1:2);j++){let x=6+j*9;box(x,-2,5,5,31,'#c36244','#8c443e','#443741');for(let l of [-23,-31])box(x,l,5,5,3,'#fff2cf','#ded1b3','#a55742')}
  for(let j=0;j<3;j++)block(-3+j*9,13-j*4.8,21,9,12,k==='can'?'#4799b1':'#c7713e');box(-13,10,6,6,5);break;
 case 'inn':
  block(0,6,20,19,26,'#f5814c');block(10,11,11,14,10,'#f58049');palm(-19,4,.93);oval('#fff2ca',-4,11,9,4);oval('#4ecbce',-4,11,7,3);break;
 case 'lab':
  block(0,10,21,19,20,'#5b8598',2);oval('#d7e1de',-1,-25,10,12);oval('#fff9ed',-4,-28,6,7);line('#638998',1.5,-1,-37,-1,-12);tree(20,3,13);break;
 case 'tower':
  block(0,12,23,24,13,'#e9ce96',1);block(0,0,11,11,35,'#507986',2);box(0,-31,16,16,9,'#f9ecbc','#b38c61','#ffeab4');flag(0,-48,15);break
 }
}
function blades(t){
 move(2,-32);c.rotate(t*1.16);
 mini('rotor',-26,-26,52,52,()=>{
 for(let j=0;j<3;j++){c.rotate(tau/3);poly('#fff9de',[0,0,-2,-6,0,-24,2,-6],'#739198',.55);line('#e76243',1.6,0,-22,0,-19)}
 oval('#347893',0,0,2.7)
 });back()
}
function ferry(x,y,t,k=1,freight=false,flip=false){
 move(x,y+1.15*sin(t*2.2),k);if(flip)c.scale(-1,1);
 c.rotate(-.075+sin(t*.9)*.02);
 for(let h of [-1,1])for(let j=0;j<21;j+=cam.scale<.65?3:1){
  let a=(t*19+j*5)%105;
  line('rgba(222,255,247,'+(1-a/106)*.54+')',1.4,-36-a,h*(5+a*.17)+2*sin(j*3.1),-43-a,h*(6+a*.18))
 }
 mini(freight?'freight':'ferry',-56,-42,114,60,()=>{
 oval('#00476b70',1,7,54,9);oval('#d8fcf0',2,3,53,8);
 poly('#143857',[-48,-7,51,-11,36,5,24,8,-26,8,-44,4]);poly('#e46436',[-44,1,37,2,46,-4,38,5,27,7,-28,7,-44,4]);
 poly('#eee4c7',[-48,-8,-37,-16,27,-17,51,-11,30,-6,-38,-4]);
 if(!freight){
  poly('#fff1d6',[-37,-6,-37,-18,27,-20,37,-10,25,-6]);rect('#357392',-37,-14,67,4);
  for(let j=0;j<12;j++)rect('#e9f2ec',-37+j*5.6,-15,1.25,6);
  poly('#abd3d3',[-37,-18,-28,-23,27,-24,27,-20]);
  poly('#f9fbef',[-23,-18,-23,-27,18,-28,26,-19]);
  for(let j=0;j<8;j++)rect('#195275',-20+5.2*j,-25,3.5,3);
  rect('#e27235',-15,-36,10,9);rect('#143854',-15,-36,10,3);flag(8,-28,12)
 }else{
  for(let j=0;j<5;j++){rect(['#cf5c49','#eda14b','#3c98a7','#c06142','#d6a13d'][j],-21+j*11,-19,10,11);line('#ffdfa0',1.7,-21+j*11,-19,-12+j*11,-19)}
  rect('#f6f1db',-39,-26,14,19);rect('#f8f8f5',-42,-27,19,7);rect('#275069',-41,-25,16,3);flag(-32,-26,12)
 }
 line('#f7f8db',1.2,-44,0,35,0,49,-9)
 });back()
}
function shipsAndSky(t){
 seaGlitter(t);
 let u=(t*.018+.45)%1,v=(t*.014+.61)%1;
 const a=1380*u-690,b=690-1380*v,h=channelY(a,303-35*cos(u*tau));
 if(m.reef?.flag>=0)reefSail(m.reef.flag,a,h,t,1.16);
 else ferry(a,h,t,.75+Math.min(.13,m.ship[2]*.035),false);
 ferry(b,channelY(b,-322+28*cos(v*tau),true),t,.63,true,true);
 for(let j=0;j<12;j++){
  let a=t*.22+j*2.13,x=cos(a)*(488+37*(j%3)),y=sin(a)*263-14;
  let b=sin(j*3+t*3.8)*3;
  line('#ffffedee',1.45,x-6,y-b,x-3,y-1-b,x,y+1,x+3,y-1-b,x+6,y-b)
 }
}
function seaplane(t){
 let f=(t*.039+.2)%1,x=835-1710*f,y=260-482*f-50*Math.sin(f*tau),h=Math.min(90,Math.max(0,Math.sin((f-.17)*3.8)*112));
 move(x,y,.81);c.rotate(.32+.20*cos(f*tau));
 c.save();c.globalAlpha=.22;oval('#093243',0,0,48,9);oval('#093243',-4,0,11,36);c.restore();
 if(h<2)for(let q=0;q<22;q++){let i=(q*5+t*50)%110;line('#e6ffef88',1.3,16+i,6+i/12,24+i,7+i/12)}
 c.translate(0,-h);c.rotate(.1*sin(t*.7));
 poly('#ccd9d8',[2,-1,22,-42,12,-45,-16,-4]);poly('#f8be3e',[12,-45,22,-42,20,-38,10,-39]);
 poly('#f9b438',[18,-3,30,-22,42,-22,36,-3]);
 for(let j of [-1,1]){line('#29464e',1.8,-12,2,-17,10+5*j,8,1);oval('#bdcac8',-6,11+5*j,21,3);line('#233d50',2,-21,13+5*j,9,13+5*j)}
 poly('#fff9ec',[-41,1,-33,-6,-22,-7,-17,-13,-5,-13,4,-9,35,-5,44,-2,32,1,-10,7,-36,6]);
 poly('#ffa829',[-39,2,38,-2,12,3,-12,7,-36,6]);poly('#19465a',[-21,-7,-16,-12,-10,-12,-9,-7]);
 for(let j=0;j<5;j++)oval('#2b5a70',-4+j*5.7,-5.5+j*.5,1.7,2.1);
 poly('#fbfcf3',[-14,-4,1,-4,19,35,8,36]);poly('#dd802b',[6,32,18,31,19,35,8,36]);poly('#fcbd36',[29,-2,45,8,38,10,21,0]);
 oval('#203c52',-39,1,3.5,5);oval('#fff9d554',-43,1,1.7,16);line('#2b546e',.9,-43,1+15*sin(t*21),-43,1-15*sin(t*21));back()
}
function animate(t){
 for(let i of m.a.wind){move(...point(i));blades(t);back()}
 for(let i of m.a.kiln)if(!s.tech.includes(2)&&m.fine[1]){
  let [x,y]=point(i);for(let h=0;h<6;h++){let f=(h/6+t*.36)%1;oval('rgba(255,249,232,'+(.6-f*.58)+')',x+7+f*f*32,y-36-f*29,2+f*6)}
 }
 if(!wideView)for(let i of m.ids){
  let [x,y]=point(i),warn=!m.connected.has(i)?'!':s.wear[i]>=65?'修':'';
  if(warn){oval('#ad4131',x,y-15,10);word(warn,x,y-14,12,'#fff')}
 }
 if(m.air)seaplane(t);
 if(m.perks[1]){let x=1440*((t*.017+.1)%1)-720;ferry(x,channelY(x,-266-24*sin(t*.45),true),t,.76,true,false)}
 if(m.perks[0])for(let i of m.a.boat){if(near(m.city.green,i,2)){let [x,y]=point(i);for(let j of adj(i))if(!isLand(j)){let [u,v]=point(j);move((u+x)/2,(y+v)/2+8+sin(t));for(let h=-1;h<=1;h++){line('#754538',3,h*6-7,-h*3-4,h*6+7,-h*3+4);oval('#fff1c0',h*6+7,-h*3+4,2)}back();break}}}
 if(m.rough||m.wx==='長雨'){
  rect('#12446330',-1200,-1000,2400,2000);
  c.beginPath();for(let j=0;j<360;j+=compactDraw?2:1){let f=((t*.63+rnd(j))%1),x=rnd(j*3+4)*1750-786-f*160,y=f*1160-580;if(!onMap(x,y,20))continue;c.moveTo(x,y);c.lineTo(x-5,y+14)}c.lineWidth=1;c.strokeStyle='#e3f9ff80';c.stroke()
 }
}
function word(value,x,y,size,col){c.font='bold '+size+'px "Hiragino Sans","Yu Gothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(value,x,y)}
function label(x,y,str,fill='#0b3941'){
 let size=clamp(13/cam.scale,11,33),w=(str.length+.98)*size,h=size*1.85;
 move(x,y);line('#fff9d4',1.2,0,-4,0,-19);oval('#fffdef',0,-3,3);c.fillStyle=fill;c.beginPath();c.roundRect(-w/2,-h-18,w,h,6);c.fill();word(str,0,-h/2-17,size,'#fffbe7');back()
}
const canvas=document.getElementById('map'),frame=document.getElementById('frame'),ct=canvas.getContext('2d',{alpha:false}),layer=document.createElement('canvas');
let cam={z:1,x:0,y:0,w:0,h:0,scale:1},hover=-1,lastPaint=0,fp=0,filterMap=true,fx=[],drag=null;
function redrawArt(){
 if(layer.width!==2360){layer.width=2360;layer.height=1496;}c=layer.getContext('2d');c.setTransform(2,0,0,2,0,0);c.translate(590,374);c.lineJoin='round';c.lineCap='round';scenery(s,m);

}
function resize(){
 let w=frame.clientWidth,h=frame.clientHeight;cam.w=w;cam.h=h;
 const d=Math.min(devicePixelRatio,liteView?1:compactDraw?1.25:2);canvas.width=Math.floor(w*d);canvas.height=Math.floor(h*d);rescale();if(hotSite)focusAdvice()
}
function rescale(){
 cam.scale=Math.max(.05,Math.min((cam.w-8)/1080,(cam.h-16)/715))*cam.z;
 let maxX=Math.max(0,598*cam.scale-cam.w*.35),maxY=Math.max(0,418*cam.scale-cam.h*.32);
 cam.x=clamp(cam.x,-maxX,maxX);cam.y=clamp(cam.y,-maxY,maxY);lastPaint=0;
}
function toWorld(x,y){return [(x-cam.w/2-cam.x)/cam.scale,(y-cam.h/2-cam.y)/cam.scale]}
function zoom(z,x=cam.w/2,y=cam.h/2){let [a,b]=toWorld(x,y);cam.z=clamp(z,1,Math.min(11,4.35*cam.z/cam.scale));rescale();cam.x=x-cam.w/2-a*cam.scale;cam.y=y-cam.h/2-b*cam.scale;rescale()}
function paint(now){
 requestAnimationFrame(paint);if(document.hidden||dlg.open&&!playing&&!showcase&&!practice||lastPaint>0&&(!motion||now-lastPaint<(dlg.open?view==='choose'||view==='books'||view==='sights'||view==='bookCheck'||view==='ports'||view==='trials'||view==='reef'||view==='fleet'||view==='invite'||view==='cup'||view==='market'||view==='podium'?Infinity:112:liteView&&!drag?48:32)))return;
 drawBudget(now);lastPaint=now;visibleRect=[...toWorld(0,0),...toWorld(cam.w,cam.h)];
 const t=motion?now/1000:0,{w,h,scale}=cam;
 if(sunStart===null)sunStart=t;const L=sunPosition(t);lastLight=L;clockPaint(L);sceneryTime=t;
 c=ct;c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.lineJoin='round';c.lineCap='round';
 rect(grad(0,0,w*.35,h,'#156b83','#148c9f','#1a92a5','#116780'),0,0,w,h);
 move(w/2+cam.x,h/2+cam.y,scale);
 drawGround(scale);coastLife(t,L);streetActivity(t,L);if(m.partner&&s.pact.left)reliefBoat(t);reefTown(t,L);shipsAndSky(t);
 if(tool!=='see')drawBuildGrid();
 animate(t);newArt(t);
 if(night&&tool==='see'&&!planLine&&s.ways.festival)nightLights(t);else {dusk(t,L);if(motion&&s.ways.festival&&L.dark>.6&&tool==='see'&&!planLine){c.save();c.globalAlpha=(L.dark-.6)*2.5;festivalSky(t);c.restore()}}
 if(roadPreview.length){
  for(let i of roadPreview){move(...point(i));poly('#fff492aa',diamond,'#fff7ad',2);back()}
  let [x,y]=point(roadPreview.at(-1));label(x,y-24,roadPreview.length+'区画 '+roadPreview.length*defs.road[1]+'万')
 }
 if(!wideView&&filterMap&&!planPreview&&!hotSite&&!planLine&&cam.z<1.6&&(!night||tool!=='see')){
  for(let [i,t] of [[at(3,11),'好漁場'],[at(8,5),'石英の峰'],[at(18,11),'白砂の浜']]){
   if(cam.h/2+cam.y+(point(i)[1]-(rocks.includes(i)?65:0))*scale>(m.has?116:85)&&!s.b[i]&&!near(m.ids,i,1)&&(!plots.includes(hover)||dist(i,hover)>2)){let [x,y]=point(i);label(x,y-(rocks.includes(i)?65:0),t)}
  }
 }
 if(!wideView&&plots.includes(hover)&&!hotSite){
  move(...point(hover));let ok=tool==='see'||s.b[hover]||!allowed(tool,hover,s);
  poly(ok?'#fff58462':'#fc633d4d',diamond,ok?'#fffcdb':'#ff6f49',3);
  if(ok&&tool!=='see'&&!s.b[hover]){c.globalAlpha=.78;building(tool,hover);if(tool==='wind')blades(t);c.globalAlpha=1}
  back()
 }
 if(hotSite)drawMarker(t);
 fx=fx.filter(f=>now-f.time<630);
 if(motion)for(let f of fx){
  let a=(now-f.time)/630;move(...point(f.i));c.globalAlpha=1-a;
  for(let j=0;j<9;j++){let q=j*tau/9;oval('#fff3bf',cos(q)*a*34,sin(q)*a*18-24*a,1+a*3)}
  poly('#f8db8118',diamond,'#ffe285',3);back()
 }
 back()
}

// lightweight
// Rendering stays independent of the simulation and the camera.
const displayKey='mira:tideways:lite';
let liteView=false;
try{liteView=localStorage.getItem(displayKey)==='on'}catch{}
function toggleLite(){
 liteView=!liteView;compactDraw=liteView;lagFrames=0;
 try{localStorage.setItem(displayKey,liteView?'on':'off')}catch{}
 resize()
}
let compactDraw=liteView,lagFrames=0,lastDrawTime=0,visibleRect=[-1e5,-1e5,1e5,1e5];
const onMap=(x,y,m=40)=>x+m>=visibleRect[0]&&x-m<=visibleRect[2]&&y+m>=visibleRect[1]&&y-m<=visibleRect[3];
function drawBudget(now){
 const dt=now-lastDrawTime;lastDrawTime=now;
 if(dlg.open||!motion||document.hidden||dt>350||!lastPaint||drag)return;
 lagFrames=clamp(lagFrames+(dt>53?2:-1),0,12);
 if(!compactDraw&&lagFrames>=10){compactDraw=true;resize()}
}
function buildSurface(w,h,fn,d=2){
 let img=document.createElement('canvas'),prior=c;
 img.width=w*d;img.height=h*d;c=img.getContext('2d');c.scale(d,d);c.lineCap=c.lineJoin='round';
 try{fn()}finally{c=prior}return img
}
const lights=new Map(),glows=document.createElement('canvas');
glows.width=512;glows.height=512;
function lightTexture(col){
 if(!lights.has(col)){
  const i=lights.size,pos=[i%8*64,Math.floor(i/8)*64];
  const icon=buildSurface(64,64,()=>{
   let g=c.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,col+'cb');g.addColorStop(.37,col+'58');g.addColorStop(1,col+'00');
   rect(g,0,0,64,64);oval('#fff6ce',32,32,3.3)
  },1);
  glows.getContext('2d').drawImage(icon,...pos);lights.set(col,pos)
 }
 return lights.get(col)
}
const actorCache=new Map();
function roadActor(item,wet,dark){
 let {x,y,id,type,phase,standing,ux,uy}=item,walk=type==='walk',dir=ux>0?1:-1;
 if(!onMap(x,y,walk?17:30))return;
 if(cam.scale>1.09){
  move(x,y);c.globalAlpha=item.fade;
  if(walk)walker(id,phase,dir,walkers[id%walkers.length],wet,!standing);
  else vehicleBody(id,type,ux,uy,dark);
  back();return
 }
 let angle=walk?Math.round(sin(phase)*3):Math.round(Math.atan2(uy,ux)*12/Math.PI);
 let pose=walk?(standing?0:angle):angle,model=walk?id%14:type==='bus'?0:id%(type==='truck'?3:5);
 const key=walk?'w'+model+','+pose+','+Number(wet):type+model+','+angle+','+Math.round(dark*2);
 let img=actorCache.get(key);
 const w=walk?16:64,h=walk?20:44,b=walk?17:23;
 if(!img){
  img=buildSurface(w,h,()=>{
   c.translate(w/2,b);
   if(walk)walker(model,Math.asin(pose/3),1,walkers[model%walkers.length],wet,!!pose);
   else vehicleBody(model,type,cos(angle*Math.PI/12),sin(angle*Math.PI/12),Math.round(dark*2)/2)
  });
  if(actorCache.size>=512)actorCache.delete(actorCache.keys().next().value);
  actorCache.set(key,img)
 }
 c.globalAlpha=item.fade;
 if(walk&&dir<0){move(x,y);c.scale(-1,1);c.drawImage(img,-w/2,-b,w,h);back()}
 else c.drawImage(img,x-w/2,y-b,w,h);
 c.globalAlpha=1
}
const rays=Array.from({length:280},(_,j)=>[rnd(3*j+101)*1550-775,rnd(j+27)*1120-560,6+rnd(2*j)*20]),
 surfEdges=land.filter(coast).flatMap(i=>dEdges.filter(([j])=>!isLand(i+j)).map(([j,a,b,d,e])=>[...point(i),j,a,b,d,e,rnd(i+j)]));
function seaGlitter(t){
 let lines=Array.from({length:7},()=>new Path2D());
 for(let j=0;j<rays.length;j+=compactDraw?2:1){
  let [x,y,w]=rays[j];if(!onMap(x,y,32))continue;
  x+=sin(t*.3+j)*5;let path=lines[Math.round(3+3*sin(t*1.7+j))];
  path.moveTo(x,y);path.lineTo(x+w,y-1)
 }
 c.strokeStyle='#d2fff3';c.lineWidth=1;
 for(let n=1;n<lines.length;n++){c.globalAlpha=n*.085;c.stroke(lines[n])}
 c.globalAlpha=1
}
function surf(t,rough,color){
 let lines=Array.from({length:7},()=>new Path2D());
 for(const [x,y,j,a,b,d,e,seed] of surfEdges){
  if(!onMap(x,y,84))continue;
  const u=(t*(rough?.45:.23)+seed)%1,f=(j>0?14:-7)+(j>0?1:-1)*u*(rough?25:11);
  let path=lines[Math.round(sin(Math.PI*u)*6)];path.moveTo(x+a*.76,y+b*.76+f);path.lineTo(x+(d+a)*.5,y+(b+e)*.5+f-2);path.lineTo(x+d*.85,y+e*.85+f)
 }
 c.strokeStyle=color;c.lineWidth=rough?2.45:1.15;
 for(let n=1;n<lines.length;n++){c.globalAlpha=n*.094;c.stroke(lines[n])}
 c.globalAlpha=1
}
// Build preview is computed on tool/terrain changes, never by simulating the town per frame.
let gridHints=new Map();
function sightSpots(k){
 const result=new Map();
 if(k==='see'||!m?.has||s.cash<defs[k][1])return result;
 for(let p=0;p<sights.length;p++){
  const {host,nearby}=sights[p];
  if((k!==host&&k!==nearby)||m.places.list.some(v=>v.p===p))continue;
  const other=m.a[k===host?nearby:host];if(!other.length)continue;
  for(const i of plots){
   if(s.b[i]||result.has(i)||!near(other,i,2)||!near(m.roads,i,1)||allowed(k,i,s))continue;
   result.set(i,p)
  }
 }
 return result
}
function sightPreview(next){
 const z=next.places.list.find(v=>!m.places.list.some(a=>v.p===a.p));
 return z?'★ '+sights[z.p].name+'　':''
}
function visitSight(z){
 select('see');
 const [x,y]=point(z.i),scale=Math.min(2.3,cam.w/190,cam.h/166);
 zoom(Math.max(cam.z,cam.z*scale/cam.scale));
 cam.x=-x*cam.scale;cam.y=-(y-(z.p===3?37:16))*cam.scale;
 rescale();fx.push({i:z.i,time:performance.now()});say(sights[z.p].name+'　'+coord(z.i))
}
function reliefBoat(t){
 const port=m.ports[0],water=adj(port).find(i=>!isLand(i));
 if(water===undefined)return;
 const [x,y]=point(water);
 if(!onMap(x,y,65))return;
 const escort=m.partner.escort,d=t*1.4;
 move(x+3*sin(.35*d),y+sin(d)*1.1,.73);if(X(water)<X(port)||Y(water)>Y(port))c.scale(-1,1);
 c.rotate(.023*sin(d+.5));oval('#16527366',0,4,35,5);
 for(let i=0;i<3;i++){
  let u=sin(d+i*1.3);
  line('#acf4e9b0',1,-25+i*13,6+i,-9+i*13+3*u,6+i)
 }
 poly('#17394b',[-29,-10,12,-10,31,-15,24,0,14,4,-24,3], '#daf7ef',1.5);
 poly(escort?'#df502c':'#18a69c',[-28,-8,30,-13,23,-3,2,-2,-26,-1]);
 rect('#fff8da',-13,-20,25,10);rect('#266286',-10,-18,19,4);
 line('#faf5d3',2,-1,-18,-1,-14);rect('#f5be42',-16,-23,30,3);
 line('#153d56',2,-6,-23,-6,-32);line('#e6f1de',1.4,-10,-30,-2,-30);
 if(!escort){line('#ffb335',3,-22,-9,-22,-28,-11,-35);rect('#ffda74',13,-16,7,5)}
 else{oval('#ed8b40',-20,-8,4);oval('#faf6d0',-20,-8,2)}
 const pulse=.6+.4*sin(d*2.7);shine(6,-24,10,'#ffac46',pulse);oval('#fff1bb',6,-24,2);back()
}

let placementKey='',gridPaths=null;
function drawBuildGrid(){
 const key=stageStamp+'/'+tool+'/'+Number(s.cash>=defs[tool][1])+'/'+s.tech.join(',');
 if(placementKey!==key){
  placementKey=key;
  gridPaths=Array.from({length:6},()=>new Path2D());
  for(const i of gridHints.keys()){
   const [x,y]=point(i),star=gridPaths[5];
   star.moveTo(x,y-10);
   for(let v=1;v<10;v++){
    const a=v*tau/10,r=v%2?4.8:10;star.lineTo(x+r*sin(a),y-r*cos(a))
   }
   star.closePath()
  }
  for(let i of plots){
   if(s.b[i]||allowed(tool,i,s))continue;
   const [x,y]=point(i),mark=['port','boat','pier','mine'].includes(tool)||tool==='inn'&&sand.includes(i)||tool==='wind'&&coast(i);
   const p=gridPaths[+mark];p.moveTo(x+diamond[0],y+diamond[1]);for(let j=2;j<diamond.length;j+=2)p.lineTo(x+diamond[j],y+diamond[j+1]);p.closePath();
   if(mark){const dot=gridPaths[tool==='boat'&&fish.includes(i)||tool==='inn'&&sand.includes(i)?2:3];dot.moveTo(x+6,y);dot.arc(x,y,6,0,tau);gridPaths[4].moveTo(x+3.6,y);gridPaths[4].arc(x,y,3.6,0,tau)}
  }
 }
 for(let j=0;j<5;j++){
  c.fillStyle=['#ffffff04','#fff19b47','#007873','#9b5719','#fff3b2'][j];c.fill(gridPaths[j]);
  if(j<2){c.strokeStyle=j?'#fff3ad':'#ffffe454';c.lineWidth=j?1.85:.8;c.stroke(gridPaths[j])}
 }
 c.strokeStyle='#984012';c.lineWidth=3;c.stroke(gridPaths[5]);c.fillStyle='#ffe76c';c.fill(gridPaths[5])
}

// One atlas for depth-sorted buildings. Adjacent walkers still pass behind houses.
const townSheet=document.createElement('canvas'),stampSlots=new Map();
townSheet.width=15*100;townSheet.height=14*126;
const sheetContext=townSheet.getContext('2d');
function syncSheet(){
 const prior=c;
 try{
  c=sheetContext;c.lineCap=c.lineJoin='round';
  for(const a of townLayers){
   const j=land.indexOf(a.i);
   a.sx=(j%15)*100;a.sy=Math.floor(j/15)*126;
   if(stampSlots.get(j)===a.key)continue;
   c.clearRect(a.sx,a.sy,100,126);
   c.save();c.beginPath();c.rect(a.sx,a.sy,100,126);c.clip();
   c.translate(a.sx+50,a.sy+100);plotArt(s,a.i);c.restore();
   stampSlots.set(j,a.key)
  }
 }finally{c=prior}
 const active=new Set(townLayers.map(v=>v.key));
 for(let k of cacheTown.keys())if(!active.has(k))cacheTown.delete(k)
}
function drawLotSprite(a){
 if(cam.scale*canvas.width/cam.w<=1.27){
  c.drawImage(townSheet,a.sx,a.sy,100,126,a.x-50,a.y-100,100,126);return
 }
 let img=cacheTown.get(a.key);
 if(!img){
  img=buildSurface(100,126,()=>{c.translate(50,100);plotArt(s,a.i)});
  cacheTown.set(a.key,img)
 }
 c.drawImage(img,a.x-50,a.y-100,100,126)
}

// A held pointer is anchored on a tile. A second touch, pointer cancellation,
// or leaving the island cancels a preview without paying for construction.
let holdID=0,planPreview=null;
function startHold(e){
 stopHold();
 if(!drag||tool==='see'||drag.road||hotSite||planLine||wideView||tool==='road'||!plots.includes(drag.i)||s.b[drag.i])return;
 const initial=drag;
 holdID=setTimeout(()=>{
  if(drag!==initial||drag.moved||pointers.size!==1||dlg.open)return;
  drag.held=true;lastPaint=0;canvas.classList.add('placing');
  previewPlacement(drag.i,drag.x,drag.y)
 },275)
}
function stopHold(){
 clearTimeout(holdID);planPreview=null;canvas.classList.remove('placing');
 const tag=document.getElementById('plotTip');if(tag)tag.hidden=true
}
function previewPlacement(i,x,y){
 const tag=$('plotTip');
 if(planPreview&&planPreview.i===i)return;
 let reason=plots.includes(i)?allowed(tool,i,s):'ここで離すとキャンセル';
 let value='',k=tool,icon=pic(k);
 if(!reason){
  const cost=defs[k][1],next=inspect({...s,cash:s.cash-cost,b:{...s.b,[i]:k}});
  let info=next.connected.has(i)?sightPreview(next)+'月収支 '+sign(m.net)+' → '+sign(next.net)+'万':'未接続 ・ 道路が必要';
  value='<b>'+coord(i)+'　'+defs[k][0]+'　'+cost+'万</b><small>'+info+'</small><em>離すと建設 ・ 海で取消</em>'
 }else value='<b>'+reason+'</b><small>離すとキャンセル</small>';
 planPreview={i,ok:!reason,tool};
 tag.innerHTML=icon+'<div>'+value+'</div>';tag.classList.toggle('blocked',!!reason);
 showArt(tag);tag.hidden=false;
 let [u,v]=plots.includes(i)?point(i):toWorld(x,y),h=tag.offsetHeight;
 const baseY=cam.h/2+cam.y+v*cam.scale;
 const py=baseY>=h+86?baseY-h-50:baseY+60;
 tag.style.top=clamp(py,7,cam.h-h-8)+'px';
 tag.style.left=clamp(cam.w/2+cam.x+u*cam.scale-tag.offsetWidth/2,6,cam.w-6-tag.offsetWidth)+'px'
}
function deckPreview(i){
 const el=$('deck').querySelector('span');
 if(!el||tool==='see'||tool==='road'||hotSite||wideView)return;
 if(!plots.includes(i)||s.b[i]){el.textContent=toolSuffix(tool);return}
 const why=allowed(tool,i,s);
 if(why){el.textContent=why;return}
 const next=inspect({...s,cash:s.cash-defs[tool][1],b:{...s.b,[i]:tool}});
 el.textContent=sightPreview(next)+coord(i)+'　'+(next.connected.has(i)?'月収支 '+sign(m.net)+' → '+sign(next.net)+'万':'道路で港とつなごう')
}
function toolSuffix(k){
 if(k===tool&&gridHints.size)return innerWidth<=760?'★で名所・長押しで下見':'★の区画で名所が誕生　'+defs[k][5];
 return k==='road'?'なぞって道路を敷く':k==='see'?'建物をタップして整備・再開発':innerWidth<=760?'長押しで下見':defs[k][5]
}

// Cache the hulls and infrastructure, while wakes, lights and motion stay live.
// Keys are a finite catalogue and are independent of the age of the town.
const miniatureArt=new Map();
function mini(key,x,y,w,h,fn){
 if(cam.scale>.87){fn();return}
 if(!miniatureArt.has(key))miniatureArt.set(key,buildSurface(w,h,()=>{c.translate(-x,-y);fn()}));
 c.drawImage(miniatureArt.get(key),x,y,w,h)
}
let smallGround=null,groundKey='';
function drawGround(scale){
 if(scale*canvas.width/cam.w>.78){c.drawImage(layer,-590,-374,1180,748);return}
 if(!smallGround||groundKey!==streetStamp){
  groundKey=streetStamp;
  if(!smallGround){smallGround=document.createElement('canvas');smallGround.width=1180;smallGround.height=748}
  const ctx=smallGround.getContext('2d');ctx.clearRect(0,0,1180,748);ctx.drawImage(layer,0,0,1180,748)
 }
 c.drawImage(smallGround,-590,-374)
}

// streets
// Isometric architecture, drawn to a reusable layer per parcel for depth-correct traffic.
function arcade(x,y,n,color){
 move(x,y);
 for(let i=0;i<n;i++){
  let a=i*3.2,b=-a*.54;
  poly(i%2?'#fff0d1':color,[a,b-4,a+3.25,b-5.75,a+3.25,b-3,a,b-1.1]);
  poly(i%2?'#fff9df':color,[a,b-4,a+3.25,b-5.75,a-1,b-11,a-4.2,b-9.25])
 }
 line('#7a5540',.8,0,-3,0,1);line('#7a5540',.8,n*3.2,-n*1.73-2,n*3.2,-n*1.73+1);
 back()
}
function apartment(x,y,h,w,tint,gloss=false){
 move(x,y);
 const d=w*.83;
 box(0,0,w,d,h,'#ffedc5','#ab9b83','#e5dfc9');
 for(let a of [-1,1]){
  let u=a<0?w:d;
  for(let z=4;z<h-2;z+=6){
   const color=gloss?(a<0?'#569ca9':'#2c596d'):(a<0?'#6ba0a2':'#345661');
   poly(color,[0,-z,a*u,-z-u*.54,a*u,-z-u*.54-4,0,-z-4]);
   for(let j=2;j<u;j+=4.4)line(gloss?'#e0ede58a':'#e9d9b9',gloss?.65:1.5,a*j,-z-j*.54,a*j,-z-j*.54-4);
   if(!gloss&&z>6)line(a<0?'#fff8d5':'#c7b692',1.5,0,-z,a*u,-z-u*.54)
  }
  line(tint,1.9,a*(u-1),-u*.54,a*(u-1),-h-u*.54);
 }
 line('#fffbe7',1.25,-w,-h-w*.54,0,-h,d,-h-d*.54);
 box(-1,-h-5,w*.64,d*.61,3,'#cfb798','#778887',tint);
 for(let j=0;j<3;j++)line('#f1f6e38c',.6,-4-j*2,-h-10-j,1-j*2,-h-13-j);
 box(1,-h-9,3.5,3,1.5,'#dacfb8','#706e5e','#fbefcf');
 if(gloss){line('#a9a599',.85,1,-h-11,1,-h-20);oval('#ff7757',1,-h-20,1)}
 else arcade(3,1,4,tint);
 back()
}
function kiosk(x,y,hue){
 move(x,y,.87);box(0,0,9,11,4,'#ae6537','#74533c','#f5cf87');
 for(let j=0;j<3;j++)oval(['#d9523a','#7bb75b','#f6bd40'][j],-4+4*j,-7,2,1.45);
 line('#71492c',1,-9,-5,-9,-14,9,-14,9,-5);
 arcade(.5,-5,4,hue);poly(hue,[0,-14,-10,-10,-13,-14,-3,-19,8,-16]);back()
}
function terrace(x,y,clr){
 move(x,y);oval('#61543270',1,1,6,2.3);line('#f8edbd',.9,0,1,0,-8);
 oval(clr,0,-8,5.8,3.1);poly('#fff8dc',[-5,-7,0,-11,-1,-5]);poly('#fff8dc',[4,-6,0,-11,5,-9]);back()
}
function streetGarden(x,y,k=1){
 move(x,y,k);
 oval('#32654077',0,0,8,3);line('#97613e',2.2,0,0,-1,-9);oval('#277362',1,-8,7,6);oval('#76ae4d',-2,-10,6.5,6);oval('#b6d960',-2,-12,4,3.6);
 for(let j=0;j<5;j++)oval(j%2?'#fd9179':'#ffefbd',cos(j*3)*5,-9+sin(j*3)*4,1.25);
 back()
}
function streetPole(x,y){
 move(x,y);
 oval('#20404860',1,0,3,1);line('#38494e',1.25,0,0,0,-10,1,-13,4,-13);
 rect('#f5e89c',2,-13,4,2);line('#2e4e55',1,2,-14,6,-14);back()
}
function roadFurniture(i,r,f){
 if(f===1||r>=2){
  streetGarden(-23,0,.67);if(f===1||i%3===0)streetGarden(23,0,.62);
 }
 if(r||f)streetPole(0,12);
 if(f===2){
  box(-11,1,6,9,7,'#367584','#396274','#ffdb95');line('#fff6c3',1,-10,-8,-2,-12);
  line('#424d4a',1,13,2,13,-8);oval('#2b7a98',13,-8,2.4);line('#fff6e9',.8,12,-8,14,-8)
 }
}
function plotArt(s,i){
 const k=s.b[i];if(!k){vegetation(i);return}
 const lot=lotFor(s,i),r=rankOf(lot),f=lot?.form||0;
 if(k==='road'){roadFurniture(i,r,f);return}
 let custom=(k==='home'||k==='inn')&&(r>=1||f);
 if(custom){
  poly('#ddd5b7',diamond,'#b7ad8e',.8);
  oval('#635e4a40',4,1,30,11);
  if(k==='home'&&f!==2&&(r<=1||f===1)){
   block(-10,-1,14,15,13,'#c85843');block(10,6,15,14,17,'#248682');tree(22,4,16);
   if(f===1){streetGarden(-9,11);streetGarden(-22,1);line('#fff2c6',1.8,-22,6,-2,16,22,4)}
   else kiosk(-4,14,'#d9583a')
  }else if(k==='inn'&&f!==2&&(r===1||f===1)){
   if(f===1){
    poly('#84c174',[0,-18,34,0,0,18,-34,0]);block(-11,-1,13,14,10,'#368c92');block(11,4,15,14,11,'#31939b');
    oval('#fffbdd',-3,9,12,5);oval('#3bbcc7',-3,9,10,4);palm(20,2,.91);terrace(11,10,'#ffa13d')
   }else{block(0,7,19,19,24,'#e05e36');arcade(2,10,5,'#eb6946');terrace(-11,9,'#2d807d');palm(-22,2,.86)}
  }else{
   const tall=f===2||r===3,col=k==='home'?['#368686','#e88045','#56789b'][i%3]:'#cf8558';
   let main=tall?(k==='home'?48:56)+(i%4)*5:30;
   apartment(-5,5,main,18,col,tall&&(i%3!==1||k==='inn'));
   block(12,7,11,13,tall?23:15,k==='home'?'#eaaf66':'#e97047',1);
   arcade(9,9,4,'#de6540');
   if(k==='inn'){palm(-22,1,1.04);oval('#f9e8ba',-2,12,11,4.5);oval('#38beca',-2,12,9,3.2);terrace(6,11,'#d65537')}
   else {streetGarden(-22,1,.96);kiosk(-6,13,'#159a9e')}
  }
 }else{
  building(k,i);
  if(k==='port'||k==='pier'||k==='boat'){
   if(r>=1||f)kiosk(-10,10,k==='boat'?'#1c9299':'#ef853c');
   if(r>=2||f){block(-16,-1,9,11,11,k==='boat'?'#518cad':'#f3c673',1);flag(-18,-11,15,'#ff7354')}
   if(r>=3||f===1)streetPole(4,15);
   if(f===2)for(let z=0;z<3;z++)box(5,11-z*5,12,7,4,'#e78e51','#b85636',['#98c1ce','#ed6849','#f2c459'][z])
  }else if(k==='park'){
   if(r||f){streetGarden(-23,2,.8);terrace(7,12,'#e66648')}
   if(r>=2||f===1){oval('#fecb74',0,1,5,2.7);oval('#fff1c1',0,-7,4,2.1);streetPole(16,7)}
   if(f===2){move(-12,3,.38);councilHall(0,0,.73);back()}else if(r===3){kiosk(-12,6,'#b54c44');streetGarden(20,-2,.86)}
  }else{
   if(r>=1||f){box(0,14,10,9,7,'#e4cc98','#9b8b6f','#577881');streetGarden(-21,2,.8)}
   if(r>=2||f)block(-13,5,10,10,k==='lab'?29:16,f===1?'#46a785':'#be6042',1);
   if(r>=3||f===2){flag(-14,-13,23);streetPole(18,6)}
   if(f===1){streetGarden(17,4,.85);streetGarden(-4,11)}
  }
 }
 if(r>=2)streetPole(1,16);
 if(lot?.work){
  for(let j=-17;j<21;j+=6){move(j,15-Math.abs(j)*.48);rect('#faaf30',-2.7,-5,5.6,5);poly('#3d4544',[-2,-5,1,-5,-.5,0,-3,0]);back()}
 }
}
const cacheTown=new Map();
// null means no scenery has been drawn. An unbuilt island has a valid empty-string stamp.
let townLayers=[],moves=[],streetLamps=[],roadJobs=[],stageStamp=null,shoreBoats=[],cityWindows=[];
function refreshScenery(){
 let parts=m.ids.map(i=>{let o=lotFor(s,i);return i+'.'+s.b[i]+'.'+rankOf(o)+'.'+(o?.form||0)+'.'+Number(!!o?.work)}).join(',');
 if(parts!==stageStamp){redrawArt();stageStamp=parts}
}
let streetStamp='';
function scenery(s,m){
 const roads='v'+m.ids.filter(i=>s.b[i]==='road').map(i=>i+'.'+(lotFor(s,i)?.form||0)).join(',')+'p'+m.ids.join(',');
 const rebuildRoads=streetStamp!==roads;
 if(rebuildRoads){
 streetStamp=roads;c.clearRect(-590,-374,1180,748);terrain(s);
 }
 townLayers=[];streetLamps=[];cityWindows=[];roadJobs=[];shoreBoats=[];
 if(rebuildRoads)for(let i of land)if(s.b[i]==='road'){
  move(...point(i));road(s,i);
  let arms=adj(i).filter(n=>s.b[n]==='road');
  if(arms.length>=3||lotFor(s,i)?.form===2){
   for(let n of arms){
    const x=(X(n)-X(i)-Y(n)+Y(i)),y=(X(n)-X(i)+Y(n)-Y(i));
    for(let j=-3;j<=3;j+=2)line('#fbf4dada',1.16,10*x-j*y,5.36*y+j*x*.54,13.5*x-j*y,7.23*y+j*x*.54)
   }
  }back()
 }
 for(let i of land){
  const [x,y]=point(i),o=lotFor(s,i),k=s.b[i],f=o?.form||0,r=rankOf(o);
  if(k==='road'&&!r&&!f)continue;
  const key=[k||'v',r,f,Number(!!o?.work),k?i%12:i].join('-');
  townLayers.push({i,x,y,depth:y+(k==='road'?0:k?5:0),key});
  if(!k)continue;
  if(k==='road'&&r||r>=2&&k!=='road')streetLamps.push([x+4,y+(k==='road'?0:4),i]);
  if(o?.work)roadJobs.push(i);
  if(k==='home'||k==='inn'){
   let hi=f===2||f!==1&&r>=3;
   if(hi||r>=2&&f!==1)cityWindows.push([x-5,y+5,hi?(k==='home'?48:56)+(i%4)*5:30,i]);
  }
  if(k==='port'||k==='boat'||k==='pier'){
   let sea=adj(i).find(j=>!isLand(j));
   if(sea!=null){let [a,b]=point(sea);shoreBoats.push([i,a+(a-x)*.04,b+(b-y)*.04+7,a-x,b-y])}
  }
 }
 townLayers.sort((a,b)=>a.depth-b.depth);syncSheet()
}
// Breadth-first routes use only actual connected streets, never an arbitrary line across a block.
function walkPath(a,b){
 if(a===b)return [];
 let prev=new Map([[a,null]]),open=[a];
 for(let v of open){
  for(let j of adj(v)){
   if(prev.has(j))continue;
   if(j===b){let out=[b];for(let p=v;p!==null;p=prev.get(p))out.unshift(p);return out}
   if(s.b[j]==='road'&&m.connected.has(j)){prev.set(j,v);open.push(j)}
  }
 }
 return []
}
function smoothPath(ids,rail=false){
 let pts=ids.map(point),way=[];
 const mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];
 way.push(mix(pts[0],pts[1],rail?0:.54));
 for(let j=1;j<pts.length-1;j++){
  const a=mix(pts[j],pts[j-1],.23),b=mix(pts[j],pts[j+1],.23);
  for(let u=0;u<=1;u+=.2)way.push(mix(mix(a,pts[j],u),mix(pts[j],b,u),u))
 }
 way.push(mix(pts.at(-1),pts.at(-2),rail?0:.54));
 let cumulative=0;
 return way.map(([x,y],j)=>{
  if(j)cumulative+=Math.hypot(x-way[j-1][0],y-way[j-1][1]);
  return {x,y,dist:cumulative}
 })
}
let flowSignature=null;
function flowMap(){
 // Topology, upgrades and loading at each stop determine all these routes.
 const signature=stageStamp+'/'+m.transit.active.map(l=>l.i).join(',')+'/'+m.ids.map(i=>m.transit.served[i]||0).join(',');
 if(flowSignature===signature)return;
 flowSignature=signature;
 moves=[];let work=[...m.a.inn,...m.a.kiln,...m.a.can,...m.a.boat,...m.a.mine,...m.a.lab,...m.ports];
 function add(path,type,seed,num=1){
  if(path.length<3)return;
  let track=smoothPath(path);
  for(let n=0;n<num;n++)moves.push({track,type,id:seed*7+n,offset:n/num,origin:path[0]})
 }
 for(let i of m.a.home.slice(0,10)){
  let dests=work.slice().sort((u,v)=>dist(u,i)-dist(v,i));
  let route=[];
  for(let dst of dests.slice(0,8)){route=walkPath(i,dst);if(route.length>=3)break}
  let level=rankOf(lotFor(s,i));add(route,'commute',i,1+Number(level>=2));
  add(route,'walk',i+77,2+level);
  let park=m.a.park.find(p=>dist(p,i)<8);if(park)add(walkPath(i,park),'walk',i+810,2)
 }
 for(let i of m.ids){
  if(moves.length>=66)break;
  if(!m.transit.served[i]||m.transit.active.some(l=>l.i===i))continue;
  let path=pathTo(i,m.parent);
  let tourist=['inn','tower','park'].includes(s.b[i]);
  add(path,tourist?'bus':'truck',i+227,1+Number(m.transit.served[i]>=3&&path.length>=5));
  if(tourist)add(path,'walk',i+114,3)
 }
 for(let i of m.a.road.filter(i=>lotFor(s,i)?.form===2).slice(0,5)){
  let link=adj(i).filter(v=>m.connected.has(v)&&s.b[v]!=='road');
  let p=work.concat(m.a.home).map(w=>pathTo(w,m.parent)).find(z=>z.includes(i));
  if(!p&&link.length>=2)p=[link[0],i,link[1]];
  if(p)add(p,'bus',i+811)
 }
 moves=moves.slice(0,78)
}

function walker(id,phase,dir,color,wet,walking=true){
 let k=walking?sin(phase):.02;
 move(0,0,1+(id%4)*.05);
 oval('#122f415c',.4,.1,3.1,1.22);
 c.scale(dir,1);
 const step=Math.abs(k)*.45;
 line('#17374e',1.3,-.35,-3.5,-1.9*k,-.3);
 line('#294654',1.3,.4,-3.8,k*1.85,-.58-step);
 c.translate(0,-step);
 line('#ecbb85',1.3,-.55,-5.1,k*2,-3.45);
 poly(color,[-1.18,-6.65,1.24,-6.6,1.7,-3.1,-1.52,-3.2]);
 if(id%3===0)rect('#986039',-1.9,-5.75,1.55,2.35);
 line(color,1.35,.28,-5.9,-1.5*k,-4.24);oval('#faac76',-1.65*k,-3.6,.69);
 oval('#efb584',.25,-7.7,1.52,1.56);oval(['#43342b','#402a27','#ac5d2e','#463932'][id%4],.05,-8.43,1.74,1.35);
 if(id%5===0){oval('#f9b355',0,-9,1.88,.98);rect('#ffda72',-.96,-8.9,3.6,.64)}
 if(wet){line('#304357',.55,1,-5.3,1,-11);oval('#345168',.3,-10.1,4.75,2.36);oval(color,.3,-10.6,4.8,2.38);poly('#fff6c26e',[0,-13,0,-8.2,-3.3,-8.8])}
 back()
}
const walkers=['#fff6d0','#e76338','#208896','#f4c238','#617fc3','#fb9a83','#fcfce4'];
function vehicleBody(id,type,ux,uy,dark){
 const van=type==='truck',bus=type==='bus',h=bus?7.8:van?7:4.8,w=bus?4.7:4.25,l=bus?13.4:van?10:7.8;
 const col=bus?'#f6ad38':van?['#f37943','#33999f','#f3c857'][id%3]:['#2d9b99','#e9634a','#f3f2d2','#5689bc','#ffc354'][id%5];
 const P=(x,y,z=0)=>[ux*x-uy*y,(uy*x+ux*y)*.535-z];
 let body=(x0,x1,z0,z1,wid,front,roof,side)=>{
  let face=uy>0?x1:x0,f=ux>0?wid:-wid;
  poly(side,[...P(x0,f,z0),...P(x1,f,z0),...P(x1,f,z1),...P(x0,f,z1)]);
  poly(front,[...P(face,-wid,z0),...P(face,wid,z0),...P(face,wid,z1),...P(face,-wid,z1)]);
  poly(roof,[...P(x0,-wid,z1),...P(x1,-wid,z1),...P(x1,wid,z1),...P(x0,wid,z1)])
 };
 oval('#09233760',.5,.3,l*.98,3.9);
 if(dark>.1){c.save();c.globalAlpha=dark*.49;
  poly('#fff5b1',[...P(l,-2),...P(l+16,-8),...P(l+16,8),...P(l,2)]);c.restore()}
 body(-l,l,1,3.1,w,'#dbe0cb',col,col);
 for(let sign of [-1,1]){
  let [x,y]=P(sign*l*.64,(ux>0?1:-1)*w,1.42);
  oval('#102937',x,y,1.48,1.58);oval('#b7bdb6',x,y,.64)
 }
 if(van){
  body(-l,l*.26,3.1,h,w,'#65919a','#fff1d1','#bed0cc');
  body(l*.26,l*.92,3.1,5.9,w*.93,'#224a61',col,'#39687b')
 }else{
  let v=bus?l-.55:l*.62;body(-v,v,3,h,w*.88,'#244355',bus?'#fff1cc':col,'#23516a');
  let f=ux>0?w*.91:-w*.91;
  for(let j=-v+1;j<v;j+=bus?4.2:5)line('#fef5d6',.85,...P(j,f,3.1),...P(j,f,h));
  if(bus){line('#fdf4d8',1,...P(-v,f,3.7),...P(v,f,3.7));body(-5.2,1,h,h+1,2.3,'#a8ac98','#dad9c4','#b3beb3')}
 }
 for(let j of [-1,1])oval(uy>0?'#fff5be':'#f04427',...P(uy>0?l:-l,2.5*j,2.59),1.02,.87)
}
function routePosition(a,t,light){
 let {track:q,id,type,offset}=a,walk=type==='walk',len=q.at(-1).dist;
 let speed=walk?11.2:type==='truck'?34:type==='bus'?39:44;
 let duration=len/speed+1.25,cycle=duration*2+2;
 let u=((t/cycle+rnd(id*27+1)*.85+offset)%1)*cycle;
 let sign=u>cycle*.5?-1:1;
 u=clamp((u%(.5*cycle)-.5)/duration,0,1);
 const eased=u<.16?u*u/.32:u>.84?.84-(1-u)*(1-u)/.32:u-.08;
 let d=(sign>0?eased/.84:1-eased/.84)*len,j=1;
 while(j<q.length-1&&q[j].dist<d)j++;
 let p=q[j-1],v=q[j],f=(d-p.dist)/(v.dist-p.dist||1);
 let dx=v.x-p.x,dy=(v.y-p.y)/.535,mag=Math.hypot(dx,dy)||1;
 let ux=dx/mag*sign,uy=dy/mag*sign,offsetY=walk?10.2:3.75;
 let x=p.x+dx*f-uy*offsetY,y=p.y+dy*f*.535+ux*offsetY*.535;
 let fade=clamp(Math.min(u,1-u)*duration*5.3,0,1);
 const amount=type==='commute'?light.rush:type==='walk'?light.social:type==='truck'?1-light.dark*.52:1-light.dark*.45;
 fade*=clamp((amount-rnd(id*9+121))*.8*10+.85,0,1);
 if(fade<.04)return null;
 return {x,y,depth:y,id,ux,uy,type,phase:d*.77,fade}
}
// Landmark miniatures share the map clock and layer order. Also used for the five stamps.
const wheelTints=['#dc4935','#ffc140','#158888','#ef7561','#377ca7'];
function sightArt(p,t,dark,small=false){
 const ink='#154053',gold='#ffca52',milk='#fff4ce';
 if(p===0){
  // Catch of the day, with a windsock above the striped awnings.
  line(ink,2,-14,7,-14,-46);line(milk,1,-14,7,-14,-46);
  const d=2.4*sin(t*2.2),e=3.4*sin(t*2.2-.8);
  move(-14,-41);
  poly('#e44a3b',[1,-4,11,-6+d,24,-1+d,33,-6+e,31,e,33,6+e,24,2+d,11,6+d,1,4],milk,1.25);
  poly('#147f95',[2,-3,11,-5+d,23,-1+d,12,d,3,1]);oval(milk,6,0,3);oval(ink,6,0,1.55);
  for(let i=0;i<3;i++)line(milk,1,11+i*3,-2+d,12+i*3,d,11+i*3,2+d);
  back();
  for(const j of [-1,1]){
   move(j*10,9-j*4);c.transform(1,-.38,0,1,0,0);
   rect('#8b492b',-10,-12,20,13);rect(ink,-9,-10,18,6);
   for(let i=-2;i<3;i++){
    const x=i*4-2,col=i%2?milk:j<0?'#df4d35':'#1d999b';
    poly(col,[x,-9,x+4,-9,x+6,-16,x+2,-16]);oval(col,x+2,-9,2,1.6);
    oval(i%2?gold:'#bbecf2',x+2,-4.6,1.8,1.2)
   }
   rect('#ffbe68',-10,-3.4,20,1.6);back()
  }
 }else if(p===1){
  // Keep the gondolas upright while their suspension points turn around the hub.
  move(0,-26);oval('#13364c50',0,29,22,5);
  line(ink,4,-16,31,0,-1,15,24);line(milk,2.6,-16,31,0,-1,15,24);
  c.beginPath();c.ellipse(0,0,21,24,-.18,0,tau);c.strokeStyle=ink;c.lineWidth=3.8;c.stroke();
  c.strokeStyle=milk;c.lineWidth=2;c.stroke();
  for(let j=0;j<10;j++){
   let a=t*.21+j*tau/10,x=21*cos(a)+.55*sin(a),y=24*sin(a)+.55*cos(a);
   line('#fdf1c3',1.35,0,0,x,y);
   if(!small)line('#ffba40',.95,x*.58,y*.58,x,y);
   if(dark>.2&&!small)shine(x,y,9,'#ffac46',dark);
   line(ink,1.2,x,y,x,y+2.6);
   oval(ink,x,y+4.2,4,3.8);oval(wheelTints[j%5],x,y+4,3.4,3.2);
   rect(dark>.35?'#fffab4':'#c6f3ff',x-2.4,y+2.3,4.8,2.3)
  }
  oval(ink,0,0,5.2);oval(gold,0,0,4);oval(milk,-.6,-.6,2.25);back()
 }else if(p===2){
  move(-13,6);
  poly('#135685',[-9,-6,-6,-40,0,-63,7,-42,10,-5,2,0],ink,1.4);
  poly('#49cdd0',[-9,-6,-6,-40,0,-63,1,-29,2,0]);
  poly('#baffea',[-6,-40,0,-63,1,-29]);poly('#f9f2ad',[0,-63,7,-42,1,-29]);
  poly('#3c8ebf',[1,-29,7,-42,9,-20,2,0]);poly('#067c90',[-9,-6,-7,-28,1,-29]);
  for(let i=0;i<3;i++)line(gold,1.7,-8,-9-i*12,1,-5-i*12,9,-9-i*12);
  const r=3+5*Math.pow(Math.max(0,sin(t*1.4)),6);
  shine(0,-61,14,'#8fdaff',.8);
  poly('#fff9cf',[0,-62-r,-1,-63,-r,-62,-1,-61,0,-62+r,1,-61,r,-62,1,-63]);back()
 }else if(p===3){
  const x=6+5*sin(t*.53),y=-67+3*sin(t*.84);
  line('#745239',1,14,4,x+2,y+22);move(x,y);
  line(ink,1.2,-6,10,-3,24,4,24,6,10);rect('#8c4c28',-3.5,21,7,5);rect(gold,-4,21,8,2);
  poly('#cf4828',[-12,4,12,4,4,17,-4,17]);oval('#d9432f',0,-1,14,15);
  oval('#fff2ce',-.4,-.4,9.3,15.2);oval('#fb9132',0,0,5,15);
  poly('#fee8a4',[-14,-1,-9,3,-5,-1,0,3,5,-1,9,3,14,-1,12,5,9,7,5,3,0,7,-5,3,-9,7,-12,5]);
  oval('#fffefa9c',-6,-9,3,1.9);line(ink,1.3,-4,16,4,16);back()
 }else{
  move(-13,7);oval('#18384340',1,0,15,4);rect('#78422e',-2,-22,4,22);
  oval(ink,0,-21,11.8,12.8);
  for(let j=0;j<12;j++){
   let a=j*tau/12;
   oval(j%2?'#f69367':gold,10*cos(a),-21+11*sin(a),2.55)
  }
  oval('#155462',0,-21,9);oval(milk,0,-21,7.6);
  line(ink,1.55,4*cos(t*.025),-21+4*sin(t*.025),0,-21,6*sin(t*.3),-21-6*cos(t*.3));
  oval('#d63c20',0,-21,1.45);oval('#287259',0,0,11,2.7);
  for(let i=-2;i<=2;i++)oval(i%2?'#ff9ab9':milk,4*i,-.9+sin(i*2),1.6);
  back()
 }
}
function stampArt(node,p){
 const prev=c;
 try{
  c=node.getContext('2d');c.scale(2.3,2.3);c.translate(40,[57,60,68,83,62][p]);
  c.lineCap='round';c.lineJoin='round';
  if(p===3)c.scale(.82,.82);
  if(p===4){c.scale(1.35,1.35);c.translate(13,0)}
  if(p===2)c.translate(13,0);
  sightArt(p,1.1,0)
 }finally{c=prev}
}

function streetActivity(t,light){
 let items=[];
 const distant=compactDraw&&cam.scale<.57;
 const event=s.city?.episode,wet=m.rough||m.wx==='長雨';
 for(let a of moves){
  if(distant&&a.type==='walk'&&a.id%2)continue;
  let obj=routePosition(a,t,light);if(obj)items.push(obj)
 }
 let active=0;
 for(let i of m.connected){
  const k=s.b[i],lot=lotFor(s,i),feast=event?.i===i;
  if(k==='road'||k==='wind'||active>76)continue;
  const count=feast?7:distant?(k==='port'||k==='inn'?2:1):k==='port'?(m.sum?5:2):k==='park'?3:k==='inn'?1+Math.min(m.ship[2],4):k==='home'?Math.min(4,1+Math.floor((lot?.pop||0)/28)):s.b[i]==='boat'?3:1;
  const [x,y]=point(i);
  if(!onMap(x,y,35))continue;
  for(let j=0;j<count;j++){
   let id=i*11+j;
   let fade=clamp(1+6*((feast?.94:light.social)-rnd(id*1.342)-.22*Number(wet)),0,1);
   if(fade<.05)continue;
   let phase=t*(.56+rnd(id)*.31)+id*.85;
   let a=sin(phase)*(.33+rnd(id*2)*.64);
   let xx=24*a,yy=16-Math.abs(xx)*.535+(j%2?1.15:-1.15);
   if(Math.abs(a)>.68)yy+=2;
   items.push({x:x+xx,y:y+yy,depth:y+Math.max(6,yy),id,type:'walk',ux:cos(phase),phase:xx*.76,standing:Math.abs(cos(phase))<.25,fade});active++
  }
 }
 items.sort((a,b)=>a.depth-b.depth);
 let n=0;
 const show=item=>roadActor(item,wet,light.dark);
 for(let layer of townLayers){
  while(n<items.length&&items[n].depth<layer.depth)show(items[n++]);
  if(!onMap(layer.x,layer.y-34,68))continue;
  drawLotSprite(layer);
  const sight=m.places.atLot[layer.i];
  if(sight!==undefined){
   move(layer.x,layer.y);
   sightArt(sight,t,light.dark,distant);back()
  }
  if(!distant&&s.b[layer.i]==='park'&&rankOf(lotFor(s,layer.i))>1){
   for(let j=-2;j<=2;j++){
    let f=(t*1.27+(j+2)*.16)%1;
    oval('#eefbf4',layer.x+j*3.8*f,layer.y-6-(13-j*j)*4*f*(1-f)+6*f,.9,1.2)
   }
  }
 }
 while(n<items.length)show(items[n++]);
 for(let i of roadJobs)siteCrane(i,t);
 storefrontLife(t,light);waterfront(t);if(event&&m.connected.has(event.i))celebrate(event,t);
}
function siteCrane(i,t){
 const [x,y]=point(i);move(x+17,y);
 let h=51+Math.min(25,rankOf(lotFor(s,i))*8);
 line('#8e5a28',5,0,0,0,-h);line('#f9b52c',3.7,0,0,0,-h);
 for(let j=1;j<h-4;j+=6)line('#955629',.85,-1.8,-j,1.8,-j-3,-1.8,-j-6);
 let dx=29+9*sin(i+t*.82);line('#db881d',4,11,-h,-dx,-h-6);line('#ffe48b',1.4,11,-h-1,-dx,-h-7);
 line('#5c5352',1.1,9,-h,0,-h-10,-dx,-h-6,-dx,-h+9+sin(t*2)*7);
 box(-dx,-h+11+sin(t*2)*7,6,6,4,'#e58942','#91553e','#fed78a');box(4,-h+3,9,7,6,'#ecab39','#9d7526','#ffefb0');back()
}
function celebrate(e,t){
 let [x,y]=point(e.i);move(x,y);
 if(e.part===2)mini('kiosks',-28,-14,56,35,()=>{kiosk(-13,10,'#d45038');kiosk(12,10,'#1f938c')})
 const n=e.part===2?10:6;
 for(let j of [-1,1])line('#79533d',1,j*24,2,j*24,-22);
 for(let j=0;j<n;j++){
  let x1=(j/n-.5)*48,x2=x1+48/n,f=sin(j/n*Math.PI),v=-22+7*f+.65*sin(t*3+j*.8);
  line('#4c4030',.79,x1,v,x2,-22+7*sin((j+1)/n*Math.PI));
  if(e.part===2){oval(['#ff965b','#ffe293','#f6573d'][j%3],x1,v+2.2,2.1,3.4);oval('#fff4bd',x1,v+2.2,1.2,1.6)}
  else poly(['#fb5a31','#fff1ad','#27bcab'][j%3],[x1,v,x1+4,v+1,x1+1.5+sin(t*2+j),v+5])
 }
 back()
}

function memorial(n,out){
 if(n===8){
  if(!out){block(0,0,8,8,22,'#d55040');oval('#815338',-4,-18,3.4,4);oval('#fff2bb',-4,-18,2.7,3.2);line('#4f4a38',.7,-4,-20,-4,-18,-2.6,-17)}
  else {block(0,0,13,11,9,'#e49f36');arcade(1,0,3,'#bd4d39')}
 }else if(n===9){
  if(!out){
   for(let j of [-1,1])box(j*10,0,3,3,13,'#89ded8','#378197','#e5e2ae');
   for(let j=0;j<12;j++){let a=j*Math.PI/12,b=a+Math.PI/12;line(['#34b5cd','#f2914a','#ffe597'][j%3],3,10*cos(a),-13-8*sin(a),10*cos(b),-13-8*sin(b))}
  }else{for(let j=-1;j<2;j++){streetPole(j*9,4*j);oval('#ffe197',j*9+4,4*j-13,2.6)}}
 }else if(!out){tree(4,0,21);tree(-6,1,14);line('#fff6de',1.3,-10,-18,-6,-15,-2,-18)}
 else {block(2,-2,14,10,11,'#34888b',1);flag(1,-15,10)}
}
function waterfront(t){
 let port=m.ports[0];if(port==null)return;
 let [x,y]=point(port);
 for(let [n,out] of Object.entries(s.city?.landmarks||{})){
  let start=+n-9;move(x+start*23,y+13-Math.abs(start)*8,.8);memorial(+n,out);back()
 }
}

// sunlight
// One visual day takes 80 seconds. The economy is controlled only by the existing clock.
let sunStart=null,lastLight=null,nightPin=false,wideView=false,sceneryTime=0;
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function sunPosition(t){
 if(night&&nightPin&&performance.now()>=nightPin){nightPin=false;night=false;quick()}
 const h=night&&tool==='see'&&!planLine?21.3:!motion?11:((t-sunStart)*.3+7.6+24000)%24;
 const dark=clamp(1-ease((h-4.6)/3)+ease((h-16.7)/3.9),0,1);
 const dawn=Math.exp(-Math.pow((h-6.35)/1.43,2)),sunset=Math.exp(-Math.pow((h-17.9)/1.4,2));
 const rush=.27+.72*(Math.exp(-Math.pow((h-8.3)/2.1,2))+Math.exp(-Math.pow((h-17.4)/2.3,2)));
 let social=clamp((.86+.14*sin(h*1.26))*(1-dark*.57),.26,1);
 return {h,dark,dawn,sunset,rush,social}
}
const timeOfDay=h=>h<5?'深夜':h<10?'朝':h<16.8?'昼':h<19.4?'夕暮れ':'夜';
function clockPaint(light){
 let stamp=timeOfDay(light.h),node=document.getElementById('sunLabel');
 if(node&&node.dataset.now!==stamp){
  node.dataset.now=stamp;
  node.innerHTML=(light.dark>.65?'<svg viewBox="0 0 24 24"><path d="M21 15A10 10 0 0 1 9 3a9.6 9.6 0 1 0 12 12" fill="#ffdb89"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="#ffd484" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="5" fill="#ffe09c"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>')+stamp
 }
}
function shine(x,y,r,gold='#ffac46',amt=1){
 const old=c.globalAlpha;c.globalAlpha*=amt;let uv=lightTexture(gold);c.drawImage(glows,uv[0],uv[1],64,64,x-r,y-r,r*2,r*2);c.globalAlpha=old
}
function coastLife(t,L){
 // Short shadows at noon stretch toward the opposite side of the island at dusk.
 let dir=clamp((12-L.h)/5.8,-1,1);
 c.save();c.globalAlpha=(1-L.dark*.87)*.24;c.beginPath();
 for(let i of m.connected){
  if(s.b[i]==='road'||s.b[i]==='park')continue;
  let [x,y]=point(i),o=lotFor(s,i),h=(s.b[i]==='wind'?38:rankOf(o)===3||o?.form===2?52:22),u=h*dir*.98,v=6+h*.12;
  if(!onMap(x,y,83))continue;
  c.moveTo(x-11,y-4);c.lineTo(x+11,y-4);c.lineTo(x+u+11,y+v-3);c.lineTo(x+u+2,y+v+3);c.lineTo(x+u-10,y+v);c.closePath()
 }
 c.fillStyle='#103342';c.fill();
 c.restore();
 if(!m.rough){
  c.save();c.globalAlpha=.55;
  c.beginPath();for(let j=0;j<94;j+=compactDraw?2:1){
   let x=500*sin(j*72+1.2)+sin(.4*t+j)*4,y=(j%2?1:-1)*(233+68*rnd(j*93));
   if(isLand(tileAt(x,y)))continue;
   let span=3+9*(.5+.5*sin(t*2+j));
   c.moveTo(x-span,y);c.lineTo(x+span,y-.45)
  }c.lineWidth=1.25;c.strokeStyle=L.sunset>.4?'#ffd69ca9':'#c9fff4a1';c.stroke()
  c.restore()
 }
 const waves=s.eco<60?'#966f53':'#e4ffdf',rough=m.rough;
 if(s.eco<70){
  c.save();c.globalAlpha=(70-s.eco)/125;
  for(let i of land)if(coast(i)){
   for(let j of adj(i))if(!isLand(j)){
    let [x,y]=point(j);oval('#94905e',x,y+4,52+sin(i+t)*5,23+cos(i+t)*3)
   }
  }c.restore()
 }
 surf(t,rough,waves);
 for(let [i,x,y,dx,dy] of shoreBoats){
  let phase=t*.62+i;
  const offshore=m.rough?0:3*(1+sin(phase*.4));
  x+=dx*.028*offshore;y+=dy*.027*offshore;
  move(x,y+sin(phase*2)*.75,.78);
  c.rotate(-Math.atan(dy/dx)+sin(phase)*.04);
  if(dx<0)c.scale(-1,1);
  mini('trawler',-19,-23,40,32,()=>{
  oval('#16516999',1,3,18,4.6);poly('#f9efc9',[-16,-4,18,-3,12,2,4,4,-14,3]);line('#b44633',1.8,-15,1,8,2,13,0);
  poly('#76b1b2',[-15,-4,9,-6,18,-3,4,0,-15,-1]);rect('#fff4df',-5,-9,12,7);rect('#2d596c',-4,-8,9,3);rect('#d46644',-7,-10,15,2);
  line('#eaddaf',.8,-2,-10,-2,-20,5,-11);oval('#ffc75e',-2,-20,1.2)
  });
  if(L.dark>.25)shine(4,-6,8,'#ffbe5e',L.dark);
  back()
 }
}
function passingClouds(t,L){
 if(m.rough||m.wx==='長雨'||L.dark>.72)return;
 c.save();c.globalAlpha=.17*(1-L.dark);
 for(let j=0;j<4;j++){
  let x=((t*7.5+531*j)%2070)-1035,y=sin(j*731.5)*228+cos(t*.027+j)*60;
  move(x,y);c.scale(1,.54);
  let g=c.createRadialGradient(0,0,30,0,0,188);
  g.addColorStop(0,'#0d4051');g.addColorStop(1,'#0d405100');oval(g,0,0,187);back()
 }
 c.restore()
}
// At island scale, reuse the streetlights and lit windows. Beacons, waves
// and reflections still move on every frame. Rebuild after a new road or shop.
let lampSheet=null,lampStamp='',lampTime=0,lampModel=null;
function softLights(t,L){
 const stamp=stageStamp+(L.h<5?'late':'evening');
 if(!lampSheet||stamp!==lampStamp||t<lampTime||t-lampTime>=2||lampModel!==m){
  lampTime=t;lampStamp=stamp;lampModel=m;
  if(!lampSheet){lampSheet=document.createElement('canvas');lampSheet.width=1180;lampSheet.height=748}
  const prev=c;
  try{
   c=lampSheet.getContext('2d');c.setTransform(1,0,0,1,590,374);c.clearRect(-590,-374,1180,748);
   c.globalCompositeOperation='lighter';c.lineCap='round';
   lightDistricts(t,L,true)
  }finally{c=prev}
 }
 c.drawImage(lampSheet,-590,-374);
 for(const i of m.a.wind)if(m.connected.has(i)){let [x,y]=point(i);shine(x+2,y-32,6,'#ff372a',.6+.4*sin(2*t))}
 for(const i of m.ports)if(m.connected.has(i)){let [x,y]=point(i);shine(x+11,y-42,7,'#ff6348',.7+.28*sin(2*t));shine(x+29,y-43,6,'#ffe09f')}
 for(const [x,y,h,i] of cityWindows)if(h>=48&&m.connected.has(i))shine(x+1,y-h-20,5,'#ff6444',.3+.7*Math.abs(sin(t*2)))
}
function lightDistricts(t,L,all){
 for(let [x,y,i] of streetLamps)if(m.connected.has(i)&&(all||onMap(x,y)))shine(x,y,12,'#ffb34a',.72);
 for(let i of m.connected){
  let [x,y]=point(i),k=s.b[i];if(!all&&!onMap(x,y,64))continue;
  if(k==='road'){
   if(m.transit.load[i]||i%3===1)line('#ffdf9055',.85,x-5,y-3,x+5,y+3);continue
  }
  if(k==='wind'){if(!all)shine(x+2,y-32,6,'#ff372a',.6+.4*sin(2*t));continue}
  if(k==='park'){shine(x,y,14,'#4aeddf');continue}
  if(k==='mine')continue;
  shine(x,y-6,18,k==='lab'?'#8fdaff':'#ff9d42',.64);
  for(let u=0;u<4;u++){
   let amount=.42+.42*sin(i*u+u+t*.32);
   if(amount<.14)continue;
   rect('#ffcd76',x-9+u*4.5,y-8+u*1.49,2.5,2.5)
  }
  if(!all&&k==='port'){
   shine(x+11,y-42,7,'#ff6348',.7+.28*sin(2*t));shine(x+29,y-43,6,'#ffe09f');
  }
 }
 for(let [x,y,h,i] of cityWindows){
  if(!m.connected.has(i)||(!all&&!onMap(x,y,100)))continue;
  for(let side of [-1,1])for(let z=5;z<h-2;z+=6){
   for(let u=2;u<14;u+=4.4){
    if(rnd(i*301+u*71+z*2+side)<(L.h<5?.58:.24))continue;
    line(side===1?'#ffb866':'#fee8a6',2.25,x+side*u,y-z-u*.54,x+side*(u+2.6),y-z-u*.54-1.35)
   }
  }
  if(!all&&h>=48)shine(x+1,y-h-20,5,'#ff6444',.3+.7*Math.abs(sin(t*2)))
 }
}
function dusk(t,L){
 passingClouds(t,L);
 let daylight=L.sunset+L.dawn,shade=L.dark;
 if(daylight>.008){
  c.save();c.globalCompositeOperation='multiply';c.globalAlpha=daylight*.59;
  rect(grad(-470,-290,450,340,L.sunset>.3?'#ffa879':'#ffccad','#ffe0a6','#c587bd'),-2800,-1800,5600,3600);c.restore()
 }
 if(shade<.01)return;
 c.save();
 c.globalAlpha=shade*((tool!=='see'||hotSite)?.57:cam.scale<.55?.86:1)*(1-daylight*.45);
 rect(grad(-450,-390,285,390,'#1a1a50d6','#132661b6','#093754b0','#042041c4'),-2500,-1900,5000,3800);
 c.globalAlpha=shade;c.globalCompositeOperation=compactDraw?'lighter':'screen';
 if(compactDraw&&cam.scale<.86)softLights(t,L);
 else lightDistricts(t,L,false);
 for(let [i,x,y] of shoreBoats){
  for(let j=0;j<10;j++){
   const a=sin(3*j+t*1.7+i)*4,b=sin(j+t*2)*1.5;
   c.globalAlpha=shade*(.64-.055*j);line('#ffb659',1.45,x-7+a,y+7+3*j+b,x+7+a,y+6+3*j+b)
  }
  c.globalAlpha=shade;shine(x,y-3,13)
 }
 for(let [x,y] of [[1380*((t*.018+.45)%1)-690,303-35*cos(((t*.018+.45)%1)*tau)],[690-1380*((t*.014+.61)%1),-322+28*cos(((t*.014+.61)%1)*tau)]]){
  y=channelY(x,y,y<0);shine(x-15,y-11,14);shine(x+8,y-11,9)
 }
 for(let l of m.transit.active)for(let i of l.path.slice(1,-1)){let [x,y]=point(i);shine(x,y-12,5.8,'#b8e9ff',.9)}
 let e=s.city?.episode;
 if(e&&e.part===2){
  let [x,y]=point(e.i);for(let j=0;j<10;j++)shine(x+j*4.8-24,y-20+7*sin(Math.PI*j/10),10,j%2?'#ff7f39':'#fbe39f')
 }
 c.restore()
}

// scenes
// 港町の風景と路線の表示
function coach(x,y,k=1,color='#c05032',engine=false){
 move(x,y,k);
 oval('#12353e59',0,4,16,2.4);
 for(let u of [-9,9]){oval('#143044',u,3,2.8);oval('#b8bfa8',u,3,1.15)}
 poly('#fff2cf',[-15,2,-15,-10,-12,-13,10,-13,14,-10,16,-4,16,1,12,3,-13,3]);
 rect(color,-15,-3,30,4);rect('#254758',-15,2,30,1.4);
 for(let i=-12;i<11;i+=6)rect('#224451',i,-9,4.6,5);
 rect('#5c7b82',-11,-8,3.4,1.9);
 if(engine){poly('#284653',[9,-10,13,-10,15,-5,9,-5]);oval('#fff4a7',14,0,1.4);line('#57757c',.8,-6,-13,-2,-17,4,-13)}
 line('#fffbe6',1,-11,-12,9,-12);back()
}
function councilHall(x,y,k,kind=0){
 move(x,y,k);oval('#31533c4a',4,2,59,10);
 for(let side of [-1,1]){
  move(0,0);c.scale(side,1);rect('#bead8a',20,-32,28,32);rect('#f0dda8',20,-32,24,31);
  poly('#377c77',[18,-31,20,-41,40,-41,49,-31]);rect('#efbd69',22,-33,27,2);
  for(let j=27;j<44;j+=7){rect('#576e66',j,-26,4,8);rect('#395154',j,-14,4,10)}
  back()
 }
 rect('#f5e4b8',-18,-52,36,18);
 for(let j=-16;j<=16;j+=6)rect('#365c6b',j,-50,3,10);
 c.fillStyle=grad(-19,-40,18,-40,'#9bcba1','#499889','#195b64');c.beginPath();c.arc(0,-52,18,Math.PI,2*Math.PI);c.fill();
 for(let j=-2;j<3;j++)line('#1756628c',.7,j*5.8,-52,j*4,-63,j*1.9,-69);
 rect('#fbe5ad',-20,-53,40,3);rect('#163c4b',-3,-74,6,5);oval('#e3b34f',0,-76,2.9);flag(0,-77,15,'#ed6b41');
 rect('#d4bd90',-24,-32,48,33);
 for(let j=-20;j<22;j+=8){rect('#395869',j,-29,6,26);rect('#ffefc7',j-3,-29,4,27);rect('#e6c990',j-4,-31,6,3)}
 poly('#ffe9be',[-29,-30,0,-46,29,-30]);poly('#c58c55',[-21,-32,0,-43,21,-32]);oval('#ffe9bc',0,-37,3.5);
 for(let j=0;j<4;j++)rect(j%2?'#b6a07e':'#ffe2b2',-24-j*2,j*2-4,48+j*4,2);
 back()
}
function lightHouse(x,y,k){
 move(x,y,k);poly('#fff0cd',[-8,2,-5,-33,5,-33,8,2]);poly('#af462f',[-7,-8,-6,-16,6,-16,7,-8]);
 rect('#233f4d',-8,-35,16,4);rect('#ffcf5f',-5,-43,10,8);poly('#ce4e2e',[-8,-43,0,-51,8,-43]);
 line('#fff3d0',1.4,-4,-42,-4,-35);back()
}
function panorama(n){
 const cn=document.createElement('canvas');cn.width=900;cn.height=480;let prior=c;c=cn.getContext('2d');c.scale(2,2);c.lineCap='round';c.lineJoin='round';
 let sky=[[],['#58bad2','#ffefbb'],['#369bbf','#c8efe4'],['#d78061','#ffd790']][n];
 rect(grad(0,0,0,164,...sky),0,0,450,240);
 oval('#fff5ce',n===3?120:335,n===2?61:79,32);
 for(let j=0;j<11;j++){
  let x=rnd(n*717+j)*450,y=13+rnd(21*j+11)*89;
  for(let a of [-1,0,1])oval('#fffee99e',x+19*a,y-4+Math.abs(a)*3,20,8-Math.abs(a)*3)
 }
 for(let l=0;l<3;l++){
  let row=[-10,160];for(let i=-1;i<49;i++)row.push(i*10,102+16*l+sin(i*.5+l*3+n)*10+sin(i*.23+l)*17+(rnd(i*16+l)-.5)*7);
  poly((n===3?['#da9571','#b06d5b','#656259']:['#88bdb4','#478f8a','#2c7268'])[l],row.concat([475,175,-10,175]))
 }
 rect(grad(0,146,0,243,n===3?'#f5b077':'#74d2cf','#0e7991','#074b65'),0,146,450,110);
 for(let i=0;i<130;i++){
  let x=rnd(i*5+2)*450,y=146+rnd(i*17+13)*95;
  line(Math.abs(x-(n===3?120:332))<29?'#ffed9fba':'#d5ffee4a',1.4,x,y,x+4+rnd(i)*20,y)
 }
 if(n===1){
  for(let j=0;j<8;j++)tree(28+j*13,133,rnd(j+5)*37+20,1);
  for(let j=0;j<5;j++)block(25+j*22,147,16,14,13+j%2*12,'#e57c3f');
  lightHouse(167,149,.79);ferry(296,198,9,.45);
  move(-5,197);c.rotate(-.15);
  for(let x=0;x<510;x+=82){
   poly('#3d5d62',[x,-2,x+9,9,x+20,23,x+22,90,x+36,90,x+37,23,x+49,10,x+65,-1]);
   rect('#dfc399',x+24,13,8,78);
   poly('#d7ae7d',[x,-3,x+21,10,x+24,21,x+34,21,x+42,9,x+65,-2])
  }
  rect('#234451',0,-12,500,15);rect('#eabf85',0,-11,500,5);rect('#f7e6c6',0,-13,500,2);
  for(let j=0;j<4;j++)coach(44+j*81,-23,2.44,'#de5936',j===3);
  back();for(let x of [11,409,438])tree(x,250,x===438?88:62,1)
 }else if(n===2){
  for(let j=0;j<3;j++){
   move(270+60*j,150,1.3);line('#8e4a30',6,0,0,0,-54,-27,-19,3,-19);line('#f7a53a',3,0,0,0,-54,17,-26,-47,-42);line('#ad572b',1.6,1,-55,-48,-42,-48,-27);back()
  }
  for(let i=0;i<5;i++)box(290+i*35,154,28,19,11,'#da7648','#914434',['#ffbb60','#ebe3b4'][i%2]);
  ferry(190,194,5,2.5,true);
  for(let j=0;j<3;j++)palm(435-j*15,250,2.4+j*.6)
 }else{
  poly('#58804d',[0,174,68,164,145,152,450,164,450,248,0,248]);
  for(let i=0;i<12;i++)tree(i*42,173,rnd(i)*55+25,i%3?1:0);
  councilHall(252,189,1.92);poly('#edc38b',[210,196,295,196,363,250,141,250]);
  for(let j=-2;j<=2;j++)line('#bd9361',.7,255+j*20,198,255+j*47,249);
  for(let j of [19,57,98,138,368,396,430])tree(j,231,48+rnd(j)*58,j%2?1:2)
 }
 for(let i=0;i<7;i++){let x=39+42*i,y=18+rnd(i*41)*61;line('#174452b4',1.6,x-7,y-2,x-4,y-3,x,y,x+4,y-4,x+7,y-4)}
 let shade=grad(0,192,0,240,'#0b364400','#0b36444c');rect(shade,0,190,450,50);
 // Subtle printed-paper grain.
 for(let i=0;i<2400;i++)rect(i%2?'#0a2d3b0d':'#fff3d91a',rnd(i*4)*450,rnd(i*7)*240,1,1);
 c=prior;return cn
}
const railPaths=new WeakMap();
function curveFor(l){
 if(!railPaths.has(l))railPaths.set(l,smoothPath(l.path,true));
 return railPaths.get(l)
}
function trackShape(l,preview,t){
 let points=l.path.map(point);
 if(!preview){
  for(let i=1;i<points.length-1;i++){
   let [x,y]=points[i];line('#42595b',6,x,y+1,x,y-9);line('#c8c3a2',3.2,x-1,y+1,x-1,y-9)
  }
 }
 let d=curveFor(l).flatMap(({x,y})=>[x,y-10]);
 let col=inks[l.k];
 if(preview){line('#ffe47a88',14,...d);c.setLineDash([10,6]);c.lineDashOffset=-t*12;line('#fff7c5',4,...d);c.setLineDash([]);c.lineDashOffset=0}
 else{
  line('#112f3ee6',12,...d);line('#e8c69c',8,...d);line('#455969',5,...d);line('#c7c1ab',1.6,...d);
 }
 for(let [x,y] of [points[0],points.at(-1)]){
  oval('#052c37a1',x,y-8,10,6);oval('#fffad8',x,y-11,9,6);oval(preview?'#df7c2a':col,x,y-11,6,4);
 }
}
function trainRunning(l,t,idx){
 const q=curveFor(l),length=q.at(-1).dist,num=length>118?3:2,span=17.1;
 let duration=length/64+1.95,phase=(t+idx*3.1)%(duration*2),f=clamp((phase%duration-.64)/(duration-1.28),0,1);
 const dir=phase<duration?1:-1;
 f=.6*f+.4*ease(f);if(dir<0)f=1-f;
 function sample(d){
  d=clamp(d,0,length);let j=1;
  while(j<q.length-1&&q[j].dist<d)j++;
  const a=q[j-1],b=q[j],u=(d-a.dist)/(b.dist-a.dist||1);
  return [a.x+u*(b.x-a.x),a.y+u*(b.y-a.y)]
 }
 for(let i=0;i<num;i++){
  let d=f*(length-span*(num-1))+i*span;
  let [x,y]=sample(d),[a,b]=sample(d-6),[u,v]=sample(d+6);
  move(x,y-14,.53);c.rotate(Math.atan((v-b)/(u-a||.001)));if((u-a)*dir<0)c.scale(-1,1);
  const engine=i===(dir>0?num-1:0);
  mini('rail'+l.k+engine,-22,-27,44,38,()=>coach(0,0,1,inks[l.k],engine));back()
 }
}
// Bound total track-cache memory even after many line changes or undos.
const railMiniatures=new Map();
function drawRail(l,t){
 if(cam.scale>.87){trackShape(l,false,t);return}
 const key=l.k+'/'+l.path.join('.');
 let tile=railMiniatures.get(key);
 if(!tile){
  const pts=l.path.map(point),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs)-16,y=Math.min(...ys)-27;
  const w=Math.max(...xs)-x+16,h=Math.max(...ys)-y+10;
  if(w*h>180000){trackShape(l,false,t);return}
  const img=buildSurface(w,h,()=>{c.translate(-x,-y);trackShape(l,false,t)},1);
  tile={img,x,y};
  if(railMiniatures.size>=4)railMiniatures.delete(railMiniatures.keys().next().value);
  railMiniatures.set(key,tile)
 }
 c.drawImage(tile.img,tile.x,tile.y)
}
function newArt(t){
 let traffic=m.transit;
 if(m.has&&!wideView&&tool==='see'&&(!planLine||planLine.i==null)){
  for(let i of traffic.busy){
   let [x,y]=point(i);move(x,y);poly('#ff633427',diamond,'#ff9d618a',1.3);back()
  }
 }
 for(let l of traffic.active)drawRail(l,t);
 traffic.active.forEach((l,i)=>trainRunning(l,traffic.served[l.i]?t:0,traffic.served[l.i]?i:0));
 if(planLine){trackShape(planLine,true,t);let [x,y]=point(planLine.i);label(x,y-36,lineNames[planLine.k],'#773c28')}
 const port=m.ports[0];
 if(port!==undefined){
  let [x,y]=point(port);
  move(x,y);
  if(s.ways.built.includes(0))mini('dock',-12,-22,72,58,()=>{move(8,12,.72);for(let h=0;h<4;h++)box(h*8,5+h*4,10,15,4,'#b48954','#654a2e','#ddac73');flag(25,15,31);back()})
  if(s.ways.built.includes(1))mini('tower',-32,-42,19,50,()=>lightHouse(-23,4,.82));
  if(s.ways.built.includes(2))mini('hall',-3,-55,53,60,()=>councilHall(22,-5,.5));
  back()
 }
 harbourColours(t);
 if(s.ways.seaTrip){let x=((t*.036+.62)%1)*1510-755;ferry(x,channelY(x,318-17*sin(t*.32)),t,.92,true)}
}

function nautical(w){
 let ctx=c,cn=document.createElement('canvas');cn.width=1020;cn.height=420;c=cn.getContext('2d');c.scale(2,2);
 rect(grad(0,0,440,200,'#116676','#208e9d','#166879'),0,0,510,210);
 for(let j=0;j<=18;j++){line('#bbebe328',.75,j*31,0,j*31,210);line('#bbebe328',.75,0,j*31,510,j*31)}
 for(let j=0;j<132;j++){let x=rnd(j*7)*505,y=rnd(j*13)*201;line('#abeee966',1,x,y,x+5,y-.6)}
 let ports=[[85,72],[403,73],[252,36]];
 ports.forEach(([x,y],k)=>{
  let on=w.service===k;let col=on?'#ffd77d':'#d6f8ecb8';
  c.setLineDash(on?[9,3]:[3,5]);c.strokeStyle=col;c.lineWidth=on?3:1.7;c.beginPath();c.moveTo(251,163);c.quadraticCurveTo(x,155,x,y);c.stroke();c.setLineDash([]);
  oval('#71cabc',x,y,54,20);oval('#f9d598',x,y-1,43,16);oval('#91bc5d',x,y-5,36,14);
  if(k===0){buildingAt(x-5,y-5,'boat');palm(x+24,y-5,.86)}else if(k===1){peak(x-7,y-7,32,20,76);lightHouse(x+15,y,.63)}else{lightHouse(x,y-2,.6);tree(x-15,y,17)}

 });
 oval('#76cfbe',251,166,70,23);oval('#d4d383',251,166,60,21);buildingAt(247,167,'port');buildingAt(281,163,'home');tree(214,168,21);word('ミラ島',251,196,14,'#fffde8');
 c=ctx;return cn
}
function buildingAt(x,y,k){move(x,y,.7);building(k);back()}
let night=false;
function nightLights(t){
 c.save();
 rect(grad(0,-390,0,372,'#0a113dde','#081347ac','#062853b9','#07143ecf'),-2600,-2600,5200,5200);
 const lantern=shine;
 c.globalCompositeOperation=compactDraw?'lighter':'screen';
 if(compactDraw&&cam.scale<.86)softLights(t,{h:21.3});
 else for(let i of m.connected){
  let [x,y]=point(i),k=s.b[i];
  if(k==='road'){
   if(i%2||m.transit.load[i])lantern(x-5,y-7,12,'#ffae49',.7);
   continue
  }
  if(k==='wind'){lantern(x+2,y-33,8,'#ff663f',.7+.23*sin(3*t));continue}
  if(k==='park'||k==='mine')continue;
  lantern(x-1,y-4,28,'#ffc147',.52);
  for(let h=0;h<3;h++)rect('#ffdc8c',x-10+4.3*h,y-8+2.2*h,2.4,2.6)
 }
 for(let l of m.transit.active){
  for(let i of l.path.slice(1,-1)){let [x,y]=point(i);lantern(x+1,y-12,7,'#53eeff',.72)}
 }
 const [px,py]=point(m.ports[0]);
 move(px-23,py-28);
 c.scale(1,.54);
 c.rotate(t*.72);
 for(let a of [0,1]){
  poly(grad(0,0,175,0,'#fff9aeae','#f7ef9750','#fffec400'),[0,0,185,-21,185,21]);c.rotate(Math.PI)
 }
 back();lantern(px-23,py-28,22,'#ffda7b');
 let u=(t*.018+.45)%1,v=(t*.014+.61)%1;
 for(let [x,y] of [[1380*u-690,303-35*cos(u*tau)],[690-1380*v,-322+28*cos(v*tau)]]){
  y=channelY(x,y,y<0);
  lantern(x-17,y-14,18,'#ffc355');lantern(x+12,y-14,13,'#ffb93d');
  for(let a=0;a<7;a++)line('#ffcc8088',1.9,x-10+4*sin(t+a),y+14+a*3,x+6+6*cos(a+t),y+14+a*3)
 }
 for(let j=0;j<180;j+=compactDraw?2:1){
  let x=1700*rnd(j+308)-850,y=1100*rnd(j+783)-550;
  if(!onMap(x,y,4)||x*x/300000+y*y/85000<1)continue;
  oval('#a3e6ffa1',x,y,.48+(.48+.48*sin(t*1.2+j)),.86);
 }
 c.restore();festivalSky(t)
}
function festivalSky(t){
 const lantern=shine;
 for(let h=0;h<14;h++){
  let a=t*.059+h*tau/14,rr=1+.067*sin(3*a+h);
  let x=566*rr*cos(a),y=298*rr*sin(a)+sin(t*1.9+h);if(!onMap(x,y,46))continue;
  move(x,y,.94);
  c.rotate(.08*cos(a)+.035*sin(t*1.4+h));
  if(sin(a)<0)c.scale(-1,1);
  for(let j=0;j<5;j+=compactDraw?2:1)line('#ffbe5a88',1.6,-7+4*sin(t*2+j+h),5+j*3,5+3*cos(t*2-j+h),5+j*3);
  mini('lantern'+(h%3===0),-24,-31,48,39,()=>{
  line('#c1f4ff91',1.2,-21,3,-11,4,13,3,19,1);
  poly('#181838',[-19,-5,-13,2,11,3,20,-6]);
  line('#ed8841',1.6,-15,-2,11,-1,17,-4);
  line('#ffe5a6',1.8,-18,-5,12,-5,19,-7);
  line('#eec9a0',1.1,-2,-4,-2,-27);
  poly('#fcedc7',[-4,-25,-5,-9,-16,-9]);poly('#f1944a',[-3,-26,-4,-22,-10,-26]);
  poly('#ffd588', [0,-21,1,-10,12,-10]);
  for(let k of [-1,0,1]){rect('#ffd79c',k*8-2,-10,3,5);lantern(k*8,-9,13,h%3===0?'#ff7352':'#ffbb36',cam.scale>.87?.86+.1*sin(t*2+h*3+k):.86)}
  })
  back()
 }
 for(let j=0;j<3;j++){
  let phase=(t*.22+j*.37+.16)%1;if(phase>.79)continue;
  let x=[-264,231,18][j],y=[-125,-66,-212][j];
  let col=['#ffd47d','#66faf3','#ffa67c'][j];
  c.save();c.globalCompositeOperation=compactDraw?'lighter':'screen';
  if(phase<.12){
   let h=1-phase/.12;
   line(col,1.6,x,y+103*h*h,x+1,y+103*h*h+16);lantern(x,y+103*h*h,8,col);
  }else{
   let span=(phase-.12)/.67,fade=clamp(1.41-span*1.45,0,1);
   const streak=new Path2D(),tips=new Path2D();
   c.globalAlpha*=fade*.9;for(let p=0;p<56;p+=compactDraw&&cam.scale<.65?2:1){
    let ang=p/56*tau,sz=(1-Math.exp(-span*4))*(p%3?98:58)*(.8+.2*rnd(p+j*19)),a=cos(ang)*sz,b=sin(ang)*sz*1.05;
    let g=span*span*78;
    streak.moveTo(x+a*.81,y+b*.81+g*.71);streak.lineTo(x+a,y+b+g);
    tips.moveTo(x+a+2,y+b+g);tips.arc(x+a,y+b+g,2,0,tau)
   }
   c.strokeStyle=col;c.lineWidth=2.1;c.stroke(streak);c.fillStyle='#fff3cb';c.fill(tips);
  }
  c.restore()
 }
}

// atoll-art
// Shared artwork for the offshore chart, the island and the fleet collection.
const reefAssets=new Map(),reefWater=[[-392,-235],[0,-335],[392,-238],[411,267],[13,344],[-384,255]];
const chartWater=[[82,85],[240,54],[398,85],[398,197],[240,223],[82,197]];
const shipPaint=['#e56532','#3265ab','#0c9478','#a64035','#cb812c','#6551b1'];
function reefSprite(k){
 if(!reefAssets.has(k)){
  const pic=buildSurface(110,100,()=>{
   c.translate(55,69);
   oval('#09557266',0,6,49,20);
   oval('#52d8cd',0,3,46,19);oval('#bef8dc',0,4,42,18);
   if(k<0){
    oval('#fcdf99',1,1,27,10);oval('#fff4bb',-1,-1,21,9);
    stone(-18,-3,.72);palm(8,-3,.8);return
   }
   for(let j=0;j<12;j++)oval('#07898d88',cos(j*2.4)*43,sin(j*2.4)*15,2+j%4,1.3);
   if(k===0){
    oval('#fff0bb',-4,0,36,14);oval('#56ad60',0,-4,29,11);
    box(3,18,26,32,3,'#9f5937','#843f2a','#e8b878');
    for(let j=0;j<6;j++)line('#965421',.55,3+j*4.8,15-j*2.6,-20+j*4.8,2-j*2.6);
    block(3,0,19,18,19,'#ea6e38',0);block(-14,6,12,11,9,'#fc9140',0);
    box(9,12,10,16,2,'#fff9e6','#bbd1d8','#42c8d3');line('#fdf8c4',1.5,1,5,10,10,25,2);
    palm(-26,-3,1);palm(22,-3,.82);flag(15,0,21,'#ea623a')
   }else if(k===1){
    for(const [x,y,r] of [[-16,5,19],[16,5,18],[1,-8,20]]){
     oval('#fef5cc',x,y,r,r*.52);oval('#26bec2',x,y,r-2,r*.47);
     for(let j=0;j<9;j++){
      const u=x+cos(2.2*j)*r*.66,v=y+sin(2.2*j)*r*.26;
      oval(['#ff8367','#ffbea1','#fa606c','#ffe58a'][j%4],u,v,2.8,1.8)
     }
    }
    const g=grad(-16,-29,15,-5,'#f0fdd2','#a4e6cf','#0d9198','#114662');
    c.beginPath();c.arc(0,-8,16,Math.PI,tau);c.ellipse(0,-8,16,6,0,0,Math.PI);c.fillStyle=g;c.fill();
    for(let j of [7,16]){c.beginPath();c.ellipse(0,-8,j,16,0,Math.PI,tau);c.lineWidth=1.5;c.strokeStyle='#fff1cd';c.stroke()}
    line('#f3f5d4',1.3,-15,-8,0,-3,15,-8);palm(-26,-2,.72);palm(22,5,.64);
    box(0,18,4,16,2,'#875a38','#583624','#dea761')
   }else if(k===2){
    box(0,19,34,34,7,'#d0e6d4','#266285','#659297');
    for(let j of [-1,1]){
     move(18*j,-1);box(0,8,11,11,9,'#dbe7d8','#165873','#ffbf41');
     oval('#28526a',0,-12,11,10);oval('#a4c5be',0,-12,8.7,8);
     for(let n=0;n<6;n++){let a=n*tau/6;line('#e7fff2',2,0,-12,cos(a)*7,-12+sin(a)*7)}
     oval('#f79728',0,-12,3);back()
    }
    block(1,-6,10,8,15,'#023455',2);rect('#fac43f',-1,-44,3,24);rect('#ffedd5',-1,-39,3,4);oval('#dc521e',0,-44,3);
    line('#ffcf55',1.6,-26,5,0,17,26,5)
   }else{
    box(1,19,34,33,6,'#cb9c67','#755643','#f5d894');
    for(let x of [-14,8]){rect('#893d36',x-3,-38,7,30);rect('#fbecbd',x-3,-34,7,5);oval('#ffb769',x+.5,-38,4,2)}
    block(-7,6,18,15,13,'#28657c',1);block(12,9,16,18,11,'#2a6c7c',1);
    for(let j=0;j<5;j++)box(1+j*5,14-j*2.7,4,4,6,'#a4ede8','#189fb3','#f6ffe3');
    line('#8f5228',3,25,3,25,-22,42,-29);line('#fdba43',2,24,3,24,-23,41,-30,24,-29,24,-22);
    line('#49434a',.8,41,-30,41,-13);rect('#e3892f',38,-15,6,4)
   }
  },2);
  reefAssets.set(k,pic)
 }
 return reefAssets.get(k)
}
function flagSprite(k){
 const key=10+k;
 if(!reefAssets.has(key))reefAssets.set(key,buildSurface(94,62,()=>{
  c.translate(46,46);let col=shipPaint[k];
  oval('#0a4d6180',-2,2,39,5);
  poly('#153954',[-36,-9,39,-11,32,-1,19,3,-29,3]);
  poly(col,[-35,-8,38,-10,33,-4,-32,-2]);
  line('#ffde86',1.6,-36,-9,18,-9,39,-12);
  if(k===0||k===5){
   for(let j=0;j<(k===5?2:1);j++){
    const x=k===0?-3:-18+22*j,h=k===0?39:30+j*7;
    line('#723b22',1.2,x,-6,x,-h);poly('#fff9dc',[x-1,-h,x-1,-12,x-19,-12]);
    poly(col,[x+1,-h+2,x+1,-12,x+17,-13]);
    line('#fdd278',2,x+2,-h+9,x+8,-h+16)
   }
   if(k===0)poly('#ffdd97',[2,-35,18,-13,28,-14])
  }else{
   for(let j=0;j<(k===4?3:2);j++){
    const left=-31+j*5,w=48-j*12,h=-16-j*7;
    rect('#fdf5d6',left,h,w,7);rect(col,left,h-1,w,2);
    for(let i=0;i<w-4;i+=5)rect('#184457',left+2+i,h+2,3,3)
   }
   if(k===1){for(let j=0;j<3;j++)rect(['#e17840','#eaca65','#4785bb'][j],6+j*8,-17,7,7)}
   if(k===2){oval('#47b9c0',16,-15,9,7);line('#fbfff7',1,15,-20,15,-14)}
   if(k===3){line('#ffce61',2,19,-11,19,-30,32,-26);line('#513524',1,31,-26,31,-15)}
   flag(-14,k===4?-29:-22,10,col)
  }
 },2));return reefAssets.get(key)
}
function reefSail(k,x,y,t,scale=1,reverse=false){
 move(x,y+1.3*sin(t*2.8),scale);if(reverse)c.scale(-1,1);
 for(let i=0;i<6;i++){
  let u=(t*22+i*6)%36,d=(i%2?1:-1)*(3+u*.16);
  line('#d2ffff8a',1.6,-28-u,d,-33-u,d+sin(u*.4))
 }
 c.rotate(sin(t*1.3)*.025);c.drawImage(flagSprite(k),-46,-46,94,62);
 const gold=s.reef?.gold[k];
 if(gold){
  line('#f6e8bd',1.25,-30,-9,-30,-28);
  const y=-25+sin(4*t)*1.4;
  poly('#ffca4c',[-30,-28,-39,y-3,-45,y,-39,y+3,-30,-21],'#fff6ad',.65);
  if(gold===63)shine(-35,-25,11,'#ffc347',.8+.2*sin(t*3))
 }
 back()
}
function reefBase(r){
 rect(grad(12,0,366,284,'#0a536c','#128dab','#42c7bb','#087492'),0,0,480,280);
 for(let j=0;j<260;j++){
  let x=rnd(j*137)*480,y=rnd(j*29+17)*280;
  line(j%2?'#77e0de61':'#b2eee73d',.55+j%3*.32,x,y,x+3+rnd(j)*14,y-.9)
 }
 for(let j=0;j<6;j++){
  let [x,y]=chartWater[j],[a,b]=chartWater[(j+1)%6];
  let match=reefPair(r.sites[j],r.sites[(j+1)%6])>=0;
  line('#074d6d55',match?7:3,x,y,a,b);
  if(!match)c.setLineDash([5,6]);line(match?'#ffd575':'#abf2edbb',match?3:1.6,x,y,a,b);c.setLineDash([])
 }
 oval('#8be2cf',240,145,48,18);oval('#fff2b4',240,143,42,15);oval('#679450',240,141,35,12);
 for(let j=0;j<9;j++)tree(211+7*j,143+4*sin(j),8+6*rnd(j),j%2);
 lightHouse(238,147,.98);
 for(let [x,y] of chartWater){
  oval('#c2ffe97c',x,y,51,19);oval('#0b73776b',x,y,42,15)
 }
}
function reefFront(t,r,sel){
 for(let j=0;j<6;j++){
  let [x,y]=chartWater[j],k=r.sites[j];
  if(k>=0)c.drawImage(reefSprite(k),x-55,y-69+1.2*sin(t*1.9+j),110,100);
  if(k===2)shine(x,y-44,7,'#ffbd52',.6+.4*sin(t*4));
  if(k===3)for(let p=0;p<3;p++){
   const a=(t*.45+p*.33)%1;
   oval('#fff6da80',x-14+8*a,y-39-18*a,1+3*a)
  }
 }
 const u=t*.23+1.8;
 if(r.flag>=0)reefSail(r.flag,240+105*cos(u),146+34*sin(u),t,.65,sin(u)>0);
 else ferry(232+103*cos(u),148+32*sin(u),t,.44,false,sin(u)>0);
 for(let j=0;j<9;j++){
  let x=(t*9+j*59)%510-15,y=32+sin(j*7.1+t*.4)*20;
  line('#faffea',1.4,x-5,y-sin(t*3+j)*2,x,y+1,x+5,y-sin(t*3+j)*2)
 }
}
function channelY(x,y,north=false){
 if(!m.reef?.count)return y;
 const offset=reefWater.reduce((best,[u,v],j)=>{
  if(s.reef.sites[j]===-1||(v<0)!==north)return best;
  const weight=1-ease((Math.abs(x-u)-66)/128);
  return Math.max(best,weight*Math.max(0,north?y-v+87:v+67-y))
 },0);
 return north?y-offset:y+offset
}
function reefTown(t,L){
 if(!m.reef?.count)return;
 for(const [j,k] of s.reef.sites.entries())if(k>=0){
  const [x,y]=reefWater[j];if(!onMap(x,y,88))continue;
  c.drawImage(reefSprite(k),x-52,y-64+sin(t*1.7+j)*1.1,104,95);
  if(L.dark>.23)shine(x,y-13,27,'#ffe695',L.dark);
  if(k===2)shine(x,y-40,7,'#ffa134',.8+.2*sin(t*3))
 }

}
function pickReef(x,y){
 if(tool!=='see'||wideView||!m.reef?.count||planLine||hotSite)return false;
 const [a,b]=toWorld(x,y);
 if(plots.includes(tileAt(a,b)))return false;
 let i=reefWater.findIndex(([u,v],j)=>s.reef.sites[j]>=0&&Math.hypot(u-a,v-13-b)<Math.max(42,16/cam.scale));
 if(i<0)return false;reefPanel(i);return true
}
