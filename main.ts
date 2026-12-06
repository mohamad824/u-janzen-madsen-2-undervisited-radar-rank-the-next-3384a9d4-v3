// Undervisited Radar v3: hard-negative GBDT ensemble + drift-posterior EV pick policy.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

const OFF = [7.33978,6.95215,4.8087,6.45449,6.81204,0.0255852,0.208771,0.0570651,0.0564061,1.15991,0.736215,-0.00322859,-0.011546,1.20597,0.0312404,0.010015,0.00131284,-0.0591081,0.0132511,6,-0.388855,0.195831,0.0752795,0.763736,0,0.0725196,0.186678,0.303137,-2.74136,-1.90158,-1.55759,0.558697,5.27148,5.31131,1.25433,31,-23.0669,27.2,-1.5242,-2.99765,6,0.999237,0.0296651,-0.0229491,-1.05724,5.35884,-2.60132,22.0877,2.38259,-2.36782,-0.0121319,0.20603,0.534819,0.0523293,4.4341,18.55,2.70805,-1.92522,-3.72717,-2.60638,-1.52784,-0.854346,0.112336,-0.155172,-0.0881026,-0.662306,-0.832916,6.39163,0.703456,0.176868,0.738095,-0.0675891,0.305992,0.606772,0.813809,0.735214,1.86618,2.01481,2.05878,0.0272765,2.02427,-1.6689,0.00759419];
const SCL = [1e-12,1e-12,0.00271613,0.0070283,0.00111499,1e-12,1e-12,0.000422601,1e-12,1e-12,0.00569178,0.000112157,1.43005e-05,1e-12,0.000460073,9.70482e-06,3.45093e-06,1.83828e-06,0.000169764,1e-12,0.000996739,0.00290308,0.00146701,0.000923077,1e-12,0.000743142,0.000378844,0.00586348,0.00363617,0.0059787,0.00109251,0.00279803,0.00107316,0.00763683,1e-12,1e-12,0.0133309,0.0192,0.00917198,0.00147882,1e-12,1e-12,1e-12,1e-12,0.000767821,1e-12,0.000997749,0.0712986,0.0201467,1e-12,0.00083072,0.000717182,0.00504296,0.000196696,0.0115069,0.0132,0.0128755,0.00496095,0.0010879,1e-12,0.00908317,0.0130266,0.000136645,1e-12,0.000971166,0.00036651,0.00228612,0.000340832,0.000526198,3.19403e-05,0.000571429,0.000540713,0.00157584,1e-12,0.0056752,0.00495366,0.00726961,1e-12,0.00149929,1e-12,0.00740342,1e-12,0.000150578];
const BASES = [-2.03992,-2.06021,-2.13516,-2.34128,-2.30772,-2.08258];
const LS = 0.00851399, TPF = 16;
const BLOB = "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";

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
function median(a: number[]): number {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  return n === 0 ? 0 : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
function tsSlope(y: number[]): number {
  const sl: number[] = [];
  for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) sl.push((y[j] - y[i]) / (j - i));
  return sl.length ? median(sl) : 0;
}
function ols(y: number[]): number {
  const n = y.length; if (n < 2) return 0;
  const xm = (n - 1) / 2, ym = mean(y); let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (i - xm) * (y[i] - ym); den += (i - xm) * (i - xm); }
  return den > 0 ? num / den : 0;
}
const proj = (vis: number, lvl: number, s: number, cap: number) => {
  if (Math.abs(s) < 1e-9) return vis + 30 * lvl;
  const e = Math.exp(s), ec = Math.pow(e, cap);
  return vis + lvl * (e * (ec - 1) / (e - 1) + (30 - cap) * ec);
};
function reqSlope(vis: number, lvl: number, cap: number): number {
  let lo = -0.5, hi = 1.0;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (proj(vis, lvl, m, cap) < 100000) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function reqD(vis: number, lvl: number, s: number): number {
  if (proj(vis, lvl, s, 30) < 100000) return 31;
  if (proj(vis, lvl, s, 0) >= 100000) return 0;
  let lo = 0, hi = 30;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (proj(vis, lvl, s, m) < 100000) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const capS = (s: number) => Math.max(-0.35, Math.min(0.5, s));
const lp = (vis: number, lvl: number, s: number, cap: number) => Math.log(proj(vis, lvl, s, cap) / 100000);

function gameFeats(g: any, dslope: number): number[] {
  const d: number[] = g.daily_visits, n = d.length;
  const lg = d.map((x) => Math.log1p(x));
  const vis = g.visits, fav = g.favorites, sess = g.avg_session_min, age = g.days_since_release;
  const favshare = vis > 0 ? fav / vis : 0;
  const lvl = mean(d.slice(-3)), lvl7 = mean(d.slice(-7)), lvl5 = mean(d.slice(-5));
  const ts = tsSlope(lg), ts7 = tsSlope(lg.slice(-7)), ts5 = tsSlope(lg.slice(-5)), tsf7 = tsSlope(lg.slice(0, 7));
  const ols7 = ols(lg.slice(-7)), ols5 = ols(lg.slice(-5));
  let fnz = d.findIndex((x) => x > 0); if (fnz < 0) fnz = n;
  const nz = d.filter((x) => x > 0).length;
  const seg = lg.slice(fnz), segD = d.slice(fnz);
  const ts_nz = seg.length >= 2 ? tsSlope(seg) : 0;
  const ols_nz = seg.length >= 2 ? ols(seg) : 0;
  const seg7 = seg.slice(-7), seg5 = seg.slice(-5);
  const ts7s = seg7.length >= 2 ? tsSlope(seg7) : 0;
  const ts5s = seg5.length >= 2 ? tsSlope(seg5) : 0;
  const ols7s = seg7.length >= 2 ? ols(seg7) : 0;
  const s_recent = capS(ts7s - dslope);
  const s_full = nz < 14 ? capS(ts_nz - dslope) : capS(ts - dslope);
  const need = Math.max(100000 - vis, 1), reqDaily = need / 30;
  const mx = Math.max(...d), med = median(d);
  const last3 = lvl, mid3 = mean(d.slice(-6, -3));
  const persist = favshare * 10 + sess / 10;
  const s_req30 = reqSlope(vis, lvl, 30), s_req14 = reqSlope(vis, lvl, 14);
  const margin_r = s_recent - s_req30, margin_f = s_full - s_req30, margin14 = s_recent - s_req14;
  const D_req = reqD(vis, lvl, s_recent), D_req_f = reqD(vis, lvl, s_full);
  const seg_lvl = nz ? mean(segD) : 0;
  const capEv = Math.trunc(Math.min(30, Math.max(2, 2 * nz)));
  const am = d.indexOf(mx);
  let segPosfrac = 0.5;
  if (nz >= 3) {
    let c = 0, tot = 0;
    for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) { tot++; if (seg[j] - seg[i] > 0) c++; }
    segPosfrac = tot ? c / tot : 0.5;
  }
  let posfrac7 = 0;
  { const y = lg.slice(-7); let c = 0, tot = 0;
    for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) { tot++; if (y[j] - y[i] > 0) c++; }
    posfrac7 = tot ? c / tot : 0; }
  const wsl: number[] = [];
  for (let k = 0; k < n - 4; k++) wsl.push(ols(lg.slice(k, k + 5)));
  let resid = 0.5;
  if (nz >= 3) {
    const xm = (seg.length - 1) / 2, ym = mean(seg);
    resid = Math.sqrt(mean(seg.map((v, i) => (v - (ym + ols_nz * (i - xm))) ** 2)));
  }
  let run_len = 0;
  if (nz >= 2) for (let L = 2; L <= seg.length; L++) if (ols(seg.slice(-L)) > 0.04) run_len = L;
  let sustained = ts7s;
  if (nz >= 6) sustained = Math.min(ols(seg.slice(0, Math.max(3, Math.floor(seg.length / 2)))), ols(seg.slice(-7)));
  const sustained_adj = capS(sustained - dslope);
  const lvl_adj = Math.min(lvl, lvl7 * 1.25 + 1);
  const young14 = age < 14 ? 1 : 0;
  const sum14 = d.reduce((s, x) => s + x, 0);
  const dmean = mean(d);
  return [
    Math.log1p(vis),
    Math.log1p(lvl),
    Math.log1p(lvl7),
    Math.log1p(d[n - 1]),
    Math.log1p(sum14),
    ts,
    ts7,
    ts5,
    tsf7,
    ols7,
    ols5,
    ts_nz,
    ols_nz,
    ts7 - tsf7,
    ts5 - tsf7,
    s_full,
    capS(ts5s - dslope),
    ts5s,
    ols7s,
    n - 1 - am,
    lg[n - 1] - lg[am],
    nz >= 1 ? lg[n - 1] - lg[fnz] : 0,
    nz >= 3 ? (lg[n - 1] - lg[n - 3]) / 2 : 0,
    segPosfrac,
    nz >= 3 ? Math.min(ts7s, ts_nz) : ts7s,
    ts7s * segPosfrac,
    resid,
    ols_nz * Math.sqrt(Math.max(nz, 1)) / (resid + 0.05),
    Math.log((vis + 30 * lvl7) / 100000),
    Math.log((vis + 30 * lvl) / 100000),
    lp(vis, lvl, s_recent, capEv),
    lp(vis, lvl, s_full, capEv),
    s_recent > 0.01 ? Math.log(Math.max(1, Math.log(Math.max(need, 1) / Math.max(lvl, 1) + 1) / s_recent)) : 4,
    Math.log1p(seg_lvl),
    seg_lvl > 0 ? d[n - 1] / seg_lvl : 0,
    D_req_f,
    persist * 3 - D_req,
    D_req - 0.1 * age,
    lp(vis, seg_lvl, capS(ts_nz - dslope), 14),
    Math.log((vis + 30 * seg_lvl) / 100000),
    run_len,
    run_len * ts7s,
    sustained,
    sustained_adj,
    lp(vis, lvl, sustained_adj, 14),
    Math.log1p(lvl_adj),
    lp(vis, lvl_adj, s_recent, 14),
    reqD(vis, lvl_adj, sustained_adj),
    n >= 7 ? Math.log1p(last3) - Math.log1p(mean(d.slice(-7, -3))) : 0,
    Math.log((vis + 30 * lvl_adj) / 100000),
    Math.log1p(last3) - Math.log1p(mid3),
    Math.log1p(last3) - Math.log1p(mean(d.slice(0, 3))),
    Math.log1p(lvl7) - Math.log1p(mean(d.slice(0, 7))),
    favshare,
    Math.log1p(fav),
    sess,
    Math.log1p(age),
    Math.log((lvl + 1) / (reqDaily + 1)),
    Math.log((lvl7 + 1) / (reqDaily + 1)),
    lp(vis, lvl, s_full, 7),
    lp(vis, lvl, s_full, 14),
    lp(vis, lvl, s_full, 30),
    s_req30,
    margin_r,
    margin_f,
    margin_r * (0.5 + persist),
    margin14 * (0.5 + persist),
    Math.log1p(mx) - Math.log1p(med),
    mx > 0 ? d[n - 1] / mx : 0,
    Math.sqrt(mean(d.map((x) => (x - dmean) ** 2))) / (dmean + 1),
    posfrac7,
    Math.min(...wsl),
    Math.max(...wsl),
    ts7 * favshare * 10,
    ts7 * sess / 10,
    favshare * sess,
    persist,
    Math.log(25000 / Math.max(vis, 1)),
    Math.log1p(lvl) - Math.log1p(age),
    nz >= 2 ? (lg[n - 1] - lg[fnz]) / Math.max(n - 1 - fnz, 1) : 0,
    young14 * persist,
    young14 * lp(vis, lvl, capS(ts_nz - dslope), 14),
    dslope,
  ];
}

