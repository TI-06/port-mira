const fs = require("fs"),
  path = require("path");
process.chdir(path.join(__dirname, "../public"));
let text = (n) => fs.readFileSync(n, "utf8");
const a = Object.fromEntries(
  fs
    .readdirSync(".")
    .filter((f) => f.endsWith(".webp"))
    .map((f) => [
      f.slice(0, -5),
      "data:image/webp;base64," + fs.readFileSync(f).toString("base64"),
    ]),
);
let html = text("harbor.html")
  .replace(
    /<link rel="stylesheet" href="\.\/style\.css(?:\?v=[\d.]+)?">/,
    () => "<style>" + text("style.css") + "</style>",
  )
  .replace(/<script defer.*?<\/script>/g, "")
  .replace(
    "</body>",
    () =>
      "<script>const embeddedArt=" +
      JSON.stringify(a) +
      ";\n" +
      ["events.js", "town.js", "world.js", "ui.js"].map(text).join("\n;\n") +
      "\n</script></body>",
  );
if (html.includes('src="./') || html.includes('href="./'))
  throw Error("external");
fs.writeFileSync("../work/demo.html", html);
