"use strict";
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  M = require("../public/town.js");
(async () => {
  const b = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : {},
  );
  const output = process.argv[3] || "work/island";
  fs.mkdirSync(output, { recursive: true });
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [320, 568],
    ]) {
      const mobile = width < 900,
        p = await b.newPage({
          locale: "ja-JP",
          viewport: { width, height },
          isMobile: mobile,
          hasTouch: mobile,
        });
      const errors = [],
        art = [];
      p.on("pageerror", (e) => {
        errors.push(e);
        console.error(e);
      });
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
        if (r.url().includes("/shore.webp")) art.push(r.url());
      });
      p.setDefaultTimeout(10000);
      const pause = (ms) => p.waitForTimeout(ms),
        act = (selector) =>
          p.locator(selector).first()[mobile ? "tap" : "click"](),
        go = (key, root = "") => act(root + ' [data-go="' + key + '"]'),
        pick = (k) => go(k, "#content"),
        read = (k) => p.locator(k).first().innerText(),
        shot = async (name) => {
          await pause(220);
          await p.screenshot({
            type: "jpeg",
            quality: 89,
            path: path.join(output, width + "-" + name + ".jpg"),
          });
          assert.ok(
            await p.evaluate(
              () =>
                document.documentElement.scrollWidth <= innerWidth &&
                [
                  ...document.querySelectorAll(
                    "dialog[open],dialog[open] #content,#plan",
                  ),
                ].every((el) => el.scrollWidth <= el.clientWidth + 1),
            ),
            name + " overflow " + width,
          );
        };
      const state = () =>
        p.evaluate(() => localStorage.getItem("port-mira:city-v3"));
      const demo = async (i) => {
        await act(".hamb");
        await pick("samples");
        await pick("demo-" + i);
      };
      const finish = async () => {
        await act("#samples");
        assert.equal(await state(), origin);
        assert.match(await read("#chapter"), /^ミラ島/);
      };
      const point = async (x, y) => {
        const [X, Y, id] = await p.evaluate(
          ([x, y]) => {
            const [u, v] = MiraWorld.point(Island.tile(x, y));
            const r = document.querySelector("#stage").getBoundingClientRect(),
              a = r.left + (u * r.width) / 1402,
              b = r.top + (v * r.height) / 1122;
            return [a, b, document.elementFromPoint(a, b)?.id];
          },
          [x, y],
        );
        assert.equal(id, "stage", "blocked at " + x + "," + y + " " + id);
        if (mobile) await p.touchscreen.tap(X, Y);
        else await p.mouse.click(X, Y);
        await pause(280);
      };
      const location = process.argv[2] || "http://127.0.0.1:8827/harbor";
      await p.goto(location);
      await p.waitForFunction(() => window.miraLoaded);
      const old = M.example(1);
      delete old.journey;
      await p.evaluate(
        (data) =>
          localStorage.setItem("port-mira:city-v3", JSON.stringify(data)),
        old,
      );
      await p.reload();
      await p.waitForFunction(() => window.miraLoaded);
      assert.match(await read("#stats"), /40/);
      const origin = await state();
      await demo(8);
      assert.match(await read("#content"), /125 \/ 125区画/);
      await pick("offer-0");
      await pick("invest-0");
      assert.match(await read("#content"), /残り12か月/);
      await shot("civic");
      await act("#close");
      await finish();
      await demo(7);
      await go("growth", "#stats");
      assert.match(await read("#content"), /働き口が上限/);
      await shot("growth");
      await pick("use-shop");
      await point(7, 3);
      assert.match(await read("#plan"), /人口の目安 145 → 184人/);
      await shot("compare");
      await go("cancel", "#plan");
      await go("use-home", "#panel");
      await point(7, 3);
      assert.match(await read("#plan"), /145人のまま・働き口/);
      await shot("plateau");
      await go("cancel", "#plan");
      await finish();
      console.log(width, "housing vs work");
      await demo(6);
      assert.match(await read("#heading"), /船を降りた三人家族/);
      await shot("family");
      await pick("zoomPhoto");
      await shot("zoom");
      await pick("event");
      await pick("decision-1");
      await pause(260);
      await go("tab-people", "nav");
      await go("journey", "#panel");
      assert.match(await read("#content"), /あと6か月/);
      assert.match(await read("#content"), /買い物圏/);
      await shot("checklist");
      await pick("reserve");
      assert.match(await read("#content"), /3人分を確保中/);
      await pick("reserve");
      assert.match(await read("#content"), /空きを予約/);
      await pick("reserve");
      await shot("hold");
      await act("#close");
      for (let n = 0; n < 6; n++) {
        await act("#next");
        await pause(295);
      }
      assert.match(await read("#heading"), /窓辺に並んだ貝殻/);
      await shot("success");
      await pick("decision-1");
      await pause(260);
      await go("journey", "#panel");
      assert.match(await read("#content"), /ナギ　5歳/);
      await shot("letter");
      await act('#content [data-go^="locate-"]');
      await go("detail", "#plan");
      assert.match(await read("#content"), /家族の便り/);
      await shot("address");
      await act("#close");
      await go("tab-city", "nav");
      await finish();
      await demo(6);
      await pick("decision-0");
      await pause(260);
      for (let n = 0; n < 6; n++) {
        await act("#next");
        await pause(300);
      }
      assert.match(await read("#heading"), /帰りの船を待つ夜/);
      await shot("rain");
      await pick("decision-1");
      await pause(260);
      await finish();
      if (location.startsWith("http"))
        assert.ok(
          art.some((url) =>
            url.includes("v=" + require("../package.json").version),
          ),
        );
      await demo(1);
      await go("tab-people", "nav");
      await go("coverage", "#panel");
      assert.match(await read("#content"), /G9 港　↔　I6/);
      await shot("bus");
      await pick("locate-93");
      assert.match(await read("#plan"), /G9 港まで片道 4区画/);
      await shot("route");
      // Port label and both buttons must stay visible together in a narrow view.
      if (mobile) {
        const layout = await p.evaluate(() => {
          const stage = document
            .querySelector("#stage")
            .getBoundingClientRect();
          const [, y] = MiraWorld.point(Island.tile(6, 8));
          const labelBottom = stage.top + ((y + 45) * stage.height) / 1122;
          const plan = document
            .querySelector("#plan .prompt")
            .getBoundingClientRect();
          const actions = [...document.querySelectorAll("#plan button")];
          return {
            visible: labelBottom < plan.top,
            inline:
              Math.abs(
                actions[0].getBoundingClientRect().y -
                  actions[1].getBoundingClientRect().y,
              ) < 5,
          };
        });
        assert.deepEqual(layout, { visible: true, inline: true });
      }
      await finish();
      // A nearly full neighbourhood already has a house inside the requested radius.
      const full = M.example(1);
      full.t = 24;
      full.mina = 0;
      full.pop = 179;
      full.ev = "suitcases";
      full.after = "";
      await p.evaluate(
        (data) =>
          localStorage.setItem("port-mira:city-v3", JSON.stringify(data)),
        full,
      );
      await p.reload();
      await p.waitForFunction(() => window.miraLoaded);
      await pick("decision-1");
      await pause(260);
      await go("tab-people", "nav");
      await go("journey", "#panel");
      await pick("reserve");
      assert.match(await read("#content"), /確保中 1 \/ 3人分/);
      await shot("extend");
      await act('#content [data-go^="locate-"]');
      await go("detail", "#plan");
      await pick("edit-up");
      await go("confirm", "#plan");
      const house = JSON.parse(await state());
      assert.equal(house.t, 24);
      assert.ok(house.journey.hold);
      assert.equal(M.inspect(house).reserved, 3);
      await p.reload();
      await p.waitForFunction(() => window.miraLoaded);
      assert.equal(JSON.parse(await state()).journey.hold, true);
      assert.deepEqual(errors, []);
      console.log(
        width,
        "passed both story endings, address, bus and v0.3.1 restore",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
