// Undervisited Radar entry: rank eligible games by breakout probability.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

const BLOB = "";
const BASES: number[] = [];
const FB: number[] = [];
const FS: number[] = [];
const LS = 1;
const PA = 1.494245;
const PB = -0.0960763;
const PMULT = 2.4;
const KMEAN: number[][] = [[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
const KSD: number[] = [1,1,1];
const KPRI: number[] = [6/17,3/17,6/17,2/17];
const KRANGE: number[][] = [[2,4],[4,8],[11,18],[0,0]];

const lg = (x: number) => Math.log(x + 1);
const sgm = (x: number) => 1 / (1 + Math.exp(-x));
const clamp = (x: number, a: number, b: number) => x < a ? a : x > b ? b : x;

function med(a: number[]): number {
  const s = [...a].sort((x, y) => x - y);
  const n = s.length;
  if (!n) return 0;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
function mean(a: number[]): number {
  let s = 0;
  for (const v of a) s += v;
  return a.length ? s / a.length : 0;
}
function ols(t: number[], y: number[]): [number, number] {
  const n = t.length;
  if (n < 2) return [0, n ? y[0] : 0];
  const mt = mean(t), my = mean(y);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (t[i] - mt) * (y[i] - my); den += (t[i] - mt) * (t[i] - mt); }
  const sl = den > 0 ? num / den : 0;
  return [sl, my - sl * mt];
}
function tslope(t: number[], y: number[]): number {
  const ps: number[] = [];
  for (let i = 0; i < t.length; i++)
    for (let j = i + 1; j < t.length; j++)
      if (t[j] !== t[i]) ps.push((y[j] - y[i]) / (t[j] - t[i]));
  return ps.length ? med(ps) : 0;
}
function geom(lvl: number, s: number, days: number): number {
  const c = clamp(s, -0.3, 0.5);
  if (Math.abs(c) < 1e-9) return lvl * days;
  const r = Math.exp(c);
  return lvl * (Math.pow(r, days) - 1) / (r - 1);
}

type Game = {
  id: string; visits: number; favorites: number;
  avg_session_min: number; days_since_release: number; daily_visits: number[];
};

function driftStats(games: Game[]): [number, number, number, number] {
  const sl: number[] = [], lr: number[] = [];
  let up = 0;
  for (const g of games) {
    if (g.visits < 25000) continue;
    const d = g.daily_visits, n = d.length;
    const t = d.map((_, i) => i), y = d.map(v => lg(v));
    const s = tslope(t, y);
    sl.push(s);
    if (s > 0) up++;
    const h = Math.floor(n / 2);
    const a = d.slice(0, h).reduce((x, v) => x + v, 0);
    const b = d.slice(n - h).reduce((x, v) => x + v, 0);
    lr.push(Math.log((b + h) / (a + h)));
  }
  if (!sl.length) return [0, 0, 0, 0.5];
  return [med(sl), med(sl), med(lr), up / sl.length];
}

function feats(g: Game, drift: number): number[] {
  const d = g.daily_visits, n = d.length;
  const t = d.map((_, i) => i), y = d.map(v => lg(v));
  const V = g.visits, F = g.favorites, S = g.avg_session_min, A = Math.max(1, g.days_since_release);
  const last = d[n - 1];
  const lvl = mean(d.slice(-3));
  const lvl7 = mean(d.slice(-7));
  const sum14 = d.reduce((x, v) => x + v, 0) * 14 / n;
  const ts = tslope(t, y);
  const ts7 = tslope(t.slice(-7), y.slice(-7));
  const ts5 = tslope(t.slice(-5), y.slice(-5));
  const tsf7 = tslope(t.slice(0, 7), y.slice(0, 7));
  const ols7 = ols(t.slice(-7), y.slice(-7))[0];
  const ols5 = ols(t.slice(-5), y.slice(-5))[0];
  const nzT: number[] = [], nzY: number[] = [];
  for (let i = 0; i < n; i++) if (d[i] > 0) { nzT.push(i); nzY.push(y[i]); }
  const tsNz = tslope(nzT, nzY);
  const olsNz = ols(nzT, nzY)[0];
  const peak = Math.max(...d);
  const peakIdx = d.indexOf(peak);
  const medD = med(d);
  const [oFull, iFull] = ols(t, y);
  let rss = 0;
  for (let i = 0; i < n; i++) { const r = y[i] - (iFull + oFull * t[i]); rss += r * r; }
  const residStd = Math.sqrt(rss / Math.max(1, n));
  const slopeT = clamp(oFull / (residStd / Math.sqrt(n) + 1e-6), -20, 20);
  const [o7, i7] = ols(t.slice(-7), y.slice(-7));
  let rss7 = 0;
  const y7 = y.slice(-7), t7 = t.slice(-7);
  for (let i = 0; i < y7.length; i++) { const r = y7[i] - (i7 + o7 * t7[i]); rss7 += r * r; }
  const resid7 = Math.sqrt(rss7 / Math.max(1, y7.length));
  let segS = 0, bestGain = -1;
  for (let s = 2; s <= n - 3; s++) {
    const gain = Math.abs(mean(y.slice(s)) - mean(y.slice(0, s))) * Math.sqrt(s * (n - s) / n);
    if (gain > bestGain) { bestGain = gain; segS = s; }
  }
  const segD = d.slice(segS), segY = y.slice(segS), segT = t.slice(segS);
  const segLvl = mean(segD);
  const segSlope = ols(segT, segY)[0];
  const segSlope3 = ols(t.slice(-3), y.slice(-3))[0];
  let segPos = 0;
  for (let i = 1; i < segD.length; i++) if (segD[i] > segD[i - 1]) segPos++;
  const segPosfrac = segD.length > 1 ? segPos / (segD.length - 1) : 0;
  const sustain = Math.min(ts7, ts5, segSlope);
  let pos7 = 0;
  const d7 = d.slice(-7);
  for (let i = 1; i < d7.length; i++) if (d7[i] > d7[i - 1]) pos7++;
  const posfrac7 = d7.length > 1 ? pos7 / (d7.length - 1) : 0;
  let runBest = 1, runCur = 1;
  for (let i = 1; i < d7.length; i++) {
    if (d7[i] >= d7[i - 1]) { runCur++; if (runCur > runBest) runBest = runCur; } else runCur = 1;
  }
  const persist = d7.length > 1 ? (runBest - 1) / (d7.length - 1) : 0;
  let runLen = 0;
  for (let i = n - 1; i >= 0 && d[i] > 0; i--) runLen++;
  const need = Math.max(0, (100000 - V) / 30);
  const dReq = (lg(need) - lg(lvl)) / 30;
  const lp = (s: number, days = 30) => Math.log((V + geom(lvl, s, days) + 1) / 100000);
  const tsAdj = ts - drift, ts5Adj = ts5 - drift, sustAdj = sustain - drift;
  const segAdj = segSlope - drift;
  let daysTo = 999;
  if (tsAdj > 0.001 && lvl > 0 && need > lvl) daysTo = Math.min(999, Math.log(need / lvl) / tsAdj);
  else if (lvl >= need && lvl > 0) daysTo = 1;
  const flatProj = Math.log((V + 30 * lvl + 1) / 100000);
  const favshare = F / (V + 1);
  const logAge = Math.log(A);
  const young = Math.max(0, Math.log(30) - logAge);
  const mid3 = mean(d.slice(Math.max(0, n - 6), Math.max(1, n - 3)));
  const first7 = mean(d.slice(0, 7));
  let minW = Infinity, maxW = -Infinity;
  for (let s = 0; s + 4 <= n; s++) {
    const w = ols(t.slice(s, s + 4), y.slice(s, s + 4))[0];
    if (w < minW) minW = w;
    if (w > maxW) maxW = w;
  }
  if (!isFinite(minW)) { minW = 0; maxW = 0; }
  const mD = mean(d);
  let varD = 0;
  for (const v of d) varD += (v - mD) * (v - mD);
  const cv = Math.sqrt(varD / Math.max(1, n)) / (mD + 1);
  const sReq = tsAdj - dReq;
  const lpEv = lp(tsAdj);
  return [
    lg(V), lg(lvl), lg(lvl7), lg(last), lg(sum14),
    ts, ts7, ts5, tsf7, ols7, ols5, tsNz, olsNz,
    Math.log((lvl + 1) / (peak + 1)), Math.log((mean(d.slice(-5)) + 1) / (peak + 1)),
    tsAdj, ts5Adj, ts5 / (1 + residStd), ols7 / (1 + resid7),
    (n - 1 - peakIdx) / n, Math.log((last + 1) / (peak + 1)),
    Math.log((last + 1) / (d[segS] + 1)), segSlope3, segPosfrac,
    sustain, ts7 * posfrac7, residStd, slopeT,
    flatProj, Math.log((V + 30 * last + 1) / 100000),
    lpEv, lp(ts), lg(daysTo), lg(segLvl), Math.log((last + 1) / (segLvl + 1)),
    dReq, persist * dReq, logAge * dReq,
    lp(segAdj), Math.log((V + 30 * segLvl + 1) / 100000), runLen,
    sustAdj, lp(sustAdj), lg(lvl * Math.exp(-drift * 3.5)),
    Math.log((V + geom(lvl, tsAdj, 14) + lvl * Math.exp(clamp(tsAdj, -0.3, 0.5) * 14) * 16 + 1) / 100000),
    dReq - sustain, Math.log((Math.max(...d.slice(-3)) + 1) / (medD + 1)),
    Math.log((V + 30 * lvl * Math.exp(-drift * 15) + 1) / 100000),
    Math.log((lvl + 1) / (mid3 + 1)), Math.log((lvl7 + 1) / (lvl + 1)),
    Math.log((lvl7 + 1) / (first7 + 1)),
    favshare, lg(F), S, logAge,
    Math.log((need + 1) / (lvl + 1)), Math.log((need + 1) / (lvl7 + 1)),
    lp(ts7), lp(ts), lp(tsAdj), sReq,
    (V + 30 * lvl - 100000) / 100000, sReq * persist, (segAdj - dReq) * persist,
    Math.log((peak + 1) / (medD + 1)), last / (peak + 1), cv, posfrac7,
    minW, maxW, ts7 * S, favshare * S, persist,
    (25000 - V) / 25000, lg(lvl) * logAge, Math.log((lvl + 1) / (V / A + 1)),
    young * persist, young * lpEv, ts5 - tsf7,
  ];
}
type Node = { f: number; th: number; v: number; l: Node | null; r: Node | null };
let TREES: Node[][] | null = null;

function decodeBlob(): Node[][] {
  const folds: Node[][] = [];
  if (!BLOB) return folds;
  const bin = Buffer.from(BLOB, "base64");
  let pos = 0;
  const bit = (): number => {
    const byte = bin[pos >> 3];
    const b = (byte >> (7 - (pos & 7))) & 1;
    pos++;
    return b;
  };
  const bits = (k: number): number => {
    let v = 0;
    for (let i = 0; i < k; i++) v = v * 2 + bit();
    return v;
  };
  const parse = (): Node => {
    if (bit() === 1) {
      const c = bits(9);
      const sv = c >= 256 ? c - 512 : c;
      return { f: -1, th: 0, v: sv * LS, l: null, r: null };
    }
    const f = bits(7);
    const tc = bits(9);
    const nd: Node = { f, th: FB[f] + tc * FS[f], v: 0, l: null, r: null };
    nd.l = parse();
    nd.r = parse();
    return nd;
  };
  for (let f = 0; f < 5; f++) {
    const trees: Node[] = [];
    for (let t = 0; t < 16; t++) trees.push(parse());
    folds.push(trees);
  }
  return folds;
}

function evalTree(nd: Node, x: number[]): number {
  let cur = nd;
  while (cur.f >= 0) cur = x[cur.f] <= cur.th ? cur.l! : cur.r!;
  return cur.v;
}

function probOf(x: number[]): number {
  if (!TREES) TREES = decodeBlob();
  if (!TREES.length) return sgm(PMULT * PB);
  let sum = 0;
  for (let f = 0; f < TREES.length; f++) {
    let logit = BASES[f];
    for (const tr of TREES[f]) logit += evalTree(tr, x);
    sum += sgm(logit);
  }
  const avg = clamp(sum / TREES.length, 1e-6, 1 - 1e-6);
  const z = Math.log(avg / (1 - avg));
  return sgm(PMULT * (PA * z + PB));
}

function posterior(agg: [number, number, number, number]): number[] {
  const x = [agg[1], agg[2], agg[3]];
  const ll: number[] = [];
  for (let k = 0; k < 4; k++) {
    let s = Math.log(KPRI[k]);
    for (let j = 0; j < 3; j++) {
      const d = (x[j] - KMEAN[k][j]) / KSD[j];
      s += -0.5 * d * d - Math.log(KSD[j]);
    }
    ll.push(s);
  }
  const mx = Math.max(...ll);
  const ex = ll.map(v => Math.exp(v - mx));
  const tot = ex.reduce((a, b) => a + b, 0);
  return ex.map(v => v / tot);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W: number[] = [];
for (let i = 1; i <= 10; i++) W.push(1 / Math.log2(i + 1));
const DEN: number[] = [0];
for (let i = 0; i < 10; i++) DEN.push(DEN[i] + W[i]);

function chooseK(probs: number[], post: number[]): number {
  const n = probs.length;
  if (n === 0) return 0;
  if (post[3] >= 0.5) return 0;
  const NS = 12000;
  const rnd = mulberry32(12345);
  const ev = new Array(11).fill(0);
  const kmax = Math.min(10, n);
  const cumPost = [post[0], post[0] + post[1], post[0] + post[1] + post[2], 1];
  const inSet = new Array(n).fill(false);
  for (let s = 0; s < NS; s++) {
    const u = rnd();
    let kind = 0;
    while (kind < 3 && u > cumPost[kind]) kind++;
    const lo = KRANGE[kind][0], hi = KRANGE[kind][1];
    const m = lo + Math.floor(rnd() * (hi - lo + 1));
    if (m === 0) { ev[0] += 5; continue; }
    // Fenwick sequential PPSWOR
    const bitArr = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) bitArr[i + 1] += probs[i];
    for (let i = 1; i <= n; i++) { const j = i + (i & -i); if (j <= n) bitArr[j] += bitArr[i]; }
    let total = 0;
    for (const p of probs) total += p;
    const chosen: number[] = [];
    const mm = Math.min(m, n);
    for (let c = 0; c < mm; c++) {
      let target = rnd() * total;
      let idx = 0;
      let pw = 1;
      while (pw * 2 <= n) pw *= 2;
      for (let step = pw; step > 0; step >>= 1) {
        const nxt = idx + step;
        if (nxt <= n && bitArr[nxt] <= target) { target -= bitArr[nxt]; idx = nxt; }
      }
      const pick = Math.min(idx, n - 1);
      chosen.push(pick);
      inSet[pick] = true;
      total -= probs[pick];
      for (let i = pick + 1; i <= n; i += i & -i) bitArr[i] -= probs[pick];
      if (total <= 0) break;
    }
    let cum = 0;
    const mCap = Math.min(m, 10);
    for (let k = 1; k <= kmax; k++) {
      if (inSet[k - 1]) cum += W[k - 1];
      const score = cum / DEN[Math.max(k, mCap)];
      ev[k] += 2 * ((score >= 0.2 ? 1 : 0) + (score >= 0.4 ? 1 : 0) + (score >= 0.6 ? 1 : 0));
    }
    for (const c of chosen) inSet[c] = false;
  }
  for (let k = 0; k <= 10; k++) ev[k] /= NS;
  let best = -1;
  for (let k = 0; k <= kmax; k++) if (ev[k] > best) best = ev[k];
  if (post[0] >= 0.5) {
    for (let k = 2; k <= kmax; k++) if (ev[k] >= best - 0.4) return k;
    let bk = 0;
    for (let k = 0; k <= kmax; k++) if (ev[k] === best) { bk = k; break; }
    return bk;
  }
  let bk = 0;
  for (let k = 0; k <= kmax; k++) if (ev[k] >= best - 0.1) bk = k;
  return bk;
}

function solve(raw: string): string[] {
  const data = JSON.parse(raw.replace(/^\uFEFF/, ""));
  const games: Game[] = [];
  const seen = new Set<string>();
  for (const g of data.games as Game[]) {
    if (seen.has(g.id)) continue;
    seen.add(g.id);
    games.push(g);
  }
  const agg = driftStats(games);
  const elig = games.filter(g => g.visits < 25000);
  const scored = elig.map(g => ({ id: g.id, p: probOf(feats(g, agg[0])) }));
  scored.sort((a, b) => b.p - a.p || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const post = posterior(agg);
  const k = chooseK(scored.map(s => s.p), post);
  return scored.slice(0, k).map(s => s.id);
}

function pickDir(envNames: string[], fallback: string): string {
  for (const nm of envNames) {
    const v = process.env[nm];
    if (v && isAbsolute(v)) return v;
  }
  return fallback;
}

function main(): void {
  const inDir = pickDir(["MAKEFUN_INPUT_DIR", "INPUT_DIR"], "/input");
  const outDir = pickDir(["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR"], "/output");
  try { mkdirSync(outDir, { recursive: true }); } catch { /* ignore */ }
  let files: string[] = [];
  try { files = readdirSync(inDir).filter(f => f.endsWith(".in")); } catch { files = []; }
  for (const f of files) {
    const id = f.slice(0, -3);
    let ranked: string[] = [];
    try {
      const raw = readFileSync(join(inDir, f), "utf-8");
      ranked = solve(raw);
    } catch { ranked = []; }
    try { writeFileSync(join(outDir, id + ".out"), JSON.stringify({ ranked })); } catch { /* ignore */ }
  }
}

main();

