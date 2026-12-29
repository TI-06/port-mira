"use strict";
// 各議題は [地区, 題名, 本文, ...選択肢]。選択肢は [政策名, 国庫差, 支持率差, 防災差, 完成後の地区名]。
function agenda({ turn, port, values }) {
  return [
    [
      0,
      "造船所の最後の日",
      "「父も私も、ここで船を造ったんです」。閉鎖を迎えた港湾区で、溶接工のミナがあなたを待っている。跡地をどう使う？",
      ["フェリーの造船を再開", -18, 10, 2, "新造船所"],
      ["海外企業に土地を貸す", 24, -12, -6, "国際埠頭"],
      ["海辺の防災公園にする", -24, 5, 22, "海浜公園"],
    ],
    [
      2,
      "丘の上の最終バス",
      "午後6時を最後に、丘へ帰る便がない。病院の夜勤を終えた人たちは、駅から坂道を歩いている。",
      ["深夜バスを新設", -13, 15, 0, "夜間バス"],
      ["病院と乗合便を運営", -6, 6, 3, "乗合停留所"],
      ["路線を売却して財源に", 15, -19, -4, "民営路線"],
    ],
    [
      [
        0,
        "ミナの初航海",
        "あの日残した造船所で、一隻目の船が完成した。離島の子どもたちは、これで高校に通えると聞いている。",
        ["通学航路を開く", -12, 16, 5, "通学航路"],
        ["観光会社へ売る", 28, -10, 0, "客船工場"],
      ],
      [
        0,
        "海に出られない朝",
        "新しい埠頭のゲートが漁師たちの通り道を塞いだ。警備員になったミナは、父の船を通せずにいる。",
        ["漁港を別に整備", -25, 17, 5, "共同漁港"],
        ["専用契約を守る", 18, -21, -6, "専用埠頭"],
      ],
      [
        0,
        "海辺に戻った家族",
        "防災公園の芝生には毎週末、家族が集う。売店を始めたミナから、空き地に市場を開きたいと手紙が来た。",
        ["週末市場を許可", 18, 8, -8, "海辺の市場"],
        ["避難スペースを維持", -4, 2, 14, "避難広場"],
      ],
    ][port],
    [
      1,
      "記録的な熱波",
      "冷房の需要で送電設備が限界に近い。中央駅は帰宅を急ぐ人であふれている。",
      ["蓄電所を建設", -26, 9, 18, "蓄電所"],
      ["輪番停電を実施", 4, -12, 6, "節電地区"],
      ["設備の限界まで供給", 10, 4, -25, "過負荷地区"],
    ],
    [
      2,
      "台風が進路を変えた",
      values[2] >= 50
        ? "備えが役立ち、避難時間に余裕がある。隣の島からも応援要請が届いた。"
        : "道路の冠水が始まった。丘の住民は孤立寸前だ。防災50で広域支援が可能。",
      ...(values[2] >= 50
        ? [
            ["隣島に救援隊を送る", -12, 18, -8, "広域救助隊"],
            ["市内の復旧を優先", 6, 4, 0, "復旧本部"],
          ]
        : [
            ["全島に避難船を手配", -24, 12, -5, "避難港"],
            ["地元の消防団に任せる", 0, -18, -24, "浸水地区"],
          ]),
    ],
    [
      1,
      "独立記念日の演説",
      "港の向こうで、ミナも放送を聴いている。半年の最後の予算をどこに託す？",
      ["住宅の再建に充てる", -18, 18, 6, "復興住宅"],
      ["企業誘致で税収を確保", 22, -13, -4, "経済特区"],
      ["防潮堤を増設", -10, -4, 18, "防潮都市"],
    ],
  ][turn];
}

function newGame() {
  return {
    turn: 0,
    values: [52, 52, 38],
    sites: ["旧造船所", "中央駅", "丘の住宅街"],
    port: -1,
    stock: [true, true],
    ending: "",
    actions: [],
    journal: [],
  };
}

function outcome(turn, [money, support, readiness]) {
  if (money <= 0) return "財政破綻";
  if (support <= 0) return "内閣総辞職";
  if (readiness <= 0) return "首都機能の崩壊";
  if (turn < 6) return "";
  if (support >= 75) return "暮らしを守った共和国";
  if (readiness >= 65) return "嵐に強い共和国";
  if (money >= 70) return "貿易で栄えた共和国";
  return "再出発の共和国";
}

function applyAction(game, action) {
  if (game.ending) return false;
  const month = game.turn + 4;
  if (action === "grant" || action === "power") {
    const item = action === "grant" ? 0 : 1;
    if (!game.stock[item]) return false;
    game.stock[item] = false;
    if (item === 0) game.values[0] += 18;
    else game.values[2] = Math.min(100, game.values[2] + 20);
    game.journal.push({
      month,
      title: item === 0 ? "交付金を受領" : "電源車を配備",
    });
  } else {
    const [zone, title, , ...choices] = agenda(game);
    if (!Number.isInteger(action) || !choices[action]) return false;
    const choice = choices[action];
    if (game.turn === 0) game.port = action;
    game.sites[zone] = choice[4];
    game.values = game.values.map((old, i) =>
      Math.min(i === 0 ? Infinity : 100, old + choice[i + 1]),
    );
    game.journal.push({ month, title, choice });
    game.turn++;
    game.ending = outcome(game.turn, game.values);
  }
  game.actions.push(action);
  return true;
}

// 保存されたテキストを画面に直接挿入せず、選択順だけから状態を再現する。
function restore(raw) {
  if (!raw) return newGame();
  try {
    const data = JSON.parse(raw),
      game = newGame();
    const legacy = Array.isArray(data);
    const rows = legacy ? data[2] : data?.actions;
    if (
      (!legacy && data.version !== 1) ||
      !Array.isArray(rows) ||
      rows.length > 8
    )
      return newGame();
    for (const row of rows) {
      let action = row;
      if (legacy) {
        if (row.endsWith("交付金を受領")) action = "grant";
        else if (row.endsWith("電源車を配備")) action = "power";
        else
          action = agenda(game)
            .slice(3)
            .findIndex((choice) => row.includes("<br>" + choice[0] + " → "));
      }
      if (!applyAction(game, action)) return newGame();
    }
    return game;
  } catch {
    return newGame();
  }
}

if (typeof module !== "undefined")
  module.exports = { newGame, agenda, applyAction, outcome, restore };
