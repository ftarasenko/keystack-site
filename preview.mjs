import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const directory = resolve(import.meta.dirname, 'dist');
const portFlag = process.argv.indexOf('--port');
const port = Number(portFlag >= 0 ? process.argv[portFlag + 1] : 4321);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = resolve(directory, `.${pathname}`);
    if (file !== directory && !file.startsWith(`${directory}${sep}`)) { response.writeHead(403); response.end('Forbidden'); return; }
    const info = await stat(file);
    if (info.isDirectory()) {
      if (!pathname.endsWith('/')) {response.writeHead(302, {Location:`${pathname}/`});response.end();return;}
      file = resolve(file, 'index.html');
    }
    const body = await readFile(file);
    response.writeHead(200, {'Content-Type': types[extname(file)] || 'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
    response.end(body);
  } catch { response.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); response.end('404 — Page not found'); }
});
server.listen(port, '127.0.0.1', () => console.log(`KeyStack preview: http://127.0.0.1:${port}/`));
