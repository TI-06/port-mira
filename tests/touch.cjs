"use strict";
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  path = require("path");
(async () => {
  const b = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {},
  );
  try {
    const dir = process.argv[3] || "work/touch";
    fs.mkdirSync(dir, { recursive: true });
    const p = await b.newPage({
      locale: "ja-JP",
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 1,
      viewport: { width: 390, height: 844 },
    });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.error(e);
    });
    p.setDefaultTimeout(5000);
    const wait = (ms) => p.waitForTimeout(ms),
      button = (a, sel = "") =>
        p.locator(sel + '[data-go="' + a + '"]').first(),
      tap = (a, sel) => button(a, sel).tap(),
      pick = (a) => tap(a, "#content "),
      close = () => p.locator("#close").tap();
    const state = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("port-mira:city-v3"))),
      shot = async (id) => {
        await wait(220);
        await p.screenshot({
          type: "jpeg",
          path: path.join(dir, id + ".jpg"),
          quality: 86,
        });
      };
    const target = (x, y) =>
      p.evaluate(
        ([x, y]) => {
          const [u, v] = MiraWorld.point(Island.tile(x, y)),
            r = document.querySelector("#stage").getBoundingClientRect();
          const X = r.left + (u * r.width) / 1402,
            Y = r.top + (v * r.height) / 1122;
          let top = document.elementFromPoint(X, Y);
          return [X, Y, top?.id || top?.className || "unknown"];
        },
        [x, y],
      );
    async function touch(x, y) {
      let [u, v, role] = await target(x, y);
      assert.equal(
        role,
        "stage",
        "cannot reach " +
          x +
          " " +
          y +
          " at " +
          u +
          "," +
          v +
          " due to " +
          role,
      );
      await p.touchscreen.tap(u, v);
    }
    async function build(x, y) {
      await touch(x, y);
      await wait(275);
      await tap("confirm");
    }
    const pageURL = process.argv[2] || "http://127.0.0.1:8827/harbor";
    const requests = [],
      version = require("../package.json").version;
    if (pageURL.startsWith("http")) {
      await p.route("**/twilight.webp*", async (route) => {
        const url = new URL(route.request().url());
        requests.push(url);
        if (requests.length === 1)
          return route.fulfill({ status: 503, body: "unavailable" });
        return route.continue();
      });
    }
    await p.goto(pageURL);
    await p.waitForFunction(() => window.miraLoaded);
    if (pageURL.startsWith("http")) {
      assert.equal(requests.length, 2);
      assert(requests.every((url) => url.searchParams.get("v") === version));
      assert.equal(requests[1].searchParams.get("retry"), "1");
      console.log("first image returned 503, versioned retry recovered");
    }
    await wait(180);
    for (let x = 2; x <= 14; x++)
      assert.equal((await target(x, 8))[2], "stage", "港の場所" + x);
    await build(2, 8);
    await shot("westport");
    await build(2, 3);
    await tap("use-home");
    await build(3, 4);
    await wait(300);
    await tap("step");
    await wait(300);
    const pre = await state();
    await pick("zoomPhoto");
    await shot("fullscene");
    await pick("event");
    assert.deepEqual(await state(), pre);
    await pick("decision-1");
    console.log("tap first house from west port", (await state()).pop);
    await tap("tab-people");
    await shot("neighbors");
    await p.locator(".speakerLead").tap();
    await close();
    await tap("person-2");
    await shot("promise");
    await pick("promise-2");
    assert.equal((await state()).accepted, 2);
    await tap("person-2");
    await pick("use-clinic");
    await touch(3, 5);
    await shot("coverage");
    assert.deepEqual(
      await p.locator("#map").evaluate((e) => [e.scrollLeft, e.scrollTop]),
      [0, 0],
    );
    assert.match(await p.locator("#plan").innerText(), /医療圏 0% → 100%/);
    await tap("confirm");
    await tap("inspect");
    await touch(3, 5);
    await close();
    await tap("tab-city");
    await tap("delegate");
    assert((await state()).delegate);
    await tap("storage");
    await pick("stock-power");
    assert.equal((await state()).powerAt, 13);
    await tap("tab-city");
    await tap("network");
    await shot("network");
    await pick("locate-88");
    await tap("detail");
    await close();
    await tap("fit");
    await tap("tab-build");
    await tap("use-aid");
    await shot("firehouse");
    await tap("fit");
    await build(3, 3);
    await wait(300);
    await tap("step");
    await wait(310);
    await tap("step");
    await wait(350);
    await pick("decision-2");
    await tap("inspect");
    await touch(3, 5);
    await shot("clinic");
    await pick("edit-sleep");
    await tap("confirm");
    assert((await state()).board[88].off);
    await tap("undo");
    assert(!(await state()).board[88].off);
    console.log(
      "tap resident promise, delegation, generator, site details, clinic shutdown + undo ok",
    );
    await p.locator(".hamb").tap();
    await pick("samples");
    await pick("demo-4");
    await shot("festival");
    await pick("decision-0");
    await p.locator("#samples").tap();
    await p.locator(".hamb").tap();
    await pick("samples");
    await pick("demo-3");
    await pick("storage");
    await shot("generator");
    await pick("stock-power");
    await shot("battery");
    assert.match(await p.locator("#heading").innerText(), /救援要請/);
    await close();
    await p.locator("#samples").tap();
    await p.locator(".hamb").tap();
    await pick("lab");
    await p.selectOption("#film", "bus");
    await shot("bus");
    await p.locator("#watch").tap();
    await tap("tab-log");
    await tap("album");
    await shot("album");
    await close();
    let snapshot = await state();
    await tap("photos");
    await shot("photos");
    await pick("memory-0");
    await shot("recall");
    assert.match(await p.locator("#content").innerText(), /防災公園を整備/);
    await pick("memory-1");
    assert.match(await p.locator("#heading").innerText(), /最初の引っ越し/);
    await pick("photos");
    await close();
    assert.deepEqual(await state(), snapshot);
    console.log("event illustration, archive, navigation, state invariant ok");
    assert((await state()).accepted === 2);
    for (let [width, height] of [
      [320, 568],
      [375, 667],
      [384, 780],
      [430, 932],
      [768, 1024],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height });
      await wait(200);
      await tap("tab-build");
      await tap("use-home");
      await shot("tap" + width);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      console.log("touch viewport", width, height);
    }
    assert(!errors.length);
    console.log("PASS touch");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
