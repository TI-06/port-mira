"use strict";
// Always use fresh browser contexts. Never read or edit a player's profile.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const Island = require("../public/town.js");
const url = process.argv[2] || "http://127.0.0.1:8827/";
const game = new URL("/tideways/", url).href;
const original = Island.start();
assert(Island.build(original, "port", Island.tile(5, 8)).ok);

(async () => {
  const exe = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  try {
    for (const [width, height] of [[320,568],[390,844],[1366,768]]) {
      const mobile = width < 800, errors = [];
      const context = await browser.newContext({
        viewport: { width, height }, locale: "ja-JP", isMobile: mobile, hasTouch: mobile,
      });
      const p = await context.newPage();
      p.setDefaultTimeout(15000);
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => { if (r.status() >= 400) errors.push(r.url()); });
      p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0,150)); });
      const hit = (selector) => p.locator(selector).first()[mobile ? "tap" : "click"]();
      const action = (name, parent = "#content") => hit(parent + ' [data-do="' + name + '"]:visible');
      const snapshot = () => p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
      const originalSave = () => p.evaluate(() => localStorage.getItem("port-mira:city-v3"));
      const fits = async () => {
        const problems = await p.evaluate(() => {
          let bad = [];
          if (document.documentElement.scrollWidth > innerWidth + 1) bad.push("body");
          for (const n of document.querySelectorAll("#content,header,.starChart,.cupTask,.regLog,.cupBtns,.startRow")) {
            if (n.clientWidth && n.scrollWidth > n.clientWidth + 2) bad.push(n.className || n.id || n.tagName);
          }
          return bad;
        });
        assert.deepEqual(problems, [], width + " overflow " + problems.join(","));
      };
      await p.goto(new URL("/harbor",url).href);
      await p.waitForFunction(() => window.miraLoaded);
      await p.evaluate((v) => localStorage.setItem("port-mira:city-v3",JSON.stringify(v)), original);
      await p.reload();
      await p.waitForFunction(() => window.miraLoaded);
      const city = await originalSave();
      assert.equal(JSON.parse(city).board[141].k, "port");
      await fits();
      await hit("#newSea");
      await p.waitForURL(game);
      await p.locator("#dlg.lobby").waitFor();
      await fits();
      const before = await snapshot();
      await action("trials");
      await action("cupSample");
      await action("enterCup:0");
      await action("cupFocus:0");
      await action("signal");
      await fits();
      const frame = () => p.evaluate(() => document.querySelector("#raceArt").toDataURL());
      const first = await frame();
      await p.waitForTimeout(420);
      assert.notEqual((await frame()) === first, true);
      for (let i = 0; i < 3; i++) {
        if (i === 1) await action("cupFocus:1");
        const expected = await p.evaluate(() => cupForecast(s, m).next);
        await action("cupNext");
        const actual = await p.evaluate(() => (s.cup.race || s.cup.history[0]).scores);
        assert.deepEqual(actual, expected);
      }
      assert.equal(await p.evaluate(() => s.cup.history[0].rank), 1);
      assert.equal(await p.locator(".regLog div").count(), 3);
      await fits();
      await action("cupBack");
      await action("choose","#tools");
      assert.equal(await snapshot(),before);
      assert(await p.locator("#dlg.lobby.boot").isVisible());
      assert.equal(await p.evaluate(() => !!showcase || playing),false);

      // A saved harbour is independent. The small phone uses the journal instead of the podium.
      const originalSlots = () => p.evaluate(() => [0,1,2,3].map(n => get(n)));
      const untouched = await originalSlots();
      if (width === 320) {
        await action("trials");
        await action("sample");
        await action("step","#clock");
        await action("journal","#actions");
      } else {
        await action("trials");
        await action("cupSample");
        await action("enterCup:0");
        await action("cupFocus:0");
        await action("signal");
        await action("cupNext");
        await action("cupFocus:1");
        await action("cupNext");
        await action("cupNext");
        assert.equal(await p.evaluate(() => s.cup.wins[0]),1);
      }
      const harbour = await p.evaluate(() => JSON.stringify(s));
      await action("keepHarbour");
      assert.equal(await p.evaluate(() => slot),4);
      assert.equal(await p.evaluate(() => get(4)),harbour);
      assert.deepEqual(await originalSlots(),untouched);
      await p.reload();
      await action("switch:4");
      assert.equal(await p.evaluate(() => JSON.stringify(s)),harbour);
      await action("step","#clock");
      const continued = await p.evaluate(() => get(4));
      assert.equal(JSON.parse(continued).t, JSON.parse(harbour).t+1);
      await action("choose","#tools");
      await action("trials");
      await action("cupSample");
      await action("close","#head");
      await action("journal","#actions");
      assert.equal(await p.locator('[data-do="keepHarbour"]').count(),0);
      await p.evaluate(() => keepHarbour());
      assert.equal(await p.evaluate(() => get(4)),continued);
      await action("close");
      await action("choose","#tools");
      await action("ports");
      await action("switch:1");
      await action("step","#clock");
      const month = await p.evaluate(() => s.t);
      assert.equal(month,25);
      await p.reload();
      await action("switch:1");
      assert.equal(await p.evaluate(() => s.t),month);
      assert.equal(await originalSave(),city);
      if (width === 390) {
        const other = await context.newPage();
        await other.goto(game);
        await other.evaluate(() => { switchTo(1); advance(); advance(); });
        await action("step","#clock");
        assert(await p.evaluate(() => protectedSlots.has(1)));
        assert.equal(await p.evaluate(() => JSON.parse(get(1)).t), month+2);
        await other.close();
        await p.evaluate(() => localStorage.setItem("mira:tideways:1:3","{bad"));
        await p.reload();
        await action("ports");
        assert(await p.locator('#content [data-do="switch:3"]').isDisabled());
        await action("choose");
        assert.equal(await p.evaluate(() => get(3)), "{bad");
      } else await action("choose","#tools");
      await hit(".toPort");
      await p.waitForFunction(() => window.miraLoaded);
      assert.deepEqual(JSON.parse(await originalSave()).board, JSON.parse(city).board);
      assert.deepEqual(errors, []);
      console.log("PASS",width,"saved port, race, preview, harbour, reload, return");
      await context.close();
    }
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
