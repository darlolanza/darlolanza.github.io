const http = require("http");
const fs = require("fs");
const path = require("path");

const host = process.env.HOST || "0.0.0.0";
const port = Number(process.env.PORT || 8080);
const publicDir = path.resolve(process.env.PUBLIC_DIR || __dirname);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp"
};

function send(res, statusCode, body, contentType) {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "no-cache"
  });
  res.end(body);
}

function resolveFile(urlPath) {
  const normalized = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const requested = normalized === "/" ? "/index.html" : normalized;
  const candidates = [];

  if (requested.endsWith("/")) candidates.push(path.join(publicDir, requested, "index.html"));
  candidates.push(path.join(publicDir, requested));

  if (!path.extname(requested)) {
    candidates.push(path.join(publicDir, `${requested}.html`));
    candidates.push(path.join(publicDir, requested, "index.html"));
  }

  for (const candidate of candidates) {
    const absolutePath = path.resolve(candidate);
    if (absolutePath.startsWith(`${publicDir}${path.sep}`) && fs.existsSync(absolutePath)) return absolutePath;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url || "/", "http://localhost");

  if (requestUrl.pathname === "/dev/presentacion_interactiva_u_locker_b2b.html") {
    res.writeHead(301, { Location: "/proyectos/ulocker/presentacion-b2b.html", "Cache-Control": "no-cache" });
    res.end();
    return;
  }

  const filePath = resolveFile(requestUrl.pathname);
  if (!filePath) return send(res, 404, "Not found", "text/plain; charset=utf-8");

  fs.stat(filePath, (statError, stats) => {
    if (statError || stats.isDirectory()) return send(res, 404, "Not found", "text/plain; charset=utf-8");
    fs.readFile(filePath, (readError, data) => {
      if (readError) return send(res, 404, "Not found", "text/plain; charset=utf-8");
      const extension = path.extname(filePath).toLowerCase();
      send(res, 200, data, contentTypes[extension] || "application/octet-stream");
    });
  });
});

server.listen(port, host, () => console.log(`Servidor listo en http://${host}:${port}`));
