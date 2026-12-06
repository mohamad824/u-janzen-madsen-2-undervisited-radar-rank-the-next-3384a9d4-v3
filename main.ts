// Undervisited Radar v3c: GBDT ensemble over 79 growth features, drift-kind
// posterior, and an expected-score pick-count policy (PPSWOR simulation).
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

//__CONSTANTS__
const BLOB = "AAAA";
const BASES = [0, 0, 0, 0, 0];
const LSCALE = 0.01;
const NTREES = 26;
const PA = 1.0, PB = 0.0, MULT = 2.4;
const PM = [[0, 0, 0.5], [0, 0, 0.5], [0, 0, 0.5], [0, 0, 0.5]];
const PV = [[0.001, 0.01, 0.05], [0.001, 0.01, 0.05], [0.001, 0.01, 0.05], [0.001, 0.01, 0.05]];
//__END_CONSTANTS__

function dirFrom(names, fallback) {
  for (const n of names) {
    const v = process.env[n];
    if (v && isAbsolute(v)) return v;
  }
  return fallback;
}
const inDir = dirFrom(["MAKEFUN_INPUT_DIR", "INPUT_DIR"], "/input");
const outDir = dirFrom(["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR"], "/output");

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const sigmoid = (z) => 1 / (1 + Math.exp(-clamp(z, -30, 30)));
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

function median(a) {
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function theilSen(y, x) {
  const n = y.length;
  if (n < 2) return 0;
  const sl = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) sl.push((y[j] - y[i]) / (x[j] - x[i]));
  return median(sl);
}
function ols(y, x) {
  const n = y.length;
  if (n < 2) return [0, n ? y[0] : 0];
  const mx = mean(x), my = mean(y);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (x[i] - mx) * (y[i] - my); den += (x[i] - mx) ** 2; }
  const b = den > 0 ? num / den : 0;
  return [b, my - b * mx];
}

// Normalize a game's daily series to exactly 14 counts (pad left with zeros).
function daily14(g) {
  const raw = Array.isArray(g.daily_visits) ? g.daily_visits : [];
  const d = raw.slice(-14).map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  while (d.length < 14) d.unshift(0);
  return d;
}

// Drift stats from established games (visits >= 25000): mean Theil-Sen slope of
// log daily visits, mean log ratio of last week to first week, fraction rising.
function driftStats(games) {
  let n = 0, ss = 0, sl = 0, su = 0;
  for (const g of games) {
    if (!(g.visits >= 25000)) continue;
    const d = daily14(g);
    const y = d.map((v) => Math.log(v + 1));
    const x = y.map((_, i) => i);
    const s = theilSen(y, x);
    ss += s;
    sl += Math.log((mean(d.slice(7)) + 1) / (mean(d.slice(0, 7)) + 1));
    su += s > 0 ? 1 : 0;
    n++;
  }
  if (!n) return { n: 0, stats: [0, 0, 0.5], drift: 0 };
  return { n, stats: [ss / n, sl / n, su / n], drift: ss / n };
}

function kindPosterior(stats, nEst) {
  const prior = [6, 3, 6, 2].map((v) => v / 17); // quiet, normal, viral, empty
  if (nEst < 20) return prior;
  const ll = PM.map((pm, k) => {
    let s = Math.log(prior[k]);
    for (let j = 0; j < 3; j++) {
      const v = PV[k][j];
      s += -0.5 * (Math.log(2 * Math.PI * v) + ((stats[j] - pm[j]) ** 2) / v);
    }
    return s;
  });
  const mx = Math.max(...ll);
  const ex = ll.map((v) => Math.exp(v - mx));
  const tot = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / tot);
}

