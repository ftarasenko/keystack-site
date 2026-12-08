// Local preview of dist/ on loopback. Serves under the build's base path (BASE_PATH or the path of SITE_URL).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { base } from './src/config.mjs';

const directory = resolve(import.meta.dirname, 'dist');
const portFlag = process.argv.indexOf('--port');
const port = Number(portFlag >= 0 ? process.argv[portFlag + 1] : 4321);
const types = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'};

const send = (response, status, type, body) => {
  response.writeHead(status, {'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'});
  response.end(body);
};
const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (!pathname.startsWith(base)) throw new Error('outside base');
    let file = resolve(directory, `./${pathname.slice(base.length)}`);
    if (file !== directory && !file.startsWith(`${directory}${sep}`)) return send(response, 403, 'text/plain', 'Forbidden');
    const info = await stat(file);
    if (info.isDirectory()) {
      if (!pathname.endsWith('/')) { response.writeHead(302, {Location: `${pathname}/`}); return response.end(); }
      file = resolve(file, 'index.html');
    }
    send(response, 200, types[extname(file)] || 'application/octet-stream', await readFile(file));
  } catch {
    // Like GitHub Pages: unknown paths get 404.html with status 404.
    try { send(response, 404, 'text/html; charset=utf-8', await readFile(resolve(directory, '404.html'))); } catch { send(response, 404, 'text/plain; charset=utf-8', '404'); }
  }
});
server.listen(port, '127.0.0.1', () => console.log(`KeyStack preview: http://127.0.0.1:${port}${base}`));
