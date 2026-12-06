// Undervisited Radar v3: hard-negative GBDT ensemble + drift-posterior EV pick policy.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

const NAMES = "log_visits log_lvl log_lvl7 log_last log_sum14 ts ts5 ols7 ols5 ts_nz ols_nz decay decay5 ts_adj ts5_adj ts5s ols7s peak_recency drop_from_peak seg_last_first seg_slope3 seg_last_vs_mean seg_posfrac sustain_slope slope_x_posfrac resid_std slope_t slope_x_nz flat_proj flat_proj3 lp_evidence lp_evidence_f log_days_to log_seg_lvl seg_last_ratio D_req_f persist_x_Dreq age_x_Dreq lp_shrunk14 lp_shrunk7 seg_lp14 seg_flat run_x_slope sustained_slope sustained_adj lp_sustained14 log_lvl_adj lp_adj14 lp_adj7 D_req_sust spike_recent flat_adj r_last3mid3 r_73 r_77 favshare log_fav sess log_age log_req_ratio log_req7 lp_f7 lp_r14 lp_f14 lp_f30 lp_persist s_req30 margin_r margin_f margin14 crux crux14 spike last_vs_max cv posfrac7 min_wslope max_wslope ts7_x_fav ts7_x_sess fav_x_sess persist headroom log_lvl_age growth_since_release young_x_persist dslope".split(" ");
const OFF = [7.343812,6.222603,4.805868,6.197102,6.81196,0.02558516,0.05494508,1.159906,0.7073647,0.0441222,-0.01157633,0.5942113,0.03077686,0.009067032,0.0008814717,-0.06026329,0.01375162,6,-0.4054919,-0.1502927,0.07537018,0.2435301,0.7637363,-0.002253568,0.07251964,0.186429,0.3008514,-0.07938701,-2.741364,-1.90589,-1.603903,0.571107,5.271477,5.308709,1.254327,31,-23.52209,27.2,-1.672165,-2.954016,-1.520601,-2.178753,0.9992374,0.02813896,-0.0121031,-1.069772,5.358844,-2.601321,-2.199291,22.08768,2.382591,-1.657184,-0.01734427,0.2016483,0.5348193,0.05223478,4.182487,18.55,2.721209,-2.556166,-3.72865,-0.5373914,-0.228156,-1.028857,-0.8586352,0.05471913,0.1123897,-0.1551722,-0.0980891,-0.2110091,-0.5312257,-0.8329164,4.250643,0.6898405,1.044217,0.7380952,-0.06758915,1.048094,0.3000488,0.08371985,0.7352137,1.922557,2.014806,2.07614,0.02503375,2.024269,0.007594191];
const SCL = [3.224714e-05,0.005836335,0.002693449,0.009149215,0.001115623,1e-12,0.0004395607,1e-12,0.006015857,0.0004909633,1.454314e-05,0.004894088,0.000456365,2.121309e-06,1e-12,1e-12,0.0001737686,1e-12,0.0008636443,0.0001340908,0.001467732,1e-12,0.0009230769,1.802855e-05,0.0007431423,0.0003808357,0.005881769,1e-12,0.003636167,0.006018469,0.009339239,0.002897306,0.001073158,0.007654608,1e-12,1e-12,0.01624286,0.0192,1e-12,1e-12,0.009143194,0.008029986,1e-12,1.22093e-05,8.95882e-05,0.000868099,1e-12,0.0009977495,0.00961388,0.07129859,0.02014673,0.005685112,0.0007790958,0.0006821305,0.005042959,0.0001974521,0.009904384,0.0132,0.01298077,8.662259e-05,0.001076026,1e-12,1e-12,0.01307507,0.01306342,1e-12,0.000137076,1e-12,0.0008912736,0.001010952,0.001415152,0.002286121,0.01746876,0.0004076484,0.006970729,0.0005714286,0.0005407132,0.00751265,0.002453783,0.00028691,0.004953661,0.007793084,1e-12,0.00163816,1.794192e-05,0.007403417,0.0001505781];
const BASES = [-2.039922,-2.060209,-2.122346,-2.157455,-2.341279,-2.307719,-2.069054,-2.080323];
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

