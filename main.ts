// Undervisited Radar v3c: GBDT ensemble over 79 growth features, drift-kind
// posterior, expected-score pick-count policy (PPSWOR simulation).
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

//__CONSTANTS__
const BLOB =
  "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";
const BASES = [-2.8509, -2.9235, -3.1108, -3.1186, -2.8957];
const LSCALE = 0.04254705727540365;
const NTREES = 20;
const PA = 0.830426, PB = 0.240508, MULT = 5.5;
const PM = [[-0.0041, 0.0768, 0.2945], [0.0038, 0.1317, 0.5226], [0.0321, 0.3216, 0.9], [-0.0229, -0.0437, 0.1308]];
const PV = [[0.0001, 0.001111, 0.004417], [0.0001, 0.001142, 0.002], [0.0001, 0.004284, 0.002], [0.0001, 0.001, 0.002]];
//__END_CONSTANTS__

function dirOf(names, fallback) {
  for (const n of names) {
    const v = process.env[n];
    if (v && isAbsolute(v)) return v;
  }
  return fallback;
}
const inDir = dirOf(["MAKEFUN_INPUT_DIR", "INPUT_DIR"], "/input");
const outDir = dirOf(["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR"], "/output");

function rng32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const cl = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const sg = (z) => 1 / (1 + Math.exp(-cl(z, -30, 30)));
const mn = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const L = Math.log;
const LR = (a, b) => L((a + 1) / (b + 1));

function md(a) {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function tsen(y, x) {
  const n = y.length;
  if (n < 2) return 0;
  const sl = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) sl.push((y[j] - y[i]) / (x[j] - x[i]));
  return md(sl);
}
function ols(y, x) {
  const n = y.length;
  if (n < 2) return [0, n ? y[0] : 0];
  const mx = mn(x), my = mn(y);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); den += (x[i] - mx) ** 2; }
  const b = den > 0 ? num / den : 0;
  return [b, my - b * mx];
}

// Daily series normalized to 14 counts (pad left with zeros).
function d14(g) {
  const raw = Array.isArray(g.daily_visits) ? g.daily_visits : [];
  const d = raw.slice(-14).map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  while (d.length < 14) d.unshift(0);
  return d;
}

// Drift stats from established games (visits >= 25000).
function driftOf(games) {
  let n = 0, ss = 0, sl = 0, su = 0;
  for (const g of games) {
    if (!(g.visits >= 25000)) continue;
    const d = d14(g);
    const y = d.map((v) => L(v + 1));
    const s = tsen(y, y.map((_, i) => i));
    ss += s;
    sl += LR(mn(d.slice(7)), mn(d.slice(0, 7)));
    su += s > 0 ? 1 : 0;
    n++;
  }
  if (!n) return { n: 0, stats: [0, 0, 0.5], drift: 0 };
  return { n, stats: [ss / n, sl / n, su / n], drift: ss / n };
}

function postOf(stats, nEst) {
  const prior = [6, 3, 6, 2].map((v) => v / 17); // quiet, normal, viral, empty
  if (nEst < 20) return prior;
  const ll = PM.map((pm, k) => {
    let s = L(prior[k]);
    for (let j = 0; j < 3; j++) {
      const v = PV[k][j];
      s += -0.5 * (L(2 * Math.PI * v) + ((stats[j] - pm[j]) ** 2) / v);
    }
    return s;
  });
  const mx = Math.max(...ll);
  const ex = ll.map((v) => Math.exp(v - mx));
  const tot = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / tot);
}