function driftStats(games: any[]) {
  let est = games.filter((g) => g.days_since_release >= 60 && g.visits >= 25000);
  if (est.length < 10) est = games.filter((g) => g.days_since_release >= 60);
  if (!est.length) return { dslope: 0, dlogratio_med: 0, dfrac_up: 0.5 };
  const slopes: number[] = [], logratios: number[] = [];
  for (const g of est) {
    const d: number[] = g.daily_visits;
    slopes.push(tsSlope(d.map((x) => Math.log1p(x))));
    logratios.push(Math.log1p(mean(d.slice(-7))) - Math.log1p(mean(d.slice(0, 7))));
  }
  return {
    dslope: median(slopes),
    dlogratio_med: median(logratios),
    dfrac_up: slopes.filter((s) => s > 0).length / slopes.length,
  };
}

export function kindPosterior(dst: { dslope: number; dlogratio_med: number; dfrac_up: number }) {
  const centers: Record<string, number[]> = {
    quiet: [-0.058, 0.29, -0.0071], normal: [0.007, 0.527, 0.0018],
    viral: [0.191, 0.908, 0.0256], empty: [-0.153, 0.132, -0.0237],
  };
  const x = [dst.dlogratio_med, dst.dfrac_up, dst.dslope], sds = [0.03, 0.07, 0.008];
  const logp: Record<string, number> = {};
  for (const k in centers) logp[k] = -0.5 * x.reduce((s, v, i) => s + ((v - centers[k][i]) / sds[i]) ** 2, 0);
  const m = Math.max(...Object.values(logp));
  const ex: Record<string, number> = {}; let tot = 0;
  for (const k in logp) { ex[k] = Math.exp(logp[k] - m); tot += ex[k]; }
  const post: Record<string, number> = {};
  for (const k in ex) post[k] = ex[k] / tot;
  return post;
}