function lpProj(V, base, slope, h) {
  const s = clamp(slope, -0.35, 0.6);
  let sum = 0;
  for (let t = 1; t <= h; t++) sum += Math.exp(s * t);
  return Math.log((V + base * sum) / 100000);
}
function flatProj(V, base, h) {
  return Math.log((V + base * h) / 100000);
}
function reqSlope(V, base) {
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
function features(g, drift) {
  const d = daily14(g);
  const V = g.visits || 0, F = g.favorites || 0;
  const S = g.avg_session_min || 0, A = Math.max(g.days_since_release || 1, 1);
  const y = d.map((v) => Math.log(v + 1));
  const x14 = y.map((_, i) => i);
  const x7 = [7, 8, 9, 10, 11, 12, 13], x5 = [9, 10, 11, 12, 13], xf = [0, 1, 2, 3, 4, 5, 6];
  let segStart = d.findIndex((v) => v > 0);
  if (segStart < 0) segStart = 13;
  const seg = d.slice(segStart), segy = y.slice(segStart);
  const segx = seg.map((_, i) => segStart + i);
  const seglen = seg.length;
  const m3 = mean(d.slice(11)), m7 = mean(d.slice(7)), m2 = mean(d.slice(12));
  const mall = mean(d), segm = mean(seg);
  const seglast3 = mean(seg.slice(-3)), segfirst3 = mean(seg.slice(0, 3));
  const ts = theilSen(y, x14), ts7 = theilSen(y.slice(7), x7), ts5 = theilSen(y.slice(9), x5);
  const tsf7 = theilSen(y.slice(0, 7), xf);
  const ols7 = ols(y.slice(7), x7)[0], ols5 = ols(y.slice(9), x5)[0];
  const ts_nz = theilSen(segy, segx);
  const [ols_nz, segInt] = ols(segy, segx);
  const shrink = Math.min(1, seglen / 7);
  let peak = 0;
  for (let i = 1; i < 14; i++) if (d[i] > d[peak]) peak = i;
  const segLast7y = segy.slice(-7), segLast7x = segx.slice(-7);
  const seg_slope3 = theilSen(segLast7y, segLast7x);
  let segPos = 0;
  for (let i = 1; i < seglen; i++) if (seg[i] > seg[i - 1]) segPos++;
  const seg_posfrac = seglen > 1 ? segPos / (seglen - 1) : 0;
  const ma3 = [];
  for (let i = 0; i <= 11; i++) ma3.push((y[i] + y[i + 1] + y[i + 2]) / 3);
  const sustain_slope = theilSen(ma3, ma3.map((_, i) => i));
  let resid_std = 0;
  if (seglen >= 2) {
    let ss = 0;
    for (let i = 0; i < seglen; i++) ss += (segy[i] - (segInt + ols_nz * segx[i])) ** 2;
    resid_std = Math.sqrt(ss / seglen);
  }
  const slope_t = clamp(ols_nz / ((resid_std + 0.05) / Math.sqrt(Math.max(seglen, 1))), -10, 10);
  const lp_evidence = lpProj(V, m3, ts7, 30);
  const need = 100000 - V;
  const sAdj = clamp(ts7, -0.35, 0.6);
  let days;
  if (m3 <= 0.01) days = 1000;
  else if (sAdj <= 0.002) days = need / m3;
  else days = Math.log(1 + (need * sAdj) / m3) / sAdj;
  const log_days_to = Math.log(clamp(days, 0, 1000) + 1);
  const D_req_f = reqSlope(V, m3);
  let posAll = 0;
  for (let i = 1; i < 14; i++) if (d[i] > d[i - 1]) posAll++;
  const persist = posAll / 13;
  const la = Math.log(A);
  let run_len = 0;
  for (let i = 13; i > 0 && d[i] >= d[i - 1]; i--) run_len++;
  const med3 = median(d.slice(11));
  const flat3 = flatProj(V, m3, 30);
  let pos7 = 0;
  for (let i = 8; i < 14; i++) if (d[i] > d[i - 1]) pos7++;
  const wslopes = [];
  for (let s0 = 0; s0 <= 9; s0++)
    wslopes.push(ols(y.slice(s0, s0 + 5), [s0, s0 + 1, s0 + 2, s0 + 3, s0 + 4])[0]);
  const sd = Math.sqrt(mean(d.map((v) => (v - mall) ** 2)));
  const dmax = Math.max(...d);
  const young = 1 / (1 + A / 14);
  const favshare = F / Math.max(V, 1);
  const log_lvl7 = Math.log(m7 + 1);
  const seg_last_first = Math.log((seglast3 + 1) / (segfirst3 + 1));
  return [
    Math.log(V + 1), Math.log(mall + 1), log_lvl7, Math.log(d[13] + 1),
    Math.log(d.reduce((a, b) => a + b, 0) + 1),
    ts, ts7, ts5, tsf7, ols7, ols5, ts_nz, ols_nz,
    ts5 - ts7, ols5 - ols7, ts - drift, ts5 - drift, ts5 * shrink, ols7 * shrink,
    13 - peak, Math.log((d[peak] + 1) / (d[13] + 1)),
    seg_last_first, seg_slope3, seg_posfrac, sustain_slope, ts7 * seg_posfrac,
    resid_std, slope_t,
    flatProj(V, m7, 30), flat3, lp_evidence, lpProj(V, m3, ts5, 30),
    log_days_to, Math.log(segm + 1), Math.log((seglast3 + 1) / (segm + 1)),
    D_req_f, persist * -D_req_f, la * D_req_f,
    lpProj(V, seglast3, ts_nz, 14), flatProj(V, segm, 30), run_len,
    sustain_slope - drift, lpProj(V, m3, sustain_slope, 14),
    log_lvl7 - drift * 7, lpProj(V, m3, ts - drift, 14), reqSlope(V, med3),
    Math.log((Math.max(...d.slice(11)) + 1) / (mean(d.slice(7, 11)) + 1)),
    flat3 - drift * 15,
    Math.log((m3 + 1) / (mean(d.slice(5, 8)) + 1)),
    Math.log((m7 + 1) / (mean(d.slice(0, 3)) + 1)),
    Math.log((m7 + 1) / (mean(d.slice(0, 7)) + 1)),
    favshare, Math.log(F + 1), S, la,
    Math.log(need / Math.max(30 * m3, 1)), Math.log(need / Math.max(30 * m7, 1)),
    lpProj(V, m3, ts5, 7), lpProj(V, m3, ts5, 14), lpProj(V, m3, ts5, 30),
    reqSlope(V, m7), flatProj(V, m2, 30),
    ts5 * log_lvl7, ts_nz * Math.log(segm + 1),
    Math.log((dmax + 1) / (mall + 1)), d[13] / (dmax + 1), sd / (mall + 1),
    pos7 / 6, Math.min(...wslopes), Math.max(...wslopes),
    ts7 * S, favshare * S, persist,
    clamp(Math.log(25000 / Math.max(V, 1)), -3, 7),
    (log_lvl7 * la) / 10, seg_last_first / Math.max(seglen, 1),
    young * persist, young * lp_evidence, ts5 - tsf7,
  ];
}

// Blob layout: 79 float16 (offset, scale) pairs, then a bit stream of trees
// (5 folds x NTREES). Node: 1 bit leaf flag; leaf = 9-bit signed value;
// internal = 7-bit feature, 8-bit threshold (preorder).
function f16(u) {
  const sign = u & 0x8000 ? -1 : 1;
  const exp = (u >> 10) & 0x1f, frac = u & 0x3ff;
  if (exp === 0) return sign * (frac / 1024) * 2 ** -14;
  if (exp === 31) return frac ? NaN : sign * Infinity;
  return sign * (1 + frac / 1024) * 2 ** (exp - 15);
}
let OFF = null, SCL = null, TREES = null;
function decodeModel() {
  const buf = Buffer.from(BLOB, "base64");
  OFF = []; SCL = [];
  for (let j = 0; j < 79; j++) {
    OFF.push(f16(buf.readUInt16LE(j * 4)));
    SCL.push(f16(buf.readUInt16LE(j * 4 + 2)));
  }
  let bitPos = 79 * 4 * 8;
  const readBits = (n) => {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const byte = buf[bitPos >> 3];
      v = (v << 1) | ((byte >> (7 - (bitPos & 7))) & 1);
      bitPos++;
    }
    return v;
  };
  const readTree = () => {
    const feat = [], thr = [], val = [], left = [], right = [];
    const build = () => {
      const idx = feat.length;
      feat.push(0); thr.push(0); val.push(NaN); left.push(-1); right.push(-1);
      if (readBits(1)) {
        let q = readBits(9);
        if (q >= 256) q -= 512;
        val[idx] = q * LSCALE;
      } else {
        feat[idx] = readBits(7);
        thr[idx] = readBits(8);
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
function predict(feat) {
  const q = feat.map((v, j) => clamp(Math.round((v - OFF[j]) / SCL[j]), 0, 255));
  let pSum = 0;
  for (let f = 0; f < 5; f++) {
    let F = BASES[f];
    for (const tr of TREES[f]) {
      let node = 0;
      while (Number.isNaN(tr.val[node]))
        node = q[tr.feat[node]] <= tr.thr[node] ? tr.left[node] : tr.right[node];
      F += tr.val[node];
    }
    pSum += sigmoid(F);
  }
  const p = clamp(pSum / 5, 1e-6, 1 - 1e-6);
  const logit = Math.log(p / (1 - p));
  return sigmoid(MULT * (PA * logit + PB));
}

// Expected DCG score of each pick count k under PPSWOR breakout simulations
// (Fenwick weighted sampling without replacement, seeded).
function expectedScores(probs) {
  const n = probs.length;
  const K = Math.min(10, n);
  const W = [], PW = [];
  for (let i = 1; i <= 10; i++) {
    W.push(1 / Math.log2(i + 1));
    PW.push(W[i - 1] + (i > 1 ? PW[i - 2] : 0));
  }
  const mu = probs.reduce((a, b) => a + b, 0);
  const va = probs.reduce((a, p) => a + p * (1 - p), 0);
  const sd = Math.sqrt(va);
  const NS = 12000;
  const rng = mulberry32(12345);
  const gauss = () => {
    const u1 = Math.max(rng(), 1e-12), u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  const ev = new Array(K + 1).fill(0);
  const bit = new Float64Array(n + 1);
  const weights = Float64Array.from(probs);
  for (let sim = 0; sim < NS; sim++) {
    let m = clamp(Math.round(mu + gauss() * sd), 0, n);
    bit.fill(0);
    for (let i = 0; i < n; i++) bit[i + 1] = weights[i];
    for (let i = 1; i <= n; i++) { const j = i + (i & -i); if (j <= n) bit[j] += bit[i]; }
    let total = mu;
    const hit = new Uint8Array(K);
    for (let draw = 0; draw < m; draw++) {
      if (total <= 0) break;
      let r = rng() * total;
      let idx = 0, step = 1;
      while (step * 2 <= n) step *= 2;
      for (let s = step; s > 0; s >>= 1) {
        const nxt = idx + s;
        if (nxt <= n && bit[nxt] <= r) { r -= bit[nxt]; idx = nxt; }
      }
      const pick = idx; // 0-based game index = idx (bit index idx+1)
      if (pick < K) hit[pick] = 1;
      total -= weights[pick];
      for (let i = pick + 1; i <= n; i += i & -i) bit[i] -= weights[pick];
    }
    let num = 0;
    for (let k = 0; k <= K; k++) {
      if (k > 0 && hit[k - 1]) num += W[k - 1];
      if (m === 0) ev[k] += k === 0 ? 1 : 0;
      else ev[k] += num / PW[Math.max(k, Math.min(m, 10)) - 1];
    }
  }
  return ev.map((v) => v / NS);
}

function chooseK(probs, post) {
  const n = probs.length;
  if (!n) return 0;
  if (post[3] >= 0.5) return 0;
  const ev = expectedScores(probs);
  const maxEv = Math.max(...ev);
  if (post[0] >= 0.5) {
    for (let k = 2; k <= ev.length - 1; k++) if (ev[k] >= maxEv - 0.4) return k;
    return Math.min(2, n);
  }
  let k = 0;
  for (let i = 0; i < ev.length; i++) if (ev[i] >= maxEv - 0.1) k = i;
  return k;
}

function solve(snap) {
  const games = Array.isArray(snap.games) ? snap.games : [];
  const { n, stats, drift } = driftStats(games);
  const post = kindPosterior(stats, n);
  const elig = games.filter((g) => g && typeof g.id === "string" && g.visits < 25000);
  const scored = elig.map((g) => ({ id: g.id, p: predict(features(g, drift)) }));
  scored.sort((a, b) => b.p - a.p || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const probs = scored.map((s) => s.p);
  const k = chooseK(probs, post);
  return scored.slice(0, k).map((s) => s.id);
}

function main() {
  mkdirSync(outDir, { recursive: true });
  decodeModel();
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
