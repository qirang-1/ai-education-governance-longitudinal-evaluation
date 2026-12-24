import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export const EXT_MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.bmp': 'image/bmp',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.m4v': 'video/mp4', '.ogv': 'video/ogg',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.csv': 'text/csv; charset=utf-8', '.zip': 'application/zip', '.rar': 'application/vnd.rar', '.7z': 'application/x-7z-compressed'
};
export const ALLOWED_EXTS = new Set(Object.keys(EXT_MIME).filter(e => !['.html', '.css', '.js', '.json', '.svg'].includes(e)));
export const TYPE_EXTENSIONS = {
  '视频': ['.mp4', '.webm', '.mov', '.m4v', '.ogv'],
  'PPT课件': ['.ppt', '.pptx'],
  '图文': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.pdf', '.txt', '.md'],
  '其他': [...ALLOWED_EXTS]
};
export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

export function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > limit) { const e = new Error('内容过大'); e.status = 413; reject(e); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
export function parseMultipart(buf, boundary) {
  const delim = Buffer.from('--' + boundary);
  const parts = [];
  let pos = buf.indexOf(delim);
  while (pos !== -1) {
    let start = pos + delim.length;
    const tail = buf.slice(start, start + 2).toString('latin1');
    if (tail === '--') break;
    if (tail === '\r\n') start += 2;
    const next = buf.indexOf(delim, start);
    if (next === -1) break;
    let content = buf.slice(start, next);
    if (content.slice(-2).toString('latin1') === '\r\n') content = content.slice(0, -2);
    const hEnd = content.indexOf('\r\n\r\n');
    if (hEnd === -1) { pos = next; continue; }
    const headerText = content.slice(0, hEnd).toString('utf8');
    const value = content.slice(hEnd + 4);
    const lines = headerText.split('\r\n');
    const disp = lines.find(l => /^content-disposition:/i.test(l)) || '';
    const typeLine = lines.find(l => /^content-type:/i.test(l)) || '';
    const name = (/name="([^"]*)"/i.exec(disp) || /name=([^;]+)/i.exec(disp) || [])[1] || '';
    const fnMatch = /filename="([^"]*)"/i.exec(disp);
    const filename = fnMatch ? fnMatch[1] : null;
    const mime = typeLine ? typeLine.split(':').slice(1).join(':').trim() : 'application/octet-stream';
    parts.push({ name, filename, mime, value });
    pos = next;
  }
  return parts;
}
export async function parseForm(req) {
  const ct = String(req.headers['content-type'] || '');
  if (ct.startsWith('multipart/form-data')) {
    const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(ct);
    if (!m) throw Object.assign(new Error('上传边界缺失'), { status: 400 });
    const buf = await readRaw(req, MAX_UPLOAD_BYTES + 2 * 1024 * 1024);
    const parts = parseMultipart(buf, m[1] || m[2]);
    const fields = {};
    let file = null;
    for (const p of parts) {
      if (p.filename !== null && p.filename !== '') {
        if (p.filename) file = { filename: p.filename, mime: p.mime, value: p.value, size: p.value.length };
      } else if (p.name) {
        fields[p.name] = p.value.toString('utf8');
      }
    }
    return { fields, file };
  }
  if (ct.startsWith('application/x-www-form-urlencoded')) {
    const buf = await readRaw(req, 1_000_000);
    const sp = new URLSearchParams(buf.toString('utf8'));
    const fields = {};
    for (const [k, v] of sp) fields[k] = v;
    return { fields, file: null };
  }
  const buf = await readRaw(req, 1_000_000);
  return { fields: { raw: buf.toString('utf8') }, file: null };
}
export function mimeForExt(ext) { return EXT_MIME[String(ext || '').toLowerCase()] || 'application/octet-stream'; }
export function sendHtml(res, html, status = 200) {
  const b = Buffer.from(html, 'utf8');
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': b.length });
  res.end(b);
}
export function redirect(res, to) {
  res.writeHead(302, { Location: to, 'Cache-Control': 'no-store' });
  res.end();
}
export function sendText(res, text, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(text);
}
export function sendJson(res, obj, status = 200) {
  const b = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': b.length });
  res.end(b);
}
export function serveFile(res, req, filePath, mime) {
  if (!fs.existsSync(filePath)) return sendText(res, 'Not found', 404);
  const stat = fs.statSync(filePath);
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      let start = m[1] ? Number(m[1]) : 0;
      let end = m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1;
      if (m[1] === '' && m[2] !== '') {
        start = Math.max(0, stat.size - Number(m[2]));
        end = stat.size - 1;
      }
      if (start <= end) {
        res.writeHead(206, {
          'Content-Type': mime, 'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1,
          'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'
        });
        return fs.createReadStream(filePath, { start, end }).pipe(res);
      }
    }
    res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
    return res.end();
  }
  res.writeHead(200, {
    'Content-Type': mime, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'
  });
  return fs.createReadStream(filePath).pipe(res);
}