function lpP(V, base, slope, h) {
  const s = cl(slope, -0.35, 0.6);
  let sum = 0;
  for (let t = 1; t <= h; t++) sum += Math.exp(s * t);
  return L((V + base * sum) / 100000);
}
function flP(V, base, h) {
  return L((V + base * h) / 100000);
}
function reqS(V, base) {
  if (base <= 0) return 1;
  const total = (s) => {
    let sum = 0;
    for (let t = 1; t <= 30; t++) sum += Math.exp(s * t);
    return V + base * sum;
  };
  if (total(-0.5) >= 100000) return -0.5;
  if (total(1) <= 100000) return 1;
  let lo = -0.5, hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (total(mid) < 100000) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

// The 79 model features for one game, given the snapshot drift slope.
function feats(g, drift) {
  const d = d14(g);
  const V = g.visits || 0, F = g.favorites || 0;
  const S = g.avg_session_min || 0, A = Math.max(g.days_since_release || 1, 1);
  const y = d.map((v) => L(v + 1));
  let s0 = d.findIndex((v) => v > 0);
  if (s0 < 0) s0 = 13;
  const seg = d.slice(s0), segy = y.slice(s0);
  const segx = seg.map((_, i) => s0 + i);
  const sl = seg.length;
  const m3 = mn(d.slice(11)), m7 = mn(d.slice(7));
  const mall = mn(d), segm = mn(seg);
  const sl3 = mn(seg.slice(-3)), sf3 = mn(seg.slice(0, 3));
  const geo3 = Math.exp(mn(y.slice(11))) - 1;
  const geo7 = Math.exp(mn(y.slice(7))) - 1;
  const W = (a, b) => [tsen(a, b), ols(a, b)[0]];
  const ts = tsen(y, y.map((_, i) => i));
  const [ts7, ols7] = W(segy.slice(-7), segx.slice(-7));
  const [ts5, ols5] = W(segy.slice(-5), segx.slice(-5));
  const tsf7 = tsen(segy.slice(0, 7), segx.slice(0, 7));
  const ts_nz = tsen(segy, segx);
  const [ols_nz, sInt] = ols(segy, segx);
  const wSeg = sl / (sl + 3);
  const sLp = wSeg * ts_nz + (1 - wSeg) * drift;
  const w5 = sl / (sl + 5);
  const sLpf = w5 * ts5 + (1 - w5) * drift;
  let lvl = Math.exp(sInt + ols_nz * 13) - 1;
  lvl = m3 > 0 ? cl(lvl, 0.2 * m3, 3 * m3) : Math.max(lvl, 0);
  const base = lvl > 0 ? Math.sqrt(Math.max(geo3, 0) * Math.max(lvl, 0)) : geo3;
  let peak = 0;
  for (let i = 1; i < 14; i++) if (d[i] > d[peak]) peak = i;
  const ss3 = sl >= 3 ? (segy[sl - 1] - segy[sl - 3]) / 2 : ts_nz;
  let segPos = 0, posGe = 0;
  for (let i = 1; i < sl; i++) {
    if (seg[i] > seg[i - 1]) segPos++;
    if (seg[i] >= seg[i - 1]) posGe++;
  }
  const spf = sl > 1 ? segPos / (sl - 1) : 0;
  const persist = sl > 1 ? posGe / (sl - 1) : 0;
  const sustain = (mn(y.slice(11)) - mn(y.slice(4, 7))) / 7;
  const sSust = wSeg * sustain + (1 - wSeg) * drift;
  let resid = 0;
  if (sl >= 2) {
    let ss = 0;
    for (let i = 0; i < sl; i++) ss += (segy[i] - (sInt + ols_nz * segx[i])) ** 2;
    resid = Math.sqrt(ss / sl);
  }
  const slope_t = cl(ols_nz / ((resid + 0.05) / Math.sqrt(Math.max(sl, 1))), -10, 10);
  const LP = (b, s, h) => lpP(V, b, s, h);
  const FP = (b) => flP(V, b, 30);
  const RS = (b) => reqS(V, b);
  const lpe = LP(base, sLp, 30);
  const slp14 = LP(base, sLp, 14);
  const need = 100000 - V;
  const sAdj = cl(sLp, -0.35, 0.6);
  let days;
  if (base <= 0.01) days = 1000;
  else if (sAdj <= 0.002) days = need / base;
  else days = L(1 + (need * sAdj) / base) / sAdj;
  const Dreq = RS(base);
  const la = L(A);
  let run = 0;
  for (let i = 13; i > 0 && d[i] >= d[i - 1]; i--) run++;
  let pos7 = 0;
  for (let i = 8; i < 14; i++) if (d[i] > d[i - 1]) pos7++;
  const wsl = [];
  if (sl >= 5) {
    for (let i = 0; i <= sl - 5; i++) wsl.push(ols(segy.slice(i, i + 5), segx.slice(i, i + 5))[0]);
  } else wsl.push(ols_nz);
  const sd = Math.sqrt(mn(d.map((v) => (v - mall) ** 2)));
  const dmax = Math.max(...d);
  const young = 1 / (1 + A / 14);
  const fav = F / Math.max(V, 1);
  const ll7 = L(m7 + 1);
  const slf = LR(sl3, sf3);
  const spre = sl > 3 ? mn(seg.slice(0, -3)) : segm;
  const cw = 1 + 0.25 * cl(slope_t, -4, 4);
  return [
    L(V + 1), L(mall + 1), ll7, L(d[13] + 1),
    L(d.reduce((a, b) => a + b, 0) + 1),
    ts, ts7, ts5, tsf7, ols7, ols5, ts_nz, ols_nz,
    ts5 - ts_nz, ols5 - ols_nz, ts - drift, ts5 - drift,
    (ts5 * sl) / (sl + 4), (ols7 * sl) / (sl + 4),
    13 - peak, LR(d[peak], d[13]),
    slf, ss3, spf, sustain, ts7 * spf,
    resid, slope_t,
    FP(geo7), FP(geo3), lpe, LP(base, sLpf, 30),
    L(cl(days, 0, 1000) + 1), L(segm + 1), LR(sl3, segm),
    Dreq, persist * -Dreq, la * Dreq,
    slp14, FP(segm), run,
    sustain - drift, LP(base, sSust, 14),
    L(geo7 + 1) - drift * 7, LP(base, wSeg * (ts_nz - drift), 14),
    RS(md(d.slice(10))),
    LR(Math.max(...d.slice(11)), spre),
    FP(md(d.slice(9))) - drift * 15,
    LR(m3, mn(d.slice(5, 8))),
    LR(m7, mn(d.slice(0, 3))),
    LR(m7, mn(d.slice(0, 7))),
    fav, L(F + 1), S, la,
    L(need / Math.max(30 * base, 1)), L(need / Math.max(30 * geo7, 1)),
    LP(base, sLpf, 7), LP(base, sLpf, 14), LP(base, sLpf, 30),
    RS(geo7), FP(base),
    lpe * cw, slp14 * cw,
    LR(dmax, mall), d[13] / (dmax + 1), sd / (mall + 1),
    pos7 / 6, Math.min(...wsl), Math.max(...wsl),
    ts7 * S, fav * S, persist,
    cl(L(25000 / Math.max(V, 1)), -3, 7),
    (ll7 * la) / 10, slf / Math.max(sl, 1),
    young * persist, young * lpe, ts5 - tsf7,
  ];
}

// Blob: 79 float16 (offset, scale) pairs, then bit-packed trees (5 folds x
// NTREES). Node: 1 bit leaf flag; leaf = 8-bit signed value; internal =
// 7-bit feature, 7-bit threshold (preorder).
function f16(u) {
  const sign = u & 0x8000 ? -1 : 1;
  const exp = (u >> 10) & 0x1f, frac = u & 0x3ff;
  if (exp === 0) return sign * (frac / 1024) * 2 ** -14;
  if (exp === 31) return frac ? NaN : sign * Infinity;
  return sign * (1 + frac / 1024) * 2 ** (exp - 15);
}
let OFF = null, SCL = null, TREES = null;
function decode() {
  const buf = Buffer.from(BLOB, "base64");
  OFF = []; SCL = [];
  for (let j = 0; j < 79; j++) {
    OFF.push(f16(buf.readUInt16LE(j * 4)));
    SCL.push(f16(buf.readUInt16LE(j * 4 + 2)));
  }
  let bp = 79 * 4 * 8;
  const rb = (n) => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      v = (v << 1) | ((buf[bp >> 3] >> (7 - (bp & 7))) & 1);
      bp++;
    }
    return v;
  };
  const readTree = () => {
    const feat = [], thr = [], val = [], left = [], right = [];
    const build = () => {
      const idx = feat.length;
      feat.push(0); thr.push(0); val.push(NaN); left.push(-1); right.push(-1);
      if (rb(1)) {
        let q = rb(8);
        if (q >= 128) q -= 256;
        val[idx] = q * LSCALE;
      } else {
        feat[idx] = rb(7);
        thr[idx] = rb(7);
        left[idx] = build();
        right[idx] = build();
      }
      return idx;
    };
    build();
    return { feat, thr, val, left, right };
  };
  TREES = [];
  for (let f = 0; f < 5; f++) {
    const fold = [];
    for (let t = 0; t < NTREES; t++) fold.push(readTree());
    TREES.push(fold);
  }
}
function pred(feat) {
  const q = feat.map((v, j) => cl(Math.round((v - OFF[j]) / SCL[j]), 0, 127));
  let ps = 0;
  for (let f = 0; f < 5; f++) {
    let F = BASES[f];
    for (const tr of TREES[f]) {
      let node = 0;
      while (Number.isNaN(tr.val[node]))
        node = q[tr.feat[node]] <= tr.thr[node] ? tr.left[node] : tr.right[node];
      F += tr.val[node];
    }
    ps += sg(F);
  }
  const p = cl(ps / 5, 1e-6, 1 - 1e-6);
  return sg(MULT * (PA * L(p / (1 - p)) + PB));
}

