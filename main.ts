import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, isAbsolute } from 'node:path';
const BLOB = 'PLACEHOLDER';
const OFF: number[] = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
const SCL: number[] = [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1];
const BASES: number[] = [-2.04,-2.14,-2.34,-2.31,-2.08];
const LSCALE = 0.008514;
const PA = 1.494245, PB = -0.0960763, MULT = 2.4;
const PM: number[][] = [[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
const PV: number[][] = [[1,1,1],[1,1,1],[1,1,1],[1,1,1]];
const PRIOR: number[] = [6/17,3/17,6/17,2/17];
const COUNTS: number[][] = [[2,2,3],[5,4,7],[15,14,16],[0]];
const NF = 79, NFOLD = 5, NTREE = 16;
type Node = { leaf: number } | { f: number; t: number; l: Node; r: Node };
function decodeBlob(): Node[][] {
  const bytes = Buffer.from(BLOB, 'base64');
  let bit = 0;
  const read = (n: number): number => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const byte = bytes[bit >> 3] ?? 0;
      v = (v << 1) | ((byte >> (7 - (bit & 7))) & 1);
      bit++;
    }
    return v;
  };
  const parse = (): Node => {
    if (read(1) === 1) return { leaf: (read(8) - 128) * LSCALE };
    const f = read(7), tc = read(8);
    const t = OFF[f] + tc * SCL[f];
    const l = parse(), r = parse();
    return { f, t, l, r };
  };
  const folds: Node[][] = [];
  for (let i = 0; i < NFOLD; i++) {
    const trees: Node[] = [];
    for (let j = 0; j < NTREE; j++) trees.push(parse());
    folds.push(trees);
  }
  return folds;
}
let FOLDS: Node[][] | null = null;
try { if (BLOB.length > 100) FOLDS = decodeBlob(); } catch { FOLDS = null; }
function evalTree(n: Node, x: number[]): number {
  let cur: Node = n;
  while (!('leaf' in cur)) cur = x[cur.f] <= cur.t ? cur.l : cur.r;
  return cur.leaf;
}
const sig = (z: number): number => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, z))));
function probOf(x: number[]): number {
  let avg: number;
  if (FOLDS) {
    let s = 0;
    for (let f = 0; f < NFOLD; f++) {
      let raw = BASES[f];
      for (const t of FOLDS[f]) raw += evalTree(t, x);
      s += sig(raw);
    }
    avg = s / NFOLD;
  } else {
    avg = sig(-2.2 + 3.0 * x[57] + 18 * x[6] + 2.0 * x[72]);
  }
  avg = Math.min(1 - 1e-6, Math.max(1e-6, avg));
  const z = Math.log(avg / (1 - avg));
  return sig(MULT * (PA * z + PB));
}
function median(a: number[]): number {
  if (!a.length) return 0;
  const b = [...a].sort((p, q) => p - q);
  const m = b.length >> 1;
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}
function tsSlope(y: number[], lo: number, hi: number): number {
  const sl: number[] = [];
  for (let i = lo; i < hi; i++) for (let j = i + 1; j < hi; j++) sl.push((y[j] - y[i]) / (j - i));
  return sl.length ? median(sl) : 0;
}
function olsSlope(y: number[], lo: number, hi: number): number {
  const n = hi - lo;
  if (n < 2) return 0;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = lo; i < hi; i++) { sx += i; sy += y[i]; sxx += i * i; sxy += i * y[i]; }
  const den = n * sxx - sx * sx;
  return den === 0 ? 0 : (n * sxy - sx * sy) / den;
}
function projMargin(V: number, lvl: number, slope: number): number {
  const s = Math.max(-0.2, Math.min(0.5, slope));
  let sum: number;
  if (Math.abs(s) < 1e-9) sum = 30 * lvl;
  else { const e = Math.exp(s); sum = lvl * e * (Math.exp(30 * s) - 1) / (e - 1); }
  return Math.log((V + sum + 1) / 100000);
}
function features(g: any, DR: number): number[] {
  const raw: number[] = Array.isArray(g.daily_visits) ? g.daily_visits.map((v: any) => Math.max(0, Number(v) || 0)) : [];
  const d: number[] = new Array(14).fill(0);
  for (let i = 0; i < Math.min(14, raw.length); i++) d[14 - Math.min(14, raw.length) + i] = raw[i];
  const V = Math.max(0, Number(g.visits) || 0);
  const F = Math.max(0, Number(g.favorites) || 0);
  const S = Math.max(0, Number(g.avg_session_min) || 0);
  const A = Math.max(1, Number(g.days_since_release) || 1);
  const y = d.map((v) => Math.log(v + 1));
  const mean = (lo: number, hi: number): number => { let s = 0; for (let i = lo; i < hi; i++) s += d[i]; return s / Math.max(1, hi - lo); };
  const lvl = mean(0, 14), lvl7 = mean(7, 14), last3 = mean(11, 14), first7 = mean(0, 7), mid3 = mean(5, 8);
  const sum14 = lvl * 14, last = d[13];
  const ts = tsSlope(y, 0, 14), ts7 = tsSlope(y, 7, 14), ts5 = tsSlope(y, 9, 14), tsf7 = tsSlope(y, 0, 7);
  const ols7 = olsSlope(y, 7, 14), ols5 = olsSlope(y, 9, 14), ols14 = olsSlope(y, 0, 14);
  let seg = 13;
  for (let i = 0; i < 14; i++) if (d[i] > 0) { seg = i; break; }
  const tsNz = tsSlope(y, seg, 14), olsNz = olsSlope(y, seg, 14);
  const segLvl = mean(seg, 14), segLvl7 = mean(Math.max(seg, 7), 14);
  const segFirst3 = mean(seg, Math.min(14, seg + 3)), segLast3 = last3;
  let posSeg = 0, totSeg = 0;
  for (let i = seg + 1; i < 14; i++) { totSeg++; if (d[i] > d[i - 1]) posSeg++; }
  const segPosfrac = totSeg ? posSeg / totSeg : 0;
  let pos7 = 0;
  for (let i = 8; i < 14; i++) if (d[i] > d[i - 1]) pos7++;
  const posfrac7 = pos7 / 6;
  let nz7 = 0, nz5 = 0;
  for (let i = 7; i < 14; i++) if (d[i] > 0) nz7++;
  for (let i = 9; i < 14; i++) if (d[i] > 0) nz5++;
  let mx = 0, argmx = 0;
  for (let i = 0; i < 14; i++) if (d[i] > mx) { mx = d[i]; argmx = i; }
  const med = median(d);
  let varSum = 0;
  for (let i = 0; i < 14; i++) varSum += (d[i] - lvl) * (d[i] - lvl);
  const cv = Math.sqrt(varSum / 14) / Math.max(lvl, 1);
  let resid = 0;
  const b14 = ols14, a14 = (y.reduce((p, q) => p + q, 0) / 14) - b14 * 6.5;
  for (let i = 0; i < 14; i++) { const r = y[i] - (a14 + b14 * i); resid += r * r; }
  const residStd = Math.sqrt(resid / 14);
  const sustain = Math.min(ts7, ts5);
  const favshare = F / Math.max(V, 1);
  const persist = favshare * 5 + S / 20;
  const need = Math.max(100000 - V, 1);
  const dReq = lvl7 > 0 ? Math.max(-1, Math.min(1, Math.log(need / (30 * lvl7)) / 15)) : 1;
  const lpF7 = projMargin(V, lvl7, ts7), lpF14 = projMargin(V, lvl7, ts), lpF30 = projMargin(V, segLvl7, olsNz);
  const lpSust = projMargin(V, lvl7, sustain), lpAdj = projMargin(V, lvl7, ts - DR), lpSeg = projMargin(V, segLvl7, olsNz);
  const lpEvF = projMargin(V, lvl7, Math.max(-0.05, Math.min(0.35, ts7)));
  const lpEv = projMargin(V, lvl7, ols14);
  let runLen = 1;
  for (let i = 13; i > 0; i--) { if (d[i] >= d[i - 1]) runLen++; else break; }
  let max3 = 0;
  for (let i = 11; i < 14; i++) max3 = Math.max(max3, d[i]);
  const x: number[] = new Array(NF).fill(0);
  x[0] = Math.log(V + 1);
  x[1] = Math.log(lvl + 1);
  x[2] = Math.log(lvl7 + 1);
  x[3] = Math.log(last + 1);
  x[4] = Math.log(sum14 + 1);
  x[5] = ts; x[6] = ts7; x[7] = ts5; x[8] = tsf7; x[9] = ols7; x[10] = ols5;
  x[11] = tsNz; x[12] = olsNz;
  x[13] = tsf7 - ts7; x[14] = ts7 - ts5;
  x[15] = ts - DR; x[16] = ts5 - DR;
  x[17] = ts5 * (nz5 / 5); x[18] = ols7 * (nz7 / 7);
  x[19] = 13 - argmx;
  x[20] = Math.log(mx + 1) - Math.log(last3 + 1);
  x[21] = Math.log(segLast3 + 1) - Math.log(segFirst3 + 1);
  x[22] = olsSlope(y, 11, 14);
  x[23] = segPosfrac;
  x[24] = sustain;
  x[25] = ts7 * posfrac7;
  x[26] = residStd;
  x[27] = ols14 * 3.741657 / (residStd + 0.05);
  x[28] = Math.log((V + 30 * lvl7 + 1) / 100000);
  x[29] = Math.log((V + 30 * last3 + 1) / 100000);
  x[30] = lpEv; x[31] = lpEvF;
  x[32] = Math.log(Math.min(3650, need / Math.max(lvl7, 1)) + 1);
  x[33] = Math.log(segLvl + 1);
  x[34] = Math.log((last + 1) / (segLvl + 1));
  x[35] = dReq;
  x[36] = persist * dReq;
  x[37] = Math.log(A + 1) * dReq;
  x[38] = lpSeg;
  x[39] = Math.log((V + 30 * segLvl7 + 1) / 100000);
  x[40] = runLen;
  x[41] = sustain - DR;
  x[42] = lpSust;
  x[43] = Math.log(lvl + 1) - DR * 6.5;
  x[44] = lpAdj;
  x[45] = dReq - sustain;
  x[46] = Math.log((max3 + 1) / (lvl7 + 1));
  x[47] = x[28] - DR * 15;
  x[48] = Math.log(last3 + 1) - Math.log(mid3 + 1);
  x[49] = Math.log(last3 + 1) - Math.log(first7 + 1);
  x[50] = Math.log(lvl7 + 1) - Math.log(first7 + 1);
  x[51] = favshare;
  x[52] = Math.log(F + 1);
  x[53] = S;
  x[54] = Math.log(A);
  x[55] = Math.log(need / Math.max(30 * lvl7, 1));
  x[56] = Math.log(need / Math.max(lvl7 * 7, 1));
  x[57] = lpF7; x[58] = lpF14; x[59] = lpF30;
  x[60] = sustain - dReq;
  x[61] = projMargin(V, lvl7, Math.min(ts7, 0.25));
  x[62] = lpF7 * (0.5 + favshare * 5);
  x[63] = lpF14 * (0.5 + favshare * 5);
  x[64] = Math.log(mx + 1) - Math.log(med + 1);
  x[65] = Math.log((last + 1) / (mx + 1));
  x[66] = cv;
  x[67] = posfrac7;
  x[68] = Math.min(tsf7, ts7, ts5);
  x[69] = Math.max(tsf7, ts7, ts5);
  x[70] = ts7 * S;
  x[71] = favshare * S;
  x[72] = persist;
  x[73] = Math.log(need);
  x[74] = Math.log(V / Math.max(A, 1) + 1);
  x[75] = Math.log((lvl7 + 1) / (V / Math.max(A, 1) + 1));
  x[76] = persist / Math.log(A + 2);
  x[77] = lpF7 / Math.log(A + 2);
  x[78] = ts5 - tsf7;
  return x;
}
function driftVec(games: any[]): number[] {
  const sl: number[] = [], lr: number[] = [];
  let up = 0, n = 0;
  for (const g of games) {
    if (!(Number(g.visits) >= 25000)) continue;
    const raw: number[] = Array.isArray(g.daily_visits) ? g.daily_visits.map((v: any) => Math.max(0, Number(v) || 0)) : [];
    const d: number[] = new Array(14).fill(0);
    for (let i = 0; i < Math.min(14, raw.length); i++) d[14 - Math.min(14, raw.length) + i] = raw[i];
    const y = d.map((v) => Math.log(v + 1));
    const s = tsSlope(y, 0, 14);
    sl.push(s);
    let f7 = 0, l7 = 0;
    for (let i = 0; i < 7; i++) f7 += d[i];
    for (let i = 7; i < 14; i++) l7 += d[i];
    lr.push(Math.log((l7 + 1) / (f7 + 1)));
    if (s > 0) up++;
    n++;
  }
  if (!n) return [0, 0, 0.5];
  return [median(sl), median(lr), up / n];
}
function posterior(dv: number[]): number[] {
  const post: number[] = [];
  let tot = 0;
  for (let k = 0; k < 4; k++) {
    let ll = Math.log(PRIOR[k]);
    for (let j = 0; j < 3; j++) {
      const v = Math.max(PV[k][j], 1e-6);
      const diff = dv[j] - PM[k][j];
      ll += -0.5 * (Math.log(2 * Math.PI * v) + diff * diff / v);
    }
    const e = Math.exp(ll);
    post.push(e);
    tot += e;
  }
  return tot > 0 ? post.map((v) => v / tot) : [...PRIOR];
}
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function chooseK(probs: number[], post: number[]): number {
  const n = probs.length;
  const kmax = Math.min(10, n);
  if (kmax === 0) return 0;
  if (post[3] >= 0.5) return 0;
  const disc: number[] = [];
  for (let i = 0; i < 10; i++) disc.push(1 / Math.log2(i + 2));
  const ideal: number[] = [0];
  for (let i = 0; i < 10; i++) ideal.push(ideal[i] + disc[i]);
  const ev: number[] = new Array(kmax + 1).fill(0);
  const rng = mulberry32(12345);
  const cum: number[] = [];
  let acc = 0;
  for (let k = 0; k < 4; k++) { acc += post[k]; cum.push(acc); }
  const NS = 12000;
  const bit = new Float64Array(n + 2);
  const bitAdd = (i: number, delta: number): void => { for (let j = i + 1; j <= n; j += j & -j) bit[j] += delta; };
  const bitSum = (): number => { let s = 0; for (let j = n; j > 0; j -= j & -j) s += bit[j]; return s; };
  const bitFind = (target: number): number => {
    let idx = 0;
    let pw = 1;
    while (pw * 2 <= n) pw *= 2;
    for (let step = pw; step > 0; step >>= 1) {
      const nxt = idx + step;
      if (nxt <= n && bit[nxt] <= target) { target -= bit[nxt]; idx = nxt; }
    }
    return Math.min(idx, n - 1);
  };
  const chosen = new Int32Array(n);
  for (let s = 0; s < NS; s++) {
    const rk = rng();
    let kind = 0;
    while (kind < 3 && rk > cum[kind]) kind++;
    const cl = COUNTS[kind];
    const c = cl[Math.min(cl.length - 1, Math.floor(rng() * cl.length))];
    if (c === 0) { ev[0] += 1; continue; }
    bit.fill(0);
    for (let i = 0; i < n; i++) bitAdd(i, probs[i]);
    chosen.fill(0);
    const cc = Math.min(c, n);
    for (let t = 0; t < cc; t++) {
      const tot = bitSum();
      if (tot <= 0) break;
      const idx = bitFind(rng() * tot);
      chosen[idx] = 1;
      bitAdd(idx, -probs[idx]);
    }
    let gain = 0;
    for (let k = 1; k <= kmax; k++) {
      if (chosen[k - 1]) gain += disc[k - 1];
      const nn = Math.max(k, Math.min(c, 10));
      ev[k] += gain / ideal[nn];
    }
  }
  for (let k = 0; k <= kmax; k++) ev[k] /= NS;
  let best = 0;
  for (let k = 1; k <= kmax; k++) if (ev[k] > ev[best]) best = k;
  if (post[0] >= 0.5) {
    for (let k = 2; k <= kmax; k++) if (ev[k] >= ev[best] - 0.4) return k;
    return best;
  }
  let pick = best;
  for (let k = kmax; k >= 0; k--) if (ev[k] >= ev[best] - 0.1) { pick = k; break; }
  return pick;
}
function solve(snap: any): string[] {
  const games: any[] = Array.isArray(snap?.games) ? snap.games : [];
  const dv = driftVec(games);
  const DR = dv[0];
  const post = posterior(dv);
  const seen = new Set<string>();
  const rows: { id: string; p: number }[] = [];
  for (const g of games) {
    const id = String(g?.id ?? '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (!(Number(g.visits) < 25000)) continue;
    rows.push({ id, p: probOf(features(g, DR)) });
  }
  rows.sort((a, b) => (b.p - a.p) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const k = chooseK(rows.map((r) => r.p), post);
  return rows.slice(0, k).map((r) => r.id);
}
function absDir(v: string | undefined): string | null {
  return v && isAbsolute(v) ? v : null;
}
function main(): void {
  const inDir = absDir(process.env.MAKEFUN_INPUT_DIR) ?? absDir(process.env.INPUT_DIR) ?? '/input';
  const outDir = absDir(process.env.MAKEFUN_OUTPUT_DIR) ?? absDir(process.env.OUTPUT_DIR) ?? '/output';
  try { mkdirSync(outDir, { recursive: true }); } catch { /* ignore */ }
  let files: string[] = [];
  try { files = readdirSync(inDir).filter((f) => f.endsWith('.in')).sort(); } catch { files = []; }
  for (const f of files) {
    const id = f.slice(0, -3);
    let ranked: string[] = [];
    try {
      const snap = JSON.parse(readFileSync(join(inDir, f), 'utf8'));
      ranked = solve(snap);
    } catch { ranked = []; }
    try { writeFileSync(join(outDir, id + '.out'), JSON.stringify({ ranked }) + '\n'); } catch { /* ignore */ }
  }
}
main();
