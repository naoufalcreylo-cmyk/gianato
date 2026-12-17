// node tools/winter-visual.js — « Soldes d'hiver » banner visual (4:3) from the real SoftHome photo 30.png
// (beanie, padded jacket, lacing a GIANATO chelsea boot). The photo keeps its pixels; the plain teal studio wall is
// extended to the left from the photo's own edge colours (vertically smoothed + light grain) so it fits the 4:3 banner.
// Output: theme/assets/editorial-sale-winter.webp, prototype/assets/img/sale-winter.webp, Downloads/gianato-soldes-hiver.png
const { chromium } = require('playwright-core'); const fs = require('fs'); const path = require('path');
const SRC = 'file:///C:/Users/HP/Desktop/SoftHome/Gianato/30.png';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
  await p.goto(SRC);
  const out = await p.evaluate(async () => {
    const img = document.images[0]; await img.decode();
    const PW = 604, H = img.naturalHeight;                       // photo column (the rest of the file is a packshot strip)
    const W = Math.round(H * 4 / 3), ext = W - PW;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.drawImage(img, 0, 0, PW, H, ext, 0, PW, H);
    // edge colours: average of the photo's first 6 columns per row, then smoothed over ±40 rows
    const e = x.getImageData(ext, 0, 6, H).data, raw = [];
    for (let y = 0; y < H; y++) { const s = [0, 0, 0]; for (let k = 0; k < 6; k++) for (let ch = 0; ch < 3; ch++) s[ch] += e[(y * 6 + k) * 4 + ch]; raw.push(s.map(v => v / 6)); }
    const R = 40, col = raw.map((_, y) => { const s = [0, 0, 0]; let n = 0; for (let k = Math.max(0, y - R); k <= Math.min(H - 1, y + R); k++) { for (let ch = 0; ch < 3; ch++) s[ch] += raw[k][ch]; n++; } return s.map(v => v / n); });
    const d = x.getImageData(0, 0, ext, H); const a = d.data;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < H; y++) for (let X = 0; X < ext; X++) {
      const t = X / ext;                                         // gentle darkening towards the far left, like a studio falloff
      const shade = 0.86 + 0.14 * Math.pow(t, 0.6), g = (rnd() - 0.5) * 5, i = (y * ext + X) * 4;
      for (let ch = 0; ch < 3; ch++) a[i + ch] = Math.max(0, Math.min(255, col[y][ch] * shade + g));
      a[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    // soften the seam: blend the raw edge rows into the first 24 px of the photo
    const seam = x.getImageData(ext, 0, 24, H), sd = seam.data;
    for (let y = 0; y < H; y++) for (let k = 0; k < 24; k++) { const w = 1 - k / 24, i = (y * 24 + k) * 4; for (let ch = 0; ch < 3; ch++) sd[i + ch] = sd[i + ch] * (1 - w * 0.5) + col[y][ch] * (w * 0.5); }
    x.putImageData(seam, ext, 0);
    return { webp: c.toDataURL('image/webp', 0.86), png: c.toDataURL('image/png'), W, H };
  });
  const save = (f, u) => { fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(f, Math.round(fs.statSync(f).size / 1024) + ' KB'); };
  const root = path.join(__dirname, '..');
  save(path.join(root, 'theme/assets/editorial-sale-winter.webp'), out.webp);
  save(path.join(root, 'prototype/assets/img/sale-winter.webp'), out.webp);
  save('C:/Users/HP/Downloads/gianato-soldes-hiver.png', out.png);
  console.log(out.W + 'x' + out.H); await b.close();
})();
