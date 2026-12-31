// Local static-asset check with the same headers as the deployed game.
const http = require("node:http"),
  path = require("node:path"),
  fs = require("node:fs");
const root = path.join(__dirname, "../public"),
  mime = {
    ".html": "text/html; charset=UTF-8",
    ".css": "text/css; charset=UTF-8",
    ".js": "text/javascript; charset=UTF-8",
    ".webp": "image/webp",
  };
const headers = Object.fromEntries(
  fs
    .readFileSync(path.join(root, "_headers"), "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((l) => [
      l.slice(0, l.indexOf(":")).trim(),
      l.slice(l.indexOf(":") + 1).trim(),
    ]),
);
http
  .createServer((q, r) => {
    let name = q.url.split("?")[0];
    if (name === "/favicon.ico") {
      r.writeHead(204);
      r.end();
      return;
    }
    if (name === "/harbor") name = "/harbor.html";
    if (name.endsWith("/")) name += "index.html";
    if (!/^\/((?:classic|tideways)\/)?[\w-]+\.(webp|css|js|html)$/.test(name)) {
      r.writeHead(404);
      return r.end();
    }
    const p = path.join(root, name);
    fs.readFile(p, (error, b) => {
      if (error) {
        r.writeHead(404);
        r.end();
        return;
      }
      r.writeHead(200, { ...headers, "Content-Type": mime[path.extname(p)] });
      r.end(b);
    });
  })
  .listen(Number(process.env.PORT) || 8827, "127.0.0.1", () =>
    console.log("Local preview ready"),
  );
