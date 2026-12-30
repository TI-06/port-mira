"use strict";
// Use the exact release specified in index.html for the artwork too.
const artVersion = document.currentScript?.src
  ? new URL(document.currentScript.src).search
  : "";
const miraURL = (key) =>
  typeof embeddedArt === "undefined"
    ? "./" + key + ".webp" + artVersion
    : embeddedArt[key];
const MiraWorld = (() => {
  const W = 1402,
    H = 1122,
    PI = Math.PI,
    TAU = PI * 2;
  const makeSurface = (w = W, h = H) => {
    const e = document.createElement("canvas");
    e.width = w;
    e.height = h;
    return e;
  };
  const images = {},
    rnd = (n) => {
      const r = Math.sin(n * 112.326 + 3.14) * 43758.33;
      return r - Math.floor(r);
    };
  const load = (k) =>
    new Promise((ok, fail) => {
      let img = (images[k] = new Image());
      img.onload = () => ok(img);
      let retries = 0;
      img.onerror = () => {
        if (typeof embeddedArt !== "undefined" || retries >= 2) {
          fail(Error(k));
          return;
        }
        retries++;
        setTimeout(() => {
          img.src = miraURL(k) + (artVersion ? "&" : "?") + "retry=" + retries;
        }, 350 * retries);
      };
      img.src = miraURL(k);
    });
  const ready = Promise.all(
    [
      "bay",
      "twilight",
      "storm",
      "air",
      "ferry",
      "village",
      "capital",
      "0",
      "1",
      "2",
    ].map(load),
  );
  function picture(c, id, x, y, w, opacity = 1) {
    let source, sx, sy, sw, sh;
    if (typeof id === "number") {
      source = images[id < 9 ? "village" : "capital"];
      let i = id % 9;
      sx = (i % 3) * 418 + 3;
      sy = Math.floor(i / 3) * 418 + 1;
      sw = 411;
      sh = 414;
      if (id === 8) {
        sy += 12;
        sh -= 12;
      }
    } else {
      source = images[id];
      sx = 0;
      sy = 0;
      sw = source.width;
      sh = source.height;
      if (["0", "1", "2"].includes(id)) {
        sy = 60;
        sh -= 143;
      }
    }
    let h = (sh * w) / sw;
    c.save();
    c.globalAlpha *= opacity;
    c.drawImage(source, sx, sy, sw, sh, x - w * 0.5, y - h * 0.856, w, h);
    c.restore();
  }
  function smooth(pts) {
    const path = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1],
        p = pts[i],
        b = pts[i + 1],
        f = (u, v) => [u[0] * 0.6 + v[0] * 0.4, u[1] * 0.6 + v[1] * 0.4],
        l = f(p, a),
        r = f(p, b);
      for (let j = 0; j <= 14; j++) {
        const t = j / 14,
          s = 1 - t;
        path.push([
          s * s * l[0] + 2 * s * t * p[0] + t * t * r[0],
          s * s * l[1] + 2 * s * t * p[1] + t * t * r[1],
        ]);
      }
    }
    path.push(pts.at(-1));
    return path;
  }
  function verge(c, x, y, seed) {
    c.save();
    c.translate(x, y);
    const k = 0.54 + 0.7 * rnd(seed + 4);
    c.scale(k, k);
    c.fillStyle = "#14201665";
    c.beginPath();
    c.ellipse(5, 1, 9, 2.7, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#4f3d2f";
    c.fillRect(-0.8, -9, 1.6, 9);
    for (let i = 0; i < 28; i++) {
      let a = rnd(seed + i) * TAU,
        r = rnd(i * 7 + seed) * 5,
        fx = Math.cos(a) * r,
        fy = Math.sin(a) * r;
      c.fillStyle =
        fy + fx * 0.6 < -3
          ? "#abc340"
          : fy + fx * 0.6 < 0
            ? "#788e25"
            : fy + fx * 0.6 < 2
              ? "#49621b"
              : "#243f18";
      c.beginPath();
      c.arc(fx, fy - 10, 1.6 + rnd(i * 5) * 2.5, 0, TAU);
      c.fill();
    }
    c.restore();
  }
  function stroke(c, pts, color, w, dash = []) {
    c.save();
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.setLineDash(dash);
    c.beginPath();
    for (const p of pts) c.lineTo(...p);
    c.stroke();
    c.restore();
  }
  function spot(c, x, y, r, color) {
    const s = c.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, color);
    s.addColorStop(1, "transparent");
    c.fillStyle = s;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function drawRoad(c, points, w, wet, preview = false) {
    points = smooth(points);
    if (preview) {
      stroke(c, points, "#08232a99", w + 5);
      stroke(c, points, "#ffdd82", w, [15, 13]);
      return;
    }
    const edge = wet ? "#475361" : "#c6b69c";
    stroke(c, points, "#26310b4a", w + 9);
    stroke(c, points, "#675942a0", w + 5);
    stroke(c, points, edge, w + 3);
    stroke(c, points, wet ? "#253952" : "#85847a", w);
    stroke(c, points, wet ? "#1f3045" : "#77756d", w * 0.76);
    if (w > 6) stroke(c, points, "#ffeac993", 0.92, [4.8, 7.7]);
    if (w >= 8) {
      let dist = 12;
      for (let k = 1; k < points.length; k++) {
        const [x, y] = points[k - 1],
          dx = points[k][0] - x,
          dy = points[k][1] - y;
        const d = Math.hypot(dx, dy);
        if (!d) continue;
        for (; dist < d; dist += 17 + rnd(k * 3.3) * 19) {
          const xx = x + (dist * dx) / d,
            yy = y + (dist * dy) / d,
            V = (w * 0.58 + 6) * (rnd(k) > 0.42 ? 1 : -1);
          if (rnd(k * 2) > 0.24)
            verge(c, xx - (dy * V) / d, yy + (dx * V) / d, xx);
          else if (w > 10) {
            const px = xx + (dy * V) / d,
              py = yy - (dx * V) / d;
            stroke(
              c,
              [
                [px, py],
                [px, py - 13],
                [px + 4, py - 14],
              ],
              "#5b584b",
              1.5,
            );
            stroke(
              c,
              [
                [px + 2, py - 14],
                [px + 6, py - 14],
              ],
              "#fff1cc",
              1,
            );
          }
        }
        dist -= d;
      }
    }
  }
  function ferry(c, t, offset, s = 1, dusk = false) {
    const f = ((t + offset) % 32) / 32,
      x = 65 + f * 1465,
      y = 1115 - f * 420 + Math.sin(f * 3) * 14;
    const w = (146 - 59 * f) * s,
      h = w * (600 / 1054),
      dx = x - w * 0.39,
      dy = y + h * 0.16;
    c.save();
    c.globalAlpha = Math.min(1, f * 10, (1 - f) * 10);
    c.save();
    c.translate(dx, dy);
    c.rotate(-0.27);
    c.scale(s, s * 0.61);
    const wake = c.createLinearGradient(0, 0, -350, 0);
    wake.addColorStop(0, "#e7ffffce");
    wake.addColorStop(0.45, "#a9eaff55");
    wake.addColorStop(1, "#d8fbff00");
    for (let k = -3; k <= 3; k++) {
      c.beginPath();
      c.lineWidth = k === 0 ? 4 : 1.4;
      c.strokeStyle = wake;
      for (let j = 0; j <= 124; j++) {
        const d = j * 2.85,
          n = j / 124;
        c.lineTo(
          20 - d,
          (5 + Math.abs(k) * d * 0.041) * Math.sign(k) +
            Math.sin(t * 3 - n * 14 + k) * n * 6 +
            Math.cos(n * 58 - t * 4 + k) * 2,
        );
      }
      c.stroke();
    }
    for (let i = 0; i < 620; i++) {
      const n = (rnd(i + 14) + t * (0.155 + 0.035 * rnd(i * 11))) % 1,
        d = n * 354,
        j = (i % 2 ? 1 : -1) * (7 + d * 0.15) * (1 - rnd(i + 150) * 0.95);
      c.fillStyle = "rgba(225,250,252," + Math.pow(1 - n, 1.65) * 0.8 + ")";
      c.fillRect(
        -d + 16,
        j + Math.sin(i + t * 4) * 2,
        1 + rnd(i) * 6,
        1.2 + rnd(i + 1) * 1.8,
      );
    }
    c.restore();
    c.translate(x, y + Math.sin(t * 2.9) * 0.82);
    c.rotate(0.011 * Math.sin(t * 1.98 + offset) + 0.006 * Math.sin(t * 3.62));
    c.save();
    c.rotate(-0.26);
    c.scale(1, 0.21);
    spot(c, 0, 3, w * 0.61, "rgba(1,21,34,.86)");
    c.restore();
    c.drawImage(images.ferry, -w / 2, -h * 0.77, w, h);
    if (dusk) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let j = -3; j <= 2; j++) {
        spot(c, j * w * 0.071, (-0.18 - j * 0.019) * h, 3.1 * s, "#ffd080dc");
        c.fillStyle = "rgba(255,206,109,.46)";
        c.fillRect(
          j * w * 0.071,
          0.12 * h + Math.sin(j * 4 + t * 2) * 1.4,
          w * 0.06,
          1.1,
        );
      }
      c.restore();
    }
    c.restore();
  }
  function aircraft(c, t, dusk) {
    const f = ((t + 10.5) % 23) / 23,
      x = -154 + 1855 * f,
      y = 223 - 85 * f - 16 * Math.sin(f * PI);
    const w = 94 + 57 * Math.sin(f * PI);
    c.save();
    c.translate(x, y);
    c.rotate(-0.048);
    c.globalAlpha = 0.93;
    c.drawImage(images.air, -w / 2, -w * 0.218, w, w * 0.415);
    if (t % 1.53 < 0.11 || dusk) {
      c.fillStyle = "#ff7561";
      c.beginPath();
      c.arc(-w * 0.18, w * 0.16, 1.25, 0, TAU);
      c.fill();
    }
    c.restore();
  }
  function weather(c, t, storm) {
    c.save();
    c.strokeStyle = "#c7ecff69";
    c.lineWidth = 1.2;
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      for (let i = j * 160; i < (j + 1) * 160; i++) {
        const y = ((t * (700 + j * 230) + rnd(i * 9 + 6) * 1240) % 1240) - 70;
        const gust =
          0.36 +
          0.085 * Math.sin(t * 0.86 + j * 0.21) +
          0.054 * Math.sin(t * 1.56);
        const x =
          ((rnd(i + 5) * 2140 -
            y * 0.4 +
            1840 +
            41 * Math.sin(t * 1.6 + j * 0.16) +
            72 * Math.sin(0.76 * t)) %
            1730) -
          140;
        c.moveTo(x, y);
        c.lineTo(x - gust * (16 + 6 * j), y + 16 + 6 * j);
      }
      c.lineWidth = 0.7 + j * 0.38;
      c.stroke();
    }
    // Raindrops spread on the exposed water before disappearing.
    for (let i = 0; i < 74; i++) {
      const f = (t * (1.1 + 0.6 * rnd(i + 2)) + rnd(i * 8)) % 1;
      c.beginPath();
      c.ellipse(
        1404 * rnd(i * 27),
        813 + 296 * rnd(i + 49),
        1 + f * 9,
        0.35 + f * 2.4,
        0,
        0,
        TAU,
      );
      c.lineWidth = 1 - f * 0.45;
      c.strokeStyle = "rgba(219,241,255," + 0.46 * (1 - f) + ")";
      c.stroke();
    }
    const q = t % 8;
    if (q > 3.5 && q < 3.93) {
      c.fillStyle =
        "rgba(213,234,255," + 0.065 * (1 + Math.cos((q - 3.5) * 28)) + ")";
      c.fillRect(0, 0, W, H);
    }
    c.restore();
  }
  const M = Island;
  const coord = (x, r) => [
    701 + (x - 8) * (58 + 2 * r),
    448 + 28.4 * r + 0.55 * r * r - (x - 8) ** 2 * (0.22 + 0.08 * r),
  ];
  const point = (i) => coord(M.col(i), M.row(i));
  const ground = (i) => {
    const x = M.col(i),
      r = M.row(i);
    return [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ].map(([dx, dr]) => coord(x + dx, r + dr));
  };
  function hit(x, y, s = {}) {
    for (let i of M.land(s)) {
      const q = ground(i);
      if (
        q.every(([ax, ay], j) => {
          const [bx, by] = q[(j + 1) % 4];
          return (x - ax) * (by - ay) <= (y - ay) * (bx - ax);
        })
      )
        return i;
    }
    return -1;
  }
  function tile(c, i, fill, line, w = 1.1) {
    c.beginPath();
    for (let p of ground(i)) c.lineTo(...p);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function card(c, i, b, opacity = 1) {
    const [x, y] = point(i),
      r = M.row(i),
      w =
        (63 + 2 * r) *
        (b.k === "port"
          ? 1.57
          : b.k === "home" && b.l === 3
            ? 1.35
            : b.k === "office"
              ? 1.34
              : 1.18);
    c.save();
    c.globalAlpha = opacity;
    c.save();
    c.translate(x + 4, y + 1);
    c.scale(1, 0.31);
    spot(c, 0, -12, w * 0.62, "rgba(20,33,20,.81)");
    c.restore();
    if (b.left || b.off) c.globalAlpha *= b.off ? 0.47 : 0.54;
    picture(c, b.damage ? 14 : M.art(b), x, y + w * 0.085, w);
    c.restore();
    if (b.left) {
      for (let dx of [-0.34, -0.05, 0.26]) {
        stroke(
          c,
          [
            [x + dx * w, y - 2],
            [x + dx * w, y - w * 0.5],
          ],
          "#734d25",
          2.5,
        );
        stroke(
          c,
          [
            [x + dx * w, y - 2],
            [x + dx * w, y - w * 0.5],
          ],
          "#ffd371",
          1,
        );
      }
      for (let dy of [0.07, 0.22, 0.35, 0.48])
        stroke(
          c,
          [
            [x - 0.36 * w, y - w * dy],
            [x + 0.34 * w, y - w * dy],
          ],
          "#e6b85e",
          2,
        );
    }
  }
  function signal(c, x, y, label, color = "#ffd287") {
    c.save();
    c.font = "bold 15px Arial,sans-serif";
    c.textBaseline = "middle";
    c.textAlign = "center";
    const w = c.measureText(label).width + 14;
    c.fillStyle = "#092735ee";
    c.strokeStyle = color;
    c.lineWidth = 1.3;
    c.beginPath();
    c.roundRect(x - w / 2, y - 12, w, 23, 7);
    c.fill();
    c.stroke();
    c.fillStyle = color;
    c.fillText(label, x, y);
    c.restore();
  }
  function surfaceRoads(l, s, m, wet) {
    const lines = [],
      junctions = [],
      highlights = [],
      connections = [],
      board = s.board;
    for (let i of M.land(s)) {
      let b = board[i];
      if (b?.k !== "road") continue;
      const from = point(i),
        exits = M.around[i].filter((j) => board[j] && board[j].k !== "wall");
      const road = exits.filter((j) => M.walk(board[j]));
      if (!exits.length)
        lines.push({
          p: [
            [from[0] - 17, from[1]],
            [from[0] + 17, from[1]],
          ],
          w: 11,
        });
      if (road.length >= 3) junctions.push(i);
      for (let j of exits) {
        const a = board[j];
        if (a.k === "road" && j < i) continue;
        const via = M.walk(a),
          p = [from, point(j)],
          high = b.l > 1 && (a.k !== "road" || a.l > 1),
          flood = m.cuts.has(i) || m.cuts.has(j) || b.damage || a.damage;
        const w = via ? (high ? 13 : 10) : 6;
        lines.push({ p, w, high, via, flood, i, j });
        if (!flood && via && m.active.has(i) && m.active.has(j))
          connections.push([i, j]);
      }
    }
    for (const { p, high } of lines)
      if (high)
        stroke(
          l,
          p.map(([x, y]) => [x + 1, y + 4]),
          "#1425339e",
          17,
        );
    for (const [fill, d] of [
      ["#362f2554", 6],
      [wet ? "#2e4854" : "#655747", 3.7],
      [wet ? "#6b858f" : "#cfc5a9", 2.4],
      [wet ? "#32465c" : "#797a75", 0],
    ]) {
      for (const { p, w } of lines) stroke(l, p, fill, w + d);
    }
    for (const { p, w, via, flood, i, j, high } of lines) {
      if (!via) continue;
      const [[x, y], [u, v]] = p;
      const yaw = Math.atan2(v - y, u - x);
      if (flood) {
        stroke(l, p, "#549abdd4", w + 4);
        stroke(l, p, "#a4d8f2", 1.8, [3, 12, 4, 4]);
        continue;
      }
      const tuck = (x, y, u, v) => [x + (u - x) * 0.21, y + (v - y) * 0.21];
      stroke(
        l,
        [tuck(x, y, u, v), tuck(u, v, x, y)],
        high ? "#fff1a5" : "#ffedc5c9",
        0.95,
        [5, 5],
      );
      if (!high) {
        const a = (i + j) % 3 === 0 ? -1 : 1;
        verge(
          l,
          (x + u) / 2 + Math.sin(yaw) * 11 * a,
          (y + v) / 2 - Math.cos(yaw) * 11 * a,
          (x + u) * 0.21,
        );
      } else {
        const xp = (u + x) / 2 + Math.sin(yaw) * 10,
          yp = (v + y) / 2 - Math.cos(yaw) * 10;
        stroke(
          l,
          [
            [xp, yp],
            [xp, yp - 12],
            [xp + 4, yp - 14],
          ],
          "#666968",
          1.2,
        );
        stroke(
          l,
          [
            [xp + 2, yp - 13],
            [xp + 5, yp - 14],
          ],
          "#fffdda",
          1.6,
        );
      }
    }
    for (let i of junctions) {
      const [x, y] = point(i);
      if (m.cuts.has(i)) continue;
      for (let j of M.around[i])
        if (board[j]?.k === "road") {
          const [xx, yy] = point(j);
          l.save();
          l.translate(x, y);
          l.rotate(Math.atan2(yy - y, xx - x));
          for (let p = -4; p <= 4; p += 2) {
            l.fillStyle = "#ece8d2c4";
            l.fillRect(8, p, 4, 1.1);
          }
          l.restore();
        }
    }
    return connections;
  }

  function drawCity(c, s, m, light) {
    const wet = light === "storm",
      dusk = light === "twilight";
    c.drawImage(images[light], 0, 0, W, H);
    const plate = makeSurface(),
      l = plate.getContext("2d");
    l.imageSmoothingQuality = "high";
    if (!wet && !dusk) {
      let wash = c.createLinearGradient(0, 55, 0, 740);
      const color = {
        春: "#fffadc00",
        夏: "#ffd66025",
        秋: "#fc990f30",
        冬: "#beddec2b",
      }[M.phase(s.t)];
      wash.addColorStop(0, "#ffffff00");
      wash.addColorStop(0.8, color);
      wash.addColorStop(1, "#fff0");
      c.fillStyle = wash;
      c.fillRect(0, 0, W, 800);
    }
    const board = s.board;
    M.districts.forEach((d,n)=>{
      const open=s.civic.mask&(1<<n);
      if(!open && s.civic.job!==n)return;
      for(const i of d.sites){
        tile(l,i,open?(M.row(i)===8?"#d8bd87":"#789b6a"):"#94785caa",open?"#cde3b985":"#ffcf80",1.6);
        if(!open){
          const [x,y]=point(i);
          l.fillStyle="#ffe0a1";l.fillRect(x-3,y-10,5,12);
          l.fillStyle="#a04b2e";l.fillRect(x-3,y-10,5,4);
        }
      }
    });
    const connections = surfaceRoads(l, s, m, wet),
      alerts = [];
    for (let i of M.land(s)) {
      let b = board[i];
      if (!b) continue;
      const [x, y] = point(i);
      if (b.k !== "road") card(l, i, b);
      if (b.k === "port" && s.portPlan >= 0 && m.ports[0] === i)
        picture(l, String(s.portPlan), x, y + 38, 147, 0.96);
      if (b.left) alerts.push([x, y - 52, b.left + "月"]);
      else if (b.off) alerts.push([x, y - 46, "休", "#d7deec"]);
      else if (b.damage) alerts.push([x, y - 22, "修", "#ff965d"]);
      else if (!m.active.has(i) && b.k !== "road")
        alerts.push([x, y - 42, "未接続", "#ffbd89"]);
    }
    if (wet || dusk) {
      l.globalCompositeOperation = "source-atop";
      l.fillStyle = wet ? "#0d244b75" : "#2619455b";
      l.fillRect(0, 0, W, H);
    }
    c.drawImage(plate, 0, 0);
    return {
      connections,
      alerts,
      traffic: trips(m, board),
      buses: M.busRoutes(s, m).map((line) => travel(line.path.map(point))),
    };
  }
  function grid(c, s, m, mode, sel, anchor, hover, show) {
    const planning = !["inspect", "pan", "view", ""].includes(mode);
    if (show && mode !== "view")
      for (const i of M.land(s)) {
        let b = s.board[i],
          coast = M.row(i) === 8,
          edge = ["port", "wall"].includes(mode);
        const pass = mode === "road" ? !b || M.walk(b) : !b && coast === edge;
        const isroad = b?.k === "road",
          valid = planning && pass;
        if (edge && !coast) continue;
        if (!valid && !isroad && b) continue;
        let lit =
          (mode === "road" && isroad && m.active.has(i)) ||
          (mode !== "road" &&
            valid &&
            M.around[i].some(
              (n) => s.board[n]?.k === "road" && m.active.has(n),
            ));
        if (valid || !planning || isroad)
          tile(
            c,
            i,
            lit
              ? "#31ffc533"
              : valid && edge
                ? "#ffcf605e"
                : valid
                  ? "#043d3630"
                  : "#23322e08",
            lit
              ? "#83f9d7a3"
              : valid && edge
                ? "#ffdf88fa"
                : valid
                  ? "#f8ffe15a"
                  : "#f8ffe138",
            edge ? 2.3 : 1.2,
          );
        if (valid && edge && !b) {
          const [x, y] = point(i);
          spot(c, x, y, 18, "#fff1a2da");
          stroke(
            c,
            [
              [x - 6, y],
              [x + 6, y],
            ],
            "#fff6ca",
            2.7,
          );
          stroke(
            c,
            [
              [x, y - 5],
              [x, y + 5],
            ],
            "#fff6ca",
            2.7,
          );
        }
      }
    if (mode === "view") return;
    if (anchor >= 0) {
      tile(c, anchor, "#ffbf537b", "#ffc654", 3);
      let [x, y] = point(anchor);
      signal(c, x, y - 34, "始点");
    }
    const i = hover >= 0 ? hover : sel;
    if (i < 0) return;
    const plan =
      mode === "road" && anchor >= 0 ? M.plan(s, mode, i, anchor) : null;
    if (plan?.path.length > 1) {
      for (let j of plan.path) tile(c, j, "#f6b84266", "#ffe493bd", 1.3);
      stroke(c, plan.path.map(point), "#182431b0", 12);
      stroke(c, plan.path.map(point), "#ffda77", 6, [9, 6]);
    }
    tile(c, i, "#ffcb4033", "#ffe593", 3.5);
    if (mode !== "road" && planning && !s.board[i] && M.plan(s, mode, i).ok)
      card(c, i, { k: mode, l: 1 }, 0.83);
    const [x, y] = point(i);
    if (i !== anchor)
      signal(
        c,
        x,
        y + (s.board[i]?.k === "road" || mode === "road" ? -28 : 25),
        M.pos(i),
        "#ffdb90",
      );
  }
  // Sample by length along the curved street. Intersections and short roads
  // therefore do not produce jumps in speed when the path changes direction.
  function travel(points) {
    const src = smooth(points),
      pts = [src[0]];
    let left = 2;
    for (let j = 1; j < src.length; j++) {
      const [x, y] = src[j - 1],
        dx = src[j][0] - x,
        dy = src[j][1] - y,
        len = Math.hypot(dx, dy);
      if (!len) continue;
      while (left < len) {
        pts.push([x + (dx * left) / len, y + (dy * left) / len]);
        left += 2;
      }
      left -= len;
    }
    pts.push(src.at(-1));
    return pts;
  }
  function walker(c, t, path, n) {
    const r = (n * 0.217 + (t * (3.4 + (n % 3) * 0.47)) / path.length) % 2,
      k = (1 - Math.abs(1 - r)) * (path.length - 1);
    const j = Math.min(Math.floor(k), path.length - 2),
      a = k - j;
    const [x, y] = path[j],
      dx = path[j + 1][0] - x,
      dy = path[j + 1][1] - y,
      dir = Math.atan2(dy, dx),
      sign = n % 2 ? 1 : -1;
    const step = Math.sin(t * 8 + n * 4);
    c.save();
    c.translate(
      x + a * dx - sign * 6 * Math.sin(dir),
      y + a * dy + sign * 5 * Math.cos(dir),
    );
    c.fillStyle = "#17212b66";
    c.beginPath();
    c.ellipse(1, 0.3, 2.7, 1, 0, 0, TAU);
    c.fill();
    for (let side of [-1, 1])
      stroke(
        c,
        [
          [0, -1.6],
          [side * step * 1.15, 0],
        ],
        "#233344",
        0.92,
      );
    c.translate(0, -0.26 * Math.abs(step));
    c.fillStyle = ["#ffdf9e", "#ef725b", "#c8fcfd", "#fff6da"][n % 4];
    c.fillRect(-1.3, -4, 2.6, 2.9);
    c.fillStyle = "#f0b795";
    c.beginPath();
    c.arc(0, -4.6, 1.2, 0, TAU);
    c.fill();
    c.fillStyle = n % 4 === 0 ? "#ffe6ac" : "#3c2b29";
    c.fillRect(-1.3, -5.9, 2.6, 1.3);
    c.restore();
  }

  function trips(m, b) {
    const rout = [],
      q = m.ports.slice(),
      pre = {};
    for (let i of q) pre[i] = -1;
    for (let i = 0; i < q.length; i++) {
      for (let j of M.around[q[i]])
        if (pre[j] === undefined && m.active.has(j) && b[j].k === "road") {
          q.push(j);
          pre[j] = q[i];
        }
    }
    for (let i of q)
      if (b[i].k === "road") {
        let road = [];
        for (let j = i; j !== -1; j = pre[j]) road.push(point(j));
        if (road.length > 2) rout.push(travel(road));
      }
    return rout.sort((a, b) => b.length - a.length);
  }
  // Trapezoidal velocity: brake into a stop, board, turn in the same
  // continuous lane, then accelerate on the return leg. All motion is derived
  // from the playhead so pause, reduced motion and seeking remain repeatable.
  function ride(c, t, ps, n, bus, night, wet) {
    const end = ps.length - 1,
      run = (bus ? 1.45 : 0.87) + end * (bus ? 0.064 : 0.043),
      dwell = bus ? 2.35 : 0.72;
    const half = run + dwell,
      now = (t + (bus ? 1.8 : 0.3) + n * 2.67) % (half * 2),
      forward = now < half;
    const sec = now % half,
      q = Math.min(1, sec / run),
      ramp = Math.min(0.22, 0.93 / run);
    const eased =
      (q < ramp
        ? (q * q) / (2 * ramp)
        : q > 1 - ramp
          ? 1 - ramp - (1 - q) ** 2 / (2 * ramp)
          : q - ramp / 2) /
      (1 - ramp);
    const k = (forward ? eased : 1 - eased) * end,
      j = Math.max(0, Math.min(end - 1, Math.floor(k))),
      f = k - j;
    const [x, y] = ps[j],
      [x1, y1] = ps[j + 1],
      a = ps[Math.max(0, j - 2)],
      b = ps[Math.min(end, j + 3)];
    const rest = M.cap((sec - run) / dwell, 0, 1),
      turn = M.cap((rest - 0.53) / 0.47, 0, 1);
    const heading =
      Math.atan2(b[1] - a[1], b[0] - a[0]) +
      (forward ? 0 : PI) +
      PI * turn * turn * (3 - 2 * turn);
    const width = bus ? 21 : 11,
      front = width / 2,
      open = bus ? M.cap(Math.min(rest * 9, (0.52 - rest) * 9), 0, 1) : 0;
    c.save();
    c.translate(x + (x1 - x) * f, y + (y1 - y) * f);
    c.rotate(heading);
    c.translate(0, bus ? 3.15 : 2.95);
    if (night) {
      const beam = c.createLinearGradient(front, 0, front + 22, 0);
      beam.addColorStop(0, wet ? "#fff4c285" : "#fff3ad72");
      beam.addColorStop(1, "#fffbd000");
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(front, -2);
      c.lineTo(front + 22, -6);
      c.lineTo(front + 22, 6);
      c.lineTo(front, 2);
      c.fill();
      spot(c, front + 2, 0, 8, "#fff6ccab");
      spot(c, -front, 0, 6, rest ? "#ff4215e0" : "#fa4a21a6");
    }
    c.fillStyle = "#0a1827a1";
    c.beginPath();
    c.roundRect(-front + 1, -2, width + 0.7, bus ? 7 : 6, 2);
    c.fill();
    c.fillStyle = bus ? "#fa9f3b" : ["#ecf8fe", "#d7613e", "#78e0dc"][n % 3];
    c.beginPath();
    c.roundRect(-front, -3.35, width, 6.7, 1.6);
    c.fill();
    c.fillStyle = night && bus ? "#efd389" : "#153449";
    c.fillRect(-front + 1, -2.6, width - 2, 5.2);
    if (bus) {
      for (let u = -7; u < 9; u += 3.6) {
        c.fillStyle = "#8d5628";
        c.fillRect(u, -2.8, 0.72, 5.6);
      }
      c.fillStyle = "#163d4a";
      c.fillRect(front - 3, -2.6, 2.2, 5.2);
      c.fillStyle = "#ffc758";
      c.fillRect(-front + 0.8, -1.95, width - 4.1, 3.9);
      c.fillStyle = "#fff4d7";
      c.fillRect(-5.3, -1.55, 4.2, 3.1);
      c.fillRect(1, -1.38, 2.6, 2.75);
      c.fillStyle = "#82582f";
      c.fillRect(-4, -1.3, 0.47, 2.5);
      c.fillRect(-3, -1.3, 0.47, 2.5);
      if (open) {
        c.fillStyle = "#ffe5a4";
        c.fillRect(3, 2.35, 3.9, 1.7 * open);
        spot(c, 5, 4, 6 * open, "#ffe08a99");
      }
    } else {
      c.fillStyle = "#dae9ed";
      c.fillRect(-3.1, -2.15, 5.1, 4.3);
    }
    for (const y of [-2.1, 1.15]) {
      c.fillStyle = "#fffbd9";
      c.fillRect(front - 0.78, y, 1.3, 1);
      c.fillStyle = rest || q > 1 - ramp ? "#ff3c18" : "#bf3518";
      c.fillRect(-front - 0.45, y, 1.05, 1);
    }
    c.restore();
  }

  function fireworks(c, t) {
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let j = 0; j < 4; j++) {
      const p = (t * 0.4 + j * 0.37) % 1,
        x = 209 + 316 * j,
        y = 98 + rnd(j + 5) * 131;
      if (p < 0.26) {
        const k = p / 0.26;
        stroke(
          c,
          [
            [x, 475 - (475 - y) * k],
            [x, 497 - (475 - y) * k],
          ],
          "#fffbc8ae",
          2,
        );
        continue;
      }
      const k = (p - 0.26) / 0.74,
        r = 114 * (1 - (1 - k) ** 3);
      c.globalAlpha = (1 - k) ** 0.84;
      for (let n = 0; n < 49; n++) {
        const a = n * 2.4,
          d = r * (0.55 + rnd(n) * 0.55),
          u = Math.cos(a) * d,
          v = Math.sin(a) * d;
        stroke(
          c,
          [
            [x + u * 0.88, y + v * 0.88 + 75 * k * k],
            [x + u, y + v + 80 * k * k],
          ],
          ["#ffd07c", "#6dfadc", "#ff9fc3", "#ffa888"][j],
          2,
        );
      }
    }
    c.restore();
  }
  function create(land, fx, overlay) {
    const base = land.getContext("2d"),
      c = fx.getContext("2d"),
      o = overlay.getContext("2d");
    let s,
      m,
      light,
      drawn,
      t = 0,
      last = 0,
      frozen = false,
      off = false,
      rate = 1,
      id = 0,
      highlight = [],
      tools = {},
      shown = 0;
    const paint = () => {
      if (!s) return;
      c.clearRect(0, 0, W, H);
      const wet = light === "storm",
        dusk = light === "twilight",
        night = wet || dusk;
      if (!off) {
        if (!wet) {
          for (let i = 1; i < 157; i++) {
            let y = 766 + rnd(i * 3) * 300,
              x = rnd(i) * 1420 + Math.sin(t * 1.4 + i) * 4;
            c.fillStyle =
              "rgba(230,247,251," +
              (0.07 + 0.124 * Math.max(0, Math.sin(t * 2.1 + i) * 0.88)) +
              ")";
            c.fillRect(x, y, 1 + 9 * rnd(i * 4), 1.2);
          }
          if (m.ports.length) ferry(c, t, 14, 1, dusk);
          if (m.ports.length && s.mina === 0) ferry(c, t, 27, 0.68, dusk);
          if (s.pop >= 250 || m.sum.office) aircraft(c, t, dusk);
        } else weather(c, t, true);
        if (drawn.traffic.length && s.pop) {
          const n = Math.min(14, Math.ceil(s.pop / 135), drawn.traffic.length);
          for (let j = 0; j < n; j++) {
            const index = Math.floor((drawn.traffic.length / n) * j);
            ride(
              c,
              t,
              drawn.traffic[index],
              index,
              !drawn.buses.length && j === 0 && !!s.bonus.busline,
              night,
              wet,
            );
          }
          if (!wet)
            for (let j = 0; j < Math.min(14, n * 3); j++) {
              walker(c, t, drawn.traffic[j % drawn.traffic.length], j);
            }
        }
        if (s.pop)
          drawn.buses.forEach((route, i) =>
            ride(c, t, route, i, true, night, wet),
          );
        if (s.ev === "seatrial" && !wet && m.ports.length) {
          const [x, y] = point(m.ports[0]);
          c.save();
          c.globalCompositeOperation = "lighter";
          for (let n = 1; n < 20; n++) {
            const tick = (t * 0.96 + rnd(n * 13)) % 1;
            c.globalAlpha = 0.8 * (1 - tick) ** 1.8;
            const v = (rnd(n * 9 + 14) - 0.5) * 39,
              rise = rnd(n + 3) * 27;
            let pos = (p) => [x + 13 + v * p, y - 12 - rise * p + 31 * p * p];
            stroke(
              c,
              [pos(tick), pos(tick + 0.05)],
              n % 2 ? "#ffd269" : "#f7fcff",
              1.3,
            );
          }
          c.restore();
        }
        if (s.festival && dusk) fireworks(c, t);
        for (let piece of highlight) {
          let [p, ts] = piece,
            dt = t - ts;
          if (dt < 0 || dt > 1.7) continue;
          const [x, y] = point(p);
          c.save();
          c.globalAlpha = 1 - dt / 1.7;
          c.strokeStyle = "#fff2b9";
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(x, y, 15 + dt * 23, 7 + dt * 12, 0, 0, TAU);
          c.stroke();
          for (let j = 0; j < 12; j++) {
            const a = (TAU * j) / 12;
            spot(
              c,
              x + Math.cos(a) * (12 + 27 * dt),
              y + Math.sin(a) * 10 - dt * 15,
              9 + dt * 5,
              "#ffe4be80",
            );
          }
          c.restore();
        }
      }
      if (night) {
        c.save();
        c.globalCompositeOperation = "lighter";
        let black = Boolean(s.bonus.strain) || m.energy < 75;
        for (let i of m.active) {
          const [x, y] = point(i);
          if (s.board[i].k === "road") {
            if (!black || i % 2 === 0) spot(c, x - 7, y - 7, 10, "#ffb554bb");
            continue;
          }
          for (let n = 0; n < (black ? 2 : 8); n++) {
            const lx = x + (rnd(i * 7 + n) - 0.5) * 42,
              ly = y - 6 - rnd(n * 33 + i) * 24;
            c.globalAlpha = off
              ? 0.77
              : 0.76 + Math.sin(t * 2.4 + n + lx) * 0.2;
            spot(c, lx, ly, 6, "#ff963ce8");
            c.fillStyle = "#ffe6ae";
            c.fillRect(lx - 1.5, ly - 1, 3, 1.9);
          }
        }
        for (let i of m.cuts) spot(c, ...point(i), 12, "#ff5423cf");
        c.restore();
      }
    };
    function run(at) {
      id = 0;
      if (frozen || off || document.hidden || !s) return;
      if (at - last > 32) {
        if (last) t += (Math.min(140, at - last) / 1000) * rate;
        last = at;
        paint();
      }
      id = requestAnimationFrame(run);
    }
    function play() {
      if (id) cancelAnimationFrame(id);
      id = 0;
      last = 0;
      paint();
      if (!off && !frozen && !document.hidden) id = requestAnimationFrame(run);
    }
    function mark(options) {
      tools = options;
      o.clearRect(0, 0, W, H);
      if (options.mode === "view") return;
      if (tools.mode === "inspect" && s.board[tools.sel]?.k === "bus") {
        const route = M.busRoutes(s, m).find((line) => line.stop === tools.sel);
        if (route) {
          const pts = smooth(route.path.map(point));
          stroke(o, pts, "#002a37a1", 8);
          stroke(o, pts, "#7dfae2", 3.2, [8, 6]);
          for (const end of [pts[0], pts.at(-1)]) {
            o.fillStyle = "#fff6cf";
            o.beginPath();
            o.arc(...end, 4, 0, TAU);
            o.fill();
          }
          stroke(o, [pts.at(-1), point(tools.sel)], "#fff4b7", 2.5, [4, 5]);
          const [x, y] = pts[0];
          signal(o, x, y + 30, M.pos(route.path[0]) + " 港", "#7af6e0");
        }
      }
      for (let a of drawn.alerts) signal(o, ...a);
      grid(
        o,
        s,
        m,
        tools.mode,
        tools.sel,
        tools.anchor,
        tools.hover,
        tools.show,
      );
      for (const h of options.outlook?.houses || []) {
        const [x, y] = point(h.i);
        o.save();
        o.lineWidth = h.ok === h.before ? 2.4 : 4.2;
        o.strokeStyle = h.ok ? "#a1ffe3" : "#ffc087";
        o.fillStyle = h.ok ? "#30ffb538" : "#ff993333";
        if (!h.ok) o.setLineDash([6, 4]);
        o.beginPath();
        o.ellipse(x, y - 9, 31, 16, 0, 0, TAU);
        o.fill();
        o.stroke();
        o.restore();
      }
    }
    document.addEventListener("visibilitychange", play);
    return {
      draw(state, color, still = false, flash = []) {
        s = state;
        light = color;
        off = still;
        m = M.inspect(s, light === "storm" || M.isStorm(s));
        drawn = drawCity(base, s, m, light);
        if (flash.length) highlight = flash.map((i) => [i, t]);
        play();
        mark(tools);
      },
      mark,
      pause(v) {
        frozen = v;
        play();
      },
      speed(v) {
        rate = v;
      },
      time() {
        return t;
      },
      seek(v) {
        t = v;
        highlight = [];
        play();
      },
    };
  }
  function pictureOf(s, color = "bay") {
    const a = makeSurface(),
      c = a.getContext("2d");
    drawCity(c, s, M.inspect(s, color === "storm"), color);
    return a;
  }
  function icon(canvas, index) {
    const c = canvas.getContext("2d");
    if (index === -1) {
      drawRoad(
        c,
        [
          [10, 101],
          [44, 59],
          [92, 66],
          [117, 24],
        ],
        20,
        false,
      );
    } else {
      c.imageSmoothingQuality = "high";
      picture(c, index, 64, 111, 139);
    }
  }
  return { W, H, point, hit, ready, create, pictureOf, icon };
})();
