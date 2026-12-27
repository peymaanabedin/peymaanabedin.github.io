import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.argv[2] || 8787);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

function fail(response, code) {
  response.writeHead(code, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(code === 404 ? "این فایل پیدا نشد." : "درخواست قابل اجرا نیست.");
}

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    fail(response, 405);
    return;
  }
  let path;
  try {
    const url = new URL(request.url, "http://127.0.0.1");
    const decoded = decodeURIComponent(url.pathname);
    path = resolve(root, "." + (decoded === "/" ? "/index.html" : decoded));
  } catch {
    fail(response, 400);
    return;
  }
  const type = types[extname(path)];
  if (!path.startsWith(root + sep) || !type) {
    fail(response, 404);
    return;
  }
  try {
    const details = await stat(path);
    if (!details.isFile()) {
      fail(response, 404);
      return;
    }
    response.writeHead(200, {
      "Content-Type": type,
      "Content-Length": details.size,
      "Cache-Control": [".html", ".js", ".css", ".webmanifest"].includes(extname(path)) ? "no-cache" : "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    });
    if (request.method === "HEAD") response.end();
    else {
      const stream = createReadStream(path);
      stream.on("error", () => response.destroy());
      stream.pipe(response);
    }
  } catch {
    fail(response, 404);
  }
}).listen(port, "127.0.0.1", () => console.log(`Maria | http://127.0.0.1:${port}/`));