// Shift logits so probabilities sum to the kind-posterior expected breakout
// count (kind means 3 / 6 / 14.5 / 0 from the rules' ranges).
function adjP(probs, post) {
  if (post[3] >= 0.5) return probs;
  const target = post[0] * 3 + post[1] * 6 + post[2] * 14.5;
  const logit = probs.map((p) => {
    const c = cl(p, 1e-6, 1 - 1e-6);
    return L(c / (1 - c));
  });
  let lo = -4, hi = 4;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    let s = 0;
    for (const z of logit) s += sg(z + mid);
    if (s < target) lo = mid; else hi = mid;
  }
  const delta = (lo + hi) / 2;
  return logit.map((z) => sg(z + delta));
}

// Expected DCG score per pick count k under PPSWOR breakout simulations
// (Fenwick weighted sampling without replacement, seeded).
function expS(probs) {
  const n = probs.length;
  const K = Math.min(10, n);
  const W = [], PW = [];
  for (let i = 1; i <= 10; i++) {
    W.push(1 / Math.log2(i + 1));
    PW.push(W[i - 1] + (i > 1 ? PW[i - 2] : 0));
  }
  const mu = probs.reduce((a, b) => a + b, 0);
  const sd = Math.sqrt(probs.reduce((a, p) => a + p * (1 - p), 0));
  const rng = rng32(12345);
  const gauss = () => Math.sqrt(-2 * L(Math.max(rng(), 1e-12))) * Math.cos(2 * Math.PI * rng());
  const ev = new Array(K + 1).fill(0);
  const fw = new Float64Array(n + 1);
  const w = Float64Array.from(probs);
  for (let sim = 0; sim < 12000; sim++) {
    const m = cl(Math.round(mu + gauss() * sd), 0, n);
    fw.fill(0);
    for (let i = 0; i < n; i++) fw[i + 1] = w[i];
    for (let i = 1; i <= n; i++) { const j = i + (i & -i); if (j <= n) fw[j] += fw[i]; }
    let total = mu;
    const hit = new Uint8Array(K);
    for (let draw = 0; draw < m; draw++) {
      if (total <= 0) break;
      let r = rng() * total;
      let idx = 0, step = 1;
      while (step * 2 <= n) step *= 2;
      for (let s = step; s > 0; s >>= 1) {
        const nxt = idx + s;
        if (nxt <= n && fw[nxt] <= r) { r -= fw[nxt]; idx = nxt; }
      }
      if (idx < K) hit[idx] = 1;
      total -= w[idx];
      for (let i = idx + 1; i <= n; i += i & -i) fw[i] -= w[idx];
    }
    let num = 0;
    for (let k = 0; k <= K; k++) {
      if (k > 0 && hit[k - 1]) num += W[k - 1];
      if (m === 0) ev[k] += k === 0 ? 1 : 0;
      else ev[k] += num / PW[Math.max(k, Math.min(m, 10)) - 1];
    }
  }
  return ev.map((v) => v / 12000);
}

