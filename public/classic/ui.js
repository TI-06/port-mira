"use strict";
(() => {
  const byId = (id) => document.getElementById(id);
  const names = ["国庫", "支持率", "防災"],
    zones = ["港湾区", "都心", "東の丘"];
  const descriptions = [
    "海運と雇用を担う貿易地区",
    "行政と交通が集中する首都の中心",
    "病院と住宅が並ぶ高台",
  ];
  const art = ["0.webp", "1.webp", "2.webp"];
  const saveKey = "port-mira:v1";
  const pop = byId("pop");
  let game,
    locked = false;
  try {
    game = restore(
      localStorage.getItem(saveKey) ?? localStorage.getItem("mira01"),
    );
  } catch {
    game = newGame();
  }

  function mode() {
    const label = document.body.classList.contains("stop")
      ? "演出ON"
      : "省電力";
    byId("light").textContent = label;
    byId("light").setAttribute("aria-label", label + "に切り替え");
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.body.classList.add("stop");
  mode();
  document.addEventListener("visibilitychange", () =>
    document.body.classList.toggle("pause", document.hidden),
  );
  byId("light").onclick = () => {
    document.body.classList.toggle("stop");
    mode();
  };
  byId("watch").onclick = () => {
    byId("watch").textContent = document.body.classList.toggle("view")
      ? "政務に戻る"
      : "街を眺める";
  };
  byId("close").onclick = () => pop.close();

  function show(title, html) {
    byId("dialog-title").textContent = title;
    byId("details").innerHTML = html;
    pop.showModal();
    pop.scrollTop = 0;
  }
  function restart() {
    pop.close();
    game = newGame();
    locked = false;
    draw();
  }
  function delta(choice) {
    return choice
      .slice(1, 4)
      .map((n, i) => {
        if (!n) return "";
        const tag = n < 0 ? "i" : "span";
        return (
          "<" +
          tag +
          ">" +
          names[i] +
          " " +
          (n > 0 ? "+" : "") +
          n +
          ["億", "pt", ""][i] +
          "</" +
          tag +
          ">"
        );
      })
      .filter(Boolean)
      .join("　");
  }
  function report({ month, title, choice }, full) {
    let result = month + "月　" + title;
    if (choice)
      result +=
        (full ? "<br>" : "　") +
        choice[0] +
        " → " +
        choice[4] +
        (full ? "<br>" + delta(choice) : "");
    return result;
  }
  byId("help").onclick = () => show("遊び方", byId("guide").innerHTML);
  byId("history").onclick = () => {
    show(
      "国の記録",
      (game.journal.map((entry) => report(entry, true)).join("<hr>") ||
        "まだ決定はありません。") +
        '<hr>国庫・支持率・防災のどれかが0以下になると統治終了。9月末まで国を守ろう。<button class="opt" id="reset">4月からやり直す</button>',
    );
    byId("reset").onclick = restart;
  };
  byId("stock").onclick = () => {
    if (game.ending) return show("備蓄庫", "任期は終了しました。");
    show(
      "備蓄庫",
      ["緊急交付金　国庫 +18億", "移動電源車　防災 +20"]
        .map(
          (label, i) =>
            '<button class="opt" ' +
            (game.stock[i] ? "" : "disabled") +
            ">" +
            label +
            "　" +
            (game.stock[i] ? "使う" : "使用済") +
            "</button>",
        )
        .join("") + "各1回。月は進みません。",
    );
    byId("details")
      .querySelectorAll("button")
      .forEach(
        (button, i) =>
          (button.onclick = () => {
            if (applyAction(game, i ? "power" : "grant")) {
              pop.close();
              draw();
            }
          }),
      );
  };
  function decide(i) {
    if (locked || !applyAction(game, i)) return;
    locked = true;
    setTimeout(() => (locked = false), 300);
    draw();
  }

  function draw() {
    const { turn, values, sites, ending, journal, port } = game;
    let saved = true;
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({ version: 1, actions: game.actions }),
      );
    } catch {
      saved = false;
    }
    // 港湾区は最初に決めた用途の素材だけを読み込む。
    const island = byId("island");
    if (!turn) island.replaceChildren();
    else if (!island.firstChild) {
      const image = new Image();
      image.className = "enter";
      image.alt = ["新造船所", "国際埠頭", "海浜公園"][port];
      image.src = art[port];
      island.append(image);
    }
    const [zone, headline, body, ...choices] = ending ? [-1] : agenda(game);
    byId("stats").innerHTML = values
      .map(
        (n, i) =>
          "<div><label>" +
          names[i] +
          '</label><b class="' +
          (n <= 20 ? "warning" : "") +
          '">' +
          n +
          ["億", "%", ""][i] +
          "</b></div>",
      )
      .join("");
    byId("date").textContent =
      "2032 年　" + (ending ? turn + 3 : turn + 4) + " 月";
    byId("sea").style.setProperty(
      "--shade",
      [0, 0.04, 0.08, 0.19, 0.36, 0.12, 0.02][turn],
    );
    const pins = byId("pins");
    pins.innerHTML =
      (turn ? '<div class="lit"></div>' : "") +
      sites
        .map(
          (site, i) =>
            '<button class="pin ' +
            (zone === i ? "active" : "") +
            '" data-zone="' +
            i +
            '">' +
            site +
            "</button>",
        )
        .join("");
    pins
      .querySelectorAll("button")
      .forEach(
        (btn, i) =>
          (btn.onclick = () =>
            show(zones[i], sites[i] + "<hr>" + descriptions[i])),
      );
    byId("news").innerHTML =
      "<small>PORT MIRA　 /　 市民放送</small><br>" +
      (journal.length
        ? report(journal.at(-1), false)
        : "新政権発足。独立記念日までの半年が始まる。");
    const box = byId("eventbox");
    if (ending) {
      const failure = values.findIndex((n) => n <= 0);
      const last = journal.at(-1).choice;
      const message =
        failure >= 0
          ? names[failure] +
            "が尽きました。最後の決定は「" +
            last[0] +
            " → " +
            last[4] +
            "」。"
          : "港湾区には" +
            sites[0] +
            "が残った。ミナは港から、変わった街を眺めている。";
      box.innerHTML =
        '<div class="enter"><em>統治記録　／　' +
        turn +
        "か月</em><h1>" +
        ending +
        "</h1><p>" +
        message +
        '</p><button class="opt">もう一度、春から始める　↻</button></div>';
      box.querySelector("button").onclick = restart;
    } else {
      const risk = values.some((n) => n <= 20);
      box.innerHTML =
        '<div class="enter"><div class="row"><em>' +
        zones[zone] +
        "　／　政策決定</em><small>0" +
        (turn + 1) +
        "　/　06</small></div><h1>" +
        headline +
        "</h1><p>" +
        body +
        "</p>" +
        choices
          .map(
            (choice) =>
              '<button class="opt"><b>' +
              choice[0] +
              "　›</b><small>" +
              delta(choice) +
              "</small></button>",
          )
          .join("") +
        '<small class="' +
        (risk ? "warning" : "") +
        '">いずれかが0以下で終了。' +
        (risk ? "危機が迫っています。" : "決定すると翌月へ。") +
        "</small></div>";
      box
        .querySelectorAll("button")
        .forEach((button, i) => (button.onclick = () => decide(i)));
    }
    if (!saved)
      box.insertAdjacentHTML(
        "beforeend",
        '<br><small class="warning">このブラウザでは進行状況を保存できません。</small>',
      );
  }
  draw();
})();