function gameFeats(g: any, dslope: number): Record<string, number> {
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
  const capP = Math.trunc(Math.min(30, Math.max(3, 4 + 9 * persist)));
  const s_req30 = reqSlope(vis, lvl, 30), s_req14 = reqSlope(vis, lvl, 14);
  const margin_r = s_recent - s_req30, margin_f = s_full - s_req30, margin14 = s_recent - s_req14;
  const D_req = reqD(vis, lvl, s_recent), D_req_f = reqD(vis, lvl, s_full);
  const seg_lvl = nz ? mean(segD) : 0;
  const shrink = nz / (nz + 5);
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
  const f: Record<string, number> = {
    log_visits: Math.log1p(vis), log_lvl: Math.log1p(lvl), log_lvl7: Math.log1p(lvl7),
    log_last: Math.log1p(d[n - 1]), log_sum14: Math.log1p(sum14),
    ts, ts5, ols7, ols5, ts_nz, ols_nz,
    decay: ts7 - tsf7, decay5: ts5 - tsf7, ts_adj: s_full, ts5_adj: capS(ts5s - dslope),
    ts5s, ols7s,
    peak_recency: n - 1 - am, drop_from_peak: lg[n - 1] - lg[am],
    seg_last_first: nz >= 1 ? lg[n - 1] - lg[fnz] : 0,
    seg_slope3: nz >= 3 ? (lg[n - 1] - lg[n - 3]) / 2 : 0,
    seg_last_vs_mean: nz >= 1 ? lg[n - 1] - mean(seg) : 0,
    seg_posfrac: segPosfrac,
    sustain_slope: nz >= 3 ? Math.min(ts7s, ts_nz) : ts7s,
    slope_x_posfrac: ts7s * segPosfrac,
    resid_std: resid,
    slope_t: ols_nz * Math.sqrt(Math.max(nz, 1)) / (resid + 0.05),
    slope_x_nz: ts7s * Math.log1p(nz),
    flat_proj: Math.log((vis + 30 * lvl7) / 100000),
    flat_proj3: Math.log((vis + 30 * lvl) / 100000),
    lp_evidence: lp(vis, lvl, s_recent, capEv),
    lp_evidence_f: lp(vis, lvl, s_full, capEv),
    log_days_to: s_recent > 0.01 ? Math.log(Math.max(1, Math.log(Math.max(need, 1) / Math.max(lvl, 1) + 1) / s_recent)) : 4,
    log_seg_lvl: Math.log1p(seg_lvl),
    seg_last_ratio: seg_lvl > 0 ? d[n - 1] / seg_lvl : 0,
    D_req_f, persist_x_Dreq: persist * 3 - D_req, age_x_Dreq: D_req - 0.1 * age,
    lp_shrunk14: lp(vis, lvl, capS(ts7s * shrink - dslope), 14),
    lp_shrunk7: lp(vis, lvl, capS(ts7s * shrink - dslope), 7),
    seg_lp14: lp(vis, seg_lvl, capS(ts_nz - dslope), 14),
    seg_flat: Math.log((vis + 30 * seg_lvl) / 100000),
    run_x_slope: run_len * ts7s,
    sustained_slope: sustained, sustained_adj,
    lp_sustained14: lp(vis, lvl, sustained_adj, 14),
    log_lvl_adj: Math.log1p(lvl_adj),
    lp_adj14: lp(vis, lvl_adj, s_recent, 14),
    lp_adj7: lp(vis, lvl_adj, s_recent, 7),
    D_req_sust: reqD(vis, lvl_adj, sustained_adj),
    spike_recent: n >= 7 ? Math.log1p(last3) - Math.log1p(mean(d.slice(-7, -3))) : 0,
    flat_adj: Math.log((vis + 30 * lvl_adj) / 100000),
    r_last3mid3: Math.log1p(last3) - Math.log1p(mid3),
    r_73: Math.log1p(last3) - Math.log1p(mean(d.slice(0, 3))),
    r_77: Math.log1p(lvl7) - Math.log1p(mean(d.slice(0, 7))),
    favshare, log_fav: Math.log1p(fav), sess, log_age: Math.log1p(age),
    log_req_ratio: Math.log((lvl + 1) / (reqDaily + 1)),
    log_req7: Math.log((lvl7 + 1) / (reqDaily + 1)),
    lp_f7: lp(vis, lvl, s_full, 7), lp_r14: lp(vis, lvl, s_recent, 14),
    lp_f14: lp(vis, lvl, s_full, 14), lp_f30: lp(vis, lvl, s_full, 30),
    lp_persist: lp(vis, lvl, s_recent, capP),
    s_req30, margin_r, margin_f, margin14,
    crux: margin_r * (0.5 + persist), crux14: margin14 * (0.5 + persist),
    spike: Math.log1p(mx) - Math.log1p(med),
    last_vs_max: mx > 0 ? d[n - 1] / mx : 0,
    cv: Math.sqrt(mean(d.map((x) => (x - dmean) ** 2))) / (dmean + 1),
    posfrac7,
    min_wslope: Math.min(...wsl), max_wslope: Math.max(...wsl),
    ts7_x_fav: ts7 * favshare * 10, ts7_x_sess: ts7 * sess / 10,
    fav_x_sess: favshare * sess, persist,
    headroom: Math.log(25000 / Math.max(vis, 1)),
    log_lvl_age: Math.log1p(lvl) - Math.log1p(age),
    growth_since_release: nz >= 2 ? (lg[n - 1] - lg[fnz]) / Math.max(n - 1 - fnz, 1) : 0,
    young_x_persist: young14 * persist,
    dslope,
  };
  return f;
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
  const picked: number[] = [];
  const inTop = new Uint8Array(10);
  for (let s = 0; s < NS; s++) {
    const kind = kinds[draw(kp)];
    if (kind === "empty") { ev[0] += 5; continue; }
    const [cs, cp] = COUNTS[kind];
    const c = Math.min(cs[draw(cp)], n);
    let rem = 0;
    for (let i = 0; i < n; i++) rem += probs[i];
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
    const f = gameFeats(g, dst.dslope);
    const x = NAMES.map((nm) => f[nm] ?? 0);
    return { id: g.id as string, p: probOf(x) };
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
