"use strict";
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path"),
  assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {},
  );
  const dest = process.argv[2] || "public/harbor.html",
    url = dest.startsWith("http")
      ? dest
      : pathToFileURL(path.resolve(dest)).href;
  const capture = process.argv[3];
  if (capture) fs.mkdirSync(capture, { recursive: true });
  let errors = [];
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 900 },
      locale: "ja-JP",
      acceptDownloads: true,
    });
    p.setDefaultTimeout(7800);
    p.on("pageerror", (e) => {
      console.error("pageerror", e.message);
      errors.push(e.message);
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("console", (m) => {
      if (m.type() === "error") {
        errors.push(m.text().slice(0, 330));
        console.error(m.text().slice(0, 330));
      }
    });
    await p.goto(url);
    const ready = async () => {
      await p.waitForFunction(() => window.miraLoaded === true);
      await p.evaluate(() => document.fonts.ready);
    };
    await ready();
    const sleep = (x) => p.waitForTimeout(x);
    const get = (x) => p.locator(x).first().innerText();
    const shot = async (label) => {
      if (capture) {
        await sleep(320);
        await p.screenshot({
          type: "jpeg",
          quality: 91,
          path: path.join(capture, label + ".jpg"),
        });
      }
    };
    const act = (x) => '[data-go="' + x + '"]',
      click = (x) => p.locator(x).first().click(),
      go = (key) => click(act(key)),
      inModal = (key) => click("#pop " + act(key)),
      close = () => click("#close");
    const state = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("port-mira:city-v3")));
    const xy = async (x, y) =>
      p.evaluate(
        ([x, y]) => {
          const [u, v] = MiraWorld.point(Island.tile(x, y)),
            r = document.getElementById("stage").getBoundingClientRect();
          const X = r.left + (u * r.width) / 1402,
            Y = r.top + (v * r.height) / 1122;
          return [X, Y, document.elementFromPoint(X, Y)?.id];
        },
        [x, y],
      );
    const place = async (x, y) => {
      const [a, b, k] = await xy(x, y);
      if (k !== "stage") console.log("blocked", x, y, a, b, k);
      await p.mouse.click(a, b);
    };
    const confirm = async () => {
      await sleep(270);
      await go("confirm");
    };
    const step = async () => {
      await sleep(280);
      await click("#next");
      await sleep(270);
    };
    const demo = async (index) => {
      await click(".hamb");
      await inModal("samples");
      await inModal("demo-" + index);
    };
    await p.evaluate(() =>
      localStorage.setItem(
        "port-mira:v1",
        JSON.stringify({ version: 1, actions: [2] }),
      ),
    );
    await shot("empty");
    assert.match(await get("#date"), /1年目 1月/);
    await place(5, 8);
    await shot("pickPort");
    await confirm();
    assert.equal((await state()).board[141].k, "port");
    await place(5, 3);
    await shot("pave");
    await confirm();
    let s = await state();
    assert.equal(s.board.filter((x) => x?.k === "road").length, 5);
    assert.equal(s.t, 0);
    await go("use-home");
    await place(6, 5);
    await confirm();
    s = await state();
    assert.equal(s.board[91].k, "home");
    assert.equal(s.t, 0);
    await go("use-shop");
    await place(4, 4);
    await confirm();
    await shot("firstHome");
    await go("undo");
    assert.equal((await state()).board[72], null);
    await go("use-shop");
    await place(4, 4);
    await confirm();
    await step();
    s = await state();
    assert.equal(s.ev, "welcome");
    assert(s.pop > 0);
    assert.equal(s.t, 1);
    await shot("welcome");
    await inModal("decision-0");
    await p.reload();
    await ready();
    assert(!(await state()).ev);
    console.log(
      "session, founding, connections, housing, residents, undo, replay ok",
    );
    await go("inspect");
    await place(6, 5);
    await inModal("edit-up");
    await confirm();
    assert.equal((await state()).board[91].l, 2);
    await go("inspect");
    await place(5, 7);
    await inModal("edit-clear");
    assert.match(await get("#plan"), /切り離/);
    await go("cancel");
    await go("tab-people");
    await go("person-2");
    await inModal("use-clinic");
    await place(6, 6);
    await confirm();
    await go("budget");
    await p.locator("#tax").fill("13");
    await inModal("applyTax");
    assert.equal((await state()).tax, 13);
    await go("use-road");
    const a = await xy(5, 3),
      d = await xy(10, 2);
    await p.mouse.move(...a.slice(0, 2));
    await p.mouse.down();
    await p.mouse.move(d[0], d[1], { steps: 7 });
    await p.mouse.up();
    await confirm();
    s = await state();
    assert.equal(s.board[44].k, "road");
    await go("finish");
    await p.selectOption("#speed", "2");
    await go("auto");
    await p.waitForFunction(() => document.getElementById("pop").open, null, {
      timeout: 10500,
    });
    assert.equal((await state()).ev, "yard");
    assert.match(await get("#auto"), /自動/);
    await sleep(400);
    await inModal("decision-0");
    console.log(
      "upgrade, demolish preview, clinic, tax, drag, auto event pause ok",
    );
    const saved = JSON.stringify(await state());
    for (let i of [0, 1, 2, 3, 4, 5]) {
      await demo(i);
      if (i >= 3) await close();
      await shot("sample" + i);
      if (i === 2) {
        await go("tab-people");
        await shot("voices");
        await go("tab-city");
        await shot("economy");
        await click(".hamb");
        await inModal("guide");
        await close();
      }
      if (i === 3) {
        await go("event");
        await shot("storm");
        await inModal("decision-3");
        await step();
        assert.match(await get("#heading"), /通れなく/);
        await inModal("decision-0");
      }
      await click("#samples");
      assert.equal(JSON.stringify(await state()), saved);
    }
    console.log(
      "six sample cities, privacy, storm and emergency restoration ok",
    );
    await click(".hamb");
    await inModal("lab");
    const position = (v) =>
      p.evaluate((v) => {
        const e = document.getElementById("seek");
        e.value = v;
        e.dispatchEvent(new Event("input"));
        const a = document
          .getElementById("fx")
          .getContext("2d")
          .getImageData(0, 0, 1402, 1122).data;
        let h = 0;
        for (let n = 3; n < a.length; n += 28) h = (h * 31 + a[n]) >>> 0;
        return h;
      }, v);
    for (let option of ["bay", "bus", "twilight", "festival", "storm"]) {
      await p.selectOption("#film", option);
      let h1 = await position(1.35),
        h2 = await position(4.11),
        h3 = await position(1.35);
      assert.notEqual(h1, h2);
      assert.equal(h1, h3);
      await shot("lab-" + option);
    }
    await click("#watch");
    await go("tab-log");
    await go("album");
    await shot("album");
    await close();
    await click(".hamb");
    await inModal("saveMenu");
    const dl = p.waitForEvent("download");
    await inModal("export");
    const file = await (await dl).path();
    assert.deepEqual(JSON.parse(fs.readFileSync(file)), JSON.parse(saved));
    await close();
    await click(".hamb");
    await inModal("reset");
    await inModal("wipe");
    assert.equal((await state()).pop, 0);
    await click(".hamb");
    await inModal("saveMenu");
    await p
      .locator("#loadsave")
      .setInputFiles({
        name: "island.json",
        mimeType: "application/json",
        buffer: Buffer.from(saved),
      });
    await inModal("load");
    assert.equal(JSON.stringify(await state()), saved);
    assert.equal(
      await p.evaluate(
        () => JSON.parse(localStorage.getItem("port-mira:v1")).actions[0],
      ),
      2,
    );
    console.log(
      "five effects playing, seeking, export, reset, reimport, legacy isolation ok",
    );
    for (const [w, h] of [
      [390, 844],
      [320, 640],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      await click(".hamb");
      await inModal("reset");
      await sleep(280);
      await inModal("wipe");
      await sleep(250);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await place(8, 8);
      await confirm();
      await shot("port" + w);
      await place(8, 4);
      await confirm();
      await go("use-home");
      await place(9, 5);
      await confirm();
      await step();
      assert((await state()).pop > 0);
      await inModal("decision-1");
      await go("tab-people");
      await shot("resident" + w);
      await go("tab-build");
      console.log("responsive flow ok", w);
    }
    if (url.startsWith("http")) {
      await click(".hamb");
      await p.locator('a[href="/classic/"]').click();
      await p.waitForSelector("#stats");
      assert.equal(
        await p.evaluate(
          () => localStorage.getItem("port-mira:city-v3") !== null,
        ),
        true,
      );
    }
    assert.equal(errors.length, 0, JSON.stringify(errors));
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
