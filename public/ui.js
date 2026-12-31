"use strict";
(async () => {
  const $ = (id) => document.getElementById(id),
    M = Island,
    W = MiraWorld,
    key = "port-mira:city-v3",
    pop = $("pop");
  const stage = $("stage"),
    map = $("map"),
    num = (a) => a.toLocaleString("ja-JP"),
    signed = (v) => (v > 0 ? "＋" : "") + num(v);
  const paths = {
    population:
      "M15 21v-2a6 6 0 0 0-12 0v2M9 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M16 4a4 4 0 0 1 0 7M18 14q4 1 4 7",
    money: "M2 9h20L12 3 2 9ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18",
    people: "M12 21 3.4 12A5.3 5.3 0 0 1 12 5a5.3 5.3 0 0 1 8.6 7Z",
    safety: "M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6",
    expand: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
    stock: "M3 8v11h18V8M2 4h20v4H2ZM10 12h4",
    record: "M4 4q4-2 8 1 4-3 8-1v16q-4-2-8 1-4-3-8-1Zm8 1v16",
    album: "M2 6h20v15H2ZM5 3h14M2 17l6-6 5 5 3-3 6 6M16 9h.1",
    sun: "M12 5V2m0 20v-3M5 12H2m20 0h-3M7 7 5 5m14 14-2-2m0-10 2-2M5 19l2-2M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
  };
  function icon(name, w = 18) {
    return (
      '<svg aria-hidden="true" width="' +
      w +
      '" height="' +
      w +
      '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      paths[name] +
      '"/></svg>'
    );
  }
  paths.market = "M2 19h20M4 15l6-6 4 4 7-9M15 4h6v6";
  paths.undo = "M9 4 3 10l6 6M4 10h8q8 0 8 8v2";
  paths.pan =
    "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4";
  paths.inspect = "M16 16 22 22M10 3a7 7 0 1 0 .1 0Z";
  paths.grid = "M3 3h18v18H3ZM3 9h18M3 15h18M9 3v18M15 3v18";
  const esc = (str) =>
    String(str).replace(/[&<>"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
  const btn = (id, label, cls = "", disabled = false) =>
    `<button data-go="${id}" class="${cls}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const panelBtn = (id, label, small = "") =>
    btn(
      id,
      "<b>" + label + "</b>" + (small ? "<small>" + small + "</small>" : ""),
      "list",
    );
  const money = (v) => num(v) + "万円",
    sign = (v) =>
      '<b class="' +
      (v < 0 ? "negative" : "positive") +
      '">' +
      signed(v) +
      "</b>";
  const artStyles = (code) => {
    if (code.startsWith("shore")) {
      const i = Number(code.slice(5)),
        steps = [0.35, 50, 99.65];
      return (
        "background-image:url('" +
        miraURL("shore") +
        "');background-size:304% 304%;background-position:" +
        steps[i % 3] +
        "% " +
        steps[Math.floor(i / 3)] +
        "%"
      );
    }
    if (code.startsWith("life")) {
      const i = Number(code.slice(4));
      return `background-image:url('${miraURL("life")}');background-size:304% 405%;background-position:${[0.4, 50, 99.7][i % 3]}% ${[0.3, 33.4, 66.55, 99.8][Math.floor(i / 3)]}%`;
    }
    return "background-image:url('" + miraURL(code) + "')";
  };
  const scene = (code, cls = "evArt") =>
    '<div class="' + cls + '" style="' + artStyles(code) + '"></div>';
  const face = (i) =>
    `<i class="portrait" style="background-image:url('${miraURL("faces")}');background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%"></i>`;
  const metric = (name, value) =>
    '<div class="row metric"><span>' +
    name +
    "</span><b>" +
    value +
    "</b></div>";
  const bar = (name, v) =>
    metric(name, v + "％") +
    '<span class="bars"><i style="width:' +
    M.cap(v) +
    '%"></i></span>';
  const stat = (k, v) =>
    '<div class="statbox"><span>' + k + "</span><b>" + v + "</b></div>";
  let self = M.start(),
    sample = null,
    storageOK = true,
    broken = false,
    legacy = false;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const old = M.restore(raw);
      if (old) self = old;
      else broken = true;
    }
    legacy = !!(
      localStorage.getItem("port-mira:v1") || localStorage.getItem("mira01")
    );
  } catch {
    storageOK = false;
  }
  const local = typeof embeddedArt !== "undefined";
  if (!local && location.protocol !== "file:") $("newSea").hidden = false;
  const current = () => sample || self,
    world = W.create($("land"), $("fx"), $("marks"));
  let s = current(),
    m = M.inspect(s),
    tab = "build",
    mode = s.board.some(Boolean) ? "inspect" : "port",
    sel = -1,
    anchor = -1,
    hover = -1,
    focus = -1,
    pending = null,
    history = [],
    label = "",
    auto = false,
    countdown = 0,
    toastID,
    skin = "",
    paused = false,
    lab = false,
    view = false,
    grid = true,
    eco = matchMedia("(prefers-reduced-motion:reduce)").matches,
    clipGame,
    pan = false,
    mainUndo = [],
    restoreFile = null,
    lastTap = 0;
  let inspectGrid = false;
  let cx = 701,
    cy = 547,
    z = 1,
    S = 1,
    ox = 0,
    oy = 0;
  const small = () => matchMedia("(max-width:900px)").matches;
  function say(txt, ms = 2650) {
    const node = $("balloon");
    node.hidden = !txt;
    node.textContent = txt;
    clearTimeout(toastID);
    if (txt) toastID = setTimeout(() => (node.hidden = true), ms);
  }
  function remember() {
    if (!sample && !broken) {
      try {
        localStorage.setItem(key, JSON.stringify(self));
        storageOK = true;
      } catch {
        storageOK = false;
      }
    }
    persistence();
  }
  function persistence() {
    $("save").textContent = sample
      ? "見本"
      : broken
        ? "保存保留"
        : !storageOK
          ? "未保存"
          : s.t || s.board.some(Boolean)
            ? "保存済み"
            : "開拓開始";
    $("save").classList.toggle("warn", broken || !storageOK);
  }
  function undoPoint() {
    history.push(JSON.stringify(s));
    if (history.length > 16) history.shift();
  }
  function forget() {
    history = [];
  }
  function undo() {
    if (!history.length) return;
    const a = M.restore(history.pop());
    if (!a) return;
    if (sample) sample = a;
    else self = a;
    resetSelection();
    stop();
    redraw();
    remember();
    say("直前の変更を戻しました。");
  }
  // Keep the map interactive. Show a few speakers near their workplace or home.
  function speakers() {
    const dst = $("speakers");
    if (
      tab !== "people" ||
      !s.pop ||
      s.ev ||
      s.bad ||
      view ||
      pan ||
      pending ||
      mode !== "inspect"
    ) {
      dst.replaceChildren();
      return;
    }
    const chosen = M.request(s, m),
      picked = [],
      order = [
        chosen,
        ...Array.from({ length: 9 }, (_, n) => (n + Math.floor(s.t / 2)) % 9),
      ];
    const w = map.clientWidth,
      h = map.clientHeight,
      markup = [];
    for (let i of new Set(order)) {
      const person = M.activeWho(s, m, i),
        sites = m.by[person.k].length ? m.by[person.k] : m.by.home;
      if (!sites.length) continue;
      const candidates = sites
        .map((n) => W.point(n))
        .map(([x, y]) => [x * S + ox, y * S + oy - Math.min(66, 34 * S)]);
      let pt = candidates.find(
        ([x, y]) =>
          x > 52 &&
          x < w - 42 &&
          y > (small() && x > 120 && x < w - 120 ? 56 : 85) &&
          y < h - (small() ? 98 : 151) &&
          picked.every(([u, v]) => Math.hypot(x - u, y - v) > 63),
      );
      if (!pt) continue;
      picked.push(pt);
      const [x, y] = pt;
      markup.push(
        `<button class="speaker${i === chosen ? " speakerLead" : ""}" data-go="person-${i}" aria-label="${person.role}の${person.name}と話す" title="${person.role}　${person.name}" style="left:${x}px;top:${y}px">${face(i)}<span>${i === chosen ? (s.accepted >= 0 ? "★" : "!") : "…"}</span></button>`,
      );
      if (picked.length === (small() ? 3 : 5)) break;
    }
    const body = markup.join("");
    if (dst.innerHTML !== body) dst.innerHTML = body;
  }
  const limitNames = {
    home: "住宅の定員",
    appeal: "入居希望",
    work: "働き口",
    energy: "電力",
    food: "食料",
  };
  function binding(limits) {
    const low = Math.min(...Object.values(limits));
    return Object.keys(limits).filter((k) => limits[k] === low);
  }
  function growthTip() {
    const first = binding(m.limits)[0],
      empty = !m.capacity;
    if (!m.ports.length)
      return [
        "港が必要です",
        "島の手前にある金色の浜辺から、好きな区画を選んでください。",
        "use-port",
        "港を選ぶ",
      ];
    if (!m.by.road.length)
      return [
        "港から道路を延ばしましょう",
        "港を始点にして、島の内側を終点にします。道沿いに家を建てられます。",
        "use-road",
        "道路を引く",
      ];
    if (empty && m.built.home)
      return [
        "住宅が使えません",
        "未接続の住宅や、修理待ちの区画を確認しましょう。",
        "network",
        "住宅の位置を見る",
      ];
    if (empty)
      return [
        "道路のそばに住宅を",
        "港からつながる道路の上下左右に住宅を建て、翌月へ進むと入居が始まります。",
        "use-home",
        "住宅を選ぶ",
      ];
    const v = {
      home: [
        "空きが少なくなります",
        "住宅を増やすか、今ある平屋を選んで集合住宅へ改良できます。",
        "use-home",
        "住宅を増やす",
      ],
      appeal: [
        "入居希望が上限です",
        "入居希望は住宅の定員、満足度、通学圏、移住支援で変わります。学校は通学圏と雇用の両方に効きます。",
        "use-school",
        "学校の候補地を見る",
      ],
      work: [
        "働き口が上限です",
        "住宅を増やすだけでは人口は伸びません。市場なら働き口が84人分、商業地区なら200人分増えます。",
        "use-shop",
        "市場の候補地を見る",
      ],
      energy: [
        "電力が上限です",
        "発電所は電力を320人分増やします。完成に2か月かかるため、早めの着工がおすすめです。",
        "use-power",
        "発電所の候補地を見る",
      ],
      food: [
        "食料が上限です",
        "市場は食料を210人分増やします。住宅の近くに建てると買い物もしやすくなります。",
        "use-shop",
        "市場の候補地を見る",
      ],
    };
    return v[first];
  }
  function growth() {
    const [title, advice, target, cta] = growthTip(),
      tied = binding(m.limits),
      locked = !!(s.ev || s.bad);
    const order = Object.keys(m.limits).sort(
      (a, b) => m.limits[a] - m.limits[b],
    );
    const max = Math.max(1, ...Object.values(m.limits));
    const bars = order
      .map(
        (k) =>
          `<div class="gauge ${tied.includes(k) ? "tight" : ""}"><span>${limitNames[k]}</span><span class="bars"><i style="width:${(m.limits[k] / max) * 100}%"></i></span><b>${num(m.limits[k])}人</b></div>`,
      )
      .join("");
    const brief = `<div class="citygrid">${stat("現在の人口", num(s.pop) + "人")}${stat("今の条件での見込み", num(m.target) + "人")}</div><h3>${title}</h3><p>${advice}</p>`;
    modal(
      "人口の見通し",
      brief +
        (m.capacity
          ? `<div class="limitRows">${bars}</div><p class="hint32">各条件で暮らせる人数に換算。いちばん少ない値が今の見込みです。月ごとに見直します。</p>`
          : "") +
        btn(target, cta, "gold full", locked) +
        (target === "use-shop" && tied.includes("work")
          ? btn("use-office", "商業地区の候補地を見る", "subtle full", locked)
          : "") +
        (m.capacity
          ? metric(
              "働き口 / 働ける住民",
              num(m.jobs) + " / " + num(Math.round(s.pop * 0.58)) + "人",
            ) +
            metric("今の条件での月間増減", signed(m.change) + "人") +
            (s.journey.hold
              ? metric("家族の入居予約", m.reserved + " / 3人分を確保")
              : "") +
            (s.bonus.work
              ? metric(
                  "期間限定の雇用",
                  m.ports.length
                    ? "＋36人分・残り" + s.bonus.work + "か月"
                    : "港の復旧待ち",
                )
              : "") +
            "<p>工事の完成、期限のある支援、満足度の変化で結果は前後します。</p>" +
            btn("coverage", "通勤と生活圏を見る", "subtle full")
          : "") +
        (locked ? btn("event", "知らせに戻る", "subtle full") : ""),
    );
  }
  function journeyButton() {
    const a = M.journeyInfo(s, m);
    const total = s.journey.visits.reduce((v, n) => v + n, 0);
    return panelBtn(
      "journey",
      a ? a.title : "島民の物語",
      a
        ? journeyHint(a)
        : s.journey.families.length
          ? "家族の便り " +
            s.journey.families.length +
            "世帯　・　見届けた物語 " +
            total +
            "件"
          : "移住・造船・帰島　見届けた物語 " + total + "件",
    );
  }
  function journeyHint(a) {
    const need = a.checks.find((c) => !c.met);
    return a.left
      ? "あと" +
          a.left +
          "か月　" +
          (need
            ? need.label + " " + need.value + " / " + need.goal + need.unit
            : "条件達成中")
      : "判定済み　手紙を待っています";
  }
  function familyNotes(i) {
    const people = M.households(s, m).filter(
      (f) => i === undefined || f.i === i,
    );
    if (!people.length) return "";
    return (
      "<h3>家族の便り</h3>" +
      people
        .map((f) => {
          const heading =
            f.label +
            "　" +
            f.age +
            "歳　・　" +
            (f.i < 0 ? "仮住まい" : M.pos(f.i) + "の家");
          const next =
            f.age < 6
              ? "6歳で通学が始まります"
              : f.age < 12
                ? "12歳で島の進路を考えます"
                : f.age < 18
                  ? "18歳で最初の仕事を選びます"
                  : f.age < 30
                    ? "30歳まで島の便りが届きます"
                    : "次の世代へ暮らしがつながります";
          return (
            '<div class="letter32"><b>' +
            heading +
            "</b><small>" +
            M.when(f.at) +
            "に移住　・　" +
            next +
            "</small><p>「" +
            f.voice +
            "」</p>" +
            (f.tool
              ? btn(
                  "use-" + f.tool,
                  M.types[f.tool].name + "の場所を選ぶ",
                  "subtle full",
                  !!(s.ev || s.bad),
                )
              : "") +
            (i === undefined && f.i >= 0
              ? btn("locate-" + f.i, "家を地図で見る", "subtle full")
              : "") +
            "</div>"
          );
        })
        .join("") +
      '<p class="hint32">移住した家族の便りは、島に暮らす間、最長30年届きます。</p>'
    );
  }
  function journey() {
    const j = s.journey,
      a = M.journeyInfo(s, m),
      block = !!(s.ev || s.bad);
    let body = "";
    if (a) {
      const choice = M.Tales[a.id].choices[j.track];
      body =
        scene(M.Tales[a.id].art, "widePhoto") +
        "<h3>" +
        choice.text +
        "</h3>" +
        "<p>" +
        M.when(j.due) +
        "の街で判定　" +
        (a.left ? "あと" + a.left + "か月" : "判定済み") +
        "</p>" +
        a.checks
          .map((c) =>
            metric(
              c.label,
              `<span class="${c.met ? "positive" : "pendingGoal"}">${c.met ? "✓ " : ""}${c.value} / ${c.goal}${c.unit}</span>`,
            ),
          )
          .join("");
      if (j.result < 0) {
        const need = a.checks.find((c) => !c.met),
          key = need?.tool;
        if (key === "upgrade")
          body +=
            "<p>桟橋を選び「詳細・改良」から旅客港にできます。</p>" +
            btn(
              m.by.port.length ? "locate-" + m.by.port[0] : "use-port",
              "港を見る",
              "gold full",
              block,
            );
        else if (key)
          body += btn(
            "use-" + key,
            M.types[key].name + "の場所を選ぶ",
            "gold full",
            block,
          );
        else
          body +=
            '<div class="notice">条件を満たしています。約束の月まで、この状態を保ちましょう。</div>';
        if (a.id === "suitcases") {
          if (key === "home" && !block) {
            // Extending a house outside the requested area can lower coverage.
            const service = j.track ? "shop" : "clinic";
            const site = m.profile
              .filter(
                (h) =>
                  h.services.includes(service) &&
                  s.board[h.i].l < M.types.home.max,
              )
              .sort((a, b) => a.cap - b.cap)[0];
            if (site) {
              const p = M.plan(s, "up", site.i);
              const rise = site.cap === 90 ? 140 : 290;
              body += btn(
                "locate-" + site.i,
                "<b>" +
                  M.pos(site.i) +
                  " の住宅を地図で見る</b><small>" +
                  (j.track ? "買い物圏" : "医療圏") +
                  "内　改良で＋" +
                  rise +
                  "人分・" +
                  money(p.cost) +
                  "</small>",
                "list",
              );
            }
          }
          const help = j.hold
            ? m.reserved === 3
              ? "家族のために3人分を確保中。約束の日に自動で解除します。"
              : "確保中 " +
                m.reserved +
                " / 3人分。住宅を増やすか改良すると、空きができた順に確保します。"
            : "約束の月に空きが3人分必要です。予約を入れると、空きができた順に家族の分を確保します。";
          body +=
            "<p>" +
            help +
            "</p>" +
            btn(
              "reserve",
              j.hold ? "予約を取り消す" : "家族3人分の空きを予約",
              j.hold ? "subtle full" : "gold full",
              block,
            );
        }

        body += btn("coverage", "生活圏を確認する", "subtle full");
      } else if (block) body += btn("event", "届いた知らせを見る", "gold full");
    }
    body +=
      familyNotes() +
      "<h3>これまでの物語</h3>" +
      M.journeys
        .map(
          (arc, i) =>
            `<div class="journeyLog">${scene(M.Tales[arc.id].art, "scrap")}<div><b>${arc.title}</b><small>${j.visits[i] ? j.visits[i] + "件のうち " + j.wins[i] + "件で約束を実現" : ["人口35人から", "人口80人から", "人口100人から・学校が必要"][i]}</small></div></div>`,
        )
        .join("") +
      "<p>最初の住民が来てから1年余りで、少しずつ相談が届きます。複数の相談があるときは、まだ見ていない物語を優先します。</p>" +
      btn("photos", "島の写真帳を開く", "subtle full");
    modal(a?.title || "島民の物語", body);
  }
  function tripReport() {
    const routes = M.busRoutes(s, M.isStorm(s) ? M.inspect(s, true) : m);
    const bus = routes
      .map(({ stop, path }) =>
        panelBtn(
          "locate-" + stop,
          M.pos(path[0]) +
            " 港　↔　" +
            M.pos(stop) +
            " " +
            M.label(s.board[stop]),
          "片道 " + (path.length - 1) + "区画　・　地図で見る",
        ),
      )
      .join("");
    return (
      "<h3>港とバス停を結ぶ路線</h3>" +
      (s.bonus.busline
        ? "<p>臨時便の支援は残り" + s.bonus.busline + "か月です。</p>"
        : "") +
      (bus || "<p>現在、港から通える常設のバス停はありません。</p>")
    );
  }

  function outlookText(p) {
    if (!p?.ok || (p.why && p.k !== "sleep")) return "";
    const kind = p.k === "up" ? s.board[p.i]?.k : p.k;
    if (
      ["shop", "home", "power", "office", "port", "road"].includes(kind) &&
      m.capacity
    ) {
      const f = M.forecast(s, p, m);
      if (f && (f.to !== f.from || f.homes || f.jobs)) {
        const reach = kind === "shop" ? M.outlook(s, p) : null;
        const result =
          f.to === f.from
            ? "人のまま・" + limitNames[binding(f.limits)[0]] + "が上限"
            : " → " + num(f.to) + "人";
        return (
          "人口の目安 " +
          num(f.from) +
          result +
          (reach && reach.from !== reach.to
            ? "　買い物圏 " + reach.from + "→" + reach.to + "%"
            : "")
        );
      }
    }
    const look = M.outlook(s, p);
    if (!look || !look.houses.length || (p.why && p.k !== "sleep")) return "";
    const months = M.types[p.k]?.delay;
    return (
      look.what +
      "圏 " +
      look.from +
      "% → " +
      look.to +
      "%　" +
      (months ? months + "か月後" : "変更後")
    );
  }

  function camera() {
    const w = map.clientWidth,
      h = map.clientHeight;
    const base = Math.min(
      Math.max(w / 1402, h / 1122),
      w / 1180,
      h / (small() ? 795 : 639),
    );
    S = base * z;
    cx = M.cap(
      cx,
      Math.min(701, w / (2 * S)),
      Math.max(701, 1402 - w / (2 * S)),
    );
    cy = M.cap(
      cy,
      Math.min(561, h / (2 * S)),
      Math.max(561, 1122 - h / (2 * S)),
    );
    ox = w * 0.5 - cx * S;
    oy = h * 0.5 - cy * S;
    stage.style.width = W.W + "px";
    stage.style.height = W.H + "px";
    stage.style.transform = `translate(${ox}px,${oy}px) scale(${S})`;
    speakers();
    $("fit").textContent = Math.round(z * 10) / 10 + "×";
    if (!view) {
      if (small())
        document.documentElement.style.setProperty(
          "--head",
          document.querySelector("header").offsetHeight + "px",
        );
      else document.documentElement.style.removeProperty("--head");
    }
  }
  function fit() {
    z = 1;
    cx = 701;
    cy = small() ? 644 : 548;
    camera();
  }
  function zoom(delta, around) {
    const center =
      around ||
      (sel >= 0 || anchor >= 0 ? W.point(sel >= 0 ? sel : anchor) : [cx, cy]);
    const nz = M.cap(z * delta, 1, 3.6);
    if (nz <= 1.03) {
      fit();
      return;
    }
    cx = center[0] + ((cx - center[0]) * z) / nz;
    cy = center[1] + ((cy - center[1]) * z) / nz;
    z = nz;
    camera();
  }
  const screenPoint = (x, y) => {
    const r = map.getBoundingClientRect();
    return [(x - r.left - ox) / S, (y - r.top - oy) / S];
  };
  const aim = (e) => W.hit(...screenPoint(e.clientX, e.clientY),s);
  function light() {
    if (lab)
      return (
        { storm: "storm", twilight: "twilight", festival: "twilight" }[
          $("film").value
        ] || "bay"
      );
    if (skin) return skin;
    if (M.isStorm(s)) return "storm";
    return s.ev.startsWith("eve") ||
      s.festival ||
      [
        "bus",
        "festival",
        "tower",
        "nextboat",
        "homecoming",
        "seatrial",
      ].includes(s.ev) ||
      [3, 9].includes(M.month(s.t))
      ? "twilight"
      : "bay";
  }
  function mark() {
    world.mark({
      outlook: pending ? M.outlook(s, pending) : null,
      mode: view ? "view" : mode,
      sel,
      anchor,
      hover,
      show: (mode === "inspect" ? inspectGrid : grid) && !s.ev && !s.bad,
    });
    stage.classList.toggle("drag", pan || view);
    $("pan").classList.toggle("on", pan);
  }
  function paint(flash = []) {
    world.draw(lab ? clipGame : s, light(), eco && !lab, flash);
    mark();
    $("sky").textContent =
      { storm: "台風", bay: "昼", twilight: "夕暮れ" }[light()] +
      (skin ? " ・手動" : "");
  }
  function resetSelection() {
    sel = anchor = hover = focus = -1;
    pending = null;
    pan = false;
  }
  function setTool(k, scroll = true) {
    stop();
    mode = k;
    grid = true;
    resetSelection();
    tab = "build";
    if (!s.ev && !s.bad) skin = "";
    if (scroll && small()) window.scrollTo(0, 0);
    paint();
    drawPanel(false);
    planBar();
  }
  function dock() {
    $("dock").innerHTML =
      btn(
        "inspect",
        icon("inspect", 16) + "調査",
        mode === "inspect" ? "subtle on" : "subtle",
      ) +
      btn("undo", icon("undo", 16) + "戻す", "subtle", !history.length) +
      btn(
        "grid",
        icon("grid", 16) + "区画",
        "subtle" + ((mode === "inspect" ? inspectGrid : grid) ? " on" : ""),
      ) +
      btn("guide", "遊び方", "subtle");
  }
  function lead() {
    const g = M.goal(s),
      r = M.request(s, m),
      q = M.activeWho(s, m, r);
    let img =
      s.done.length < 4
        ? "chapter" + s.done.length
        : ["life3", "life9", "life4", "alert2", "life8", "life7", "life11"][
            Math.min(6, s.done.length - 4)
          ];
    let tag =
        s.done.length < 10
          ? "開拓手帳　" + String(s.done.length + 1).padStart(2, "0") + " / 10"
          : "島の発展事業　" + (s.project + 1),
      title = g[0],
      body = g[1],
      go = "goals";
    if (tab === "people") {
      tag = q.role + "　" + q.name;
      title = "島民からの手紙";
      img = "life" + [0, 1, 2, 4, 9, 5, 7, 3, 8][r];
      body = q.answer;
      go = "person-" + r;
    }
    if (tab === "city") {
      img = "life11";
      tag = "島の財政　／　物価 " + s.price.toFixed(1);
      title = "来月の収支　" + signed(m.net) + "万円";
      body =
        "住民税 " +
        s.tax +
        "％　・　雇用率 " +
        m.employment +
        "％　・　防災 " +
        m.safety;
      go = "budget";
    }
    if (tab === "log") {
      img = "chapter6";
      tag = "開拓の記録";
      title = "街の歩み";
      body = "上陸前と現在の島を見比べる。";
      go = "album";
    }
    if (s.accepted >= 0 && tab === "people") {
      title = M.requests[s.accepted][0];
      body = M.requests[s.accepted][1];
      tag = "約束中　" + s.kept + " / 3か月";
    }
    const journey = M.journeyInfo(s, m);
    if (journey && ((tab === "people" && s.accepted < 0) || tab === "build")) {
      title = journey.title;
      body = journeyHint(journey);
      img = M.Tales[journey.id].art;
      tag = "島民の物語　／　" + M.when(s.journey.due) + "に判定";
      go = "journey";
    }
    if (s.alert) {
      img = "chapter9";
      title = "再建まであと" + (6 - s.alert) + "か月";
      body = "資金か満足度を立て直しましょう。";
      tag = "議会からの警告";
      go = "budget";
    }
    if (s.ev) {
      let e = M.Tales[s.ev];
      img = e.art;
      title = e.title;
      tag = "島の知らせ　／　進行を停止中";
      body = "状況を見て対応を決める　›";
      go = "event";
    }
    if (s.bad) {
      img = "chapter9";
      title = s.bad;
      body = "島を残して立て直せます。";
      go = "event";
      tag = "臨時評議会";
    }
    $("lead").innerHTML =
      `<button class="art" data-go="${go}">${scene(img, /^(life|shore)/.test(img) ? "letterSheet" : "letterScene")}<div class="text"><small>${tag}</small><h1>${title}</h1><p>${body}</p></div></button>`;
  }
  function stats() {
    const format = (i, title, n, u, action, cls = "") =>
      btn(
        action,
        icon(i, 22) +
          "<span>" +
          title +
          '</span><b class="' +
          cls +
          '">' +
          n +
          "<small>" +
          u +
          "</small></b>",
      );
    $("stats").innerHTML =
      format("population", "人口", num(s.pop), "人", "growth") +
      format(
        "money",
        "資金",
        num(s.cash),
        "万",
        "budget",
        s.cash < 0 ? "negative" : "",
      ) +
      format(
        "market",
        "月の収支",
        signed(m.net),
        "万",
        "budget",
        m.net >= 0 ? "positive" : "negative",
      ) +
      format(
        "people",
        "満足度",
        s.mood,
        "％",
        "tab-people",
        s.mood <= 25 ? "negative" : "",
      ) +
      format("safety", "防災", m.safety, "", "safety") +
      format("market", "物価", s.price.toFixed(1), "", "budget");
    $("chapter").textContent =
      (sample ? "見本  /  " : "") + "ミラ島　・　" + M.phase(s.t);
    $("date").textContent = M.when(s.t);
    $("samples").textContent = sample ? "自分の島へ" : "街の見本";
  }
  function catalog() {
    const cards = Object.entries(M.types)
      .map(([k, a]) =>
        btn(
          "use-" + k,
          `<canvas width="128" height="124" data-sprite="${a.art}"></canvas><b>${a.name}</b><small>${money(M.price(s, k))}</small>${m.built[k] ? "<i>" + m.built[k] + "</i>" : ""}`,
          "item" + (mode === k ? " active" : ""),
        ),
      )
      .join("");
    return `<div class="pHead"><h3>建てるものを選ぶ</h3><span>${m.busy ? "工事中 " + m.busy + "件" : "空き " + M.land(s).filter((i) => !s.board[i]).length + "区画"}</span></div><div class="catalog">${cards}</div>`;
  }
  function personCard(i) {
    const p = M.activeWho(s, m, i);
    return btn(
      "person-" + i,
      `<div class="who">${face(i)}<div><strong>${p.name}</strong>　${p.role}<small>信頼 ${p.trust}　・　${p.met ? "希望の施設あり" : M.types[p.k].name + "を希望"}</small></div></div><p>${p.answer}</p>`,
      "list",
    );
  }
  function cityPanel() {
    return (
      `<div class="citygrid">${stat("収容人数", s.pop + " / " + m.capacity)}${stat("働き口", num(m.jobs) + "人分")}${stat("電力の供給 / 需要", m.power + " / " + m.load)}${stat("食料の供給 / 需要", m.supply + " / " + s.pop)}</div>` +
      panelBtn(
        "growth",
        "人口の見通し",
        m.capacity
          ? "見込み " + num(m.target) + "人　" + growthTip()[0]
          : growthTip()[0],
      ) +
      panelBtn("civic","国土開発と再開発",s.civic.left?"進行中　あと"+s.civic.left+"か月":"丘と入り江の造成・暮らしの3年計画") +
      panelBtn("budget", "予算と税率", "月の収支・物価の推移・税率の変更") +
      panelBtn("safety", "避難路と防災", "高潮時の通行止めと利用できる施設") +
      panelBtn("storage", "備蓄と緊急支援", "移動電源車と緊急交付金") +
      council() +
      panelBtn(
        "network",
        "施設の稼働状況",
        "未接続 " + m.inactive.length + "件　修理待ち " + m.damaged + "件",
      ) +
      panelBtn(
        "goals",
        "開拓手帳と発展事業",
        "達成 " + s.done.length + "件　事業 " + s.project + "件",
      ) +
      panelBtn(
        "otherSamples",
        "ほかの街を見る",
        "15年目の満島、三人家族の移住など9つの見本",
      )
    );
  }
  // These pages use the story choice already in the save. Reading one never
  // runs the decision again, even when the game is waiting for a new choice.
  function atGeneration(t) {
    return {
      ...s,
      generation:
        s.first < 0 ? 1 : 1 + Math.floor(Math.max(0, t - s.first) / 360),
    };
  }
  function namesAt(t, when) {
    const then = atGeneration(when);
    return then.generation === 1
      ? t
      : t.replace(
          /アヤ|アカリ|ソウタ|レン|ミナ|ハナ|カイ|ナオ|ルカ/g,
          (n) =>
            M.activeWho(
              then,
              m,
              M.lives.findIndex((a) => a[0] === n),
            ).name,
        );
  }
  function clippings() {
    const all = Object.values(M.Tales);
    return s.log.flatMap((r) => {
      if (r.who < 0) return [];
      const story = all.find(
        (e) => r.title.startsWith(e.title + "　／　") && e.who === r.who,
      );
      if (!story) return [];
      const choice = story.choices.find(
        (c) => r.title === story.title + "　／　" + c.text,
      );
      return choice ? [{ r, story, choice }] : [];
    });
  }
  function photos() {
    const pics = clippings();
    modal(
      "島の写真帳",
      "<p>最近の記録60件から、島の出来事とあなたの決断を振り返ります。</p>" +
        (pics.length
          ? '<div class="scraps">' +
            pics
              .map(({ r, story, choice }, i) =>
                btn(
                  "memory-" + i,
                  scene(story.art, "scrap") +
                    "<span>" +
                    M.when(r.t) +
                    "</span><b>" +
                    namesAt(story.title, r.t) +
                    "</b><small>" +
                    choice.text +
                    "</small>",
                ),
              )
              .join("") +
            "</div>"
          : '<div class="notice">最初の住民を迎えて相談に答えると、ここに写真が残ります。</div>'),
      true,
    );
  }
  function memory(i) {
    const pics = clippings(),
      item = pics[i];
    if (!item) return;
    const { r, story, choice } = item,
      person = M.activeWho(atGeneration(r.t), m, story.who);
    modal(
      namesAt(story.title, r.t),
      scene(story.art, "widePhoto") +
        `<div class="who">${face(story.who)}<div><strong>${person.name}</strong>　${person.role}<small>　${M.when(r.t)}</small></div></div><p>${namesAt(story.text, r.t)}</p><div class="notice"><b>${choice.text}</b><p>${esc(r.body)}</p>資金 ${signed(choice.cash)}万円　満足度 ${signed(choice.mood)}　信頼 ${signed(choice.rel)}</div>` +
        '<div class="photoControls">' +
        btn("memory-" + (i + 1), "← 以前", "subtle", i + 1 >= pics.length) +
        btn("photos", "写真帳へ", "subtle") +
        btn("memory-" + Math.max(0, i - 1), "以降 →", "subtle", i === 0) +
        "</div>",
      true,
    );
  }
  function eventPhoto() {
    if (!s.ev) return;
    const e = M.Tales[s.ev];
    modal(
      namesAt(e.title, s.t),
      scene(e.art, "widePhoto") +
        "<p>" +
        namesAt(e.text, s.t) +
        "</p>" +
        btn("event", "決定に戻る", "gold full"),
      true,
    );
  }

  function logList(a) {
    return a
      .map(
        (r) =>
          `<div class="log">${r.who >= 0 ? face(r.who) : scene(r.image, "thumb")}<div><span>${M.when(r.t)}</span><b>${esc(r.title)}</b><p>${esc(r.body)}</p></div></div>`,
      )
      .join("");
  }
  function drawPanel(reset = true) {
    lead();
    dock();
    document
      .querySelectorAll("nav button")
      .forEach((el) =>
        el.classList.toggle("active", el.dataset.go === "tab-" + tab),
      );
    let old = $("panel").scrollTop;
    $("panel").innerHTML =
      tab === "build"
        ? catalog()
        : tab === "people"
          ? residents()
          : tab === "city"
            ? cityPanel()
            : panelBtn("album", "街の歩み", "島の比較・人口と物価の推移") +
              panelBtn(
                "photos",
                "島の写真帳",
                "あの時の決断と、その後の暮らし",
              ) +
              panelBtn(
                "saveMenu",
                "セーブデータの管理",
                "端末への保存と読み込み",
              ) +
              (s.log.length
                ? logList(s.log)
                : '<p class="report">この島の歴史は、最初の港から始まります。</p>');
    $("panel")
      .querySelectorAll("canvas")
      .forEach((c) => W.icon(c, +c.dataset.sprite));
    $("panel").scrollTop = reset ? 0 : old;
  }

  function planBar() {
    let title = "",
      sub = "",
      actions = "",
      b = s.board[sel],
      g = M.goal(s);
    if (s.ev || s.bad) {
      title = s.bad || M.Tales[s.ev].title;
      sub = "対応を選ぶまで時間は止まります。";
      actions = btn("event", "知らせを読む", "gold");
    } else if (pan) {
      title = "地図をドラッグして移動";
      sub = "＋ と − で倍率を変更";
      actions = btn("pan", "移動を終了", "gold");
    } else if (pending) {
      title =
        (pending.desc || "建設できません") +
        "　" +
        (pending.cost ? money(pending.cost) : "") +
        (pending.ok &&
        M.types[pending.k]?.delay &&
        ["shop", "power", "office"].includes(pending.k) &&
        m.capacity
          ? "・" + M.types[pending.k].delay + "か月"
          : "");
      sub =
        outlookText(pending) ||
        pending.why ||
        (pending.k === "road"
          ? "敷いた道からさらに延ばせます。"
          : M.types[mode]?.delay
            ? "完成まで" + M.types[mode].delay + "か月"
            : "今月中に完成します。");
      actions =
        btn("cancel", "取消") +
        btn(
          "confirm",
          pending.k === "clear"
            ? "撤去"
            : pending.k === "road"
              ? "敷設する"
              : pending.k === "up"
                ? "改良する"
                : pending.k === "sleep" || pending.k === "repair"
                  ? "決定"
                  : "建てる",
          "gold",
          !pending.ok,
        );
    } else if (mode === "inspect" && b) {
      title = M.pos(sel) + "　" + M.label(b);
      sub = status(sel);
      if (b.k === "bus") {
        const line = M.busRoutes(s, M.isStorm(s) ? M.inspect(s, true) : m).find(
          (f) => f.stop === sel,
        );
        if (line)
          sub =
            M.pos(line.path[0]) +
            " 港まで片道 " +
            (line.path.length - 1) +
            "区画";
      }
      actions = btn("cancel", "閉じる") + btn("detail", "詳細・改良", "gold");
    } else if (mode === "road") {
      title = anchor < 0 ? "道路の始点を選ぶ" : "道路の終点を選ぶ";
      sub =
        anchor < 0
          ? "港か空き地を押し、次に終点を押します。"
          : "始点 " +
            M.pos(anchor) +
            "　・　1区画 " +
            money(M.price(s, "road"));
      actions = btn("finish", "終了", "subtle");
    } else if (mode !== "inspect") {
      title = M.types[mode].name + "　" + money(M.price(s, mode));
      sub = M.types[mode].note;
      if (mode === "port" && !m.built.port) {
        title = "浜辺を押して、港の位置を決める";
        sub =
          "金色の区画から選べます。港は" + money(M.price(s, "port")) + "です。";
      } else actions = btn("finish", "終了", "subtle");
    } else if (tab === "people" && s.pop && !auto) {
      title =
        s.accepted >= 0
          ? "約束　" + M.requests[s.accepted][0] + "　" + s.kept + "/3か月"
          : "島民の顔を押して話を聞く";
      sub =
        s.accepted >= 0
          ? M.requests[s.accepted][1]
          : "暮らしの相談や仕事の依頼が届いています。";
      actions = btn("person-" + M.request(s, m), "話す", "gold");
    } else if (auto) {
      title = "自動進行中";
      sub = "イベントが起きると一時停止します。";
    } else {
      title = s.news && tab === "build" ? s.news : g[0];
      sub =
        s.news && tab === "build"
          ? g[1]
          : "建物を押すと、詳細や改良を確認できます。";
      const advice = M.journeyInfo(s, m);
      if (advice && tab === "build" && !s.news) {
        title = advice.title;
        sub = journeyHint(advice);
        actions = btn("journey", "条件を見る", "subtle");
      } else if (s.pop && m.change <= 0 && !s.news && !m.busy) {
        title = "人口 " + num(s.pop) + "人　" + growthTip()[0];
        sub = "今の条件での見込み " + num(m.target) + "人";
        actions = btn("growth", "見通し", "subtle");
      }
      if (m.inactive.length) {
        title = "港につながっていない区画　" + m.inactive.length + "件";
        sub = "道路をつなぐと稼働します。";
        actions = btn("network", "場所を見る", "subtle");
      }
      if (s.alert) {
        title = "連続" + s.alert + "か月の危機";
        sub = "あと" + (6 - s.alert) + "か月で再建が必要です。";
        actions = btn("budget", "財政", "subtle");
      }
    }
    $("plan").innerHTML =
      `<div class="prompt"><div><span>${esc(title)}</span><small>${esc(sub)}</small></div>${actions ? '<div class="cta">' + actions + "</div>" : ""}</div>`;
    $("next").textContent =
      s.ev || s.bad ? "知らせを読む" : pending ? "建設を決定中" : "翌月へ　→";
    $("next").disabled = !!pending;
    $("auto").disabled = !!pending || !!s.ev || !!s.bad;
    $("auto").innerHTML = auto ? "Ⅱ　停止" : "▶　自動";
    persistence();
    mark();
    speakers();
  }
  function status(i) {
    const b = s.board[i];
    if (!b) return "空き地";
    if (b.off) return "休止中　維持費なし";
    if (b.left) return "工事中　あと" + b.left + "か月";
    if (b.damage) return "損傷　あと" + b.damage + "か月で復旧";
    if (!m.active.has(i)) return "港までの道路が必要です";
    if (M.isStorm(s) && !M.inspect(s, true).active.has(i))
      return "高潮のため一時通行止め";
    return (
      "稼働中　維持費 " +
      money(Math.round((M.types[b.k].upkeep * b.l * s.price) / 100)) +
      " / 月"
    );
  }
  function redraw(flash = [], reset = false) {
    s = current();
    m = M.inspect(s);
    paint(flash);
    stats();
    drawPanel(reset);
    planBar();
    clockView();
  }
  function selectCell(i) {
    say("");
    if (view || pan) return;
    if (s.bad || s.ev) {
      eventBox();
      return;
    }
    stop();
    hover = -1;
    if (i < 0) {
      say("島の平地か海岸を選んでください。");
      return;
    }
    focus = i;
    if (mode === "inspect") {
      sel = i;
      pending = null;
      if (s.board[i]) detail();
      else {
        say(M.pos(i) + "　空き地。建設メニューから建物を選べます。");
        tab = "build";
        drawPanel(false);
      }
    } else if (mode === "road" && anchor === -1) {
      if (!s.board[i] || M.walk(s.board[i])) {
        anchor = i;
        sel = -1;
      } else say("道路は港、道、空き地から始められます。");
    } else {
      const p = M.plan(s, mode, i, anchor < 0 ? i : anchor);
      if (!p.ok) {
        if (s.board[i] && mode !== "road") {
          sel = i;
          pending = null;
          detail();
        } else {
          sel = -1;
          pending = null;
          say(
            p.why +
              (p.cost > s.cash && s.cash < 500 && s.grantAt <= s.t
                ? " 「運営」から緊急交付金を受け取れます。"
                : ""),
            3900,
          );
        }
      } else {
        sel = i;
        pending = p;
      }
    }
    planBar();
  }
  function commit() {
    if (!pending || !pending.ok) return;
    const { k, i, a } = pending;
    undoPoint();
    let p = M.build(s, k, i, a);
    if (!p.ok) {
      history.pop();
      say(p.why);
      return;
    }
    pop.close();
    const msg = M.award(s, M.inspect(s));
    s.news = "";
    resetSelection();
    if (k === "port" && !s.board.some((b) => b?.k === "road")) {
      mode = "road";
      anchor = i;
    } else if (k === "road") {
      mode = "road";
      anchor = i;
    } else if (["up", "clear", "sleep", "repair"].includes(k)) mode = "inspect";
    else if (k === "home" && !s.pop) mode = "inspect";
    else if (!["home", "shop", "park", "wall"].includes(k)) mode = "inspect";
    redraw(p.fresh);
    remember();
    if (small() && k === "port" && z === 1) {
      cx = W.point(i)[0];
      cy = 674;
      z = 1.62;
      camera();
    }
    say(msg ? "達成　" + msg : p.desc + "　" + money(p.cost), 1600);
  }
  function detail() {
    const i = sel,
      b = s.board[i];
    if (!b) return;
    const a = M.types[b.k],
      h = m.profile.find((v) => v.i === i);
    let info = `<div class="who"><canvas id="detailIcon" width="128" height="124"></canvas><div><h3>${status(i)}</h3><p>${a.note}</p></div></div>`;
    if (b.k === "port") info += portAction();
    if (h)
      info +=
        family(i) +
        metric("入居できる人数", h.cap + "人") +
        metric(
          "利用できる施設",
          [...h.services, ...(h.bus ? ["bus"] : [])]
            .map((k) => M.types[k].name)
            .join("、") || "なし",
        ) +
        metric("高潮への備え", h.safe ? "あり" : "低地・避難先なし");
    if (b.k === "bus") {
      const line = M.busRoutes(s, M.isStorm(s) ? M.inspect(s, true) : m).find(
        (f) => f.stop === i,
      );
      if (line)
        info +=
          metric(
            "路線バス",
            M.pos(line.path[0]) + " 港まで " + (line.path.length - 1) + "区画",
          ) + btn("locate-" + i, "路線を地図で見る", "subtle full");
    }
    if (a.jobs) info += metric("働き口", a.jobs * b.l + "人分");
    for (let name of ["repair", "up", "sleep", "clear"]) {
      let p = M.plan(s, name, i);
      if (!p.desc) continue;
      info += btn(
        "edit-" + name,
        "<b>" +
          p.desc +
          (p.cost ? "　" + money(p.cost) : "") +
          "</b><small>" +
          esc(
            p.why ||
              outlookText(p) ||
              (name === "up" ? "確認してから決定します。" : ""),
          ) +
          "</small>",
        "list",
        !p.ok,
      );
    }
    modal(M.pos(i) + "　" + M.label(b), info);
    W.icon($("detailIcon"), M.art(b));
  }
  function clockView() {
    $("timebar").style.transform =
      "scaleX(" +
      (auto ? Math.min(1, countdown / (+$("speed").value * 1000)) : 0) +
      ")";
  }
  function stop() {
    auto = false;
    countdown = 0;
    clockView();
    $("auto").textContent = "▶　自動";
  }
  function advance(isAuto = false) {
    if (!isAuto) {
      stop();
      say("");
    }
    if (s.ev || s.bad) {
      eventBox();
      return;
    }
    if (pending) {
      say("建設を確定するか、取り消してください。");
      return;
    }
    if (!M.tick(s)) return;
    countdown = 0;
    forget();
    resetSelection();
    mode = "inspect";
    skin = "";
    if (s.ev || s.bad) stop();
    redraw();
    remember();
    if (s.ev || s.bad) eventBox();
    else if (!isAuto || s.news)
      say(
        s.news ||
          M.when(s.t) +
            "　人口 " +
            signed(s.growth) +
            "人　収支 " +
            signed(s.history.at(-1)[5]) +
            "万円",
        2000,
      );
  }
  function modal(title, body, wide = false) {
    stop();
    $("heading").textContent = title;
    $("content").innerHTML = body;
    pop.classList.toggle("broad", wide);
    if (!pop.open) pop.showModal();
    pop.scrollTop = 0;
  }
  function eventBox() {
    if (s.bad) {
      modal(
        s.bad,
        scene(s.bad === "財政再建" ? "chapter9" : "chapter10") +
          "<p>資金の赤字または満足度12以下が6か月続きました。街を残したまま新しい評議会で再建できます。資金不足の場合は維持費が高い施設を一部休止します。</p>" +
          btn("recover", "この島で再建する", "gold full") +
          btn("album", "今の島を振り返る", "subtle full") +
          btn("reset", "無人島からやり直す", "subtle full"),
      );
      return;
    }
    if (!s.ev) return;
    const e = M.Tales[s.ev],
      p = M.activeWho(s, m, e.who);
    const rename = (t) => namesAt(t, s.t);
    let msg = rename(e.text);
    const arc = M.journeys.find((a) => a.id === s.ev);
    const end = M.journeyInfo(s, m);
    const ending = end?.ends.includes(s.ev)
      ? end.checks
          .map((c) => c.label + " " + c.value + " / " + c.goal + c.unit)
          .join("　") + (s.ev === "seashell" ? "　家族3人が入居" : "")
      : "";
    const notice =
      ending ||
      (arc
        ? "約束は" +
          arc.months +
          "か月後に判定。「住民」で条件を確認できます。" +
          (arc.id === "suitcases" ? "家族の入居枠も予約できます。" : "")
        : s.ev === "storm" || s.ev === "rescue"
          ? "防災 " +
            m.safety +
            "　／　通行止め " +
            M.inspect(s, true).cuts.size +
            "区画　／　防災57で広域支援"
          : s.ev.startsWith("eve")
            ? "台風は来月です。今の防災は" + m.safety + "です。"
            : s.ev === "yard"
              ? "ここで決めた港の用途は今後の出来事につながります。"
              : "");
    const gear =
      ["storm", "heat", "fire"].includes(s.ev) && s.t >= s.powerAt
        ? btn("storage", "備蓄を見る　／　移動電源車　防災＋20", "subtle full")
        : "";
    const choices = M.choices(s, m)
      .map((c) =>
        btn(
          "decision-" + c.i,
          `<div class="row"><b>${c.text}</b><span>›</span></div>${arc ? `<small class="milestone">${arc.tracks[c.i].map(([, name, n, unit]) => name + n + unit).join(" ＋ ")}</small>` : e.art.startsWith("shore") ? '<small class="milestone">' + c.result + "</small>" : ""}<small class="${c.need ? "blocked" : ""}">${c.need || "資金 " + signed(c.cash) + "万　満足度 " + signed(c.mood) + "　信頼 " + signed(c.rel) + (c.months ? "　・ " + c.months + "か月" : "")}</small>`,
          "option",
          !!c.need,
        ),
      )
      .join("");
    modal(
      rename(e.title),
      btn(
        "zoomPhoto",
        scene(e.art, e.art.startsWith("shore") ? "evArt shore" : "evArt") +
          "<span>写真を拡大</span>",
        "zoomPhoto",
      ) +
        `<div class="who">${face(e.who)}<div><strong>${p.name}</strong>　${p.role}<small>　${M.when(s.t)}</small></div></div><p style="margin-top:10px">${msg}</p>${notice ? '<div class="notice">' + notice + "</div>" : ""}${gear}<div class="choices">${choices}</div>`,
    );
  }
  function decision(i) {
    if (!M.decide(s, i)) return;
    say("");
    pop.close();
    resetSelection();
    forget();
    mode = "inspect";
    redraw();
    remember();
    if (tab !== "build" || s.journey.active >= 0) say(s.news, 4300);
  }

  function promiseCard(i) {
    const [title, condition, met] = M.requests[i],
      a = s.accepted,
      ok = met(m);
    const state = !s.pop
      ? "最初の住民が引っ越すと約束できます。"
      : s.ev || s.bad
        ? "先に届いている知らせを開いてください。"
        : a === i
          ? "あと" + (s.until - s.t) + "か月　達成 " + s.kept + " / 3か月"
          : a >= 0
            ? "ほかの住民と約束中です。"
            : s.invite[i] > s.t
              ? "次の相談まで" + (s.invite[i] - s.t) + "か月"
              : "";
    return (
      "<h3>住民との約束　／　" +
      title +
      "</h3><p>" +
      condition +
      "</p>" +
      metric("今の状況", ok ? "条件を満たしています" : "整備が必要です") +
      "<p>1年以内に3か月連続で達成すると、信頼が16上がり協力金120万円が入ります。未達成の場合は信頼が6下がります。</p>" +
      (state
        ? '<div class="notice">' + state + "</div>"
        : btn("promise-" + i, "この約束を引き受ける", "gold full"))
    );
  }
  function residents() {
    const d = M.distribute(s, m),
      a = s.accepted,
      i = a >= 0 ? a : M.request(s, m);
    const intro =
      a >= 0
        ? panelBtn(
            "person-" + i,
            "約束中　" + M.requests[a][0],
            s.kept + " / 3か月　あと" + (s.until - s.t) + "か月",
          )
        : "";
    return (
      '<div class="pHead"><h3>島に暮らす人々</h3><span>第' +
      s.generation +
      "世代　人口 " +
      signed(s.growth) +
      "人 / 月</span></div>" +
      "<p>子ども " +
      num(d.child) +
      "人　現役世代 " +
      num(d.adult) +
      "人　高齢者 " +
      num(d.elder) +
      "人" +
      (d.away ? "　仮住まい " + num(d.away) + "人" : "") +
      "</p>" +
      intro +
      journeyButton() +
      btn("growth", "人口の見通し　→", "subtle full") +
      btn("coverage", "生活圏と通勤を確認　→", "subtle full") +
      [i, ...M.lives.map((_, j) => j).filter((j) => j !== i)]
        .map(personCard)
        .join("")
    );
  }
  function storage() {
    const power = s.t >= s.powerAt,
      aid = s.t >= s.grantAt;
    modal(
      "備蓄と緊急支援",
      scene("chapter4") +
        "<p>時間を進めずに使えます。移動電源車は12か月、緊急交付金は24か月で再び利用できます。</p>" +
        btn(
          "stock-power",
          "<b>移動電源車　防災 ＋20</b><small>" +
            (!s.pop
              ? "住民が引っ越してから使えます"
              : power
                ? "防災は2か月、追加電力200人分は3か月有効"
                : "整備中　あと" + (s.powerAt - s.t) + "か月") +
            "</small>",
          "option",
          !s.pop || !power || !!s.bad,
        ) +
        btn(
          "stock-aid",
          "<b>緊急交付金　＋320万円</b><small>" +
            (!aid
              ? "次回まで" + (s.grantAt - s.t) + "か月"
              : "資金500万円未満なら開拓前でも使えます") +
            "</small>",
          "option",
          !aid || !!s.bad || s.cash >= 500,
        ) +
        (s.ev ? btn("event", "対応に戻る", "subtle full") : ""),
    );
  }
  function dispatch(k) {
    if (!M.stock(s, k)) return;
    pop.close();
    forget();
    redraw();
    remember();
    if (s.ev) eventBox();
    else say(s.news);
  }
  function portChoice() {
    if (!M.convertPort(s)) return;
    forget();
    resetSelection();
    redraw();
    remember();
    eventBox();
  }
  function family(i) {
    const d = M.distribute(s, m).family.find((f) => f.i === i);
    if (!d) return "";
    return (
      metric("この区画の住民", num(d.size) + "人") +
      "<p>子ども " +
      d.child +
      "人　現役世代 " +
      d.adult +
      "人　高齢者 " +
      d.elder +
      "人</p>" +
      familyNotes(i)
    );
  }
  function portAction() {
    if (s.portPlan < 0) return "";
    let text =
      s.reopen > s.t
        ? "あと" + (s.reopen - s.t) + "か月で再整備できます。"
        : "整備費300万円。用途を決め直すと、島民から新たな相談が届きます。";
    return (
      "<h3>港の再整備</h3><p>現在の用途　" +
      ["造船所", "貨物埠頭", "防災公園"][s.portPlan] +
      "</p>" +
      btn(
        "portChoice",
        "整備方針を見直す　300万円",
        "subtle full",
        s.cash < 300 || s.reopen > s.t || !!s.bad || !!s.ev,
      ) +
      '<div class="muted">' +
      text +
      "</div>"
    );
  }
  function council() {
    return panelBtn(
      "delegate",
      s.delegate ? "日常の相談を自分で決める" : "日常の相談を評議会に任せる",
      s.delegate
        ? "委任中。以前の判断を繰り返します。"
        : "選んだことがある身近な相談のみ前例に沿って進行。災害や初めての相談は止まります。",
    );
  }

  function coverage() {
    modal(
      "住宅から通える範囲",
      "<p>稼働中の住宅の定員で集計しています。市場と公園は3区画、学校は4区画、病院は5区画が基本です。バスがあれば公園以外に3区画遠くまで通えます。</p>" +
        bar("買い物", m.market) +
        bar("公園", m.green) +
        bar("通学", m.learn) +
        bar("医療", m.health) +
        bar("バス", m.bus) +
        bar("高潮への備え", m.safe) +
        metric(
          "働き口 / 働ける住民",
          m.jobs + " / " + Math.round(s.pop * 0.58) + "人",
        ) +
        metric("今の条件で見込める人口", num(m.target) + "人") +
        tripReport() +
        btn("network", "施設ごとの状態を見る", "subtle full"),
    );
  }
  function person(i) {
    const p = M.activeWho(s, m, i),
      a = M.types[p.k],
      past = s.log.filter((r) => r.who === i);
    let answer = `<div class="who">${face(i)}<div><strong>${p.name}</strong>　${p.role}<small>　第${s.generation}世代</small></div></div>${bar("信頼", p.trust)}<div class="notice">「${p.answer}」</div><p>${a.name}　稼働中 ${m.by[p.k].length}件　／　建設費 ${money(M.price(s, p.k))}</p>`;
    answer += promiseCard(i);
    answer +=
      btn(
        "use-" + p.k,
        "地図で" + a.name + "を造る",
        s.accepted === i ? "gold full" : "subtle full",
        !!s.bad || !!s.ev,
      ) + btn("coverage", "生活圏を確認", "subtle full");
    if (past.length)
      answer += "<h3>この仕事にまつわる記録</h3>" + logList(past.slice(0, 6));
    modal("住民との対話", answer);
  }
  function chart(index, name) {
    let arr = s.history.slice(-120).map((a) => a[index]);
    if (arr.length < 2)
      return '<p class="notice">2か月進むとグラフが表示されます。</p>';
    const L = Math.min(...arr, index === 3 ? 90 : 0),
      H = Math.max(1, ...arr, index === 3 ? 110 : 0);
    const yy = (v) => 8 + ((H - v) / (H - L)) * 76;
    let pts = arr
      .map((v, i) =>
        [((i / (arr.length - 1)) * 478 + 6).toFixed(1), yy(v).toFixed(1)].join(
          ",",
        ),
      )
      .join(" ");
    return `<div class="row"><span>${name}　直近${arr.length}か月</span><b>${Math.min(...arr)} 〜 ${Math.max(...arr)}</b></div><svg class="chart" viewBox="0 0 490 92" role="img" aria-label="${name}"><path d="M6 8H484 M6 46H484 M6 84H484" stroke="#ffffff26"/><polygon points="6,87 ${pts} 484,87" fill="#7bf9c715"/><polyline points="${pts}" fill="none" stroke="#92e5c5" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8"/></svg>`;
  }
  function civic(n=-1){
    const c=s.civic;
    const card=(j)=>{
      const q=M.proposal(s,j),d=M.districts[j],p=M.programs[j-4];
      const info=d?"＋"+d.sites.length+"区画　"+d.sites.map(M.pos).join("・")+"／完成後 月"+d.sites.length*3+"万円":
        p[3]+" "+m[p[2]]+"％ → 目標"+p[4]+"％／月30万円";
      return btn("offer-"+j,"<b>"+q.name+"</b><small>"+info+"<br>"+(q.reason||money(q.cost)+" ・ "+q.months+"か月")+"</small>","list",!!q.reason);
    };
    if(n>=0){
      const q=M.proposal(s,n);
      if(!q||q.reason)return civic();
      const d=M.districts[n],p=M.programs[n-4];
      const preview={...s,civic:{...c,job:n,left:q.months},cash:s.cash-q.cost};
      const m2=M.inspect(preview);
      return modal(q.name,scene(d?"chapter3":"life3","widePhoto")+
        "<p>"+(d?"完成後、地図に新しい土地が加わります。港から道路をつないでください。維持費は月"+d.sites.length*3+"万円（基準物価）。":
        p[3]+"は開始時に"+m[p[2]]+"％から"+m2[p[2]]+"％へ。3年間のうち24か月、"+p[4]+"％以上を維持すると信頼＋15、満足度＋6。未達は信頼−4、満足度−2。毎月30万円（基準物価）。")+"</p>"+
        metric("着手金",money(q.cost))+metric("着手後の資金",money(preview.cash))+metric("期間",q.months+"か月")+
        "<p>着手後は取り消せません。</p>"+btn("invest-"+n,"この計画を始める","gold full")+btn("civic","一覧に戻る","subtle full"));
    }
    const p=M.programs[c.job-4];
    modal("国土開発と再開発",
      metric("資金",money(s.cash))+metric("使用中",s.board.filter(Boolean).length+" / "+M.land(s).length+"区画")+
      (c.left?'<div class="notice">'+M.proposal(s,c.job).name+"　残り"+c.left+"か月"+(p?"<br>"+p[3]+m[p[2]]+"％　達成 "+c.met+" / 24か月":"")+"</div>":"<p>同時に進められる計画は1件です。</p>")+
      "<h3>丘の造成と海の埋め立て</h3>"+[0,1,2,3].map(card).join("")+
      "<h3>暮らしの3年計画　成功 "+c.wins+" / "+c.rounds+"件</h3><p>期間中は対象施設の利用範囲が2区画広がります。終了後も繰り返し挑戦できます。</p>"+[4,5,6].map(card).join(""));
  }
  function budget() {
    const taxable = !(s.ev || s.bad);
    modal(
      "国庫と物価",
      `<div class="citygrid">${stat("現在の資金", money(s.cash))}${stat("来月の収支見込み", sign(m.net) + "万")}</div><h3>ひと月の内訳</h3>${metric("税収", money(m.tax))}${metric("港の取引", money(m.exports))}${metric("移住支援金", money(m.aid))}${metric("維持費と復旧費", money(-m.maintenance - m.disaster))}${metric("島民への還元", money(-m.refund))}<h3>住民税を決める</h3><div class="row"><span>6%</span><input id="tax" type="range" min="6" max="18" value="${s.tax}" aria-label="税率" ${taxable ? "" : "disabled"}><span>18%</span>${btn("applyTax", s.tax + "％に設定", "subtle", !taxable)}</div><div id="forecast" class="notice"></div><p>税率が高いと暮らしの負担が増えます。資金のうち ${money(4400 + Math.min(48000, s.pop * 2))} を超えた分は毎月島民へ還元します。超過分のうち3,000万円までが9％、それを超える部分は25％です。</p><h3>物価指数　${s.price.toFixed(1)}　基準100</h3>${chart(3, "物価")}<p>食料や電力の不足で物価が上がり、供給が増えると下がります。今の建設費と維持費に反映されます。</p>${metric("食料　供給 / 需要", m.supply + " / " + s.pop)}${metric("電力　供給 / 需要", m.power + " / " + m.load)}${btn("network", "施設の改良と休止", "subtle full")}`,
    );
    function forecast() {
      let tax = +$("tax").value,
        projected = M.inspect({ ...s, tax });
      document.querySelector("[data-go=applyTax]").textContent =
        tax + "％に設定";
      $("forecast").textContent =
        "予測収支 " +
        signed(projected.net) +
        "万円　／　暮らしの評価 " +
        projected.appeal +
        "点";
    }
    $("tax").oninput = forecast;
    forecast();
  }
  function safety() {
    let risk = M.inspect(s, true);
    modal(
      "防災本部",
      scene("alert5") +
        metric("現在の防災", m.safety + " / 100") +
        metric("高潮時に冠水する道路", risk.cuts.size + "区画") +
        metric("嵐でも港から通えるバス停", risk.by.bus.length + "件") +
        metric("利用できる避難塔", m.by.refuge.length + "件") +
        bar("安全な住宅", m.safe) +
        '<p class="report">南側の3列は高潮に注意。道路を改良すると高架になり、防潮堤は左右3列の道を守ります。港からバス停まで通れるルートがあると、台風の日もバスを出せます。防災57以上なら隣島の支援に向かえます。</p>' +
        btn("flood", "地図で冠水の範囲を見る", "gold full") +
        btn(
          "use-refuge",
          "避難塔の場所を選ぶ",
          "subtle full",
          !!s.ev || !!s.bad,
        ),
    );
  }
  function network() {
    let report = M.land(s)
      .filter((i) => s.board[i])
      .sort((i, j) => Number(m.active.has(i)) - Number(m.active.has(j)));
    modal(
      "施設の稼働状況",
      "<p>稼働していない施設が先に並びます。選ぶと地図で位置を確認できます。</p>" +
        (report
          .map((i) =>
            panelBtn(
              "locate-" + i,
              M.pos(i) + "　" + M.label(s.board[i]),
              status(i),
            ),
          )
          .join("") || '<div class="notice">まだ建物がありません。</div>'),
    );
  }
  function goals() {
    let g = M.goal(s);
    modal(
      "開拓手帳",
      scene("chapter1") +
        "<h3>次の目標　" +
        g[0] +
        "</h3><p>" +
        g[1] +
        "</p>" +
        metric("達成報酬", money(g[3])) +
        "<h3>開拓の記録</h3>" +
        M.missions
          .map(
            ([a, b], i) =>
              '<div class="metric"><b class="' +
              (i < s.done.length ? "positive" : "") +
              '">' +
              (i < s.done.length ? "✓ " : "") +
              a +
              "</b><p>" +
              b +
              "</p></div>",
          )
          .join("") +
        '<div class="notice">10の目標の後も発展事業が続きます。達成済み ' +
        s.project +
        "件</div>",
    );
  }
  function album() {
    modal(
      "街の歩み",
      '<div class="district"><figure id="past"><figcaption>上陸前</figcaption></figure><figure id="now"><figcaption>' +
        M.when(s.t) +
        "</figcaption></figure></div>" +
        metric("これまでの最大人口", s.peak + "人") +
        metric("発展事業の達成回数", s.project + "回") +
        metric("隣島への救援", s.arms + "回") +
        "<h3>人口と財政</h3>" +
        chart(1, "人口") +
        chart(2, "資金") +
        chart(3, "物価指数") +
        "<h3>年末の記録</h3>" +
        (s.record.length
          ? s.record
              .slice()
              .reverse()
              .map((r) =>
                metric(
                  M.year(r[0]) + "年目",
                  num(r[1]) +
                    "人　" +
                    money(r[2]) +
                    "　物価 " +
                    r[3].toFixed(1),
                ),
              )
              .join("")
          : "<p>毎年12月に決算を記録します。</p>"),
      true,
    );
    $("past").prepend(W.pictureOf(M.start()));
    $("now").prepend(W.pictureOf(s));
  }
  const samples = [
    ["小さな集落", "港と市場、2区画の住宅", 1],
    ["バスが走る港町", "通学と通勤を支える街", 2],
    ["海辺の都市", "高層住宅と地元の雇用", 3],
    ["台風上陸", "高潮と海岸道路の冠水", 1],
    ["港の夏祭り", "花火と夜景", 3],
    ["海を越える救援", "高架道路と防災の備え", 3],
    ["三人家族の移住", "半年で住まいを整える", 1],
    ["人口145人の壁", "住宅と働き口を比べる", 1],
    ["15年目の満島","国土開発と再開発を試す",3],
  ];
  function preset(i) {
    let a = M.example(samples[i][2]);
    if(i===8){
      while(a.t<168){
        if(a.ev) M.decide(a,M.choices(a).find(c=>!c.need).i);
        if(a.bad) M.recover(a);
        M.tick(a);
      }
      if(a.ev) M.decide(a,M.choices(a).find(c=>!c.need).i);
      a.cash=30000;
      for(const j of M.ids)if(!a.board[j])M.build(a,"road",j);
      a.cash=14000;
    }
    if (i === 6) {
      for (let n = 0; n < 36; n++) {
        M.tick(a);
        if (a.ev === "suitcases") break;
        if (a.ev) M.decide(a, M.choices(a).find((c) => !c.need).i);
      }
    }
    if (i === 7) {
      a = M.start();
      M.build(a, "port", M.tile(6, 8));
      M.build(a, "road", M.tile(6, 1), M.tile(6, 8));
      for (const y of [2, 4, 6]) M.build(a, "home", M.tile(5, y));
      for (let n = 0; n < 36; n++) {
        M.tick(a);
        if (a.ev) M.decide(a, M.choices(a).find((c) => !c.need).i);
      }
      a.news = "";
      a.cash = 1800;
    }
    if (i === 3) {
      a.ev = "storm";
      a.climate = "storm";
      a.bonus = { ready: 2 };
      a.portPlan = 0;
    }
    if (i === 4) {
      a.ev = "festival";
      a.festival = 1;
    }
    if (i === 5) {
      a.ev = "rescue";
      a.climate = "storm";
    }
    return a;
  }
  function pickSamples() {
    modal(
      "街の見本",
      "<p>見本で遊んでも自分の島に影響しません。上の「自分の島へ」でいつでも戻れます。</p>" +
        btn("lab", "演出を確認する", "gold full") +
        '<h3>街を選ぶ</h3><div class="district">' +
        samples
          .map(([title, sub], i) =>
            btn("demo-" + i, "<b>" + title + "</b><small>" + sub + "</small>"),
          )
          .join("") +
        "</div>",
      true,
    );
    samples.forEach((_, i) => {
      const a = preset(i);
      document
        .querySelector('#content [data-go="demo-' + i + '"]')
        .prepend(
          W.pictureOf(
            a,
            i === 4 ? "twilight" : i === 3 || i === 5 ? "storm" : "bay",
          ),
        );
    });
  }
  function jump(n) {
    if (!sample) mainUndo = history;
    sample = n < 0 ? null : preset(n);
    history = sample ? [] : mainUndo;
    tab = "build";
    pop.close();
    stop();
    resetSelection();
    mode = sample || self.board.some(Boolean) ? "inspect" : "port";
    skin = "";
    fit();
    redraw([], true);
    window.scrollTo(0, 0);
    if(n===8)return civic();
    if (s.ev || s.bad) eventBox();
    else
      say(
        sample
          ? "見本です。自分の島には保存しません。"
          : "自分の島に戻りました。",
      );
  }
  function menu() {
    let old = local
      ? ""
      : '<a class="list" href="/classic/">' +
        (legacy ? "前のセーブから再開" : "旧版で遊ぶ") +
        "　／　独立までの半年　›</a>";
    modal(
      "澪の共和国",
      `<p>港から育つ島　／　v0.7.0</p>${!local && location.protocol !== "file:" ? '<a class="list" href="/tideways/"><b>群島編で遊ぶ　›</b><small>鉄道・航路・群島杯。今の島はここに残ります。</small></a>' : ""}${sample ? panelBtn("return", "自分の島へ戻る") : ""}${panelBtn("guide", "遊び方", "建設、月の進め方、財政再建")}${panelBtn("samples", "街の見本", "移住の相談、人口145人の壁、夏祭り、台風")}${panelBtn("lab", "演出を確認", "船、飛行機、街の人、車、雨、花火")}${panelBtn("eco", eco ? "演出を動かす" : "演出を止めて省電力にする")}${panelBtn("saveMenu", "セーブデータの管理", "手元のファイルに保存・復元")}${old}${panelBtn("reset", sample ? "見本を最初から試す" : "無人島からやり直す")}`,
    );
  }
  function guide() {
    modal(
      "島の育て方",
      scene("chapter0") +
        `<h3>まず、港と一本の道</h3><p>建設で港を選び、金色の浜辺を押して決定します。最初の港がそのまま道路の始点になります。山の方へ3区画ほど離れた所を押し、「敷設する」で道を造ります。道は続けて延ばせます。</p><h3>最初の住民を迎える</h3><p>住宅を選び、道のすぐ横の緑色の区画を押して建設します。斜めはつながりません。「翌月へ」で住民が引っ越してきます。手動なら建設中に時間は進みません。自動なら1か月を2〜30秒から選べます。</p><h3>好きな場所で育てる</h3><p>道路は始点と終点を押すか、ドラッグして敷きます。角を曲げる場所で区切れば経路を指定できます。病院や学校などの建設前に、使える住宅は緑、圏外は橙の破線で示します。割合は現在の住宅定員を基準にした見込みです。住民タブで地図の顔を押すと相談を聞けます。約束は1年以内に3か月続けて達成しましょう。＋で拡大し、十字矢印のボタンとドラッグで移動できます。「調査」で建物を押すと改良・修理・休止・撤去を選べます。改良で住宅を高層化し、道路を高架化できます。</p><h3>住宅を増やしても人が来ないとき</h3><p>画面上の「人口」を押すと、住宅・入居希望・働き口・電力・食料ごとに何人まで暮らせるかを比較できます。建設時に出る人口の目安は、その建物が完成し、ほかの条件が同じときに時間をかけて近づく人数です。</p><h3>島民の物語</h3><p>移住、造船、帰島の相談は、半年から1年後の街によって結末が変わります。「住民」で期限と条件を確認できます。移住の家族には3人分の空きを予約できます。迎えた家族は住んでいる家からもたどれます。バスの路線は「住民」の「生活圏と通勤」から地図で確認できます。</p><h3>島の暮らしを続ける</h3><p>住民の希望と暮らしの範囲を見ながら税率や施設を調整します。30年で島の働き手が次の世代に交代します。資金が赤字か満足度12以下の月が6か月続くと評議会が交代しますが、街は残せます。</p><h3>時間と記録</h3><p>相談、メニュー、建設の選択、別のタブへの移動で自動進行が止まります。月をまたぐ前の建設は16件まで戻せます。記録には直近60件の出来事と10年分の月次推移、30年分の決算が残ります。</p>` +
        btn("close", "島に戻る", "gold full"),
    );
  }
  function saveMenu() {
    modal(
      "セーブデータの管理",
      "<p>このブラウザに自動保存します。別の端末へ移すときや、ブラウザのデータを消す前は、ファイルにも保存してください。開いた場所が変わると以前の記録が見えないことがあります。</p>" +
        (broken || !storageOK
          ? '<div class="notice">自動保存を利用できません。ファイルに保存してください。</div>'
          : "") +
        panelBtn(
          "export",
          "自分の島をファイルに保存",
          M.when(self.t) + "　" + num(self.pop) + "人",
        ) +
        panelBtn(
          "import",
          "ファイルから島を復元",
          "内容を確認してから置き換えます。",
        ) +
        panelBtn("reset", sample ? "見本だけやり直す" : "無人島からやり直す"),
    );
  }
  function askReset() {
    modal(
      "無人島からやり直しますか？",
      "<p>" +
        (sample
          ? "この見本だけを初期化します。"
          : "現在の島の開拓記録がすべて消えます。残したい場合は先にファイルに保存してください。") +
        "</p>" +
        (sample ? "" : btn("export", "先にファイルへ保存", "subtle full")) +
        '<div class="row">' +
        btn("close", "キャンセル", "subtle full") +
        btn("wipe", "やり直す", "gold full") +
        "</div>",
    );
  }
  function replace(state) {
    if (sample) sample = state;
    else {
      self = state;
      broken = false;
    }
    resetSelection();
    tab = "build";
    forget();
    skin = "";
    stop();
    mode = state.board.some(Boolean) ? "inspect" : "port";
    pop.close();
    redraw([], true);
    fit();
    remember();
    window.scrollTo(0, 0);
    if (s.ev || s.bad) eventBox();
  }
  $("loadsave").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    let data;
    try {
      data = file.size < 450000 ? M.restore(await file.text()) : null;
    } catch {}
    if (!data) {
      modal(
        "読み込めません",
        "<p>この版で書き出した島のファイルを指定してください。自分の島は変更していません。</p>",
      );
      return;
    }
    restoreFile = data;
    modal(
      "自分の島を置き換えますか？",
      "<p>読み込む島　" +
        M.when(data.t) +
        "　人口 " +
        num(data.pop) +
        "人</p><p>現在の自分の島は置き換わります。</p>" +
        btn("export", "現在の島を先に保存", "subtle full") +
        '<div class="row">' +
        btn("close", "キャンセル", "subtle full") +
        btn("load", "置き換える", "gold full") +
        "</div>",
    );
  };

  function toggleView(film = false) {
    pop.close();
    stop();
    view = !view;
    lab = view && film;
    paused = false;
    document.body.classList.toggle("fullview", view);
    $("cinema").hidden = !lab;
    $("sky").hidden = lab;
    $("watch").textContent = view ? "島に戻る" : "全景";
    $("pan").hidden = view;
    world.speed(1);
    world.pause(false);
    $("rate").value = "1";
    skin = "";
    speakers();
    if (lab) {
      $("film").value = "bay";
      changeClip();
    } else paint();
    fit();
    window.scrollTo(0, 0);
  }
  function changeClip() {
    const code = $("film").value;
    clipGame = M.example(code === "bus" ? 2 : 3);
    if (code === "festival") clipGame.festival = 1;
    if (code === "storm")
      for (const b of clipGame.board) if (b?.k === "road") b.l = 1;
    world.seek(0);
    pauseFilm(false);
    paint();
    fit();
    if (code === "bus") {
      cx = 703;
      cy = 560;
      z = 1.65;
      camera();
    }
  }
  function pauseFilm(v) {
    paused = v;
    world.pause(v);
    $("pause").textContent = paused ? "再生" : "一時停止";
    filmTime();
  }
  function filmTime() {
    let t = world.time();
    if (!paused && t >= 32) {
      t %= 32;
      world.seek(t);
    }
    $("seek").value = t;
    $("second").textContent = t.toFixed(1) + " 秒";
  }
  $("film").onchange = changeClip;
  $("rate").onchange = () => world.speed(+$("rate").value);
  $("seek").oninput = () => {
    world.seek(+$("seek").value);
    pauseFilm(true);
  };
  function handle(action) {
    const [op, param] = action.split("-"),
      i = Number(param);
    switch (op) {
      case "otherSamples":
        pickSamples();
        break;
      case "samples":
        if (sample && action === "samples" && !pop.open) jump(-1);
        else pickSamples();
        break;
      case "return":
        jump(-1);
        break;
      case "demo":
        jump(i);
        break;
      case "close":
        pop.close();
        break;
      case "menu":
        menu();
        break;
      case "guide":
        guide();
        break;
      case "goals":
        goals();
        break;
      case "growth":
        growth();
        break;
      case "reserve":
        if (M.reserve(s)) {
          forget();
          redraw();
          remember();
          journey();
        }
        break;
      case "journey":
        journey();
        break;
      case "network":
        network();
        break;
      case "person":
        person(i);
        break;
      case "coverage":
        coverage();
        break;
      case "photos":
        photos();
        break;
      case "memory":
        memory(i);
        break;
      case "zoomPhoto":
        eventPhoto();
        break;
      case "album":
        album();
        break;
      case "civic": civic(); break;
      case "offer": civic(i); break;
      case "invest":
        if(M.invest(s,i)){
          forget(); resetSelection(); redraw(); remember();
        }
        civic(); break;
      case "budget":
        budget();
        break;
      case "safety":
        safety();
        break;
      case "applyTax": {
        if (M.taxRate(s, +$("tax").value)) {
          forget();
          remember();
          redraw();
          pop.close();
          say("住民税を" + s.tax + "％に設定しました。");
        }
        break;
      }
      case "event":
        eventBox();
        break;
      case "delegate":
        s.delegate = s.delegate ? 0 : 1;
        forget();
        redraw();
        remember();
        say(
          s.delegate
            ? "日常の相談を評議会に委任しました。"
            : "自分で判断します。",
        );
        break;
      case "storage":
        storage();
        break;
      case "stock":
        dispatch(param);
        break;
      case "portChoice":
        portChoice();
        break;
      case "promise":
        if (M.accept(s, i)) {
          pop.close();
          forget();
          redraw();
          remember();
          say("約束しました。1年以内に3か月続けて達成しましょう。");
        }
        break;
      case "decision":
        decision(i);
        break;
      case "recover":
        if (M.recover(s)) {
          pop.close();
          s.news = "評議会が再建を始めました。";
          redraw();
          remember();
        }
        break;
      case "reset":
        askReset();
        break;
      case "wipe":
        replace(M.start());
        break;
      case "saveMenu":
        saveMenu();
        break;
      case "import":
        $("loadsave").click();
        break;
      case "load":
        if (restoreFile) {
          sample = null;
          mainUndo = [];
          replace(restoreFile);
          restoreFile = null;
        }
        break;
      case "export": {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(self)], { type: "application/json" }),
        );
        link.download =
          "PortMira_" + M.year(self.t) + "y_" + M.month(self.t) + "m.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        break;
      }
      case "tab":
        tab = param;
        resetSelection();
        if (tab !== "build") mode = "inspect";
        if (tab === "build" && mode === "inspect" && !s.board.some(Boolean))
          mode = "port";
        drawPanel();
        planBar();
        if (small())
          document.querySelector("nav").scrollIntoView({ block: "nearest" });
        break;
      case "use":
        if (s.ev || s.bad) {
          eventBox();
          break;
        }
        pop.close();
        setTool(param);
        break;
      case "inspect":
      case "finish":
        setTool("inspect");
        break;
      case "undo":
        undo();
        break;
      case "cancel":
        sel = hover = focus = -1;
        pending = null;
        planBar();
        break;
      case "grid":
        if (mode === "inspect") inspectGrid = !inspectGrid;
        else grid = !grid;
        drawPanel(false);
        planBar();
        break;
      case "confirm":
        commit();
        break;
      case "detail":
        detail();
        break;
      case "locate":
        pop.close();
        stop();
        mode = "inspect";
        resetSelection();
        sel = i;
        hover = -1;
        z = 1.95;
        [cx, cy] = W.point(i);
        if (s.board[i]?.k === "bus") {
          const line = M.busRoutes(
            s,
            M.isStorm(s) ? M.inspect(s, true) : m,
          ).find((f) => f.stop === i);
          if (line) {
            const [x, y] = W.point(line.path[0]);
            cx = (cx + x) / 2;
            cy = (cy + y) / 2 + (small() ? 78 : 0);
            z = 1.42;
          }
        }
        camera();
        planBar();
        window.scrollTo(0, 0);
        break;
      case "edit":
        pending = M.plan(s, param, sel);
        if (pending.ok) {
          pop.close();
          mode = "inspect";
          anchor = hover = -1;
          planBar();
          window.scrollTo(0, 0);
        }
        break;
      case "auto":
        if (auto) {
          stop();
        } else if (!s.ev && !s.bad && !pending) {
          mode = "inspect";
          resetSelection();
          auto = true;
          countdown = 0;
          drawPanel(false);
        }
        planBar();
        break;
      case "step":
        advance();
        break;
      case "fit":
        fit();
        break;
      case "pan":
        pan = !pan;
        stop();
        hover = -1;
        planBar();
        break;
      case "plus":
        zoom(1.52);
        break;
      case "minus":
        zoom(1 / 1.52);
        break;
      case "sky":
        skin =
          light() === "bay"
            ? "twilight"
            : light() === "twilight"
              ? "storm"
              : "bay";
        paint();
        break;
      case "flood":
        pop.close();
        skin = "storm";
        mode = "inspect";
        resetSelection();
        paint();
        drawPanel(false);
        planBar();
        window.scrollTo(0, 0);
        say("高潮の予測です。実際の街に被害は出ません。");
        break;
      case "eco":
        eco = !eco;
        pop.close();
        paint();
        say(eco ? "省電力にしました。" : "演出を再開しました。");
        break;
      case "watch":
        toggleView(false);
        break;
      case "lab":
        toggleView(true);
        break;
      case "pause":
        pauseFilm(!paused);
        break;
    }
  }
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-go]");
    if (!button || button.disabled) return;
    const t = performance.now(),
      a = button.dataset.go;
    if (
      t - lastTap < 230 &&
      ["confirm", "step", "decision", "wipe"].includes(a.split("-")[0])
    )
      return;
    if (["confirm", "step", "decision", "wipe"].includes(a.split("-")[0]))
      lastTap = t;
    if (button.id === "samples" && sample) {
      jump(-1);
      return;
    }
    handle(a);
  });
  let press = null,
    fingers = new Map(),
    pair = null;
  const pinchDistance = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(b.x - a.x, b.y - a.y);
  };
  stage.addEventListener("pointerdown", (e) => {
    if (e.button > 0 && e.button !== 1) return;
    e.preventDefault();
    stage.focus({ preventScroll: true });
    const i = aim(e);
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size > 1) {
      pair = pinchDistance();
      press = null;
      return;
    }
    press = {
      x: e.clientX,
      y: e.clientY,
      i,
      cx,
      cy,
      moved: false,
      pan:
        pan ||
        view ||
        e.button === 1 ||
        e.shiftKey ||
        mode === "inspect" ||
        i < 0,
    };
  });
  stage.addEventListener("pointermove", (e) => {
    if (fingers.has(e.pointerId))
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size >= 2 && pair) {
      const d = pinchDistance(),
        [a, b] = [...fingers.values()];
      if (d > 3 && pair > 3)
        zoom(d / pair, screenPoint((a.x + b.x) / 2, (a.y + b.y) / 2));
      pair = d;
      return;
    }
    const i = aim(e);
    if (press) {
      let dx = e.clientX - press.x,
        dy = e.clientY - press.y;
      if (Math.hypot(dx, dy) < 6 && !press.moved) return;
      press.moved = true;
      if (press.pan) {
        cx = press.cx - dx / S;
        cy = press.cy - dy / S;
        camera();
        return;
      }
      if (
        mode === "road" &&
        press.i >= 0 &&
        (!s.board[press.i] || M.walk(s.board[press.i]))
      )
        anchor = press.i;
    }
    if (
      !view &&
      !pan &&
      i !== hover &&
      (!pending || press) &&
      mode !== "inspect"
    ) {
      hover = i;
      mark();
    }
  });
  function up(e) {
    const start = press;
    press = null;
    fingers.delete(e.pointerId);
    pair = null;
    hover = -1;
    if (
      e.type === "pointerup" &&
      start &&
      !(start.moved && start.pan) &&
      !pan &&
      !view
    )
      selectCell(aim(e));
    else mark();
  }
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
  stage.addEventListener("pointerleave", () => {
    hover = -1;
    if (!press) mark();
  });
  stage.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || small()) return;
      e.preventDefault();
      zoom(e.deltaY > 0 ? 0.84 : 1.2, screenPoint(e.clientX, e.clientY));
    },
    { passive: false },
  );
  document.addEventListener("keydown", (e) => {
    if (pop.open || e.target.matches("input,select")) return;
    if (e.key === "Escape") {
      if (view) toggleView(false);
      else setTool("inspect");
      return;
    }
    if (e.target !== stage) return;
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -M.C, ArrowDown: M.C }[
      e.key
    ];
    if (d) {
      e.preventDefault();
      let next = focus < 0 ? M.tile(8, mode === "port" ? 8 : 4) : focus + d;
      if (M.available(s,next) && (focus < 0 || M.dist(next, focus) === 1)) {
        hover = focus = next;
        mark();
      }
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (pending) commit();
      else if (focus >= 0) selectCell(focus);
    }
  });
  function resize() {
    camera();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      if (!view) planBar();
    }
  });
  $("speed").onchange = () => {
    countdown = 0;
    clockView();
  };
  try {
    await W.ready;
    new ResizeObserver(resize).observe(map);
    window.addEventListener("resize", resize);
    $("pan").innerHTML = icon("pan", 18);
    fit();
    redraw([], true);
    $("loading").hidden = true;
    if (s.ev || s.bad) eventBox();
    else if (broken || !storageOK)
      say("自動保存できません。メニューからファイルに保存できます。", 7500);
    else if (legacy)
      say("以前の島はメニューの「前のセーブから再開」から遊べます。", 6800);
    let last = performance.now();
    setInterval(() => {
      const now = performance.now(),
        elapsed = now - last;
      last = now;
      if (document.hidden) return;
      if (lab) {
        filmTime();
        return;
      }
      if (auto && !pop.open && !view && !press) {
        countdown += Math.min(elapsed, 360);
        clockView();
        if (countdown >= Number($("speed").value) * 1000) advance(true);
      }
    }, 100);
    window.miraLoaded = true;
  } catch (err) {
    $("loading").innerHTML =
      '<div>島を開けませんでした。<a class="retry now" href="">もう一度読み込む</a></div>';
    throw err;
  }
})();
