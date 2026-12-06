// Undervisited Radar v3 — breakout ranker (skeleton; model embedded by later edits)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

function pickDir(a: string | undefined, b: string | undefined, fb: string): string {
  if (a && isAbsolute(a)) return a;
  if (b && isAbsolute(b)) return b;
  return fb;
}

const inDir = pickDir(process.env.MAKEFUN_INPUT_DIR, process.env.INPUT_DIR, "/input");
const outDir = pickDir(process.env.MAKEFUN_OUTPUT_DIR, process.env.OUTPUT_DIR, "/output");

function solve(snap: any): string[] {
  const games: any[] = Array.isArray(snap?.games) ? snap.games : [];
  const seen = new Set<string>();
  const elig: any[] = [];
  for (const g of games) {
    if (!g || typeof g.id !== "string" || seen.has(g.id)) continue;
    seen.add(g.id);
    if (typeof g.visits === "number" && g.visits < 25000) elig.push(g);
  }
  // placeholder ranking: recent level x growth; replaced by trained model
  const scored = elig.map((g) => {
    const d: number[] = Array.isArray(g.daily_visits) ? g.daily_visits : [];
    const last = d.length ? d[d.length - 1] : 0;
    const first = d.length ? d[0] : 0;
    return { id: g.id as string, s: last * 2 + (last - first) };
  });
  scored.sort((x, y) => y.s - x.s);
  return scored.slice(0, 3).map((x) => x.id);
}

try { mkdirSync(outDir, { recursive: true }); } catch {}
let files: string[] = [];
try { files = readdirSync(inDir).filter((f) => f.endsWith(".in")); } catch {}
for (const f of files) {
  const out = join(outDir, f.replace(/\.in$/, ".out"));
  try {
    const snap = JSON.parse(readFileSync(join(inDir, f), "utf8").replace(/^﻿/, ""));
    const ranked = solve(snap);
    writeFileSync(out, JSON.stringify({ ranked }));
  } catch {
    try { writeFileSync(out, JSON.stringify({ ranked: [] })); } catch {}
  }
}