// model
type Node = { f: number; t: number; l: Node; r: Node } | { v: number };
function parseTrees(): Node[][] {
  const bin = Buffer.from(BLOB, "base64");
  let pos = 0;
  const parse = (): Node => {
    const f = bin[pos];
    if (f === 255) { const v = (bin[pos + 1] - 128) * LS; pos += 2; return { v }; }
    const t = OFF[f] + (bin[pos + 1] - 128) * SCL[f]; pos += 2;
    const l = parse(), r = parse();
    return { f, t, l, r };
  };
  const folds: Node[][] = [];
  for (let i = 0; i < BASES.length; i++) {
    const trees: Node[] = [];
    for (let j = 0; j < TPF; j++) trees.push(parse());
    folds.push(trees);
  }
  return folds;
}
const FOLDS = parseTrees();
function treeVal(node: Node, x: number[]): number {
  let nd: Node = node;
  while ("f" in nd) nd = x[nd.f] < nd.t ? nd.l : nd.r;
  return nd.v;
}
function probOf(x: number[]): number {
  let s = 0;
  for (let i = 0; i < FOLDS.length; i++) {
    let F = BASES[i];
    for (const t of FOLDS[i]) F += treeVal(t, x);
    s += 1 / (1 + Math.exp(-F));
  }
  const p = Math.min(Math.max(s / FOLDS.length, 1e-6), 1 - 1e-6);
  const z = Math.log(p / (1 - p));
  return 1 / (1 + Math.exp(-2.4 * (1.494245 * z - 0.0960763)));
}

