// Shared steps for white product presentations (department shortcuts, product media).
// whiten(src): flat-field the studio backdrop to white (top/bottom band medians, interpolated per row),
//   ease near-white pixels (darkest channel > 234) to pure white, and find the furniture's bounding box.
//   The furniture keeps its own tones, texture and shadow; already-white sources are unchanged.
// place(w, canvas): scale the trimmed piece into a white canvas and return a JPEG buffer.
const sharp = require('sharp');
async function whiten(src) {
  const { data, info } = await sharp(src).flatten({ background: '#ffffff' }).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info; const C = 3;
  const med = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1]; };
  const band = Math.max(3, Math.round(H * 0.03));
  const bandMed = (y0) => [0, 1, 2].map((c) => { const v = []; for (let y = y0; y < y0 + band; y++) for (let x = 0; x < W; x += 2) v.push(data[(y * W + x) * C + c]); return Math.max(200, med(v)); });
  const bt = bandMed(0), bb = bandMed(H - band);
  const bg = new Float32Array(H * 3);
  for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) bg[y * 3 + c] = bt[c] + (bb[c] - bt[c]) * (y / (H - 1));
  const out = Buffer.alloc(W * H * C);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    const i = (y * W + x) * C + c; out[i] = Math.min(255, Math.round(data[i] * 255 / bg[y * 3 + c]));
  }
  for (let i = 0; i < W * H * C; i += C) {
    const mn = Math.min(out[i], out[i + 1], out[i + 2]); if (mn <= 234) continue;
    const t = Math.min(1, (mn - 234) / 14), k = t * t * (3 - 2 * t);
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(out[i + c] + (255 - out[i + c]) * k);
  }
  // outlines: strict = the furniture itself (clearly darker or coloured); loose = furniture + soft shadow.
  // The outer 3 px are ignored: exported web photos often carry a 1 px grey border line.
  const E = 3;
  const box = (test) => {
    const rowN = new Uint32Array(H), colN = new Uint32Array(W);
    for (let y = E; y < H - E; y++) for (let x = E; x < W - E; x++) {
      const i = (y * W + x) * C, mn = Math.min(out[i], out[i + 1], out[i + 2]), mx = Math.max(out[i], out[i + 1], out[i + 2]);
      if (test(mn, mx - mn)) { rowN[y]++; colN[x]++; }
    }
    const minR = Math.max(2, W * 0.004), minC = Math.max(2, H * 0.004);
    let top = E, bot = H - 1 - E, left = E, right = W - 1 - E;
    while (top < H - E && rowN[top] < minR) top++; while (bot > top && rowN[bot] < minR) bot--;
    while (left < W - E && colN[left] < minC) left++; while (right > left && colN[right] < minC) right--;
    return { top, bot, left, right };
  };
  const S = box((mn, ch) => mn < 222 || ch > 22);
  // the source has cut the piece when the furniture itself reaches the frame
  const touches = { top: S.top === E, left: S.left === E, right: S.right === W - 1 - E, bottom: S.bot === H - 1 - E };
  // backdrop residue (vignette, uneven light) near the frame edges, away from the furniture: feathered to white.
  // Pixels inside the furniture outline (+2% margin) are never changed.
  const fb = Math.round(Math.min(W, H) * 0.06), m = Math.round(Math.min(W, H) * 0.02);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x >= S.left - m && x <= S.right + m && y >= S.top - m && y <= S.bot + m) continue;
    const d = Math.min(x, y, W - 1 - x, H - 1 - y); if (d >= fb) continue;
    const k = 1 - d / fb, i = (y * W + x) * C;
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(out[i + c] + (255 - out[i + c]) * k);
  }
  let { top, bot, left, right } = box((mn, ch) => mn < 250 || ch > 12);
  const pad = Math.round(Math.min(W, H) * 0.01);
  top = Math.max(0, top - pad); left = Math.max(0, left - pad); bot = Math.min(H - 1, bot + pad); right = Math.min(W - 1, right + pad);
  return { out, W, H, left, top, bw: right - left + 1, bh: bot - top + 1, touches, backdrop: [0, 1, 2].map((c) => Math.round(bg[(H >> 1) * 3 + c])) };
}
async function place(w, { CW, CH, FIT_W, FIT_H, AREA, FLOOR, MAX_UP }) {
  const scale = Math.min(CW * FIT_W / w.bw, CH * FIT_H / w.bh, Math.sqrt(AREA * CW * CH / (w.bw * w.bh)), MAX_UP);
  const tw = Math.round(w.bw * scale), th = Math.round(w.bh * scale);
  const obj = await sharp(w.out, { raw: { width: w.W, height: w.H, channels: 3 } }).extract({ left: w.left, top: w.top, width: w.bw, height: w.bh })
    .resize(tw, th, { kernel: 'lanczos3' }).png().toBuffer();
  // FLOOR: common floor line (share of the height); null: centred, nudged 3% down so the piece sits rather than floats
  const ox = Math.round((CW - tw) / 2), oy = Math.max(0, Math.min(CH - th, FLOOR == null ? Math.round((CH - th) / 2 + CH * 0.03) : Math.round(CH * FLOOR - th)));
  const buf = await sharp({ create: { width: CW, height: CH, channels: 3, background: '#ffffff' } })
    .composite([{ input: obj, left: ox, top: oy }]).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  return { buf, scale, tw, th };
}
module.exports = { whiten, place };
