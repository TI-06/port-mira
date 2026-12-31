"use strict";
// Use disposable contexts even against production. Only this browser's local test data is touched.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const root=new URL("/",process.argv[2]||"http://127.0.0.1:8827/").href;
const alternate=new URL("/tideways/",root).href;

(async()=>{
 const exe=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
 const browser=await chromium.launch(exe?{executablePath:exe}:{});
 try{
  for(const [width,height] of [[390,844],[320,568],[1366,768],[844,390],[568,320],[768,1024]]){
   const mobile=width<1000,errors=[];
   const ctx=await browser.newContext({viewport:{width,height},locale:"ja-JP",isMobile:mobile,hasTouch:mobile});
   const p=await ctx.newPage();
   p.setDefaultTimeout(7500);
   p.on("pageerror",e=>errors.push(e.message));
   p.on("response",r=>{if(r.status()>=400&&!r.url().endsWith("favicon.ico"))errors.push([r.status(),r.url()])});
   p.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,140))});
   const hit=loc=>loc.first()[mobile?"tap":"click"]();
   const go=(action,parent="#content")=>hit(p.locator(parent+' [data-do="'+action+'"]:visible'));
   const shot=async name=>{if(process.env.MIRA_SHOTS)await p.screenshot({path:process.env.MIRA_SHOTS+"-"+width+"-"+name+".png"})};
   const snap=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
   const raw=(i=0)=>p.evaluate(k=>get(k),i);
   const month=()=>p.evaluate(()=>s.t);
   const close=()=>go("close","#head");
   const books=()=>go("books","#actions");
   const choose=()=>go("choose","#tools");
   const step=()=>go("step","#clock");
   const checkLand=async name=>{
    // A port can be placed even if the ground never rendered. Check the visible map itself.
    await p.waitForFunction(()=>!dlg.open&&lastPaint>0);
    const greenFraction=await p.evaluate(()=>{
     const map=document.querySelector("#map");
     const pixels=map.getContext("2d").getImageData((map.width>>1)-48,(map.height>>1)-32,96,64).data;
     let green=0;
     for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+1]>pixels[i+2]+24&&pixels[i]>pixels[i+2])green++;
     }
     return green/(96*64)
    });
    assert(greenFraction>0.4,width+" "+name+" island centre green fraction "+greenFraction);
   };
   const check=async name=>{
    const problems=await p.evaluate(()=>{
     const bad=[];
     if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)bad.push("page");
     for(const el of document.querySelectorAll("header,#content,#head,#clock,#stats,#deck,#actions,#bar,.modeTile,.logSlot,.menuLinks,.bookTabs,.setSail,.opening")){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)bad.push(el.id||el.className||el.tagName);
     }
     if(!dlg.open){
      const grouped=[...document.querySelectorAll("#tools,#adviceBtn,#helpBtn,#townTab,#cupTab,#lanterns,#controls,#guide,#actions button,#deck,#clock button")].filter(el=>el.clientWidth&&getComputedStyle(el).visibility!=="hidden");
      for(const [i,el] of grouped.entries()){
       const r=el.getBoundingClientRect();
       if(r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1)bad.push("off-screen "+(el.id||el.dataset.do));
       for(const other of grouped.slice(i+1)){
        const q=other.getBoundingClientRect();
        if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)
         bad.push((el.id||el.dataset.do)+"/"+(other.id||other.dataset.do));
       }
      }
     }
     if(document.querySelector('input[type=file]'))bad.push("file picker");
     return bad
    });
    assert.deepEqual(problems,[],width+" "+name+" "+problems);
   };
   await p.goto(root);
   await p.locator("#dlg.boot.lobby").waitFor();
   assert.equal(await snap(),"[]");
   assert.match(await p.locator(".setSail").innerText(),/無人島から始める/);
   await check("start");await shot("start");
   await p.keyboard.press("Escape");
   assert(await p.locator("#dlg.boot.lobby").isVisible());
   await go("books");await go("bookTab:manual");await check("empty");await close();
   await go("ports");await check("courses");await close();
   assert.equal(await snap(),"[]");
   await go("switch:0");await check("bare");await checkLand("first");await shot("bare");
   const empty=await raw();
   await p.reload();await go("switch:0");await checkLand("resumed");
   assert.equal(await raw(),empty);
   assert.equal(await p.evaluate(()=>Object.keys(s.b).length),0);
   const point=await p.evaluate(()=>{
    const r=canvas.getBoundingClientRect();
    const coords=plots.filter(i=>!allowed("port",i,s)).map(i=>{
     let [u,v]=window.point(i);
     let x=r.x+cam.w/2+u*cam.scale,y=r.y+cam.h/2+v*cam.scale;
     return {x,y,i}
    });
    return coords.find(a=>a.y>r.top+85&&a.y<r.bottom-46&&document.elementFromPoint(a.x,a.y)===canvas)
   });
   assert(point);
   if(mobile)await p.touchscreen.tap(point.x,point.y);
   else await p.mouse.click(point.x,point.y);
   assert.equal(JSON.parse(await raw()).b[point.i],"port");
   await check("harbour");await step();await books();
   await go("writeBook:0");const mark=await raw("book:0");
   assert.equal(JSON.parse(mark).state.t,1);
   await check("manual");await shot("saves");await close();
   await step();const next=await raw();
   await books();await go("writeBook:0");await go("bookBack");
   assert.equal(await raw("book:0"),mark);
   await go("readBook:0");await go("bookBack");
   assert.equal(await raw(),next);
   await go("readBook:0");await go("confirmBook");
   assert.equal(await month(),1);
   assert.deepEqual(JSON.parse(await raw("prev:0")).state,JSON.parse(next));
   await books();await go("bookTab:auto");await go("readBook:0");await go("confirmBook");
   assert.equal(await raw(),next);
   await books();await go("writeBook:0");await go("confirmBook");
   assert.equal(JSON.parse(await raw("book:0")).state.t,2);
   await go("writeBook:1");await go("writeBook:2");await check("all slots");
   await go("bookTab:auto");await go("slots");await go("reset");await go("start:0");
   assert.equal(await month(),0);assert.equal(JSON.parse(await raw("prev:0")).state.t,2);
   await checkLand("reset");
   await p.goto(alternate);
   await go("books");await go("bookTab:manual");await go("readBook:2");await go("confirmBook");
   assert.equal(await raw(),next);
   await choose();await go("ports");await go("switch:2");await check("trade");await step();
   assert.equal(await month(),25);
   const recorded=await snap();await p.goto(root);
   assert.equal(await snap(),recorded);
   assert.match(await p.locator(".setSail").innerText(),/つづきから.*群島交易/);
   await check("continue");await shot("continue");
   await go("switch:2");await choose();await go("switch:4");await check("city");await shot("city");
   const snapshot=await snap();
   if(mobile){
    await p.setViewportSize({width:height,height:width});
    await p.waitForTimeout(150);await check("rotated");
    await go("zoomIn","#controls");await go("fit","#controls");
    await books();await check("rotated save");await close();
    await p.setViewportSize({width,height});await p.waitForTimeout(150);await check("back");
    assert.equal(await snap(),snapshot);
   }
   if(width===390){
    // One tab is confirming a restore while another tab advances the target.
    await books();await go("readBook:0");
    const second=await ctx.newPage();await second.goto(root);
    await second.evaluate(()=>{switchTo(0);advance()});
    await go("confirmBook");
    assert.equal(JSON.parse(await raw(0)).t,3);
    assert.match(await p.locator("#content").innerText(),/保存に失敗/);
    await second.close();await close();
    await p.evaluate(()=>{localStorage.setItem(key+"book:0","{broken")});
    await books();
    assert(await p.locator('[data-do="writeBook:0"]').isDisabled());
    assert.equal(await raw("book:0"),"{broken");
    await close();
   }
   assert.deepEqual(errors,[]);
   console.log("PASS",width,height,"menu, vacant island, build, automatic, 3 saves, cancel, restore, undo, reset, routes, layout");
   await ctx.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
