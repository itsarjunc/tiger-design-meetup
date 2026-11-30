import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] || 'dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    if (!file.startsWith(`${root}${path.sep}`) && file !== path.join(root, 'index.html')) throw new Error('Invalid path');
    let fileInfo = await stat(file);
    if (fileInfo.isDirectory()) {
      file = path.join(file, 'index.html');
      fileInfo = await stat(file);
    }
    const contentType = types[path.extname(file)] || 'application/octet-stream';
    const range = request.headers.range;
    if (contentType === 'video/mp4' && range) {
      const match = range.match(/^bytes=(\d*)-(\d*)$/);
      if (!match || (!match[1] && !match[2])) {
        response.writeHead(416, { 'Content-Range': `bytes */${fileInfo.size}`, 'Accept-Ranges': 'bytes' });
        response.end();
        return;
      }
      const size = fileInfo.size;
      const suffixLength = match[1] ? null : Number(match[2]);
      const start = match[1] ? Number(match[1]) : Math.max(0, size - suffixLength);
      const end = Math.min(match[2] && match[1] ? Number(match[2]) : size - 1, size - 1);
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) {
        response.writeHead(416, { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' });
        response.end();
        return;
      }
      response.writeHead(206, {
        'Content-Type': contentType,
        'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store'
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file, { start, end }).on('error', () => response.destroy()).pipe(response);
      return;
    }
    if (contentType === 'video/mp4') {
      response.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': fileInfo.size,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store'
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).on('error', () => response.destroy()).pipe(response);
      return;
    }
    const content = await readFile(file);
    response.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': content.length,
      ...(contentType === 'video/mp4' ? { 'Accept-Ranges': 'bytes' } : {}),
      'Cache-Control': 'no-store'
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
});
const port = Number(process.env.BTG_PREVIEW_PORT || process.env.PORT || 4173);
server.listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port}`));
