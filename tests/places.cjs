"use strict";
// Run against tests/serve.cjs or a release URL. Fresh profiles use only test saves.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const root=new URL("/",process.argv[2]||"http://127.0.0.1:8827/").href;

(async()=>{
 const exe=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
 const browser=await chromium.launch(exe?{executablePath:exe}:{});
 try{
  for(const [width,height] of [[320,568],[390,844],[1366,768],[844,390],[568,320],[768,1024]]){
   const mobile=width<1000,errors=[];
   const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:"ja-JP"});
   p.on("pageerror",e=>errors.push(e.message));
   p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,130))});
   p.setDefaultTimeout(15000);
   const hit=l=>l.first()[mobile?"tap":"click"]();
   const go=(a,parent="#content")=>hit(p.locator(parent+' [data-do="'+a+'"]:visible'));
   const town=()=>hit(p.locator("#townTab")),close=()=>go("close","#head"),step=()=>go("step","#clock");
   const check=async tag=>{
    assert.deepEqual(await p.evaluate(()=>{
     const bad=[];
     if(document.documentElement.scrollWidth>innerWidth+1)bad.push("page");
     for(const e of document.querySelectorAll("#content,#head,#content .offerPort,#content .sightStamp,#content .localParty,#content .siteHint,#content .rescueDeck button,#content .pair,#townTab,#content .passBtn")){
      if(e.clientWidth&&e.scrollWidth>e.clientWidth+2)bad.push(e.id||e.className);
     }
     if(sceneTiles.size)bad.push("unclaimed art");
     return bad;
    }),[],width+" "+tag);
    if(process.env.MIRA_SHOTS)await p.screenshot({path:process.env.MIRA_SHOTS+"-"+width+"-"+tag+".png"});
   };
   await p.goto(root);await go("switch:0");await p.waitForFunction(()=>lastPaint>0);
   for(const [k,i] of [["port",129],["boat",150],["can",108],["road",130],["home",109]]){
    await go("tool:"+k,"#tray");
    if(k==="can")assert.equal(await p.evaluate(()=>gridHints.has(108)),true);
    for(let attempt=0;attempt<2;attempt++){
     const [x,y]=await p.evaluate(i=>{
      function screenPoint(){
       const a=point(i),r=canvas.getBoundingClientRect();
       return [r.x+cam.w/2+cam.x+a[0]*cam.scale,r.y+cam.h/2+cam.y+a[1]*cam.scale];
      }
      if(document.elementFromPoint(...screenPoint())!==canvas)focusTile(i);
      return screenPoint();
     },i);
     if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
     if(await p.evaluate(i=>s.b[i],i))break;
    }
    assert.equal(await p.evaluate(i=>s.b[i],i),k);
    assert.equal(await p.evaluate(()=>dlg.open),false,"map tap also opened a menu");
   }
   await go("tool:see","#tray");await town();await go("sights");await check("offers");
   await go("stamp:1");await check("clue");await go("ally:0");await check("ally");
   assert.equal(await p.evaluate(()=>s.pact.k),0);await close();
   for(let j=0;j<3;j++)await step();
   await town();await check("hosting");await go("hosting");
   assert.equal(await p.evaluate(()=>s.city.selfRun),false);await go("hosting");await close();
   for(let j=0;j<4;j++)await step();
   await town();await check("relief");
   const before=await p.evaluate(()=>[m.net,m.slots]);
   const quote=await p.locator('[data-do="rescue:0"] .teal').innerText();
   await go("rescue:0");
   const after=await p.evaluate(()=>[m.net,m.slots]);
   assert.equal(quote,"+"+after[0]+"万");assert(after[0]>before[0]);assert.equal(after[1],before[1]+3);
   assert.match(await p.evaluate(()=>risks.find(a=>a.key==="storm").brief),/塩害なし/);
   await check("storm");
   await p.reload();await go("switch:0");assert.equal(await p.evaluate(()=>s.pact.left),3);
   await step();await step();assert.equal(await p.evaluate(()=>s.city.episode.hosted),true);
   await town();await check("hosted");await go("sights");await go("stamp:0");await go("visit:0");
   await p.waitForFunction(()=>!dlg.open&&lastPaint>0);await check("market");
   await step();assert.equal(await p.evaluate(()=>s.pact.left),0);
   await go("choose","#tools");await go("switch:4");
   await town();await go("sights");await check("harbour");await go("stamp:1");await go("visit:1");
   await p.waitForFunction(()=>!dlg.open&&lastPaint>0&&document.getElementById("toast").hidden);
   await check("wheel");await town();await go("sights");await go("ally:2");await close();await step();
   await go("books","#actions");await close();
   assert.deepEqual(errors,[]);console.log("PASS",width,height,"market, clues, sister port, residents, storm, save, visit",before,after);
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
