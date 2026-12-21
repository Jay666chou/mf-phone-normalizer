import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const INDIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTDIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TRUNK = new Uint8Array(1000);
const LEN = new Uint16Array(1000);
function cc(code, trunk, ...lens) {
  let m = 0;
  for (const n of lens) m |= 1 << n;
  TRUNK[code] = trunk;
  LEN[code] = m;
}
cc(1, 0, 10);
cc(20, 1, 8, 9, 10);
cc(27, 1, 9);
cc(30, 0, 10);
cc(31, 1, 9);
cc(32, 1, 8, 9);
cc(33, 1, 9);
cc(34, 0, 9);
cc(39, 0, 6, 7, 8, 9, 10, 11);
cc(40, 1, 9);
cc(41, 1, 9);
cc(44, 1, 9, 10);
cc(45, 0, 8);
cc(46, 1, 7, 8, 9);
cc(47, 0, 8);
cc(48, 0, 9);
cc(49, 1, 6, 7, 8, 9, 10, 11);
cc(51, 1, 8, 9);
cc(52, 0, 10);
cc(55, 1, 10, 11);
cc(56, 0, 9);
cc(60, 1, 8, 9, 10);
cc(61, 1, 9);
cc(64, 1, 8, 9, 10);
cc(65, 0, 8);
cc(66, 1, 8, 9);
cc(81, 1, 9, 10);
cc(82, 1, 8, 9, 10);
cc(84, 1, 9, 10);
cc(86, 1, 10, 11);
cc(90, 1, 10);
cc(91, 1, 10);
cc(92, 1, 9, 10);
cc(94, 1, 9);
cc(212, 1, 9);
cc(234, 1, 8, 10);
cc(254, 1, 9);
cc(351, 0, 9);
cc(353, 1, 7, 8, 9);
cc(380, 1, 9);
cc(420, 0, 9);
cc(852, 0, 8);
cc(886, 1, 8, 9);
cc(966, 1, 9);
cc(971, 1, 8, 9);
cc(972, 1, 8, 9);

const INV = Buffer.from('INVALID\n');
const D = new Uint8Array(64);

function tailOk(b, p, e) {
  let k = p;
  if (b[k] === 35) k++;
  else if ((b[k] | 32) === 120) k++;
  else if ((b[k] | 32) === 101) {
    if ((b[k + 1] | 32) !== 120 || (b[k + 2] | 32) !== 116) return false;
    k += 3;
    if (b[k] === 46) k++;
    else if ((b[k] | 32) === 101 && (b[k + 1] | 32) === 110 && (b[k + 2] | 32) === 115 && (b[k + 3] | 32) === 105 && (b[k + 4] | 32) === 111 && (b[k + 5] | 32) === 110) k += 6;
  } else return false;
  while (b[k] === 32 || b[k] === 9) k++;
  let d = 0;
  while (b[k] >= 48 && b[k] <= 57) { k++; d++; }
  if (d < 1 || d > 6) return false;
  while (b[k] === 32 || b[k] === 9) k++;
  return k === e;
}

function solve(inp) {
  let out = Buffer.allocUnsafe(inp.length + 64);
  let pos = 0;
  let i = 0;
  const n = inp.length;
  while (i < n) {
    if (pos + 18 > out.length) {
      const g = Buffer.allocUnsafe(out.length * 2 + 1024);
      out.copy(g, 0, 0, pos);
      out = g;
    }
    let nd = 0, hp = 0, bad = 0;
    let k = i;
    for (; k < n; k++) {
      const c = inp[k];
      if (c === 10) break;
      if ((c - 48) >>> 0 < 10) { D[nd++] = c; continue; }
      if (c === 32 || c === 9 || (c >= 45 && c <= 47) || c === 40 || c === 41 || c === 13) continue;
      if (c === 43) { if (hp === 0 && nd === 0) hp = 1; else { bad = 1; break; } continue; }
      if (c === 35 || (((c | 32) - 97) >>> 0) < 26) {
        const l = inp.indexOf(10, k);
        const ee = l < 0 ? n : (l > k && inp[l - 1] === 13 ? l - 1 : l);
        if (tailOk(inp, k, ee)) { k = l < 0 ? n : l; break; }
        bad = 1; break;
      }
      bad = 1; break;
    }
    if (bad) while (k < n && inp[k] !== 10) k++;
    let e = k;
    if (bad || nd === 0) { INV.copy(out, pos); pos += 8; i = e + 1; continue; }

    let st = 0;
    if (!hp) {
      if (nd >= 2 && D[0] === 48 && D[1] === 48) st = 2;
      else if (nd >= 3 && D[0] === 48 && D[1] === 49 && D[2] === 49) st = 3;
      else if (D[0] === 48) { INV.copy(out, pos); pos += 8; i = e + 1; continue; }
      else if (nd === 10 && D[0] >= 50) {
        out[pos++] = 43; out[pos++] = 49;
        for (let k = 0; k < nd; k++) out[pos++] = D[k];
        out[pos++] = 10;
        i = e + 1; continue;
      }
    }
    if (st >= nd) { INV.copy(out, pos); pos += 8; i = e + 1; continue; }

    let code = 0, cl = 0;
    const a = D[st];
    if (a === 49) { code = 1; cl = 1; }
    else if (a >= 50 && st + 1 < nd) {
      if (st + 2 < nd) {
        const v3 = (a - 48) * 100 + (D[st + 1] - 48) * 10 + (D[st + 2] - 48);
        if (LEN[v3]) { code = v3; cl = 3; }
      }
      if (!cl) {
        const v2 = (a - 48) * 10 + (D[st + 1] - 48);
        if (LEN[v2]) { code = v2; cl = 2; }
      }
    }
    if (!cl) { INV.copy(out, pos); pos += 8; i = e + 1; continue; }

    let p = st + cl;
    if (TRUNK[code] && D[p] === 48) p++;
    const len = nd - p;
    if (!(LEN[code] & (1 << len))) { INV.copy(out, pos); pos += 8; i = e + 1; continue; }
    if (code === 39) {}
    else if (code === 1) { if (D[p] < 50) { INV.copy(out, pos); pos += 8; i = e + 1; continue; } }
    else if (D[p] === 48) { INV.copy(out, pos); pos += 8; i = e + 1; continue; }

    out[pos++] = 43;
    for (let k = st; k < st + cl; k++) out[pos++] = D[k];
    for (let k = p; k < nd; k++) out[pos++] = D[k];
    out[pos++] = 10;
    i = e + 1;
  }
  return out.subarray(0, pos);
}

const files = readdirSync(INDIR).filter((f) => f.endsWith('.in'));
for (const file of files) {
  const inp = readFileSync(INDIR + '/' + file);
  writeFileSync(OUTDIR + '/' + file.slice(0, -3) + '.out', solve(inp));
}
