// Undervisited Radar v3: hard-negative GBDT ensemble + drift-posterior EV pick policy.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

const NAMES = "log_visits log_lvl log_lvl7 log_last log_sum14 ts ts5 ols7 ols5 ts_nz ols_nz decay decay5 ts_adj ts5_adj ts5s ols7s peak_recency drop_from_peak seg_last_first seg_slope3 seg_last_vs_mean seg_posfrac sustain_slope slope_x_posfrac resid_std slope_t slope_x_nz flat_proj flat_proj3 lp_evidence lp_evidence_f log_days_to log_seg_lvl seg_last_ratio D_req_f persist_x_Dreq age_x_Dreq lp_shrunk14 lp_shrunk7 seg_lp14 seg_flat run_x_slope sustained_slope sustained_adj lp_sustained14 log_lvl_adj lp_adj14 lp_adj7 D_req_sust spike_recent flat_adj r_last3mid3 r_73 r_77 favshare log_fav sess log_age log_req_ratio log_req7 lp_f7 lp_r14 lp_f14 lp_f30 lp_persist s_req30 margin_r margin_f margin14 crux crux14 spike last_vs_max cv posfrac7 min_wslope max_wslope ts7_x_fav ts7_x_sess fav_x_sess persist headroom log_lvl_age growth_since_release young_x_persist dslope".split(" ");
const OFF = [7.343811937,6.222603278,4.805867976,6.197102091,6.811960149,0.02558516164,0.05494508323,1.159906362,0.7073647349,0.04412219535,-0.01157633085,0.59421132,0.03077685572,0.009067032205,0.0008814717246,-0.06026329052,0.01375162249,6,-0.4054918649,-0.1502927386,0.07537018149,0.2435300977,0.7637362637,-0.002253568437,0.0725196443,0.1864290435,0.3008513604,-0.07938701464,-2.741364091,-1.905890202,-1.603902769,0.5711070142,5.271476742,5.30870854,1.254327401,31,-23.52209374,27.2,-1.672165167,-2.954016017,-1.520600931,-2.178752738,0.9992373849,0.02813895921,-0.01210310111,-1.069771874,5.358843642,-2.601320526,-2.199290619,22.08767622,2.38259126,-1.657184494,-0.01734427161,0.201648298,0.5348193033,0.05223478421,4.182486989,18.55,2.721208855,-2.556165957,-3.728650092,-0.5373914147,-0.2281560114,-1.028857348,-0.8586351924,0.05471912584,0.1123897475,-0.1551722046,-0.09808909673,-0.2110090788,-0.5312256744,-0.8329163582,4.250642927,0.6898404698,1.044216718,0.7380952381,-0.06758914713,1.048093781,0.3000487577,0.08371984765,0.7352137434,1.92255678,2.01480616,2.076140449,0.0250337485,2.024269276,0.00759419135];
const SCL = [3.224714166e-05,0.005836334681,0.002693449325,0.009149214576,0.00111562256,1e-12,0.0004395606659,1e-12,0.006015857181,0.0004909633057,1.454313697e-05,0.004894088298,0.0004563649521,2.121308951e-06,1e-12,1e-12,0.0001737686312,1e-12,0.0008636442505,0.0001340907682,0.001467732046,1e-12,0.0009230769231,1.802854749e-05,0.0007431422803,0.000380835679,0.005881768655,1e-12,0.00363616736,0.006018468982,0.009339238801,0.002897305776,0.001073157967,0.007654607938,1e-12,1e-12,0.01624285587,0.0192,1e-12,1e-12,0.009143193736,0.008029986265,1e-12,1.220930118e-05,8.958820461e-05,0.0008680989651,1e-12,0.0009977494801,0.009613879749,0.07129859024,0.02014672841,0.005685112407,0.0007790958343,0.000682130517,0.005042959404,0.0001974520941,0.00990438408,0.0132,0.01298077253,8.66225928e-05,0.001076025871,1e-12,1e-12,0.01307507264,0.01306342333,1e-12,0.0001370760442,1e-12,0.0008912735934,0.00101095184,0.001415151504,0.002286120836,0.01746875718,0.0004076483512,0.006970729263,0.0005714285714,0.000540713177,0.007512649858,0.002453783155,0.000286909962,0.004953661095,0.007793083889,1e-12,0.001638159553,1.794191914e-05,0.007403416637,0.0001505781269];
const BASES = [-2.039921583,-2.060209259,-2.122346384,-2.15745479,-2.341279421,-2.307718672,-2.069053746,-2.080323019];
const LS = 0.008513989599, TPF = 16;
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
  return 1 / (1 + Math.exp(-2.4 * (1.4942446205358677 * z - 0.09607630245025339)));
}

// EV pick policy
const W = [1, 0.6309297535714575, 0.5, 0.43067655807339306, 0.38685280723454163, 0.3562071871080222, 0.3333333333333333, 0.3154648767857287, 0.3010299956639812, 0.2890648263178879];
const CUM = [0, 1, 1.6309297535714575, 2.1309297535714575, 2.5616063116448506, 2.948459118879392, 3.304666305987414, 3.638 - 0.0, 3.9534648767857287, 4.25449487244971, 4.543559698767598];
CUM[7] = 3.6379996393207475;
const COUNTS: Record<string, [number[], number[]]> = {
  quiet: [[2, 3, 4], [0.5, 0.3333333333333333, 0.16666666666666666]],
  normal: [[4, 5, 6, 7, 8], [0.25, 0.25, 0.125, 0.25, 0.125]],
  viral: [[11, 12, 13, 14, 15, 16, 17, 18], [0.09090909090909091, 0.09090909090909091, 0.09090909090909091, 0.18181818181818182, 0.18181818181818182, 0.18181818181818182, 0.09090909090909091, 0.09090909090909091]],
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
  const kinds = ["quiet", "normal", "viral", "empty"];
  const kp = kinds.map((k) => post[k] ?? 0);
  const rng = mulberry32(12345);
  const NS = 12000, n = probs.length;
  const ev = new Float64Array(11);
  const keys = new Float64Array(n);
  const draw = (ps: number[]) => {
    const u = rng(); let acc = 0;
    for (let i = 0; i < ps.length; i++) { acc += ps[i]; if (u < acc) return i; }
    return ps.length - 1;
  };
  for (let s = 0; s < NS; s++) {
    const kind = kinds[draw(kp)];
    if (kind === "empty") { ev[0] += 5; continue; }
    const [cs, cp] = COUNTS[kind];
    const c = cs[draw(cp)];
    for (let i = 0; i < n; i++) keys[i] = -Math.log(Math.max(rng(), 1e-12)) / Math.max(probs[i], 1e-12);
    const top = Math.min(10, n);
    let dcg = 0;
    for (let k = 1; k <= 10; k++) {
      if (k <= top) {
        const i = k - 1;
        let posI = 0;
        for (let j = 0; j < n; j++) if (keys[j] < keys[i] || (keys[j] === keys[i] && j < i)) posI++;
        if (posI < c) dcg += W[i];
      }
      const score = dcg / CUM[Math.max(k, Math.min(c, 10))];
      ev[k] += 2 * (score >= 0.2 ? 1 : 0) + 2 * (score >= 0.4 ? 1 : 0) + 2 * (score >= 0.6 ? 1 : 0);
    }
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
