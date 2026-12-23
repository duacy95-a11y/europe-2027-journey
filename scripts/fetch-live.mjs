#!/usr/bin/env node
/**
 * Live rail snapshot job for 冬日出走 · 德意七城.
 * - DB: bahn.expert public oRPC (journey details + on-train GPS when available)
 * - Italy: ViaggiaTreno open data (official last-detected station, actual times, platforms)
 * Writes data/live.json + assets/js/live-initial.js. The GitHub workflow publishes live.json on the `live` branch.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36';
const VT = 'http://www.viaggiatreno.it/infomobilita/resteasy/viaggiatreno/';
const DB_TRAINS = [
  { id: 'ice316', number: '316', date: '2027-01-23', departure: '2027-01-23T08:48:00+01:00' },
  { id: 'ice1073', number: '1073', date: '2027-01-24', departure: '2027-01-24T09:55:00+01:00' }
];
const IT_TRAINS = [
  { id: 'fr9527', number: '9527', date: '2027-01-30', fallbackOrigin: 'S01700' },
  { id: 'reg18359', number: '18359', date: '2027-01-31', fallbackOrigin: 'S06421' },
  { id: 'reg18413', number: '18413', date: '2027-01-31', fallbackOrigin: 'S06000' },
  { id: 'fr9519', number: '9519', date: '2027-02-01', fallbackOrigin: 'S00219' }
];

function todayIn(tz) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function curl(url, { timeout = 25, post = null } = {}) {
  const args = ['--http1.1', '-sS', '-L', '--max-time', String(timeout), '-A', UA];
  if (post !== null) {
    args.push('-H', 'content-type: application/json', '-H', 'origin: https://bahn.expert', '-H', 'referer: https://bahn.expert/', '-X', 'POST', '--data-binary', JSON.stringify({ json: post }), url);
  } else {
    args.push('-H', 'accept: application/json, text/plain, */*', url);
  }
  try {
    return execFileSync('curl', args, { encoding: 'utf8', maxBuffer: 30 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (e) {
    throw new Error(`curl failed for ${url.split('?')[0]}: ${String(e.message).slice(0, 120)}`);
  }
}
function parseMaybe(text) {
  if (!text) return null;
  try { return JSON.parse(text); } catch { return null; }
}
async function dbCall(procedure, input) {
  const text = curl(`https://bahn.expert/api/orpc/${procedure}`, { post: input, timeout: 35 });
  const data = parseMaybe(text);
  if (!data) throw new Error(`bahn.expert ${procedure}: non-JSON response`);
  return data.json;
}
function diffMin(actual, scheduled) {
  if (!actual || !scheduled) return null;
  return Math.round((Date.parse(actual) - Date.parse(scheduled)) / 60000);
}
function normDbStop(s) {
  const arr = s.arrival || null;
  const dep = s.departure || null;
  return {
    name: s.stopPlace?.name || s.name || '',
    scheduledArrival: arr?.scheduledTime || null,
    actualArrival: arr?.time || null,
    scheduledDeparture: dep?.scheduledTime || null,
    actualDeparture: dep?.time || null,
    platformArrival: arr?.platform || arr?.scheduledPlatform || null,
    scheduledPlatformArrival: arr?.scheduledPlatform || null,
    platformDeparture: dep?.platform || dep?.scheduledPlatform || null,
    scheduledPlatformDeparture: dep?.scheduledPlatform || null,
    arrivalDelay: diffMin(arr?.time, arr?.scheduledTime),
    departureDelay: diffMin(dep?.time, dep?.scheduledTime),
    passed: s.passed === true || null
  };
}
async function getDbTrain(cfg) {
  const base = { provider: 'bahn.expert', operator: 'DB', sourceLabel: 'bahn.expert · 德铁公开数据', fetchedAt: new Date().toISOString(), serviceDate: cfg.date, trainNumber: cfg.number };
  try {
    const initial = new Date(cfg.departure);
    initial.setUTCMinutes(initial.getUTCMinutes() - 6);
    const found = await dbCall('journey/find', { journeyNumber: cfg.number, withOEV: true, initialDepartureDate: initial.toISOString() });
    if (!Array.isArray(found) || !found.length) return { ...base, status: 'no_data', note: '未在 bahn.expert 找到该车次' };
    // Prefer the long-distance journey whose train category is ICE and whose date matches.
    let candidates = found.filter(x => x.journeyId?.startsWith(cfg.date.replaceAll('-', '')));
    let pick = candidates.find(x => x.train?.category === 'ICE' && x.train?.journeyNumber === Number(cfg.number)) || candidates[0] || found[0];
    if (cfg.id === 'ice316') pick = candidates.find(x => String(x.lastStop?.stopPlace?.name || '').includes('Bruxelles')) || pick;
    if (cfg.id === 'ice1073') pick = candidates.find(x => String(x.lastStop?.stopPlace?.name || '').includes('nchen')) || pick;
    const jid = pick.journeyId;
    const details = await dbCall('journey/detailsByJourneyId', jid);
    if (!details || !Array.isArray(details.stops)) return { ...base, status: 'no_data', journeyId: jid, note: '该车次暂无时刻详情' };
    const stops = details.stops.map(normDbStop);
    const first = stops[0], last = stops[stops.length - 1];
    const startMs = Date.parse(first.scheduledDeparture || first.scheduledArrival || cfg.departure);
    const endMs = Date.parse(last.actualArrival || last.scheduledArrival || last.scheduledDeparture);
    const now = Date.now();
    const nowDate = todayIn('Europe/Berlin');
    let status;
    if (nowDate < cfg.date) status = 'scheduled';
    else if (nowDate > cfg.date || now > endMs + 4 * 60 * 1000) status = 'arrived';
    else if (now < startMs - 12 * 60 * 1000) status = 'scheduled';
    else status = 'live';
    let position = null;
    let occupancy = null;
    let posError = null;
    if (status === 'live') {
      try {
        const p = await dbCall('journey/journeyPosition', jid);
        if (p && typeof p.latitude === 'number' && typeof p.longitude === 'number') {
          position = { lat: p.latitude, lon: p.longitude, time: p.time || null, speed: typeof p.speed === 'number' ? Math.round(p.speed) : null, source: p.metaSource || 'DB' };
        } else if (p && p.code && p.code !== 'NOT_FOUND') posError = p.message || p.code;
      } catch (e) { posError = String(e.message).slice(0, 100); }
      try {
        const o = await dbCall('journey/occupancy', jid);
        if (o && typeof o === 'object') occupancy = o.text || o.occupancy?.text || null;
      } catch { /* optional */ }
    }
    const changed = stops.some(s => (s.arrivalDelay && s.arrivalDelay !== 0) || (s.departureDelay && s.departureDelay !== 0));
    return { ...base, status, journeyId: jid, line: details.train?.line || details.train?.name || `ICE ${cfg.number}`, origin: first.name, destination: last.name, stops, position, occupancy, posError, hasScheduleDeviation: changed, lastUpdated: new Date().toISOString() };
  } catch (e) {
    return { ...base, status: 'error', error: String(e.message).slice(0, 180) };
  }
}
function normTime(ms) { return typeof ms === 'number' && ms > 0 ? ms : null; }
function normVtStop(f) {
  return {
    name: f.stazione || '',
    code: f.id || null,
    scheduledArrival: normTime(f.programmata || f.arrivo_teorico),
    actualArrival: normTime(f.arrivoReale),
    scheduledDeparture: normTime(f.partenza_teorica),
    actualDeparture: normTime(f.partenzaReale),
    platformArrival: f.binarioEffettivoArrivoDescrizione || f.binarioProgrammatoArrivoDescrizione || null,
    platformDeparture: f.binarioEffettivoPartenzaDescrizione || f.binarioProgrammatoPartenzaDescrizione || null,
    arrivalDelay: typeof f.ritardoArrivo === 'number' ? f.ritardoArrivo : null,
    departureDelay: typeof f.ritardoPartenza === 'number' ? f.ritardoPartenza : null,
    passed: f.actualFermataType === 1
  };
}
async function getItTrain(cfg) {
  const base = { provider: 'viaggiatreno', operator: 'Trenitalia', sourceLabel: 'ViaggiaTreno · 意大利国铁官方', fetchedAt: new Date().toISOString(), serviceDate: cfg.date, trainNumber: cfg.number, positionKind: 'last_detected_station' };
  const today = todayIn('Europe/Rome');
  if (today < cfg.date) return { ...base, status: 'scheduled', note: '列车运行日尚未开始；运行当日自动接入实时到发' };
  if (today > cfg.date) return { ...base, status: 'past', note: '运行日已结束；保留票面计划时刻' };
  try {
    let origin = cfg.fallbackOrigin;
    const instText = curl(`${VT}cercaNumeroTreno/${cfg.number}`, { timeout: 18 });
    const inst = parseMaybe(instText);
    if (inst && inst.codLocOrig) origin = inst.codLocOrig;
    const raw = curl(`${VT}andamentoTreno/${origin}/${cfg.number}/${cfg.date}T00:00:00`, { timeout: 22 });
    const d = parseMaybe(raw);
    if (!d || !Array.isArray(d.fermate) || !d.fermate.length) return { ...base, status: 'today_no_data', note: '官方接口暂未返回该车次的实时数据' };
    const stops = d.fermate.map(normVtStop);
    return { ...base, status: d.arrivato ? 'arrived' : 'live', arrived: d.arrivato === true, origin: d.origine || stops[0]?.name, destination: d.destinazione || stops[stops.length - 1]?.name, delay: typeof d.ritardo === 'number' ? d.ritardo : null, lastStation: d.stazioneUltimoRilevamento || null, lastUpdateClock: d.compOraUltimoRilevamento || null, lastUpdate: normTime(d.oraUltimoRilevamento), stops, lastUpdated: new Date().toISOString() };
  } catch (e) {
    return { ...base, status: 'error', error: String(e.message).slice(0, 180) };
  }
}

const snapshot = { generatedAt: new Date().toISOString(), schema: 1, trains: {} };
for (const cfg of DB_TRAINS) {
  const r = await getDbTrain(cfg);
  snapshot.trains[cfg.id] = r;
  console.log(`[DB] ${cfg.id}: ${r.status}${r.position ? ` · GPS ${r.position.lat.toFixed(3)},${r.position.lon.toFixed(3)}` : ''}${r.error ? ` · ${r.error}` : ''}`);
}
for (const cfg of IT_TRAINS) {
  const r = await getItTrain(cfg);
  snapshot.trains[cfg.id] = r;
  console.log(`[IT] ${cfg.id}: ${r.status}${r.lastStation ? ` · last ${r.lastStation} · delay ${r.delay ?? '?'} min` : ''}${r.error ? ` · ${r.error}` : ''}`);
}
const outDir = path.join(ROOT, 'data');
fs.mkdirSync(outDir, { recursive: true });
const json = JSON.stringify(snapshot, null, 2);
fs.writeFileSync(path.join(outDir, 'live.json'), json + '\n');
fs.mkdirSync(path.join(ROOT, 'assets', 'js'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets', 'js', 'live-initial.js'), `/* Generated by scripts/fetch-live.mjs. The site refreshes from the live branch. */\nwindow.LIVE_INITIAL = ${json};\n`);
console.log(`snapshot written ${snapshot.generatedAt}`);
