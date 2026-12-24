// 极简 QR Code 生成器（字节模式，纠错级 L，版本 1–5，均为单块，覆盖 ≤106 字节链接）
// 仅用于分享链接二维码；实现参照 ISO/IEC 18004 公开算法，输出 SVG。
// 版本容量（L 级数据码字）：v1..v5
const CAP = [19, 34, 55, 80, 108];
const ECW = [7, 10, 15, 20, 26];
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30]];

// GF(256) 表，本原多项式 0x11D
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const gmul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;

function rsGen(deg) {
  let g = [1];
  for (let i = 0; i < deg; i++) {
    const ng = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); }
    g = ng;
  }
  return g; // 首一多项式，g[0]=1
}
function rsEncode(data, ecLen) {
  const g = rsGen(ecLen);
  const rem = new Array(ecLen).fill(0);
  for (const b of data) {
    const f = b ^ rem.shift();
    rem.push(0);
    if (f) for (let j = 0; j < ecLen; j++) rem[j] ^= gmul(g[j + 1], f);
  }
  return rem;
}

function bchFormat(data5) { // data5: ecBits<<3 | mask
  let v = data5 << 10;
  for (let i = 14; i >= 10; i--) if ((v >> i) & 1) v ^= 0x537 << (i - 10);
  return ((data5 << 10) | v) ^ 0x5412;
}
function bchVersion(ver) {
  let v = ver << 12;
  for (let i = 17; i >= 12; i--) if ((v >> i) & 1) v ^= 0x1f25 << (i - 12);
  return (ver << 12) | v;
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x, y) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function penalty(m, n) {
  let score = 0;
  // 规则1：同色连续 ≥5
  for (let y = 0; y < n; y++) {
    let run = 1;
    for (let x = 1; x < n; x++) {
      if (m[y][x] === m[y][x - 1]) { run++; if (x === n - 1 && run >= 5) score += run - 2; }
      else { if (run >= 5) score += run - 2; run = 1; }
    }
  }
  for (let x = 0; x < n; x++) {
    let run = 1;
    for (let y = 1; y < n; y++) {
      if (m[y][x] === m[y - 1][x]) { run++; if (y === n - 1 && run >= 5) score += run - 2; }
      else { if (run >= 5) score += run - 2; run = 1; }
    }
  }
  // 规则2：2x2 同色块
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const v = m[y][x];
    if (v === m[y][x + 1] && v === m[y + 1][x] && v === m[y + 1][x + 1]) score += 3;
  }
  // 规则3：1011101 + 4 浅色
  const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  const hit = (get, len) => {
    for (let i = 0; i + 11 <= len; i++) {
      let a = true, b = true;
      for (let k = 0; k < 11; k++) { const v = get(i + k); if (v !== p1[k]) a = false; if (v !== p2[k]) b = false; if (!a && !b) break; }
      if (a || b) score += 40;
    }
  };
  for (let y = 0; y < n; y++) hit(i => m[y][i], n);
  for (let x = 0; x < n; x++) hit(i => m[i][x], n);
  // 规则4：深色比例
  let dark = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) dark += m[y][x];
  const pct = dark * 100 / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function qrMatrix(text) {
  const bytes = Buffer.from(String(text), 'utf8');
  let ver = -1;
  for (let v = 0; v < CAP.length; v++) {
    const ccBits = v < 9 ? 8 : 16;
    if (4 + ccBits + bytes.length * 8 <= CAP[v] * 8) { ver = v + 1; break; }
  }
  if (ver < 0) throw new Error('qr: 内容过长');
  const n = 17 + 4 * ver;
  const dataCap = CAP[ver - 1], ecLen = ECW[ver - 1];
  // 数据位流
  const bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  push(4, 4); // 字节模式
  push(bytes.length, ver < 10 ? 8 : 16);
  for (const b of bytes) push(b, 8);
  push(0, Math.min(4, dataCap * 8 - bits.length)); // 终止符
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
  const pads = [0xec, 0x11];
  for (let i = 0; data.length < dataCap; i++) data.push(pads[i % 2]);
  const all = data.concat(rsEncode(data, ecLen));

  // 功能图形
  const m = Array.from({ length: n }, () => new Uint8Array(n));
  const fn = Array.from({ length: n }, () => new Uint8Array(n));
  const set = (x, y, v) => { m[y][x] = v ? 1 : 0; fn[y][x] = 1; };
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const d = Math.max(Math.abs(dx), Math.abs(dy));
      set(x, y, d !== 2 && d !== 4);
    }
  };
  finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
  for (let i = 8; i < n - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  const ap = ALIGN[ver - 1];
  for (const cy of ap) for (const cx of ap) {
    if (fn[cy][cx]) continue; // 与定位图形重叠的跳过
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  set(8, n - 8, 1); // 固定深色点
  // 预留格式区
  for (let i = 0; i < 9; i++) { if (!fn[8][i]) set(i, 8, 0); if (!fn[i][8]) set(8, i, 0); }
  for (let i = 0; i < 8; i++) { set(n - 1 - i, 8, 0); set(8, n - 1 - i, 0); }
  // 版本信息（v≥7）
  if (ver >= 7) {
    const vb = bchVersion(ver);
    for (let i = 0; i < 18; i++) {
      const v = (vb >> i) & 1;
      set(Math.floor(i / 3), n - 11 + (i % 3), v);
      set(n - 11 + (i % 3), Math.floor(i / 3), v);
    }
  }
  // 数据蛇形放置
  let bi = 0, up = true;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let k = 0; k < n; k++) {
      const y = up ? n - 1 - k : k;
      for (const x of [right, right - 1]) {
        if (fn[y][x]) continue;
        const bit = bi < all.length * 8 ? (all[bi >> 3] >> (7 - (bi & 7))) & 1 : 0;
        m[y][x] = bit; bi++;
      }
    }
    up = !up;
  }
  // 掩码择优
  let best = null, bestScore = Infinity, bestMask = 0;
  for (let mask = 0; mask < 8; mask++) {
    const c = m.map(row => Uint8Array.from(row));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASKS[mask](x, y)) c[y][x] ^= 1;
    const fmt = bchFormat((1 << 3) | mask); // L 级 ecBits=01
    const fbit = i => (fmt >> (14 - i)) & 1;
    // 格式信息：左上
    for (let i = 0; i <= 5; i++) c[8][i] = fbit(i);
    c[8][7] = fbit(6); c[8][8] = fbit(7); c[7][8] = fbit(8);
    for (let i = 9; i <= 14; i++) c[14 - i][8] = fbit(i);
    // 右上副本（bit0–7，自右向左）+ 左下副本（bit8–14，自下而上）
    for (let i = 0; i <= 7; i++) c[8][n - 1 - i] = fbit(14 - i);
    for (let i = 8; i <= 14; i++) c[n - 15 + i][8] = fbit(14 - i);
    c[n - 8][8] = 1;
    const s = penalty(c, n);
    if (s < bestScore) { bestScore = s; best = c; bestMask = mask; }
  }
  return { matrix: best, size: n, version: ver, mask: bestMask };
}

export function qrSvg(text, { scale = 8, margin = 4, dark = '#0b2b26', light = '#ffffff' } = {}) {
  const { matrix, size } = qrMatrix(text);
  const dim = (size + margin * 2) * scale;
  let path = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (matrix[y][x]) path += `M${(x + margin) * scale} ${(y + margin) * scale}h${scale}v${scale}h-${scale}z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`;
}
