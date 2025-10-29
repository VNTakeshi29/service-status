// Simple status probe: fetch endpoints and write status.json
// Run locally: node scripts/probe.mjs

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const cfgPath = path.join(root, 'status.config.json');
const outPath = path.join(root, 'status.json');

async function readConfig() {
  const raw = await fs.readFile(cfgPath, 'utf8'); const raw2 = raw.replace(/^\uFEFF/, ''); return JSON.parse(raw2);
  return JSON.parse(raw2);
}

async function probe(service) {
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), service.timeout || 10000);
  const t0 = performance.now();
  let ok = false, warn = false, status = 0, err = null;
  try {
    const res = await fetch(service.url, { method: service.method || 'GET', redirect: 'manual', signal: ctrl.signal });
    status = res.status;
    ok = status === (service.expect || 200);
    if (!ok && Array.isArray(service.warnOn) && service.warnOn.includes(status)) { warn = true; }
  } catch (e) {
    err = e?.message || String(e);
  } finally {
    clearTimeout(timeout);
  }
  const latency = Math.round(performance.now() - t0);
  return { name: service.name, url: service.url, ok, warn, status, latency, error: err || undefined, time: new Date().toISOString() };
}

async function main() {
  const cfg = await readConfig();
  const checks = await Promise.all(cfg.services.map(probe));
  const data = { generatedAt: new Date().toISOString(), checks };
  await fs.writeFile(outPath, JSON.stringify(data, null, 2) + '\n');
  console.log('Wrote', path.relative(root, outPath));
}

main().catch((e) => { console.error(e); process.exit(1); });