// EV pick policy
const W: number[] = [], CUM: number[] = [0];
for (let i = 0; i < 10; i++) { W.push(1 / Math.log2(i + 2)); CUM.push(CUM[i] + W[i]); }
const COUNTS: Record<string, [number[], number[]]> = {
  quiet: [[2, 3, 4], [.5, 1 / 3, 1 / 6]],
  normal: [[4, 5, 6, 7, 8], [.25, .25, .125, .25, .125]],
  viral: [[11, 12, 13, 14, 15, 16, 17, 18], [1 / 11, 1 / 11, 1 / 11, 2 / 11, 2 / 11, 2 / 11, 1 / 11, 1 / 11]],
  empty: [[0], [1]],
};
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function chooseK(probs: number[], post: Record<string, number>): number {
  if ((post.empty ?? 0) >= 0.5) return 0;
  const n = probs.length;
  if (n === 0) return 0;
  const kinds = ["quiet", "normal", "viral", "empty"];
  const kp = kinds.map((k) => post[k] ?? 0);
  const rng = mulberry32(12345);
  const NS = 12000;
  const ev = new Float64Array(11);
  const bit = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) bit[i + 1] += probs[i];
  for (let i = 1; i <= n; i++) { const j = i + (i & -i); if (j <= n) bit[j] += bit[i]; }
  const add = (i: number, d: number) => { for (let x = i + 1; x <= n; x += x & -x) bit[x] += d; };
  let mask = 1; while ((mask << 1) <= n) mask <<= 1;
  const find = (u: number) => {
    let idx = 0;
    for (let d = mask; d > 0; d >>= 1) { const nx = idx + d; if (nx <= n && bit[nx] <= u) { u -= bit[nx]; idx = nx; } }
    return idx;
  };
  const draw = (ps: number[]) => {
    const u = rng(); let acc = 0;
    for (let i = 0; i < ps.length; i++) { acc += ps[i]; if (u < acc) return i; }
    return ps.length - 1;
  };
  let total = 0;
  for (let i = 0; i < n; i++) total += probs[i];
  const picked: number[] = [];
  const inTop = new Uint8Array(10);
  for (let s = 0; s < NS; s++) {
    const kind = kinds[draw(kp)];
    if (kind === "empty") { ev[0] += 5; continue; }
    const [cs, cp] = COUNTS[kind];
    const c = Math.min(cs[draw(cp)], n);
    let rem = total;
    picked.length = 0; inTop.fill(0);
    for (let t = 0; t < c; t++) {
      const i = Math.min(find(rng() * rem), n - 1);
      picked.push(i);
      if (i < 10) inTop[i] = 1;
      add(i, -probs[i]); rem -= probs[i];
    }
    let dcg = 0;
    const den = Math.min(c, 10);
    for (let k = 1; k <= 10; k++) {
      if (k <= n && inTop[k - 1]) dcg += W[k - 1];
      const score = dcg / CUM[Math.max(k, den)];
      ev[k] += 2 * (score >= 0.2 ? 1 : 0) + 2 * (score >= 0.4 ? 1 : 0) + 2 * (score >= 0.6 ? 1 : 0);
    }
    for (const i of picked) add(i, probs[i]);
  }
  for (let k = 0; k <= 10; k++) ev[k] /= NS;
  const mx = Math.max(...ev);
  if ((post.quiet ?? 0) >= 0.5) {
    let k = 0;
    while (k < 10 && ev[k] < mx - 0.4) k++;
    return Math.max(k, 2) <= 10 && ev[Math.max(k, 2)] >= mx - 0.4 ? Math.max(k, 2) : k;
  }
  let k = 10;
  while (k > 0 && ev[k] < mx - 0.1) k--;
  return k;
}

