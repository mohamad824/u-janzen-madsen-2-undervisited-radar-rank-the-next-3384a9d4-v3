import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";
const L1 = Math.log1p, Lg = Math.log, Mx = Math.max, Mn = Math.min, Ms = Math.sqrt, Me = Math.exp, Ma = Math.abs, Mt = Math.trunc, Mp = Math.pow, Mi = Math.imul, Mf = Math.floor;
const OF = [7.33978,6.95215,4.8087,6.45449,6.81204,0.0255852,0.208771,0.0570651,0.0564061,1.15991,0.736215,-0.00322859,-0.011546,1.20597,0.0312404,0.010015,0.00131284,-0.0591081,0.0132511,6,-0.388855,0.195831,0.0752795,0.763736,0,0.0725196,0.186678,0.303137,-2.74136,-1.90158,-1.55759,0.558697,5.27148,5.31131,1.25433,31,-23.0669,27.2,-1.5242,-2.99765,6,0.999237,0.0296651,-0.0229491,-1.05724,5.35884,-2.60132,22.0877,2.38259,-2.36782,-0.0121319,0.20603,0.534819,0.0523293,4.4341,18.55,2.70805,-1.92522,-3.72717,-2.60638,-1.52784,-0.854346,0.112336,-0.155172,-0.0881026,-0.662306,-0.832916,6.39163,0.703456,0.176868,0.738095,-0.0675891,0.305992,0.606772,0.813809,0.735214,1.86618,2.01481,2.05878,0.0272765,2.02427,-1.6689,0.00759419];
const SC = [1e-12,1e-12,0.00271613,0.0070283,0.00111499,1e-12,1e-12,0.000422601,1e-12,1e-12,0.00569178,0.000112157,1.43005e-05,1e-12,0.000460073,9.70482e-06,3.45093e-06,1.83828e-06,0.000169764,1e-12,0.000996739,0.00290308,0.00146701,0.000923077,1e-12,0.000743142,0.000378844,0.00586348,0.00363617,0.0059787,0.00109251,0.00279803,0.00107316,0.00763683,1e-12,1e-12,0.0133309,0.0192,0.00917198,0.00147882,1e-12,1e-12,1e-12,1e-12,0.000767821,1e-12,0.000997749,0.0712986,0.0201467,1e-12,0.00083072,0.000717182,0.00504296,0.000196696,0.0115069,0.0132,0.0128755,0.00496095,0.0010879,1e-12,0.00908317,0.0130266,0.000136645,1e-12,0.000971166,0.00036651,0.00228612,0.000340832,0.000526198,3.19403e-05,0.000571429,0.000540713,0.00157584,1e-12,0.0056752,0.00495366,0.00726961,1e-12,0.00149929,1e-12,0.00740342,1e-12,0.000150578];
const BA = [-2.03992,-2.06021,-2.13516,-2.34128,-2.30772,-2.08258];
const LS = 0.00851399, TP = 16;
const BL = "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";
const MN = (a) => a.reduce((s, x) => s + x, 0) / a.length;
function MD(a) {
const s = Float64Array.from(a).sort(), n = s.length;
return n === 0 ? 0 : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
function TS(y) {
const m = y.length, sl = new Float64Array(m * (m - 1) / 2);
let c = 0;
for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) sl[c++] = (y[j] - y[i]) / (j - i);
if (!c) return 0;
sl.sort();
return c % 2 ? sl[(c - 1) / 2] : (sl[c / 2 - 1] + sl[c / 2]) / 2;
}
function OL(y) {
const n = y.length; if (n < 2) return 0;
const xm = (n - 1) / 2, ym = MN(y); let num = 0, den = 0;
for (let i = 0; i < n; i++) { num += (i - xm) * (y[i] - ym); den += (i - xm) * (i - xm); }
return den > 0 ? num / den : 0;
}
const PJ = (vis, lvl, s, cap) => {
if (Ma(s) < 1e-9) return vis + 30 * lvl;
const e = Me(s), ec = Mp(e, cap);
return vis + lvl * (e * (ec - 1) / (e - 1) + (30 - cap) * ec);
};
function RS(vis, lvl, cap) {
let lo = -0.5, hi = 1.0;
for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (PJ(vis, lvl, m, cap) < 100000) lo = m; else hi = m; }
return (lo + hi) / 2;
}
function RD(vis, lvl, s) {
if (PJ(vis, lvl, s, 30) < 100000) return 31;
if (PJ(vis, lvl, s, 0) >= 100000) return 0;
let lo = 0, hi = 30;
for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (PJ(vis, lvl, s, m) < 100000) lo = m; else hi = m; }
return (lo + hi) / 2;
}
const CS = (s) => Mx(-0.35, Mn(0.5, s));
const lp = (vis, lvl, s, cap) => Lg(PJ(vis, lvl, s, cap) / 100000);
function GF(g, ds) {
const d = g.daily_visits, n = d.length;
const lg = d.map((x) => L1(x));
const vis = g.visits, fav = g.favorites, sess = g.avg_session_min, age = g.days_since_release;
const fs = vis > 0 ? fav / vis : 0;
const lvl = MN(d.slice(-3)), l7 = MN(d.slice(-7)), l5 = MN(d.slice(-5));
const t0 = TS(lg), t7 = TS(lg.slice(-7)), t5 = TS(lg.slice(-5)), tf7 = TS(lg.slice(0, 7));
const o7 = OL(lg.slice(-7)), o5 = OL(lg.slice(-5));
let fz = d.findIndex((x) => x > 0); if (fz < 0) fz = n;
const nz = d.filter((x) => x > 0).length;
const sg = lg.slice(fz), gD = d.slice(fz);
const tnz = sg.length >= 2 ? TS(sg) : 0;
const onz = sg.length >= 2 ? OL(sg) : 0;
const g7 = sg.slice(-7), g5 = sg.slice(-5);
const t7s = g7.length >= 2 ? TS(g7) : 0;
const t5s = g5.length >= 2 ? TS(g5) : 0;
const o7s = g7.length >= 2 ? OL(g7) : 0;
const sr = CS(t7s - ds);
const sf = nz < 14 ? CS(tnz - ds) : CS(t0 - ds);
const ne = Mx(100000 - vis, 1), rq = ne / 30;
const mx = Mx(...d), med = MD(d);
const l3 = lvl, m3 = MN(d.slice(-6, -3));
const pe = fs * 10 + sess / 10;
const s30 = RS(vis, lvl, 30), s14r = RS(vis, lvl, 14);
const mr = sr - s30, mf = sf - s30, m14 = sr - s14r;
const Dr = RD(vis, lvl, sr), Df = RD(vis, lvl, sf);
const slv = nz ? MN(gD) : 0;
const ce = Mt(Mn(30, Mx(2, 2 * nz)));
const am = d.indexOf(mx);
let spf = 0.5;
if (nz >= 3) {
let c = 0, tt2 = 0;
for (let i = 0; i < sg.length; i++) for (let j = i + 1; j < sg.length; j++) { tt2++; if (sg[j] - sg[i] > 0) c++; }
spf = tt2 ? c / tt2 : 0.5;
}
let pf7 = 0;
{ const y = lg.slice(-7); let c = 0, tt2 = 0;
for (let i = 0; i < y.length; i++) for (let j = i + 1; j < y.length; j++) { tt2++; if (y[j] - y[i] > 0) c++; }
pf7 = tt2 ? c / tt2 : 0; }
const wsl = [];
for (let k = 0; k < n - 4; k++) wsl.push((-2 * lg[k] - lg[k + 1] + lg[k + 3] + 2 * lg[k + 4]) / 10);
let re = 0.5;
if (nz >= 3) {
const xm = (sg.length - 1) / 2, ym = MN(sg);
re = Ms(MN(sg.map((v, i) => (v - (ym + onz * (i - xm))) ** 2)));
}
let rl = 0;
if (nz >= 2) {
let sy = 0, siy = 0, si = 0, sii = 0;
const m = sg.length;
for (let L = 1; L <= m; L++) {
const i = m - L, y = sg[i];
sy += y; siy += i * y; si += i; sii += i * i;
if (L >= 2 && (L * siy - si * sy) / (L * sii - si * si) > 0.04) rl = L;
}
}
let su = t7s;
if (nz >= 6) su = Mn(OL(sg.slice(0, Mx(3, Mf(sg.length / 2)))), OL(sg.slice(-7)));
const sa = CS(su - ds);
const la = Mn(lvl, l7 * 1.25 + 1);
const y14 = age < 14 ? 1 : 0;
const s14 = d.reduce((s, x) => s + x, 0);
const dm = MN(d);
return [
L1(vis),
L1(lvl),
L1(l7),
L1(d[n - 1]),
L1(s14),
t0,
t7,
t5,
tf7,
o7,
o5,
tnz,
onz,
t7 - tf7,
t5 - tf7,
sf,
CS(t5s - ds),
t5s,
o7s,
n - 1 - am,
lg[n - 1] - lg[am],
nz >= 1 ? lg[n - 1] - lg[fz] : 0,
nz >= 3 ? (lg[n - 1] - lg[n - 3]) / 2 : 0,
spf,
nz >= 3 ? Mn(t7s, tnz) : t7s,
t7s * spf,
re,
onz * Ms(Mx(nz, 1)) / (re + 0.05),
Lg((vis + 30 * l7) / 100000),
Lg((vis + 30 * lvl) / 100000),
lp(vis, lvl, sr, ce),
lp(vis, lvl, sf, ce),
sr > 0.01 ? Lg(Mx(1, Lg(Mx(ne, 1) / Mx(lvl, 1) + 1) / sr)) : 4,
L1(slv),
slv > 0 ? d[n - 1] / slv : 0,
Df,
pe * 3 - Dr,
Dr - 0.1 * age,
lp(vis, slv, CS(tnz - ds), 14),
Lg((vis + 30 * slv) / 100000),
rl,
rl * t7s,
su,
sa,
lp(vis, lvl, sa, 14),
L1(la),
lp(vis, la, sr, 14),
RD(vis, la, sa),
n >= 7 ? L1(l3) - L1(MN(d.slice(-7, -3))) : 0,
Lg((vis + 30 * la) / 100000),
L1(l3) - L1(m3),
L1(l3) - L1(MN(d.slice(0, 3))),
L1(l7) - L1(MN(d.slice(0, 7))),
fs,
L1(fav),
sess,
L1(age),
Lg((lvl + 1) / (rq + 1)),
Lg((l7 + 1) / (rq + 1)),
lp(vis, lvl, sf, 7),
lp(vis, lvl, sf, 14),
lp(vis, lvl, sf, 30),
s30,
mr,
mf,
mr * (0.5 + pe),
m14 * (0.5 + pe),
L1(mx) - L1(med),
mx > 0 ? d[n - 1] / mx : 0,
Ms(MN(d.map((x) => (x - dm) ** 2))) / (dm + 1),
pf7,
Mn(...wsl),
Mx(...wsl),
t7 * fs * 10,
t7 * sess / 10,
fs * sess,
pe,
Lg(25000 / Mx(vis, 1)),
L1(lvl) - L1(age),
nz >= 2 ? (lg[n - 1] - lg[fz]) / Mx(n - 1 - fz, 1) : 0,
y14 * pe,
y14 * lp(vis, lvl, CS(tnz - ds), 14),
ds,
];
}
function D(games) {
let es = games.filter((g) => g.days_since_release >= 60 && g.visits >= 25000);
if (es.length < 10) es = games.filter((g) => g.days_since_release >= 60);
if (!es.length) return { ds: 0, dlr: 0, dfu: 0.5 };
const slp = [], lgr = [];
for (const g of es) {
const d = g.daily_visits;
slp.push(TS(d.map((x) => L1(x))));
lgr.push(L1(MN(d.slice(-7))) - L1(MN(d.slice(0, 7))));
}
return {
ds: MD(slp),
dlr: MD(lgr),
dfu: slp.filter((s) => s > 0).length / slp.length,
};
}
function K(dt) {
const ct = {
quiet: [-0.058, 0.29, -0.0071], normal: [0.007, 0.527, 0.0018],
viral: [0.191, 0.908, 0.0256], empty: [-0.153, 0.132, -0.0237],
};
const x = [dt.dlr, dt.dfu, dt.ds], sds = [0.03, 0.07, 0.008];
const lpg = {};
for (const k in ct) lpg[k] = -0.5 * x.reduce((s, v, i) => s + ((v - ct[k][i]) / sds[i]) ** 2, 0);
const m = Mx(...Object.values(lpg));
const ex = {}; let tt2 = 0;
for (const k in lpg) { ex[k] = Me(lpg[k] - m); tt2 += ex[k]; }
const po = {};
for (const k in ex) po[k] = ex[k] / tt2;
return po;
}
function P() {
const bn = Buffer.from(BL, "base64");
let ps = 0;
const pa = () => {
const f = bn[ps];
if (f === 255) { const v = (bn[ps + 1] - 128) * LS; ps += 2; return { v }; }
const t = OF[f] + (bn[ps + 1] - 128) * SC[f]; ps += 2;
const l = pa(), r = pa();
return { f, t, l, r };
};
const fo = [];
for (let i = 0; i < BA.length; i++) {
const tr = [];
for (let j = 0; j < TP; j++) tr.push(pa());
fo.push(tr);
}
return fo;
}
const FL = P();
function T(no, x) {
let nd = no;
while ("f" in nd) nd = x[nd.f] < nd.t ? nd.l : nd.r;
return nd.v;
}
function Q(x) {
let s = 0;
for (let i = 0; i < FL.length; i++) {
let F = BA[i];
for (const t of FL[i]) F += T(t, x);
s += 1 / (1 + Me(-F));
}
const p = Mn(Mx(s / FL.length, 1e-6), 1 - 1e-6);
const z = Lg(p / (1 - p));
return 1 / (1 + Me(-2.4 * (1.494245 * z - 0.0960763)));
}
const W = [], CU = [0];
for (let i = 0; i < 10; i++) { W.push(1 / Math.log2(i + 2)); CU.push(CU[i] + W[i]); }
const CT = {
quiet: [[2, 3, 4], [.5, 1 / 3, 1 / 6]],
normal: [[4, 5, 6, 7, 8], [.25, .25, .125, .25, .125]],
viral: [[11, 12, 13, 14, 15, 16, 17, 18], [1 / 11, 1 / 11, 1 / 11, 2 / 11, 2 / 11, 2 / 11, 1 / 11, 1 / 11]],
empty: [[0], [1]],
};
function C(pr, po) {
if ((po.empty ?? 0) >= 0.5) return 0;
const n = pr.length;
if (n === 0) return 0;
const kd = ["quiet", "normal", "viral", "empty"];
const kp = kd.map((k) => po[k] ?? 0);
let ra = 12345;
const rng = () => {
ra = (ra + 0x6d2b79f5) >>> 0;
let t = ra;
t = Mi(t ^ (t >>> 15), t | 1);
t ^= t + Mi(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const NS = 12000;
const ev = new Float64Array(11);
const bt = new Float64Array(n + 1);
for (let i = 0; i < n; i++) bt[i + 1] += pr[i];
for (let i = 1; i <= n; i++) { const j = i + (i & -i); if (j <= n) bt[j] += bt[i]; }
let mk = 1; while ((mk << 1) <= n) mk <<= 1;
const draw = (ps) => {
const u = rng(); let acc = 0;
for (let i = 0; i < ps.length; i++) { acc += ps[i]; if (u < acc) return i; }
return ps.length - 1;
};
let tt = 0;
for (let i = 0; i < n; i++) tt += pr[i];
const pk = [];
const it = new Uint8Array(10);
for (let s = 0; s < NS; s++) {
const kind = kd[draw(kp)];
if (kind === "empty") { ev[0] += 5; continue; }
const [cs, cp] = CT[kind];
const c = Mn(cs[draw(cp)], n);
let rm = tt;
pk.length = 0; it.fill(0);
for (let t = 0; t < c; t++) {
let u = rng() * rm, idx = 0;
for (let d = mk; d > 0; d >>= 1) { const nx = idx + d; if (nx <= n && bt[nx] <= u) { u -= bt[nx]; idx = nx; } }
const i = Mn(idx, n - 1);
pk.push(i);
if (i < 10) it[i] = 1;
for (let x = i + 1; x <= n; x += x & -x) bt[x] -= pr[i];
rm -= pr[i];
}
let dcg = 0;
const den = Mn(c, 10);
for (let k = 1; k <= 10; k++) {
if (k <= n && it[k - 1]) dcg += W[k - 1];
const score = dcg / CU[Mx(k, den)];
ev[k] += 2 * (score >= 0.2 ? 1 : 0) + 2 * (score >= 0.4 ? 1 : 0) + 2 * (score >= 0.6 ? 1 : 0);
}
for (const i of pk) for (let x = i + 1; x <= n; x += x & -x) bt[x] += pr[i];
}
for (let k = 0; k <= 10; k++) ev[k] /= NS;
const mx = Mx(...ev);
if ((po.quiet ?? 0) >= 0.5) {
let k = 0;
while (k < 10 && ev[k] < mx - 0.4) k++;
return Mx(k, 2) <= 10 && ev[Mx(k, 2)] >= mx - 0.4 ? Mx(k, 2) : k;
}
let k = 10;
while (k > 0 && ev[k] < mx - 0.1) k--;
return k;
}
function S(sp) {
const games = Array.isArray(sp?.games) ? sp.games : [];
const sn = new Set();
const uq = [];
for (const g of games) {
if (!g || typeof g.id !== "string" || sn.has(g.id)) continue;
sn.add(g.id); uq.push(g);
}
const dt = D(uq);
const po = K(dt);
const el = uq.filter((g) => typeof g.visits === "number" && g.visits < 25000 && Array.isArray(g.daily_visits) && g.daily_visits.length >= 1);
const sc = el.map((g) => {
return { id: g.id, p: Q(GF(g, dt.ds)) };
});
sc.sort((a, b) => (b.p - a.p) || (a.id < b.id ? -1 : 1));
const k = C(sc.map((s) => s.p), po);
return sc.slice(0, k).map((s) => s.id);
}
function pd(a, b, fb) {
if (a && isAbsolute(a)) return a;
if (b && isAbsolute(b)) return b;
return fb;
}
const iD = pd(process.env.MAKEFUN_INPUT_DIR, process.env.INPUT_DIR, "/input");
const oD = pd(process.env.MAKEFUN_OUTPUT_DIR, process.env.OUTPUT_DIR, "/output");
if (process.argv[1] && process.argv[1].endsWith("main.ts")) {
try { mkdirSync(oD, { recursive: true }); } catch {}
let fl = [];
try { fl = readdirSync(iD).filter((f) => f.endsWith(".in")); } catch {}
for (const f of fl) {
const out = join(oD, f.replace(/\.in$/, ".out"));
try {
const sp = JSON.parse(readFileSync(join(iD, f), "utf8").replace(/^﻿/, ""));
writeFileSync(out, JSON.stringify({ ranked: S(sp) }));
} catch {
try { writeFileSync(out, JSON.stringify({ ranked: [] })); } catch {}
}
}
}
