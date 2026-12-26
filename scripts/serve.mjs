#!/usr/bin/env node
// Serve the Wage Line site folder over HTTP with the headers a host is asked to send.
//
// Usage:
//   node scripts/serve.mjs site [--host 127.0.0.1] [--port 8088]
//
// Zero dependencies. Only the public agent files get Access-Control-Allow-Origin: *:
// the manifest, every network file the manifest names, links.json, agent-mcp.json and the
// two .well-known files. runtime/sandbox-worker.js gets its Content-Security-Policy.
// Nothing is cached, and nothing blocks framing, so another site can load
// bridge/action-bridge.html. Paths outside the site folder are refused. Stop with Ctrl+C.

import { readFile, realpath, stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";

const WORKER_CSP = "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2",
};

function parseArgs(argv) {
  const options = { folder: null, host: "127.0.0.1", port: 8088 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--host" || arg === "--port") {
      const value = argv[i + 1];
      if (value === undefined) throw new Error(`${arg} needs a value.`);
      if (arg === "--host") options.host = value;
      else options.port = Number(value);
      i += 1;
    } else if (options.folder === null) {
      options.folder = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }
  if (options.folder === null) throw new Error("Give the site folder to serve.");
  if (!Number.isInteger(options.port) || options.port < 0 || options.port > 65535) {
    throw new Error("--port needs a number from 0 to 65535.");
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));
const root = await realpath(options.folder);

function inside(target) {
  return target === root || target.startsWith(`${root}${path.sep}`);
}

async function resolveFile(urlPath) {
  if (urlPath.includes("\0")) return null;
  const target = path.resolve(root, `.${path.sep}${urlPath}`);
  if (!inside(target)) return null;
  try {
    const real = await realpath(target);
    return inside(real) ? real : null;
  } catch {
    return target;
  }
}

async function publicPaths() {
  const paths = new Set(["/agent-manifest.json", "/links.json", "/agent-mcp.json"]);
  let manifest = null;
  try {
    manifest = JSON.parse(await readFile(path.join(root, "agent-manifest.json"), "utf8"));
  } catch {
    return paths;
  }
  const networks = Array.isArray(manifest.networks) ? manifest.networks : [];
  for (const entry of networks) {
    const file = entry && typeof entry.hocon === "string" ? entry.hocon : "";
    if (file && !/^[a-z][a-z0-9+.-]*:/i.test(file)) {
      paths.add(`/${file.replace(/^(\.\/|\/)+/, "")}`);
    }
  }
  const protocol = String((manifest.linking || {}).protocol || "");
  const match = protocol.match(/^([a-z][a-z0-9-]*)-link\/v1$/);
  if (match) {
    paths.add(`/.well-known/${match[1]}.json`);
    paths.add(`/.well-known/${match[1]}-agent.json`);
  }
  return paths;
}

function send(response, status, headers, body) {
  headers["Cache-Control"] = "no-store";
  headers["Content-Length"] = Buffer.byteLength(body);
  response.writeHead(status, headers);
  response.end(body);
}

async function answer(request, response) {
  let urlPath = "/";
  try {
    urlPath = new URL(request.url, "http://localhost").pathname;
  } catch {
    send(response, 400, {}, "Bad request");
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    send(response, 405, { Allow: "GET, HEAD" }, "Method not allowed");
    return;
  }
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    send(response, 400, {}, "Bad request");
    return;
  }
  const file = await resolveFile(decoded);
  if (file === null) {
    send(response, 403, {}, "Forbidden");
    return;
  }
  let info;
  try {
    info = await stat(file);
  } catch {
    send(response, 404, {}, "Not found");
    return;
  }
  if (info.isDirectory()) {
    if (!urlPath.endsWith("/")) {
      send(response, 301, { Location: `${urlPath}/` }, "");
      return;
    }
    await sendFile(response, urlPath, path.join(file, "index.html"));
    return;
  }
  await sendFile(response, urlPath, file);
}

async function sendFile(response, urlPath, file) {
  let body;
  try {
    body = await readFile(file);
  } catch {
    send(response, 404, {}, "Not found");
    return;
  }
  const headers = { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" };
  if ((await publicPaths()).has(urlPath)) {
    headers["Access-Control-Allow-Origin"] = "*";
  }
  if (urlPath === "/runtime/sandbox-worker.js") {
    headers["Content-Security-Policy"] = WORKER_CSP;
  }
  if (response.req && response.req.method === "HEAD") body = Buffer.alloc(0);
  send(response, 200, headers, body);
}

const server = http.createServer((request, response) => {
  response.req = request;
  answer(request, response).catch(() => {
    if (!response.headersSent) send(response, 500, {}, "Server error");
  });
});

server.listen(options.port, options.host, () => {
  const port = server.address().port;
  const host = options.host.includes(":") && !options.host.startsWith("[") ? `[${options.host}]` : options.host;
  console.log(`Open http://${host}:${port}/`);
});