function pickK(probs, post) {
  const n = probs.length;
  if (!n) return 0;
  if (post[3] >= 0.5) return 0;
  const ev = expS(probs);
  const mx = Math.max(...ev);
  if (post[0] >= 0.5) {
    for (let k = 2; k <= ev.length - 1; k++) if (ev[k] >= mx - 0.4) return k;
    return Math.min(2, n);
  }
  let k = 0;
  for (let i = 0; i < ev.length; i++) if (ev[i] >= mx - 0.1) k = i;
  return k;
}

function solve(snap) {
  const games = Array.isArray(snap.games) ? snap.games : [];
  const { n, stats, drift } = driftOf(games);
  const post = postOf(stats, n);
  const elig = games.filter((g) => g && typeof g.id === "string" && g.visits < 25000);
  const scored = elig.map((g) => ({ id: g.id, p: pred(feats(g, drift)) }));
  scored.sort((a, b) => b.p - a.p || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const probs = adjP(scored.map((s) => s.p), post);
  const k = pickK(probs, post);
  return scored.slice(0, k).map((s) => s.id);
}

function main() {
  mkdirSync(outDir, { recursive: true });
  decode();
  let files = [];
  try { files = readdirSync(inDir).filter((f) => f.endsWith(".in")); } catch { files = []; }
  for (const f of files) {
    const id = f.slice(0, -3);
    let ranked = [];
    try {
      const snap = JSON.parse(readFileSync(join(inDir, f), "utf8").replace(/^\uFEFF/, ""));
      ranked = solve(snap);
    } catch { ranked = []; }
    try { writeFileSync(join(outDir, id + ".out"), JSON.stringify({ ranked }) + "\n"); } catch {}
  }
}
try { main(); } catch {}