function solve(snap: any): string[] {
  const games: any[] = Array.isArray(snap?.games) ? snap.games : [];
  const seen = new Set<string>();
  const uniq: any[] = [];
  for (const g of games) {
    if (!g || typeof g.id !== "string" || seen.has(g.id)) continue;
    seen.add(g.id); uniq.push(g);
  }
  const dst = driftStats(uniq);
  const post = kindPosterior(dst);
  const elig = uniq.filter((g) => typeof g.visits === "number" && g.visits < 25000 && Array.isArray(g.daily_visits) && g.daily_visits.length >= 1);
  const scored = elig.map((g) => {
    return { id: g.id as string, p: probOf(gameFeats(g, dst.dslope)) };
  });
  scored.sort((a, b) => (b.p - a.p) || (a.id < b.id ? -1 : 1));
  const k = chooseK(scored.map((s) => s.p), post);
  return scored.slice(0, k).map((s) => s.id);
}

function pickDir(a: string | undefined, b: string | undefined, fb: string): string {
  if (a && isAbsolute(a)) return a;
  if (b && isAbsolute(b)) return b;
  return fb;
}
const inDir = pickDir(process.env.MAKEFUN_INPUT_DIR, process.env.INPUT_DIR, "/input");
const outDir = pickDir(process.env.MAKEFUN_OUTPUT_DIR, process.env.OUTPUT_DIR, "/output");

if (process.argv[1] && process.argv[1].endsWith("main.ts")) {
  try { mkdirSync(outDir, { recursive: true }); } catch {}
  let files: string[] = [];
  try { files = readdirSync(inDir).filter((f) => f.endsWith(".in")); } catch {}
  for (const f of files) {
    const out = join(outDir, f.replace(/\.in$/, ".out"));
    try {
      const snap = JSON.parse(readFileSync(join(inDir, f), "utf8").replace(/^﻿/, ""));
      writeFileSync(out, JSON.stringify({ ranked: solve(snap) }));
    } catch {
      try { writeFileSync(out, JSON.stringify({ ranked: [] })); } catch {}
    }
  }
}
