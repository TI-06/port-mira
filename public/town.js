"use strict";
const Island = (() => {
  const Tales =
    typeof module !== "undefined" ? require("./events.js") : MiraTales;
  const C = 17,
    R = 9,
    count = C * R,
    bounds = [
      [3, 13],
      [2, 14],
      [0, 16],
      [0, 16],
      [1, 15],
      [2, 14],
      [2, 14],
      [2, 14],
      [2, 14],
    ];
  const row = (i) => Math.floor(i / C),
    col = (i) => i % C,
    tile = (x, y) => y * C + x;
  const ok = (i) =>
    Number.isInteger(i) &&
    i >= 0 &&
    i < count &&
    col(i) >= bounds[row(i)][0] &&
    col(i) <= bounds[row(i)][1];
  const ids = Array.from({ length: count }, (_, i) => i).filter(ok);
  const all = Array.from({length:count},(_,i)=>i);
  const districts = ["西の丘","東の丘","西の入り江","東の入り江"].map((name,n)=>({
    name, sites:all.filter(i=>!ok(i)&&Number(col(i)>8)+2*Number(row(i)>4)===n),
    cost:n<2?3200:5200, months:n<2?12:18
  }));
  const available = (s,i)=>ok(i)||districts.some((d,n)=>(s.civic?.mask & (1<<n)) && d.sites.includes(i));
  const land = s=>s.civic?.mask?all.filter(i=>available(s,i)):ids;
  const programs = [
    ["放課後の学び舎","school","learn","通学圏",90,7],
    ["巡回診療所","clinic","health","医療圏",95,2],
    ["緑の回廊","park","green","公園圏",85,4]
  ];
  const civicStart=()=>({mask:0,job:-1,left:0,met:0,rounds:0,wins:0});
  function proposal(s,n){
    const d=districts[n], p=programs[n-4], c=s.civic;
    if(!Number.isInteger(n)||(!d&&!p))return null;
    const cost=d?d.cost:1800, months=d?d.months:36;
    const reason=s.bad||s.ev?"先に知らせを確認":c.job!==-1?"事業を実施中":
      d&&(c.mask&(1<<n))?"開発済み":
      !s.pop||s.board.filter(Boolean).length<40?"入居済みで40区画以上の利用が必要":
      p&&!inspect(s).sum[p[1]]?types[p[1]].name+"の稼働が必要":
      s.cash<cost?"あと"+(cost-s.cash)+"万円必要":"";
    return {cost,months,reason,name:d?d.name:p[0]};
  }
  function invest(s,n){
    const q=proposal(s,n);
    if(!q||q.reason)return false;
    s.cash-=q.cost;
    Object.assign(s.civic,{job:n,left:q.months,met:0});
    note(s,q.name+" 着手",q.cost+"万円を投資。"+q.months+"か月の計画です。","chapter3");
    return true;
  }
  function civicMonth(s,m){
    const c=s.civic,n=c.job;
    if(n<0)return;
    const d=districts[n], p=programs[n-4];
    if(p&&s.pop&&m[p[2]]>=p[4])c.met++;
    if(--c.left)return;
    if(d){
      c.mask|=1<<n;
      s.news=d.name+"に"+d.sites.length+"区画が完成。道路をつなぎましょう。";
      note(s,d.name+" 開通",s.news,"chapter3");
    }else{
      const good=c.met>=24;
      c.rounds++; if(good)c.wins++;
      s.trust[p[5]]=cap(s.trust[p[5]]+(good?15:-4));
      s.mood=cap(s.mood+(good?6:-2));
      s.news=p[0]+"　"+c.met+"か月達成。"+(good?"住民の信頼が上がりました。":"目標に届きませんでした。");
      note(s,p[0]+"の報告",s.news,"life3",p[5]);
    }
    c.job=-1;c.met=0;
  }
  const around = Array.from({ length: count }, (_, i) =>
    [i - C, i + 1, i + C, i - 1].filter(
      (n) => n >= 0 && n < count && Math.abs(col(n) - col(i)) < 2,
    ),
  );
  const dist = (a, b) => Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b));
  const pos = (i) => String.fromCharCode(65 + col(i)) + (row(i) + 1);
  const cap = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n)),
    round = Math.round;
  const month = (n) => (n % 12) + 1,
    year = (n) => Math.floor(n / 12) + 1;
  const when = (n) => year(n) + "年目 " + month(n) + "月";
  const clampMoney = (v) => cap(round(v), -1200, 500000);
  const phase = (n) =>
    ["冬", "冬", "春", "春", "春", "夏", "夏", "夏", "秋", "秋", "秋", "冬"][
      n % 12
    ];
  const kind = (name, art, cost, upkeep, delay, max, note, jobs = 0) => ({
    name,
    art,
    cost,
    upkeep,
    delay,
    max,
    note,
    jobs,
  });
  const types = {
    port: kind(
      "港",
      0,
      360,
      6,
      0,
      2,
      "海岸に建設。港から延びる道路が人と物を運びます。",
      54,
    ),
    road: kind(
      "道路",
      -1,
      18,
      1,
      0,
      2,
      "始点と終点を指定。既存の道と交差できます。かさ上げで高潮に備えます。",
    ),
    home: kind(
      "住宅",
      1,
      145,
      3,
      0,
      3,
      "定員90人。港から道をつなぐと毎月少しずつ入居します。",
    ),
    shop: kind(
      "市場",
      7,
      215,
      7,
      1,
      2,
      "食料を供給し、近くの住宅の買い物が便利になります。",
      84,
    ),
    park: kind(
      "公園",
      17,
      110,
      4,
      1,
      1,
      "近所の満足度が上がり、祭りの会場にもなります。",
      8,
    ),
    bus: kind(
      "バス停",
      6,
      150,
      6,
      1,
      2,
      "近所の住宅から遠くの施設に通えます。高台の路線は避難にも活躍。",
      20,
    ),
    power: kind(
      "発電所",
      12,
      340,
      12,
      2,
      2,
      "太陽光と蓄電池で電力を320人分増やし、停電を抑えます。",
      60,
    ),
    clinic: kind(
      "病院",
      5,
      390,
      15,
      2,
      2,
      "近くの住宅に医療を届けます。病床の拡張で診療範囲が広がります。",
      75,
    ),
    school: kind(
      "学校",
      4,
      280,
      10,
      2,
      2,
      "子育て世帯を呼び、子どもたちの通学距離を縮めます。",
      46,
    ),
    refuge: kind(
      "避難塔",
      8,
      240,
      8,
      1,
      2,
      "避難先を増やし、防災を強化。近隣の住宅を浸水から守ります。",
      18,
    ),
    office: kind(
      "商業地区",
      11,
      510,
      19,
      3,
      2,
      "雇用を200人分増やします。電力消費の増加に注意。",
      200,
    ),
    wall: kind(
      "防潮堤",
      16,
      330,
      9,
      2,
      1,
      "海岸専用。左右3区画への高潮を抑え、海辺の道を守ります。",
    ),
    aid: kind(
      "消防署",
      15,
      290,
      10,
      2,
      2,
      "山火事の被害を抑え、台風後の復旧を助けます。",
      32,
    ),
  };
  const levelName = {
    port: ["桟橋", "旅客港"],
    road: ["一般道", "高架道路"],
    home: ["平屋の集落", "集合住宅", "高層住宅"],
    shop: ["青空市場", "商店街"],
    bus: ["バス停", "交通ターミナル"],
    office: ["オフィス街", "国際商業区"],
  };
  const label = (b) =>
    levelName[b.k]?.[b.l - 1] || types[b.k].name + (b.l > 1 ? "・拡張済" : "");
  const art = (b) =>
    ({
      port: [0, 3],
      home: [b.variant ? 2 : 1, 9, 10],
      shop: [7, 13],
      bus: [6, 4],
      office: [11, 10],
    })[b.k]?.[b.l - 1] ?? types[b.k].art;
  const lives = [
    ["ミナ", "造船技師", "船を造る人も、乗る人も集まる港にしたい。", "port"],
    ["カイ", "漁師", "獲れたてを売れる市場が近くにあるといいな。", "shop"],
    ["アヤ", "看護師", "夜でも受診できる病院が必要です。", "clinic"],
    ["レン", "運転手", "遠回りの通勤をバスで少し楽にしたい。", "bus"],
    ["ハナ", "青果店主", "家族連れがひと休みできる木陰が欲しいね。", "park"],
    ["ナオ", "救助隊長", "海から離れた場所に避難塔を。", "refuge"],
    ["ソウタ", "電気技師", "島で使う電気を島でつくりたいんです。", "power"],
    ["アカリ", "先生", "船で通学している子に、歩いて通える教室を。", "school"],
    [
      "ルカ",
      "貿易商",
      "ここに会社を置けたら、島で働く若者が増える。",
      "office",
    ],
  ];
  function start() {
    return {
      v: 3,
      civic: civicStart(),
      journey: journeyStart(),
      t: 0,
      cash: 2800,
      price: 100,
      mood: 64,
      tax: 10,
      pop: 0,
      board: Array(count).fill(null),
      trust: Array(9).fill(40),
      portPlan: -1,
      mina: -1,
      transit: 0,
      first: -1,
      done: [],
      ev: "",
      pending: "",
      after: "",
      cool: 0,
      seen: [],
      log: [],
      history: [],
      peak: 0,
      alert: 0,
      bad: "",
      bonus: {},
      climate: "",
      monthsInOffice: 0,
      generation: 1,
      record: [],
      arms: 0,
      festival: 0,
      growth: 0,
      accepted: -1,
      until: 0,
      kept: 0,
      cases: 0,
      invite: Array(9).fill(0),
      powerAt: 0,
      grantAt: 0,
      reopen: 0,
      replies: {},
      delegate: 0,
      news: "",
      project: 0,
      streak: 0,
      seed: 8731,
    };
  }
  function rand(s) {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  function note(s, title, body = "", image = "chapter0", who = -1) {
    s.log.unshift({ t: s.t, title, body, image, who });
    if (s.log.length > 60) s.log.pop();
  }
  function insert(list, v, n) {
    list.push(v);
    if (list.length > n) list.shift();
  }
  const walk = (b) => b && ["road", "port"].includes(b.k);
  const live = (b) => b && !b.left && !b.damage && !b.off;
  const boost = (s, k) => s.bonus[k] || 0;
  function grant(s, k, n) {
    s.bonus[k] = Math.max(boost(s, k), n);
  }
  // Only completed roads reachable from an operational harbour carry normal traffic.
  function links(s, storm = false) {
    let board = s.board,
      active = new Set(),
      ports = [],
      q = [],
      cuts = new Set(),
      walls = all.filter((i) => live(board[i]) && board[i].k === "wall");
    for (const i of all) {
      let b = board[i];
      if (!live(b)) continue;
      if (b.k === "port") {
        q.push(i);
        active.add(i);
        ports.push(i);
      }
      if (
        storm &&
        b.k === "road" &&
        b.l === 1 &&
        row(i) >= 6 &&
        !walls.some((w) => Math.abs(col(w) - col(i)) <= 3)
      )
        cuts.add(i);
    }
    for (let n = 0; n < q.length; n++)
      for (const j of around[q[n]]) {
        let b = board[j];
        if (!live(b) || active.has(j) || cuts.has(j)) continue;
        if (b.k === "road") {
          q.push(j);
          active.add(j);
        } else if (board[q[n]].k === "road") active.add(j);
      }
    for (const j of walls) active.add(j);
    return { active, cuts, ports, walls, network: q };
  }
  function inspect(s, storm = false) {
    const graph = links(s, storm),
      { active } = graph,
      b = s.board,
      by = {},
      sum = {},
      built = {},
      inactive = [],
      homes = [];
    let upkeep = districts.reduce((sum,d,n)=>sum+((s.civic.mask&(1<<n))?d.sites.length*3:0),0)+(s.civic.job>=4?30:0),
      jobs = 0,
      busy = 0,
      damaged = 0,
      lonely = 0;
    for (const k of Object.keys(types)) {
      by[k] = [];
      sum[k] = 0;
      built[k] = 0;
    }
    for (const i of all) {
      let a = b[i];
      if (!a) continue;
      let k = a.k;
      built[k]++;
      if (a.off) continue;
      if (a.left) {
        busy++;
        continue;
      }
      upkeep += types[k].upkeep * a.l;
      if (a.damage) {
        damaged++;
        continue;
      }
      if (!active.has(i)) {
        inactive.push(i);
        if (k === "home") lonely++;
        continue;
      }
      by[k].push(i);
      sum[k] += a.l;
      jobs += types[k].jobs * a.l;
      if (k === "home") homes.push(i);
    }
    const capacity = homes.reduce((v, i) => v + [0, 90, 230, 520][b[i].l], 0);
    const within = (i, k, r) => by[k].some((j) => dist(i, j) <= r + b[j].l - 1);
    const profile = homes.map((i) => {
      let bus = within(i, "bus", 3) || Boolean(boost(s, "busline")),
        bonus = bus ? 3 : 0;
      const services = ["shop", "park", "clinic", "school"].filter((k) =>
        within(
          i,
          k,
          (k === "clinic" ? 5 : k === "school" ? 4 : 3) +
            (k === "park" ? 0 : bonus) + (programs[s.civic.job-4]?.[1]===k?2:0),
        ),
      );
      return {
        i,
        bus,
        services,
        safe:
          row(i) <= 4 ||
          within(i, "refuge", 3) ||
          by.wall.some((w) => Math.abs(col(w) - col(i)) <= 3),
        cap: [0, 90, 230, 520][b[i].l],
      };
    });
    let coverage = (k) =>
      capacity
        ? round(
            (profile.reduce(
              (v, h) => v + (h[k] || h.services.includes(k) ? h.cap : 0),
              0,
            ) *
              100) /
              capacity,
          )
        : 0;
    const health = coverage("clinic"),
      learn = coverage("school"),
      green = coverage("park"),
      bus = coverage("bus"),
      market = coverage("shop"),
      safe = coverage("safe");
    const power =
      sum.port * 170 + sum.power * 320 + (boost(s, "energy") ? 200 : 0);
    const load = round(
      s.pop +
        sum.office * 65 +
        sum.clinic * 30 +
        sum.shop * 13 +
        sum.school * 20,
    );
    if (boost(s, "work") && sum.port) jobs += 36;
    const labor = round(0.58 * s.pop),
      employment = labor ? cap(round((jobs / labor) * 100)) : 100;
    const energy = load ? cap(round((power / load) * 100)) : 100;
    const supply =
      sum.port * (s.portPlan === 1 ? 230 : 135) +
      sum.shop * 210 +
      sum.office * 35 +
      (boost(s, "food") ? 260 : 0);
    const safety = cap(
      round(
        20 +
          safe * 0.23 +
          Math.min(30, sum.refuge * 14) +
          Math.min(20, sum.wall * 11) +
          Math.min(18, sum.aid * 9) +
          Math.min(8, sum.power * 3) +
          bus * 0.05 +
          (s.portPlan === 2 ? 10 : 0) +
          (boost(s, "ready") ? 22 : 0) +
          (boost(s, "generator") ? 20 : 0) -
          (100 - energy) * 0.23 -
          damaged * 3,
      ),
    );
    const appeal = cap(
      round(
        29 +
          green * 0.085 +
          health * 0.09 +
          market * 0.09 +
          bus * 0.05 +
          learn * 0.08 +
          safety * 0.07 +
          (employment - 70) * 0.24 +
          (energy - 65) * 0.32 -
          (s.tax - 10) * 2.3 -
          Math.max(s.price - 102, 0) * 0.7 +
          (boost(s, "happy") ? 7 : 0) -
          (boost(s, "strain") ? 9 : 0) -
          damaged * 3 -
          lonely * 2 +
          (s.portPlan === 2 ? 3 : 0) +
          Math.min(8, s.project),
      ),
    );
    const quota = round(
      capacity *
        (0.38 +
          (0.58 * s.mood) / 100 +
          learn * 0.0012 +
          (boost(s, "welcome") ? 0.12 : 0)),
    );
    // A reservation only holds vacant places. If a road closes, no family
    // already living in town is displaced by the hold.
    const reserved = s.journey.hold ? cap(capacity - s.pop, 0, 3) : 0;
    const limits = {
      home: capacity - reserved,
      appeal: quota,
      work: round(jobs * 2.35 + 18),
      energy: round(power * 1.25),
      food: round(supply * 1.55),
    };
    const target = Math.min(...Object.values(limits));
    let limit =
      target > s.pop
        ? Math.max(5, round(capacity * 0.045))
        : Math.max(12, round(s.pop * 0.09));
    const change = cap(
      Math.sign(target - s.pop) * Math.ceil(Math.abs(target - s.pop) * 0.16),
      -limit,
      limit,
    );
    const pay = cap(s.pop / 90, 0, 1);
    const tax = round(s.pop * s.tax * 0.029 * (0.39 + 0.0061 * employment));
    const exports = round(
      Math.min(labor, jobs) * 0.13 * (s.portPlan === 1 ? 1.6 : 1) +
        (sum.port ? 8 : 0) +
        pay *
          ((boost(s, "trade") ? 34 : 0) +
            (s.portPlan === 0 ? 9 : 0) +
            (s.mina === 4 ? 7 : 0)),
    );
    const aid =
      sum.port && capacity && s.pop < 250
        ? round(16 * (1 - Math.min(250, s.pop) / 250))
        : 0;
    if (boost(s, "busline")) upkeep += 4;
    const maintenance = round((upkeep * s.price) / 100);
    const disaster = damaged * 2;
    const excess = Math.max(0,s.cash - (4400 + Math.min(48000,s.pop*2)));
    const refund = round(Math.min(excess,3000)*0.09+Math.max(0,excess-3000)*0.25);
    const net = tax + exports + aid - maintenance - refund - disaster;
    const gap = (s.pop - supply) / Math.max(130, supply, s.pop);
    const priceTarget =
      100 +
      cap(gap, -1, 1) * (s.pop ? 13 : 0) +
      (100 - energy) * 0.071 +
      (s.tax - 10) * 0.24 +
      (boost(s, "strain") ? 4 : 0) +
      (boost(s, "trade") ? 2 : 0) +
      (100 - s.price) * 0.11;
    return {
      ...graph,
      largePorts: by.port.filter((i) => b[i].l > 1),
      headcount: s.pop,
      by,
      built,
      sum,
      profile,
      inactive,
      damaged,
      busy,
      jobs,
      capacity,
      reserved,
      limits,
      target,
      energy,
      employment,
      power,
      load,
      supply,
      market,
      health,
      green,
      learn,
      bus,
      safe,
      safety,
      appeal,
      change,
      tax,
      exports,
      aid,
      maintenance,
      refund,
      disaster,
      net,
      priceTarget,
      within,
    };
  }
  function route(s, a, z) {
    const pass = (i) => available(s,i) && (!s.board[i] || walk(s.board[i]));
    if (!pass(a) || !pass(z)) return [];
    const q = [a],
      prev = new Map([[a, -1]]);
    for (let n = 0; n < q.length; n++) {
      const p = q[n];
      if (p === z) break;
      const neighbors = around[p]
        .filter((j) => !prev.has(j) && pass(j))
        .sort(
          (x, y) =>
            dist(x, z) - dist(y, z) ||
            Number(!s.board[x]) - Number(!s.board[y]) ||
            Math.abs(col(x) - col(z)) - Math.abs(col(y) - col(z)),
        );
      for (const j of neighbors) {
        prev.set(j, p);
        q.push(j);
      }
    }
    if (!prev.has(z)) return [];
    let path = [];
    for (let i = z; i !== -1; i = prev.get(i)) path.push(i);
    return path.reverse();
  }
  const price = (s, k) => round((types[k].cost * s.price) / 100);
  function plan(s, k, i, a = i) {
    const b = s.board[i],
      fail = (why, path = []) => ({ ok: false, k, i, a, why, path, cost: 0 });
    if (!available(s,i) || !available(s,a)) return fail("島の区画内を選んでください。");
    if (s.bad || s.ev) return fail("先に届いた知らせに答えてください。");
    let why = "",
      cost = 0,
      path = [i],
      fresh = path,
      desc = "";
    if (k === "road") {
      path = route(s, a, i);
      if (!path.length)
        return fail("建物を避けて、空き地か道路を指定してください。");
      fresh = path.filter((j) => !s.board[j]);
      if (!fresh.length)
        return fail("始点を選びました。次に道路の終点を選択。", path);
      cost = price(s, k) * fresh.length;
      desc = "道路を" + fresh.length + "区画敷く";
    } else if (k === "clear") {
      if (!b) return fail("撤去する建物か道を選んでください。");
      cost = 0;
      desc = label(b) + "を撤去";
    } else if (k === "sleep") {
      if (!b || b.left || b.damage || walk(b) || b.k === "home")
        return fail("この区画は休止できません。");
      desc = label(b) + (b.off ? "を再開" : "を休止");
      why = b.off
        ? "再び費用がかかります。"
        : "機能と維持費を一時的に止めます。";
    } else if (k === "repair") {
      if (!b?.damage) return fail("修理が必要な区画を選択。");
      cost = round(types[b.k].cost * 0.22);
      desc = label(b) + "を修理";
    } else if (k === "up") {
      if (!live(b)) return fail("完成した建物か道路を選択。");
      if (b.l >= types[b.k].max) return fail("この区画はすでに最大規模です。");
      desc = label({ ...b, l: b.l + 1 }) + "に改良";
      cost = round(price(s, b.k) * (0.66 + 0.22 * b.l));
    } else {
      if (!Object.hasOwn(types, k)) return fail("建物を選んでください。");
      if (b) return fail("すでに使われている区画です。");
      if (["port", "wall"].includes(k) !== (row(i) === 8))
        return fail(
          k === "port" || k === "wall"
            ? "港と防潮堤は浜辺に造れます。"
            : "浜辺は港・道路・防潮堤の用地です。",
        );
      cost = price(s, k);
      desc = types[k].name + "を建設";
    }
    if (k === "clear") {
      const n = links(s).active;
      const board = s.board.slice();
      board[i] = null;
      const next = links({ board }).active;
      const lost = [...n].filter(
        (j) => j !== i && !walk(board[j]) && !next.has(j),
      ).length;
      why = lost
        ? "撤去すると建物" + lost + "件が港から切り離されます。"
        : "撤去費はかかりません。";
    } else if (!["up", "repair", "port", "wall", "road", "sleep"].includes(k)) {
      const net = links(s);
      if (!around[i].some((j) => s.board[j]?.k === "road" && net.active.has(j)))
        why = "港につながる道が隣にできるまで稼働しません。";
    }
    if (cost > 0 && cost > s.cash)
      return {
        ...fail("資金が" + (cost - s.cash) + "万円不足しています。", path),
        fresh,
        cost,
        desc,
      };
    return { ok: true, k, i, a, path, fresh, cost, desc, why };
  }
  function build(s, k, i, a = i) {
    const p = plan(s, k, i, a);
    if (!p.ok) return p;
    s.cash -= p.cost;
    if (k === "clear") s.board[i] = null;
    else if (k === "up") s.board[i].l++;
    else if (k === "sleep") s.board[i].off = !s.board[i].off;
    else if (k === "repair") s.board[i].damage = 0;
    else
      for (const n of p.fresh)
        s.board[n] = {
          k,
          l: 1,
          left: types[k].delay,
          damage: 0,
          variant: n % 2,
        };
    note(
      s,
      p.desc,
      pos(a) + (a === i ? "" : " → " + pos(i)) + "　" + p.cost + "万円",
      ["port", "road", "home"].includes(k)
        ? "chapter" + ["port", "road", "home"].indexOf(k)
        : "chapter3",
    );
    return p;
  }
  // Estimate the change on opening day with all other city conditions held constant.
  const layers = {
    shop: ["market", "買い物"],
    park: ["green", "公園"],
    school: ["learn", "通学"],
    clinic: ["health", "医療"],
    bus: ["bus", "バス"],
    refuge: ["safe", "避難"],
    wall: ["safe", "避難"],
  };
  function project(s, p) {
    if (!p?.ok) return null;
    const copy = { ...s, board: s.board.slice(), log: [] };
    if (s.board[p.i]) copy.board[p.i] = { ...s.board[p.i] };
    if (!build(copy, p.k, p.i, p.a).ok) return null;
    if (copy.board[p.i]) copy.board[p.i].left = 0;
    return copy;
  }
  function forecast(s, p, now = inspect(s)) {
    const copy = project(s, p);
    if (!copy) return null;
    const future = inspect(copy);
    return {
      from: now.target,
      to: future.target,
      limits: future.limits,
      jobs: future.jobs - now.jobs,
      homes: future.capacity - now.capacity,
    };
  }
  function outlook(s, p) {
    if (!p?.ok) return null;
    const k = layers[p.k]
      ? p.k
      : ["up", "clear", "repair", "sleep"].includes(p.k)
        ? s.board[p.i]?.k
        : p.k;
    const layer = layers[k];
    if (!layer) return null;
    const copy = project(s, p);
    if (!copy) return null;
    const before = inspect(s),
      future = inspect(copy);
    const has = (h) =>
      layer[0] === "safe"
        ? h.safe
        : k === "bus"
          ? h.bus
          : h.services.includes(k);
    const then = new Set(before.profile.filter(has).map((h) => h.i));
    return {
      from: before[layer[0]],
      to: future[layer[0]],
      what: layer[1],
      houses: future.profile.map((h) => ({
        i: h.i,
        ok: has(h),
        before: then.has(h.i),
      })),
    };
  }

  function taxRate(s, v) {
    if (Number.isInteger(v) && v >= 6 && v <= 18 && !s.ev && !s.bad) {
      s.tax = v;
      return true;
    }
    return false;
  }

  const missions = [
    ["島の玄関", "砂浜の好きな場所に港を造る。", (s, m) => m.sum.port > 0, 0],
    [
      "最初の一本",
      "港に接する道を内陸まで3区画以上敷く。",
      (s, m) => m.by.road.length >= 3,
      40,
    ],
    [
      "新しい隣人",
      "道路沿いに住宅を建て、翌月へ進めて入居を待つ。",
      (s, m) => s.pop > 0,
      100,
    ],
    [
      "朝市のある街",
      "市場を稼働させる。完成まで1か月。",
      (s, m) => m.sum.shop > 0,
      120,
    ],
    [
      "百人の食卓",
      "住宅を増やすか改良し、人口100人に。",
      (s, m) => s.pop >= 100,
      160,
    ],
    [
      "子どもの通う道",
      "通学できる住宅を半数以上にする。",
      (s, m) => m.learn >= 50,
      175,
    ],
    [
      "嵐に負けない港",
      "平時の防災を60以上にする。",
      (s, m) => m.safety >= 60,
      200,
    ],
    [
      "島の大通り",
      "人口300人と雇用率80％を両立。",
      (s, m) => s.pop >= 300 && m.employment >= 80,
      240,
    ],
    [
      "明かりの消えない街",
      "人口600人、電力100％、医療圏80％。",
      (s, m) => s.pop >= 600 && m.energy === 100 && m.health >= 80,
      300,
    ],
    [
      "千人の港町",
      "人口1,000人以上、満足度70以上。",
      (s, m) => s.pop >= 1000 && s.mood >= 70,
      450,
    ],
  ];
  const cycles = [
    ["島民の足", "バス圏80％以上", (s, m) => m.bus >= 80],
    ["港の仕事", "雇用率95％以上", (s, m) => m.employment >= 95],
    ["海辺の守り", "防災70以上", (s, m) => m.safety >= 70],
    ["緑の散歩道", "公園圏70％以上", (s, m) => m.green >= 70],
    ["健全な予算", "黒字と満足度70以上", (s, m) => m.net >= 0 && s.mood >= 70],
    ["学びの街", "通学圏90％以上", (s, m) => m.learn >= 90],
  ];
  function goal(s) {
    if (s.done.length < missions.length) return missions[s.done.length];
    const q = cycles[s.project % cycles.length];
    return [
      q[0],
      q[1] + "を6か月連続で維持。" + s.streak + " / 6か月",
      q[2],
      200,
    ];
  }
  function award(s, m, advance = false) {
    let last = "";
    while (s.done.length < missions.length) {
      const g = goal(s);
      if (!g[2](s, m)) break;
      last = g[0];
      s.done.push(last);
      s.cash = clampMoney(s.cash + g[3]);
      note(s, "達成　" + last, "開拓支援 ＋" + g[3] + "万円", "chapter3");
    }
    if (advance && s.done.length === missions.length) {
      const g = goal(s);
      s.streak = s.pop && g[2](s, m) ? s.streak + 1 : 0;
      if (s.streak >= 6) {
        s.project++;
        s.streak = 0;
        s.cash = clampMoney(s.cash + 200);
        last = g[0];
        note(s, "達成　" + last, "島の発展事業 ＋200万円", "life11");
      }
    }
    return last;
  }
  function activeWho(s, m, i) {
    const [name, role, msg, k] = lives[i];
    let met = m.sum[k] > 0,
      trust = s.trust[i],
      answer = msg;
    if (met)
      answer = [
        "湾の向こうまで、ここで造った船が行きます。",
        "明日の朝も獲れたてを並べますよ。",
        "あの病院まで通院できる住宅は" + m.health + "％です。",
        "バスの近くで暮らせる世帯は" + m.bus + "％です。",
        "散歩道でまた常連さんに会いました。",
        "避難訓練の準備ができました。",
        "今月の電力は" + m.energy + "％を賄えます。",
        "通える住宅は" + m.learn + "％。今日は港の歴史を教えます。",
        "地元の働き口は" + m.jobs + "人分です。",
      ][i];
    if (i === 0 && m.inactive.length)
      answer =
        "港まで道がつながっていない区画が" + m.inactive.length + "件あります。";
    if (i === 4 && s.price > 105)
      answer = "島の物価が上がっています。市場か港を増やせませんか。";
    if (i === 5 && m.damaged)
      answer = "修理を待っている場所が" + m.damaged + "件あります。";
    const family = [
      name,
      ["リナ", "テル", "ユイ", "シン", "ウミ", "イオ", "ケイ", "サキ", "リオ"][
        i
      ],
      [
        "アオ",
        "セイ",
        "ナナ",
        "トウマ",
        "マイ",
        "トワ",
        "サク",
        "メイ",
        "ジン",
      ][i],
    ][(s.generation - 1) % 3];
    return { name: family, role, trust, met, k, answer, who: i };
  }
  // Citizen requests track outcomes in the city, not just a one-time donation.
  const requests = [
    [
      "旅客港への改良",
      "港を改良し、旅客船を迎えたい。",
      (m) => m.by.port.some((i) => m.largePorts.includes(i)),
    ],
    [
      "漁師と朝市",
      "稼働中の市場があり、食料が人口分以上ほしい。",
      (m) => m.sum.shop && m.supply >= m.headcount,
    ],
    [
      "身近な病院",
      "住宅の60％以上から病院へ通えるように。",
      (m) => m.health >= 60,
    ],
    [
      "通勤の足",
      "バス停を置き、バス圏を60％以上に。",
      (m) => m.sum.bus && m.bus >= 60,
    ],
    ["木陰のある街", "公園圏を50％以上に広げたい。", (m) => m.green >= 50],
    [
      "逃げ遅れない島",
      "避難塔を整備し、防災を55以上に。",
      (m) => m.sum.refuge && m.safety >= 55,
    ],
    [
      "停電のない街",
      "発電所を稼働させ、電力を100％供給。",
      (m) => m.sum.power && m.energy >= 100,
    ],
    [
      "歩いて通える教室",
      "住宅の70％以上を学校の通学圏に。",
      (m) => m.learn >= 70,
    ],
    [
      "地元で働く",
      "商業地区を造り、雇用率を90％以上に。",
      (m) => m.sum.office && m.employment >= 90,
    ],
  ];
  function accept(s, i) {
    if (
      !s.pop ||
      s.ev ||
      s.bad ||
      s.accepted !== -1 ||
      !Number.isInteger(i) ||
      !requests[i] ||
      s.invite[i] > s.t
    )
      return false;
    s.accepted = i;
    s.until = s.t + 12;
    s.kept = 0;
    note(
      s,
      requests[i][0] + "　約束",
      "1年以内に3か月続けて達成します。",
      "life0",
      i,
    );
    return true;
  }
  function listen(s, m) {
    let i = s.accepted;
    if (i < 0) return;
    s.kept = requests[i][2](m) && s.pop > 0 ? s.kept + 1 : 0;
    if (s.kept < 3 && s.t < s.until) return;
    const good = s.kept >= 3;
    s.invite[i] = s.t + (good ? 36 : 12);
    s.accepted = -1;
    s.kept = 0;
    if (good) {
      s.cash = clampMoney(s.cash + 120);
      s.cases++;
    }
    s.trust[i] = cap(s.trust[i] + (good ? 16 : -6));
    s.mood = cap(s.mood + (good ? 4 : -2));
    s.news = good
      ? "「" + requests[i][0] + "」を達成。協力金120万円を受領。"
      : "「" + requests[i][0] + "」の約束は果たせませんでした。";
    note(s, good ? "約束を達成" : "約束の期限", s.news, "life3", i);
  }
  // Follow families for one generation. Their three places are reserved in
  // the existing population, never added a second time at distribution.
  const islandNames = [
    "ナギ",
    "サナ",
    "コハル",
    "シオリ",
    "ユズ",
    "ハル",
    "キヨ",
    "アサヒ",
    "トワ",
    "サラ",
    "チサ",
    "リン",
    "ナツ",
    "アオイ",
    "サヨ",
    "ユキ",
  ];
  function households(s, m) {
    const used = new Map(),
      roster = [];
    for (const f of s.journey.families) {
      const elapsed = s.t - f.at;
      if (elapsed >= 360 || roster.length * 3 + 3 > s.pop) continue;
      const service = f.track ? "shop" : "clinic";
      const room = (h) => h.cap - (used.get(h.i) || 0) >= 3;
      const house =
        m.profile.find((h) => h.i === f.i && room(h)) ||
        m.profile.find((h) => room(h) && h.services.includes(service)) ||
        m.profile.find(room);
      const i = house?.i ?? -1,
        age = Math.floor(elapsed / 12) + 5;
      if (house) used.set(i, (used.get(i) || 0) + 3);
      const school = house?.services.includes("school"),
        park = house?.services.includes("park"),
        work = m.employment >= 90;
      const name = islandNames[f.name];
      const [voice, tool] = !house
        ? ["港につながる家が見つかるまで、仮住まいで待っています。", "home"]
        : age < 6
          ? park
            ? ["公園で拾った葉っぱを、貝殻の隣に並べたよ。", ""]
            : ["窓から見えるところに、遊べる木陰がほしいな。", "park"]
          : age < 12
            ? school
              ? [
                  house.bus
                    ? "帰りのバスで、窓から毎日船を数えるよ。"
                    : "学校の帰りに、みんなで海の色を描いたよ。",
                  "",
                ]
              : ["朝の船で学校に行くよ。歩いて通える学校がほしいな。", "school"]
            : age < 18
              ? school
                ? [
                    "教室で島の昔の地図を見ました。家の場所、昔は森だったんですね。",
                    "",
                  ]
                : [
                    "島外の学校に通っています。朝の船に合わせると、まだ港が暗いんです。",
                    "school",
                  ]
              : work
                ? [
                    m.sum.office
                      ? "この島で働き始めました。帰りに実家で晩ご飯を食べるのが楽しみです。"
                      : "島で仕事を見つけました。初めてここに来た日の貝殻は、今も窓辺にあります。",
                    "",
                  ]
                : [
                    "島に残って働きたいんです。新しいお店ができたら、応募したいな。",
                    "shop",
                  ];
      roster.push({ ...f, i, age, label: name, voice, tool });
    }
    return roster;
  }
  function familyMonth(s, m) {
    const families = s.journey.families;
    if (!families.length) return;
    const living = households(s, m);
    let nextStory = "";
    for (const f of living) {
      const elapsed = s.t - f.at;
      const milestone = {
        12: "はじめての通学",
        84: "十二歳の地図",
        156: "十八歳の旅立ち",
      }[elapsed];
      if (milestone)
        note(
          s,
          f.label + "の便り　" + milestone,
          f.voice,
          elapsed === 156 ? "shore6" : "shore1",
        );
      if (!nextStory && !s.after) {
        if (elapsed === 84 && !s.seen.includes("family_school"))
          nextStory = "family_school";
        if (elapsed === 156 && !s.seen.includes("family_work"))
          nextStory = "family_work";
      }
    }
    if (nextStory) s.after = nextStory;
    s.journey.families = living.map(({ i, name, track, at }) => ({
      i,
      name,
      track,
      at,
    }));
  }

  function distribute(s, m) {
    const here = households(s, m).filter((f) => f.i >= 0);
    let left = s.pop - 3 * here.length,
      total = m.capacity - 3 * here.length;
    const family = m.profile.map((h) => {
      const reserved = here.filter((f) => f.i === h.i),
        remaining = h.cap - reserved.length * 3;
      let size = total
        ? Math.min(remaining, Math.round((left * remaining) / total))
        : 0;
      left -= size;
      total -= remaining;
      const child =
        reserved.filter((f) => f.age < 18).length +
        round(size * (h.services.includes("school") ? 0.21 : 0.105));
      const elder = round(size * (h.services.includes("clinic") ? 0.23 : 0.16));
      size += reserved.length * 3;
      return { ...h, size, child, elder, adult: size - child - elder };
    });
    const sum = (k) => family.reduce((v, f) => v + f[k], 0);
    return {
      family,
      away: left,
      child: sum("child"),
      adult: sum("adult"),
      elder: sum("elder"),
    };
  }
  function stock(s, key) {
    if (s.bad || (!s.pop && key !== "aid")) return false;
    if (key === "power") {
      if (s.powerAt > s.t) return false;
      s.powerAt = s.t + 12;
      grant(s, "generator", 2);
      grant(s, "energy", 3);
      delete s.bonus.strain;
      const after = inspect(s).safety;
      if (s.ev === "storm" && after >= 57) s.ev = "rescue";
      s.news = "移動電源車を配備。防災は" + after + "です。";
      note(s, "電源車が到着", s.news, "chapter4", 6);
    } else if (key === "aid") {
      if (s.grantAt > s.t || s.cash >= 500) return false;
      s.grantAt = s.t + 24;
      s.cash = clampMoney(s.cash + 320);
      s.news = "緊急交付金320万円を受領。";
      note(s, "緊急交付金", s.news, "chapter3");
    } else return false;
    return true;
  }
  function convertPort(s) {
    if (
      s.portPlan < 0 ||
      s.ev ||
      s.bad ||
      s.t < s.reopen ||
      !inspect(s).ports.length ||
      s.cash < 300
    )
      return false;
    s.cash -= 300;
    s.portPlan = -1;
    s.mina = -1;
    s.ev = "yard";
    s.reopen = s.t + 36;
    return true;
  }
  function policy(s) {
    if (!s.delegate || !s.ev || s.bad || !Object.hasOwn(s.replies, s.ev))
      return false;
    if (
      ![
        "fish",
        "nurse",
        "class",
        "solar",
        "freight",
        "harvest",
        "tower",
        "commute",
        "schoolboat",
        "festival",
        "year",
        "dry",
        "prices",
      ].includes(s.ev)
    )
      return false;
    const a = choices(s)[s.replies[s.ev]];
    if (!a || a.need || s.cash + a.cash < 800 || s.mood + a.mood < 35)
      return false;
    return decide(s, a.i);
  }

  function request(s, m) {
    if (s.accepted !== -1) return s.accepted;
    const available = [4, 1, 7, 2, 3, 5, 6, 8, 0].filter(
      (i) => s.invite[i] <= s.t,
    );
    const needed = available
      .filter((i) => !requests[i][2](m))
      .sort((a, b) => s.trust[a] - s.trust[b]);
    return (
      needed[0] ??
      available[Math.floor(s.t / 4) % available.length] ??
      Math.floor(s.t / 4) % 9
    );
  }
  function choices(s, m = inspect(s)) {
    if (!s.ev) return [];
    const route = s.ev === "storm" && inspect(s, true).sum.bus > 0;
    return Tales[s.ev].choices.map((c, i) => ({
      ...c,
      i,
      need:
        c.req === "route" && !route
          ? "冠水を避けて港から通えるバス停が必要"
          : c.req && c.req !== "route" && !m.sum[c.req]
            ? types[c.req].name + "の稼働が必要"
            : c.cash < 0 && s.cash + c.cash < 0
              ? "資金不足"
              : "",
    }));
  }
  function breakSites(s, n, fire = false) {
    const at = all.filter((i) => {
      let b = s.board[i];
      if (!live(b) || ["port", "wall", "refuge"].includes(b.k)) return false;
      if (fire) return b.k !== "road";
      if (b.k === "road" && b.l === 2) return false;
      return (
        row(i) >= 5 &&
        !all.some(
          (j) =>
            live(s.board[j]) &&
            ((s.board[j].k === "wall" && Math.abs(col(j) - col(i)) <= 3) ||
              (s.board[j].k === "refuge" && dist(i, j) <= 3)),
        )
      );
    });
    for (let p = 0; p < n && at.length; p++) {
      let i = at.splice(Math.floor(rand(s) * at.length), 1)[0];
      s.board[i].damage = 4;
    }
  }
  // A promise is evaluated once, on the promised month. An emergency can
  // delay delivery of the letter without changing what people experienced.
  const journeys = [
    {
      id: "suitcases",
      title: "三人家族の移住",
      months: 6,
      ends: ["nextboat", "seashell"],
      tracks: [
        [
          ["vacancy", "空き", 3, "人", "home"],
          ["health", "医療圏", 60, "％", "clinic"],
        ],
        [
          ["vacancy", "空き", 3, "人", "home"],
          ["market", "買い物圏", 70, "％", "shop"],
        ],
      ],
    },
    {
      id: "apprentice",
      title: "見習いの造船計画",
      months: 8,
      ends: ["secondshop", "seatrial"],
      tracks: [
        [
          ["harbor", "旅客港", 1, "か所", "upgrade"],
          ["energy", "電力供給", 95, "％", "power"],
        ],
        [
          ["shop", "市場", 1, "か所", "shop"],
          ["power", "発電所", 1, "か所", "power"],
        ],
      ],
    },
    {
      id: "diploma",
      title: "卒業生の帰島",
      months: 12,
      ends: ["homecoming", "tidepool"],
      tracks: [
        [
          ["learn", "通学圏", 70, "％", "school"],
          ["green", "公園圏", 50, "％", "park"],
        ],
        [
          ["learn", "通学圏", 60, "％", "school"],
          ["bus", "バス圏", 60, "％", "bus"],
        ],
      ],
    },
  ];
  function journeyStart() {
    return {
      active: -1,
      track: 0,
      due: 0,
      result: -1,
      readings: [],
      next: 0,
      visits: [0, 0, 0],
      wins: [0, 0, 0],
      families: [],
      hold: false,
    };
  }
  function journeyInfo(s, m = inspect(s)) {
    const j = s.journey,
      a = journeys[j.active];
    if (!a) return null;
    const values = {
      vacancy: Math.max(0, m.capacity - s.pop),
      harbor: m.largePorts.length,
      health: m.health,
      market: m.market,
      energy: m.energy,
      shop: m.by.shop.length,
      power: m.by.power.length,
      learn: m.learn,
      green: m.green,
      bus: m.bus,
    };
    const checks = a.tracks[j.track].map(
      ([key, label, goal, unit, tool], i) => {
        const value = j.readings[i] ?? values[key];
        return { label, goal, unit, tool, value, met: value >= goal };
      },
    );
    return {
      ...a,
      checks,
      ready: checks.every((c) => c.met),
      left: Math.max(0, j.due - s.t),
    };
  }
  function reserve(s) {
    const j = s.journey;
    if (s.bad || s.ev || j.active !== 0 || j.result >= 0 || j.due <= s.t)
      return false;
    j.hold = !j.hold;
    return true;
  }
  function assessJourney(s) {
    const j = s.journey;
    if (j.active < 0 || j.result !== -1 || s.t < j.due) return;
    const a = journeyInfo(s);
    j.result = Number(a.ready);
    j.hold = false;
    j.readings = a.checks.map((c) => c.value);
    if (j.active === 0 && a.ready) {
      s.pop += 3;
      s.growth += 3;
      j.families.unshift({
        i: -1,
        name: j.wins[0] % islandNames.length,
        track: j.track,
        at: s.t,
      });
      if (j.families.length > 16) j.families.pop();
      s.peak = Math.max(s.peak, s.pop);
    }
  }
  function recordJourney(s, e, track) {
    const j = s.journey,
      i = journeys.findIndex((a) => a.id === e);
    if (i >= 0) {
      Object.assign(j, {
        active: i,
        hold: false,
        track,
        due: s.t + journeys[i].months,
        result: -1,
        readings: [],
      });
    } else if (j.active >= 0 && journeys[j.active].ends[j.result] === e) {
      j.visits[j.active]++;
      j.wins[j.active] += j.result;
      Object.assign(j, {
        active: -1,
        track: 0,
        result: -1,
        due: 0,
        readings: [],
        next: s.t + 18,
      });
    }
  }
  function nextJourney(s, m) {
    const j = s.journey;
    if (j.active >= 0 || s.t < j.next || s.t - s.first < 13) return "";
    const possible = [
      s.pop >= 35,
      s.pop >= 80,
      s.pop >= 100 && m.sum.school > 0,
    ];
    // When all eligible stories have been told, leave more space for ordinary
    // island life. A new school or a new generation brings the next story forward.
    const candidates = journeys
      .map((a, i) => i)
      .filter(
        (i) =>
          possible[i] && (j.visits[i] < s.generation || s.t >= j.next + 64),
      );
    candidates.sort((a, b) => j.visits[a] - j.visits[b]);
    return journeys[candidates[0]]?.id || "";
  }
  // A shortest accessible road path from each bus stop to a harbour.
  // The multi-source breadth first queue already excludes damaged/flooded roads.
  function busRoutes(s, m = inspect(s)) {
    const prev = new Map(m.ports.map((i) => [i, -1]));
    for (const i of m.network)
      for (const n of around[i]) {
        if (m.active.has(n) && s.board[n].k === "road" && !prev.has(n))
          prev.set(n, i);
      }
    const routes = [];
    for (const stop of m.by.bus) {
      const dest = m.network.find(
        (n) => s.board[n].k === "road" && around[n].includes(stop),
      );
      if (dest === undefined) continue;
      const path = [];
      for (let i = dest; i !== -1; i = prev.get(i)) path.push(i);
      routes.push({ stop, path: path.reverse() });
    }
    return routes;
  }

  function decide(s, i) {
    if (!s.ev || s.bad || !Number.isInteger(i)) return false;
    const e = s.ev,
      a = Tales[e],
      c = choices(s)[i];
    if (!c || c.need) return false;
    s.cash = clampMoney(s.cash + c.cash);
    s.mood = cap(s.mood + c.mood);
    s.trust[a.who] = cap(s.trust[a.who] + c.rel);
    if (c.tag) grant(s, c.tag, c.months);
    s.replies[e] = i;
    recordJourney(s, e, i);
    if (e === "yard") {
      s.portPlan = i;
      s.reopen = s.t + 36;
    }
    if (e === "bus") {
      s.transit = i === 2 ? 0 : 1;
      if (s.transit) s.after = "clinicbus";
    }
    if (["access", "greens", "boat"].includes(e)) s.mina = s.portPlan * 2 + i;
    if (e === "reef" && !i) s.after = "turtle";
    if (e.startsWith("eve")) s.pending = "storm";
    if (e === "storm" && i === 3) {
      breakSites(s, 2);
      s.pending = "rebuild";
    }
    if (e === "fire" && i === 2) {
      breakSites(s, 1, true);
      s.pending = "rebuild";
    }
    if (e === "rebuild" && i === 0)
      for (const n of all) if (s.board[n]) s.board[n].damage = 0;
    if (e === "festival" && !i) s.festival = 2;
    if (e === "rescue" && !i) s.arms = Math.min(999999, s.arms + 1);
    s.ev = "";
    s.cool = 4;
    s.news = c.result;
    note(s, a.title + "　／　" + c.text, c.result, a.art, a.who);
    insert(s.seen, e, 12);
    return true;
  }
  const isStorm = (s) =>
    s.ev === "storm" || s.ev === "rescue" || s.climate === "storm";
  function eventFor(s, m) {
    const j = s.journey,
      reply = j.result < 0 ? "" : journeys[j.active].ends[j.result];
    if (s.pop === 0 || s.first < 0) return reply;
    const age = s.t - s.first,
      mo = month(s.t);
    if (s.pending) {
      const a = s.pending;
      s.pending = "";
      if (a === "storm") {
        s.climate = "storm";
        return m.safety >= 57 ? "rescue" : "storm";
      }
      return a;
    }
    if (reply) return reply;
    if (age === 0) return "welcome";
    if (s.portPlan < 0 && age >= 2) return "yard";
    if (age === 4) return "bus";
    if (s.portPlan >= 0 && s.mina < 0 && age >= 5)
      return ["boat", "access", "greens"][s.portPlan];
    if (
      s.mina >= 0 &&
      mo === 8 &&
      (age <= 18 || rand(s) < 0.45) &&
      !s.seen.slice(-2).includes("eve" + s.mina)
    )
      return "eve" + s.mina;
    if (age >= 6 && age < 11 && !s.seen.includes("heat")) return "heat";
    if (age === 11) return "year";
    if (s.cool > 0 || age < 7) return "";
    if (s.after) {
      let a = s.after;
      s.after = "";
      return a;
    }
    const opening = nextJourney(s, m);
    if (opening) return opening;
    if (j.active >= 0 && j.due - s.t <= 2) return "";
    const pool = [
      "fish",
      "freight",
      "nurse",
      "commute",
      "class",
      "schoolboat",
      "reef",
      "harvest",
    ];
    if (m.energy < 100 || mo === 7) pool.push("heat", "heat", "dry");
    if (s.price > 104) pool.push("prices", "prices", "prices");
    if (m.sum.power) pool.push("solar", "solar");
    if (s.pop >= 480 || m.sum.office) pool.push("tower", "tower");
    if ([4, 5, 6, 7, 8, 9].includes(mo))
      pool.push("festival", "festival", "dry");
    if (mo === 12 || mo < 4) pool.push("fire", "fire", "year");
    if (
      [6, 7, 9].includes(mo) &&
      s.mina >= 0 &&
      !s.seen.slice(-4).includes("storm") &&
      !s.seen.slice(-4).includes("rescue")
    )
      pool.push("eve" + s.mina);
    let avail = pool.filter((k) => !s.seen.slice(-6).includes(k));
    if (!avail.length) avail = pool;
    return avail[Math.floor(rand(s) * avail.length)];
  }
  function tick(s) {
    if (s.ev || s.bad) return false;
    s.news = "";
    s.climate = "";
    s.t++;
    s.monthsInOffice++;
    s.cool = Math.max(0, s.cool - 1);
    if (s.festival > 0) s.festival--;
    const completions = [];
    for (const n of all) {
      const a = s.board[n];
      if (!a) continue;
      if (a.damage && !--a.damage) completions.push(label(a) + "復旧");
      if (a.left && !--a.left) completions.push(label(a) + "完成");
    }
    const m = inspect(s);
    s.growth = m.change;
    s.pop = Math.max(0, s.pop + m.change);
    if (completions.length) {
      const counts = new Map();
      for (const a of completions) counts.set(a, (counts.get(a) || 0) + 1);
      const groups = Array.from(
        counts,
        ([name, n]) => name + (n === 1 ? "" : " ×" + n),
      );
      s.news = groups.slice(0, 3).join("・");
      note(s, "工事のお知らせ", groups.join("・"), "chapter3");
    }
    if (s.first < 0 && s.pop) s.first = s.t;
    s.peak = Math.max(s.peak, s.pop);
    const trust = Math.round(
      (s.trust.reduce((a, b) => a + b, 0) / 9 - 45) / 10,
    );
    const appeal = s.pop ? m.appeal + trust : 64;
    s.mood = cap(round(s.mood + (appeal - s.mood) * 0.2));
    // Reprice relative to a stable basket. Never compound a monthly rate.
    s.price =
      Math.round(
        cap(s.price + (m.priceTarget - s.price) * 0.14, 82, 125) * 100,
      ) / 100;
    s.cash = clampMoney(s.cash + m.net);
    for (const k in s.bonus) {
      if (--s.bonus[k] <= 0) delete s.bonus[k];
    }
    if (s.first >= 0 && (s.t - s.first) % 360 === 0 && s.first !== s.t) {
      s.generation++;
      s.trust = s.trust.map((t) => round(35 + t * 0.3));
      note(s, "次の世代へ", "島の仕事を新しい世代が引き継ぎました。", "life3");
    }
    if (s.pop && s.t % 3 === 0)
      lives.forEach((a, i) => {
        const target = m.sum[a[3]]
          ? cap(44 + s.mood * 0.47)
          : cap(22 + s.mood * 0.24);
        s.trust[i] = cap(
          s.trust[i] +
            Math.sign(target - s.trust[i]) *
              Math.floor(Math.abs(target - s.trust[i]) * 0.2),
        );
      });
    civicMonth(s,m);
    assessJourney(s);
    familyMonth(s, m);
    listen(s, m);
    const task = award(s, m, true);
    if (task) s.news = "「" + task + "」を達成しました。";
    s.alert = s.cash < 0 || (s.pop > 0 && s.mood <= 12) ? s.alert + 1 : 0;
    if (s.alert >= 6) s.bad = s.cash < 0 ? "財政再建" : "議会の不信任";
    if (!s.bad) {
      s.ev = eventFor(s, m);
      policy(s);
    }
    insert(
      s.history,
      [s.t, s.pop, s.cash, s.price, s.mood, m.net, m.safety],
      120,
    );
    if (month(s.t) === 12) {
      insert(s.record, [s.t, s.pop, s.cash, s.price, s.mood, m.safety], 30);
      note(
        s,
        year(s.t) + "年目の決算",
        "人口 " +
          s.pop +
          "人　資金 " +
          s.cash +
          "万円　物価 " +
          s.price.toFixed(1),
        "life11",
      );
    }
    return true;
  }
  function recover(s) {
    if (!s.bad) return false;
    note(
      s,
      s.bad,
      "市民評議会が引き継ぎ、今ある街を守りながら再建します。",
      "chapter5",
    );
    const bankrupt = s.cash < 0;
    s.cash = Math.max(1300, s.cash);
    s.tax = 10;
    if (bankrupt) {
      const order = all
        .filter((i) => {
          let b = s.board[i];
          return (
            b && !walk(b) && b.k !== "home" && !b.off && !b.damage && !b.left
          );
        })
        .sort((i, j) => {
          let a = s.board[i],
            b = s.board[j];
          return types[b.k].upkeep * b.l - types[a.k].upkeep * a.l;
        });
      let n = 0;
      while (order.length && inspect(s).net < 0) {
        s.board[order.shift()].off = true;
        n++;
      }
      if (n)
        note(
          s,
          "再建計画　" + n + "件を休止",
          "調査から個別に再開できます。",
          "life8",
        );
    }
    s.mood = 52;
    s.trust = s.trust.map((v) => Math.min(v, 55));
    s.alert = 0;
    s.bad = "";
    s.monthsInOffice = 0;
    return true;
  }

  function restore(input) {
    try {
      let a = typeof input === "string" ? JSON.parse(input) : input;
      if (
        !a ||
        a.v !== 3 ||
        !Array.isArray(a.board) ||
        a.board.length !== count
      )
        return null;
      const s = start(),
        int = (n, l = 0, h = 1000000000000) =>
          Number.isSafeInteger(n) && n >= l && n <= h;
      const list = (x, c, p) => Array.isArray(x) && x.length <= c && x.every(p);
      const finite = (n) =>
        typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 1e13;
      const safe = (x) =>
        typeof x === "string" && x.length <= 500 && !/[<>&]/.test(x);
      const event = (k) => k === "" || Object.hasOwn(Tales, k);
      for (let k of Object.keys(s)) {
        if (["journey","civic"].includes(k) && !Object.hasOwn(a, k)) continue;
        if (!Object.hasOwn(a, k)) return null;
        if (
          typeof s[k] === "number" &&
          !int(a[k], -1000000) &&
          (k !== "price" || !finite(a[k]))
        )
          return null;
        if (typeof s[k] === "string" && !safe(a[k])) return null;
        s[k] = a[k];
      }
      const j = s.journey;
      const c=s.civic;
      if(!c||!int(c.mask,0,15)||!int(c.job,-1,6)||!int(c.rounds)||!int(c.wins,0,c.rounds)||
        (c.job===-1?c.left!==0:!int(c.left,1,districts[c.job]?.months??36))||
        (c.job>=0&&c.job<4&&(c.mask&(1<<c.job)))||!int(c.met,0,c.job>=4?36-c.left:0))return null;
      const triple = (v) => list(v, 3, (n) => int(n)) && v.length === 3;
      if (
        !j ||
        !int(j.active, -1, 2) ||
        typeof j.hold !== "boolean" ||
        (j.hold && (j.active !== 0 || j.result !== -1)) ||
        !int(j.track, 0, 1) ||
        !int(j.due) ||
        !int(j.next) ||
        !int(j.result, -1, 1) ||
        !list(
          j.families,
          16,
          (f) =>
            f &&
            (f.i === -1 || (int(f.i, 0, count - 1) && available(s,f.i))) &&
            int(f.at, 0, s.t) &&
            int(f.name, 0, islandNames.length - 1) &&
            int(f.track, 0, 1),
        ) ||
        !triple(j.visits) ||
        !triple(j.wins) ||
        j.wins.some((n, i) => n > j.visits[i]) ||
        !list(j.readings, 2, (n) => int(n)) ||
        j.readings.length !== (j.result < 0 ? 0 : 2)
      )
        return null;
      if (j.active < 0) {
        if (j.due !== 0 || j.result !== -1 || j.track !== 0) return null;
      } else {
        const story = journeys[j.active];
        if (
          j.due < story.months ||
          j.due > s.t + story.months ||
          (j.result === -1) !== s.t < j.due ||
          s.replies?.[story.id] !== j.track
        )
          return null;
        if (
          j.result >= 0 &&
          Number(
            story.tracks[j.track].every((row, i) => j.readings[i] >= row[2]),
          ) !== j.result
        )
          return null;
      }
      if (
        !int(s.t) ||
        !int(s.seed, 0, 4294967295) ||
        !int(s.cash, -1200, 500000) ||
        !int(s.pop, 0, 120000) ||
        !int(s.first, -1, s.t) ||
        !int(s.mood, 0, 100) ||
        !int(s.tax, 6, 18) ||
        s.price < 82 ||
        s.price > 125 ||
        !int(s.portPlan, -1, 2) ||
        !int(s.mina, -1, 5) ||
        !int(s.project) ||
        !int(s.generation, 1)
      )
        return null;
      if (
        !s.board.every(
          (a, i) =>
            a === null ||
            (available(s,i) &&
              a &&
              Object.hasOwn(types, a.k) &&
              typeof a.k === "string" &&
              int(a.l, 1, types[a.k].max) &&
              int(a.left, 0, 3) &&
              int(a.damage, 0, 4) &&
              int(a.variant, 0, 1) &&
              (a.off === undefined ||
                (typeof a.off === "boolean" && !walk(a) && a.k !== "home")) &&
              (["port", "wall"].includes(a.k)
                ? row(i) === 8
                : row(i) !== 8 || a.k === "road")),
        )
      )
        return null;
      if (
        !list(s.trust, 9, (n) => int(n, 0, 100)) ||
        s.trust.length !== 9 ||
        !list(s.seen, 12, event) ||
        !list(s.done, missions.length, safe) ||
        !event(s.ev) ||
        !event(s.pending) ||
        !event(s.after)
      )
        return null;
      if (
        !list(
          s.log,
          60,
          (r) =>
            r &&
            int(r.t, 0, s.t) &&
            safe(r.title) &&
            safe(r.body) &&
            typeof r.image === "string" &&
            /^(?:(?:alert|chapter|event|life)\d{1,2}|shore[0-8])$/.test(
              r.image,
            ) &&
            int(r.who, -1, 8),
        )
      )
        return null;
      if (
        !list(s.history, 120, (r) => list(r, 7, finite) && r.length === 7) ||
        !list(s.record, 30, (r) => list(r, 6, finite) && r.length === 6)
      )
        return null;
      if (
        !int(s.kept, 0, 2) ||
        !int(s.accepted, -1, 8) ||
        !int(s.delegate, 0, 1) ||
        !list(s.invite, 9, (n) => int(n)) ||
        s.invite.length !== 9
      )
        return null;
      if (
        !s.replies ||
        typeof s.replies !== "object" ||
        Array.isArray(s.replies) ||
        Object.keys(s.replies).some(
          (k) =>
            !k ||
            !event(k) ||
            !int(s.replies[k], 0, Tales[k].choices.length - 1),
        )
      )
        return null;
      if (
        !s.bonus ||
        typeof s.bonus !== "object" ||
        Array.isArray(s.bonus) ||
        Object.keys(s.bonus).some(
          (k) =>
            ![
              "ready",
              "generator",
              "food",
              "energy",
              "happy",
              "welcome",
              "strain",
              "trade",
              "work",
              "busline",
            ].includes(k) || !int(s.bonus[k], 1, 36),
        )
      )
        return null;
      return s;
    } catch {
      return null;
    }
  }
  // Staged examples on a separate board, independent of the player's save.
  function example(step = 3) {
    const s = start();
    s.cash = 30000;
    const add = (k, x, y, x2 = x, y2 = y) => {
      const r = build(s, k, tile(x2, y2), tile(x, y));
      if (!r.ok) throw Error(k + " " + x + " " + y + " " + r.why);
    };
    add("port", 6, 8);
    add("road", 6, 8, 6, 2);
    add("home", 5, 6);
    add("home", 7, 5);
    add("shop", 5, 4);
    if (step > 1) {
      add("road", 3, 3, 14, 3);
      add("road", 10, 3, 10, 8);
      add("road", 6, 6, 10, 6);
      add("port", 11, 8);
      add("home", 3, 4);
      add("home", 5, 2);
      add("home", 7, 2);
      add("school", 4, 2);
      add("park", 9, 5);
      add("clinic", 10, 2);
      add("bus", 8, 5);
      add("power", 12, 2);
      add("shop", 11, 5);
      add("home", 11, 4);
      add("home", 9, 2);
      add("home", 11, 2);
    }
    if (step > 2) {
      add("road", 3, 1, 13, 1);
    }
    if (step > 2) {
      add("road", 8, 3, 8, 1);
      add("road", 3, 3, 3, 1);
      add("road", 13, 3, 13, 1);
      add("home", 5, 0);
      add("home", 11, 0);
      add("home", 8, 0);
      add("shop", 7, 0);
      add("office", 12, 4);
      add("office", 9, 0);
      add("home", 13, 4);
      add("refuge", 7, 4);
      add("aid", 9, 4);
      add("wall", 8, 8);
      add("park", 14, 2);
      add("home", 4, 4);
      add("office", 10, 0);
      add("power", 3, 0);
      add("power", 13, 0);
      for (const i of all) {
        let b = s.board[i];
        if (!b) continue;
        if (b.k === "home" && col(i) % 2 && row(i) < 5) b.l = 2;
        if (b.k === "home" && row(i) === 0 && col(i) === 8) b.l = 3;
        if (["port", "road", "power", "shop", "office"].includes(b.k)) b.l = 2;
      }
    }
    for (let i = 0; i < [0, 5, 20, 87][step]; i++) {
      tick(s);
      if (s.ev) decide(s, choices(s).find((a) => !a.need).i);
    }
    s.ev = "";
    s.climate = "";
    s.festival = 0;
    s.bad = "";
    s.alert = 0;
    s.news = "";
    s.cash = [0, 1590, 2250, 4860][step];
    return s;
  }
  return {
    available, land, districts, programs, invest, proposal,
    forecast,
    reserve,
    households,
    journeyInfo,
    journeys,
    busRoutes,
    outlook,
    accept,
    stock,
    requests,
    distribute,
    convertPort,
    start,
    types,
    lives,
    missions,
    Tales,
    goal,
    activeWho,
    request,
    walk,
    live,
    links,
    inspect,
    plan,
    build,
    price,
    choices,
    decide,
    tick,
    recover,
    award,
    taxRate,
    boost,
    restore,
    example,
    art,
    label,
    cap,
    month,
    year,
    phase,
    when,
    isStorm,
    ids,
    around,
    count,
    C,
    R,
    ok,
    pos,
    col,
    row,
    tile,
    dist,
  };
})();
if (typeof module !== "undefined") module.exports = Island;
