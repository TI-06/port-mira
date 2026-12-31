"use strict";
// Temp contexts only. No access to a player's saved game.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = new URL("/tideways/",process.argv[2] || "http://127.0.0.1:8827/").href;
(async () => {
 const exe=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
 const browser=await chromium.launch(exe ? {executablePath:exe} : {});
 try {
  const sizes=[[390,844],[1366,768],[320,568],[844,390]];
  for(const [width,height] of sizes){
   const mobile=width<900,errors=[];
   const page=await browser.newPage({viewport:{width,height},locale:"ja-JP",isMobile:mobile,hasTouch:mobile});
   page.setDefaultTimeout(15000);
   page.on("pageerror",e=>errors.push(e.message));
   page.on("response",r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
   page.on("console",e=>{if(e.type()==="error")errors.push(e.text().slice(0,150))});
   const go=async(name,parent="#content")=>page.locator(parent+' [data-do="'+name+'"]:visible').first()[mobile?"tap":"click"]();
   const saved=()=>page.evaluate(()=>get(4));
   const snap=async name=>{
    if(process.env.MIRA_SHOTS)await page.screenshot({path:process.env.MIRA_SHOTS+"-"+width+"-"+name+".png"});
   };
   const fits=async scene=>{
    const problems=await page.evaluate(()=>{
     let bad=[];
     for(const e of document.querySelectorAll("body,header,#game,#frame,#content,#head,.refHead,.refKits,.refShip,.refCommit,.refOrder,.refRow,.refPlan")){
      if(e.clientWidth&&e.scrollWidth>e.clientWidth+2)bad.push(e.id||e.className||e.tagName);
     }
     const controls=["tools","townTab","cupTab","adviceBtn","helpBtn","lanterns"].map(id=>document.getElementById(id)).filter(e=>e.clientWidth);
     for(const [i,el] of controls.entries()){
      const a=el.getBoundingClientRect();
      for(const next of controls.slice(i+1)){
       const b=next.getBoundingClientRect();
       if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push(el.id+"/"+next.id);
      }
     }
     if(sceneTiles.size)bad.push("unused drawings");
     return bad
    });
    assert.deepEqual(problems,[],width+" "+scene+" "+problems);
   };
   await page.goto(url);
   await go("trials");await go("sample");await go("journal","#actions");await go("keepHarbour");
   const original=await saved();
   await fits("map");await go("reef","#tools");
   await fits("empty");assert.equal(await page.locator(".refPin").count(),6);
   assert(await page.evaluate(()=>document.querySelector(".refOrder").textContent.includes("宿泊客 "+m.ship[2]+" / 3組")));
   await go("reefCall:0");await fits("preview");await snap("plan");await go("reefCancel");
   assert.equal(await saved(),original);
   for(let i=0;i<2;i++){await go("reefCall:0");await go("reefCommit")}
   const built=await saved();
   assert.deepEqual(JSON.parse(built).reef.sites,[0,1,-1,-1,-1,-1]);
   assert.equal(JSON.parse(built).cash,JSON.parse(original).cash-1240);
   assert.equal(JSON.parse(built).t,JSON.parse(original).t);
   await go("reefSite:0");await go("reefMove");await go("reefSite:3");
   await fits("move");assert.equal(await saved(),built);
   await go("reefCommit");assert.deepEqual(JSON.parse(await saved()).reef.sites,[-1,1,-1,0,-1,-1]);
   await go("reefCall:0");
   assert.equal(await page.evaluate(()=>reefView.op),"move");
   await go("reefCancel");await go("reefUndo");assert.equal(await saved(),built);
   for(let i=0;i<6;i++)await go("reefNext");
   const won=await saved();
   assert.equal(JSON.parse(won).reef.flag,0);
   await fits("won");await snap("arrival");
   await go("reefFleet");await fits("fleet");await snap("fleet");
   assert.equal(await page.locator(".refSeals .stamp").count(),1);
   assert(await page.evaluate(()=>[...document.querySelectorAll(".refSeals i")].every(n=>n.offsetWidth===n.offsetHeight)));
   assert.equal(await page.locator('[data-do="reefInvite"]').count(),0);
   await go("close","#head");
   await page.reload();await go("switch:4");
   assert.equal(await saved(),won);await fits("after reload");
   const hit=await page.evaluate(()=>{
    const [u,v]=reefWater[0],r=canvas.getBoundingClientRect();
    return [r.x+cam.w/2+cam.x+u*cam.scale,r.y+cam.h/2+cam.y+(v-13)*cam.scale]
   });
   if(height>600){
    await page[mobile?"touchscreen":"mouse"][mobile?"tap":"click"](...hit);
    await page.waitForSelector("#seaRing");
    assert.equal(await page.evaluate(()=>reefView.i),0);
   }else await go("reef","#tools");
   await go("reefCall:1");await go("reefCommit");await go("reefCall:1");await go("reefCommit");
   const tradeBefore=await saved();
   await go("reefCall:1");await fits("tune");await snap("trade");
   assert.equal(await saved(),tradeBefore);
   await go("reefPriority");
   assert.equal(JSON.parse(await saved()).focus,1);
   assert(await page.evaluate(()=>m.reef.calls[1].ready));
   await go("reefUndo");assert.equal(await saved(),tradeBefore);
   await go("reefCall:1");await go("reefPriority");
   for(const [site,kit] of [[4,0],[5,3]]){
     await go("reefSite:"+site);await go("reefKit:"+kit);await go("reefCommit");
   }
   assert.equal(await page.evaluate(()=>m.reef.count),6);
   await go("reefSite:2");await fits("filled");await snap("filled");
   await go("close","#head");await snap("map");
   const beforeLite=await saved();
   await go("help","#frame");await go("lite");
   assert(await page.evaluate(()=>liteView&&compactDraw&&canvas.width===cam.w));
   await go("close","#head");
   assert.equal(await saved(),beforeLite);
   await page.reload();await go("switch:4");
   assert(await page.evaluate(()=>liteView));
   assert.equal(await saved(),beforeLite);
   await go("reef","#tools");await fits("lite");await go("close","#head");
   await go("faster","#clock");
   await page.waitForFunction(t=>s.t>t,JSON.parse(won).t);
   await go("play","#clock");
   assert.equal(await page.evaluate(()=>pace),0);
   assert.deepEqual(errors,[]);
   console.log("PASS",width,height,"preview, move, cancel, undo, 6 months, victory, reload, all sites, priority, lite, auto");
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
