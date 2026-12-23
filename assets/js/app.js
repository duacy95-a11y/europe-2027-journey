/* ============================================================
   冬日出走 · 德意七城 — application (no dependencies, no build)
   Sections: utilities · live-data derivation · renderers · maps
             · navigation · overlays · boot
   ============================================================ */
(function () {
  'use strict';

  var TRIP = window.TRIP;
  var ROUTES = window.ROUTES || {};
  var LIVE_INITIAL = window.LIVE_INITIAL || { generatedAt: null, trains: {} };
  if (!TRIP) return;

  var LIVE_URL = 'https://raw.githubusercontent.com/duacy95-a11y/europe-2027-journey/live/data/live.json';
  var REFRESH_MS = 5 * 60 * 1000;
  var TZ_DE = 'Europe/Berlin';
  var TZ_IT = 'Europe/Rome';
  var DAY_COUNT = TRIP.days.length;
  var PAGES = DAY_COUNT + 1;

  var state = {
    index: 0,
    live: normalizeSnapshot(LIVE_INITIAL) || { generatedAt: null, trains: {} },
    fetching: false,
    fetchedAt: 0,
    fetchError: null,
    overlay: null,
    lastFocus: null,
    tipTimer: 0,
    wheelLock: 0,
    drag: null
  };

  /* ------------------------------------------------------------
     1. Utilities
     ------------------------------------------------------------ */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function canonical(value) {
    return String(value == null ? '' : value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toUpperCase().replace(/[^A-Z0-9]/g, '');
  }
  function asMs(value) {
    if (typeof value === 'number' && isFinite(value) && value > 0) return value;
    if (typeof value === 'string' && value) { var n = Date.parse(value); return isFinite(n) ? n : null; }
    return null;
  }
  function fmtTime(value, tz) {
    var ms = asMs(value);
    if (ms == null) return '';
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
    } catch (e) { return ''; }
  }
  function fmtStamp(value) {
    var ms = asMs(value);
    if (ms == null) return '—';
    try {
      return new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
    } catch (e) { return '—'; }
  }
  function localDay(date, tz) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date); }
    catch (e) { return date.toISOString().slice(0, 10); }
  }
  function cnDate(iso, withYear) {
    var p = String(iso).split('-');
    if (p.length < 3) return iso;
    return (withYear === false ? '' : p[0] + ' 年 ') + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日';
  }
  function shortDate(iso) { var p = String(iso).split('-'); return p.length === 3 ? p[1] + '.' + p[2] : iso; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function ageText(ts, now) {
    var ms = asMs(ts);
    if (ms == null) return '';
    var mins = Math.max(0, Math.round((now - ms) / 60000));
    if (mins < 2) return '刚刚更新';
    if (mins < 60) return mins + ' 分钟前更新';
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + ' 小时前更新';
    return Math.floor(hrs / 24) + ' 天前更新';
  }
  function isValidPosition(p) {
    return !!p && typeof p.lat === 'number' && typeof p.lon === 'number' && isFinite(p.lat) && isFinite(p.lon) && p.lat >= -90 && p.lat <= 90 && p.lon >= -180 && p.lon <= 180;
  }
  function normalizeSnapshot(raw) {
    if (!raw || typeof raw !== 'object' || !raw.trains || typeof raw.trains !== 'object') return null;
    var clean = { generatedAt: asMs(raw.generatedAt) != null ? raw.generatedAt : null, schema: raw.schema || 1, trains: {} };
    for (var id in raw.trains) {
      if (Object.prototype.hasOwnProperty.call(raw.trains, id) && Object.prototype.hasOwnProperty.call(TRIP.trains, id)) clean.trains[id] = raw.trains[id];
    }
    return clean;
  }

  /* ------------------------------------------------------------
     2. Icon library (trusted inline SVG only)
     ------------------------------------------------------------ */
  var ICONS = {
    arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    plane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.5 3.5 2.8 10.7l6.3 2.5 2.4 6.4 3-4.7 4.8-6.3-9.8 6.4"/><path d="M9.1 13.2 21.5 3.5"/></svg>',
    bed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V7m0 8h18v4m0-4v-3.2a2.8 2.8 0 0 0-2.8-2.8H10v6"/><circle cx="6.7" cy="11" r="1.7"/></svg>',
    ticket: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16v3.2a2.3 2.3 0 0 0 0 4.6v3.2H4v-3.2a2.3 2.3 0 0 0 0-4.6z"/><path d="M14.5 8v1.4m0 2v1.2m0 2V16"/></svg>',
    train: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3.2"/><path d="M5 10.5h14M8.5 21l2-4m5 4-2-4"/><circle cx="9" cy="13.6" r=".7" fill="currentColor"/><circle cx="15" cy="13.6" r=".7" fill="currentColor"/></svg>',
    seat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v9a2 2 0 0 0 2 2h7M7 15v4m11-4v4M10 4v7h8V6"/></svg>',
    warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.8 22 20H2z"/><path d="M12 9.5v4.8m0 2.6v.2"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 14.4 9l6.6 2.4-6.6 2.4L12 20.5l-2.4-6.7L3 11.4 9.6 9z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.2 7-11.2A7 7 0 0 0 5 9.8C5 15.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.2-6 4.2z"/><path d="M9.2 8.2h5.6M9.2 11.6h3.6"/></svg>',
    trainMark: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="3.5" width="13" height="14" rx="3"/><path d="M5.5 11h13M8.5 21l2-3.5m5 3.5-2-3.5"/><circle cx="9.2" cy="14" r=".9" fill="currentColor"/><circle cx="14.8" cy="14" r=".9" fill="currentColor"/></svg>'
  };

  /* ------------------------------------------------------------
     3. Train semantics — official snapshot → traveller-facing state
     ------------------------------------------------------------ */
  var VT_NAMES = {
    fr9527: { from: ['Milano Centrale'], to: ['Firenze Santa Maria Novella', 'Firenze S. M. Novella', 'Firenze SMN'] },
    reg18359: { from: ['Firenze Santa Maria Novella', 'Firenze S. M. Novella', 'Firenze SMN'], to: ['Pisa S. Rossore', 'Pisa S.Rossore'] },
    reg18413: { from: ['Pisa S. Rossore', 'Pisa S.Rossore'], to: ['Firenze Santa Maria Novella', 'Firenze S. M. Novella', 'Firenze SMN'] },
    fr9519: { from: ['Firenze Santa Maria Novella', 'Firenze S. M. Novella', 'Firenze SMN'], to: ['Roma Termini'] }
  };
  var STATION_NAMES = {
    MILANOCENTRALE: 'Milano Centrale', MILANOROGOREDO: 'Milano Rogoredo', REGGIOEMILIA: 'Reggio Emilia AV', REGGIOEMILIAAV: 'Reggio Emilia AV', REGGIOEMILIAV: 'Reggio Emilia AV', REGGIOEMILIAVEMEDIOPADANA: 'Reggio Emilia AV', REGGIOMEILIAVEMEDIOPADANA: 'Reggio Emilia AV',
    BOLOGNACLE: 'Bologna C.le', BOLOGNACLEAV: 'Bologna C.le', FIRENZESANTAMARIANOVELLA: 'Firenze S.M.N.', FIRENZESMN: 'Firenze S. M. Novella', FIRENZESMMNOVELLA: 'Firenze S.M.N.',
    ROMATERMINI: 'Roma Termini', NAPOLIAFRAGOLA: 'Napoli Afragola', NAPOLICENTRALE: 'Napoli Centrale', SALERNO: 'Salerno', PISASROSSORE: 'Pisa S. Rossore',
    HAMBURGALTONA: 'Hamburg-Altona', HAMBURGHBF: 'Hamburg Hbf', KOLNHBF: 'Köln Hbf', KOELNHBF: 'Köln Hbf', MUENCHENHBF: 'München Hbf', MUNCHENHBF: 'München Hbf',
    FRANKFURTMFLUGHAFENFERNBF: 'FRA Airport', FRANKFURTMAINHBF: 'Frankfurt Hbf', BRUXELLESMIDI: 'Bruxelles Midi'
  };
  function friendlyStation(name) {
    var raw = String(name || '').trim();
    if (!raw) return '';
    var k = canonical(raw);
    if (STATION_NAMES[k]) return STATION_NAMES[k];
    if (/[a-zäöüéèàìòù]/.test(raw)) return raw;
    return raw.toLowerCase().replace(/\b([a-z])/g, function (m, c) { return c.toUpperCase(); }).replace(/\bAv\b/g, 'AV').replace(/\bHbf\b/g, 'Hbf');
  }
  function stopName(stop) { return stop && typeof stop.name === 'string' ? stop.name : ''; }
  function rawStops(raw) {
    if (!raw || !Array.isArray(raw.stops)) return [];
    return raw.stops.filter(function (s) { return s && typeof s === 'object' && typeof s.name === 'string'; });
  }
  function findStopIndex(stops, names) {
    if (!Array.isArray(names)) names = [names];
    var keys = names.map(canonical).filter(Boolean);
    for (var i = 0; i < stops.length; i++) if (keys.indexOf(canonical(stopName(stops[i]))) >= 0) return i;
    return -1;
  }
  function boardNames(cfg) {
    if (cfg.kind === 'it') return (VT_NAMES[cfg.id] || {}).from || [cfg.from.station];
    var extra = { ice316: ['Frankfurt (M) Flughafen Fernbf', 'Frankfurt(M) Flughafen Fernbf', 'Frankfurt Flughafen Fernbf'], ice1073: ['Köln Hbf', 'Koeln Hbf'] };
    return (extra[cfg.id] || []).concat(cfg.from.station);
  }
  function alightNames(cfg) {
    if (cfg.kind === 'it') return (VT_NAMES[cfg.id] || {}).to || [cfg.to.station];
    var extra = { ice316: ['Köln Hbf', 'Koeln Hbf'], ice1073: ['München Hbf', 'Muenchen Hbf'] };
    return (extra[cfg.id] || []).concat(cfg.to.station);
  }
  function platformOf(raw, cfg, which) {
    var stops = rawStops(raw);
    var idx = which === 'from' ? findStopIndex(stops, boardNames(cfg)) : findStopIndex(stops, alightNames(cfg));
    var s = idx >= 0 ? stops[idx] : null;
    var fallback = which === 'from' ? cfg.from.platform : cfg.to.platform;
    var p = null;
    if (s) {
      if (which === 'from') p = s.platformDeparture || s.scheduledPlatformDeparture || null;
      else p = s.platformArrival || s.scheduledPlatformArrival || null;
    }
    if (p == null || p === '') p = fallback || null;
    if (p == null || p === '' || /待公布|见实时|大屏/.test(String(p))) return { text: '待公布', tbd: true };
    return { text: String(p), tbd: false };
  }

  /* --- geometry: fraction along the DB route for a geographic point --- */
  function projectOnPoints(points, lon, lat) {
    if (!Array.isArray(points) || points.length < 2) return null;
    var cos = Math.cos((lat * Math.PI) / 180);
    var cum = [0];
    for (var i = 1; i < points.length; i++) {
      var p0 = points[i - 1], p1 = points[i];
      var ddx = (p1[0] - p0[0]) * cos, ddy = p1[1] - p0[1];
      cum.push(cum[i - 1] + Math.sqrt(ddx * ddx + ddy * ddy));
    }
    var total = cum[cum.length - 1];
    if (!(total > 0)) return null;
    var bestDist = Infinity, bestAlong = 0;
    for (var j = 1; j < points.length; j++) {
      var a = points[j - 1], b = points[j];
      var ax = (b[0] - a[0]) * cos, ay = b[1] - a[1];
      var px = (lon - a[0]) * cos, py = lat - a[1];
      var segLen2 = ax * ax + ay * ay;
      var t = segLen2 > 0 ? clamp((px * ax + py * ay) / segLen2, 0, 1) : 0;
      var ex = px - t * ax, ey = py - t * ay;
      var dist = ex * ex + ey * ey;
      if (dist < bestDist) { bestDist = dist; bestAlong = cum[j - 1] + t * Math.sqrt(segLen2); }
    }
    return clamp(bestAlong / total, 0, 1);
  }
  function stationFraction(cfg, name) {
    var geo = ROUTES[cfg.geometry];
    if (!geo || !geo.stations) return null;
    var key = Object.keys(geo.stations).find(function (k) { return canonical(k) === canonical(name); });
    if (!key) return null;
    var c = geo.stations[key];
    return projectOnPoints(geo.points, c[0], c[1]);
  }
  function dbKeys(cfg) {
    var geo = ROUTES[cfg.geometry] || {};
    var defs = cfg.id === 'ice316'
      ? [{ name: 'Frankfurt (M) Flughafen Fernbf', label: 'FRA Airport', role: 'board' }, { name: 'Köln Hbf', label: 'Köln Hbf', role: 'alight' }, { name: 'Bruxelles Midi', label: 'Bruxelles Midi', role: 'destination' }]
      : [{ name: 'Hamburg-Altona', label: 'Hamburg-Altona', role: 'origin' }, { name: 'Köln Hbf', label: 'Köln Hbf', role: 'board' }, { name: 'München Hbf', label: 'München Hbf', role: 'alight destination' }];
    return defs.map(function (d) {
      var f = stationFraction(cfg, d.name);
      if (f == null) return null;
      return { frac: f, name: d.name, label: d.label, role: d.role, time: '' };
    }).filter(Boolean).sort(function (a, b) { return a.frac - b.frac; });
  }
  function dbStationProgress(cfg, raw, now) {
    if (!ROUTES[cfg.geometry]) return null;
    var gps = raw && visiblePosition(raw);
    if (gps) return projectOnPoints(ROUTES[cfg.geometry].points, gps.lon, gps.lat);
    var stops = rawStops(raw);
    var chosen = null;
    for (var i = 0; i < stops.length; i++) {
      var s = stops[i];
      var dep = asMs(s.actualDeparture) || asMs(s.scheduledDeparture);
      if (s.passed === true || (dep != null && dep < now)) chosen = s;
    }
    if (!chosen) return null;
    return stationFraction(cfg, chosen.name);
  }
  function visiblePosition(raw) {
    var p = raw && raw.position;
    if (!isValidPosition(p)) return null;
    // Ignore stale coordinates from a different operating day (defensive).
    if (p.time) {
      var t = asMs(p.time);
      if (t != null && Math.abs(Date.now() - t) > 6 * 3600 * 1000) return null;
    }
    return p;
  }

  /* --- Italian stations: scheduled overview before service, official stop list live --- */
  function itKeys(cfg, raw) {
    var stops = rawStops(raw);
    if (stops.length >= 2) {
      var n = stops.length;
      var bIdx = findStopIndex(stops, boardNames(cfg));
      var aIdx = findStopIndex(stops, alightNames(cfg));
      var picks = [];
      function add(idx, role) {
        if (idx < 0 || idx >= n) return;
        var ex = picks.find(function (p) { return p.idx === idx; });
        if (ex) { if (ex.role.indexOf(role) < 0) ex.role += ' ' + role; return; }
        var s = stops[idx];
        var frac = idx / (n - 1);
        var t = '';
        if (idx === 0 || role.indexOf('board') >= 0) t = s.actualDeparture || s.scheduledDeparture;
        if (idx === n - 1 || role.indexOf('alight') >= 0) t = s.actualArrival || s.scheduledArrival || t;
        picks.push({ idx: idx, frac: frac, name: stopName(s), label: friendlyStation(stopName(s)), role: role, time: fmtTime(t, TZ_IT), rawStop: s });
      }
      if (bIdx >= 0) add(bIdx, 'board');
      if (aIdx >= 0) add(aIdx, 'alight');
      var hasBoard = bIdx >= 0;
      // Actual origin / terminus are useful only when the train continues beyond the booked segment.
      if (hasBoard && bIdx > 0 && bIdx / (n - 1) >= 0.16) add(0, 'origin');
      if (aIdx >= 0 && aIdx < n - 1 && (n - 1 - aIdx) / (n - 1) >= 0.16) add(n - 1, 'destination');
      if (!picks.length) { add(0, 'origin'); add(n - 1, 'destination'); }
      return picks.sort(function (a, b) { return a.frac - b.frac; }).map(function (p) { delete p.idx; delete p.rawStop; return p; });
    }
    // No live stop list yet (normal for dates in the future): schematic from ticket route.
    var defs;
    if (cfg.id === 'fr9527') defs = [{ f: 0, name: 'Milano Centrale', l: 'Milano C.le', role: 'board', t: cfg.from.time }, { f: 0.5, name: 'Firenze SMN', l: 'Firenze S.M.N.', role: 'alight', t: cfg.to.time }, { f: 1, name: 'Salerno', l: 'Salerno', role: 'destination', t: '' }];
    else if (cfg.id === 'fr9519') defs = [{ f: 0, name: 'Firenze SMN', l: 'Firenze S.M.N.', role: 'board', t: cfg.from.time }, { f: 1, name: 'Roma Termini', l: 'Roma Termini', role: 'alight destination', t: cfg.to.time }];
    else if (cfg.id === 'reg18413') defs = [{ f: 0, name: 'Pisa S. Rossore', l: 'Pisa S. Rossore', role: 'board', t: cfg.from.time }, { f: 1, name: 'Firenze SMN', l: 'Firenze S.M.N.', role: 'alight', t: cfg.to.time }];
    else defs = [{ f: 0, name: 'Firenze SMN', l: 'Firenze S.M.N.', role: 'board', t: cfg.from.time }, { f: 1, name: 'Pisa S. Rossore', l: 'Pisa S. Rossore', role: 'alight', t: cfg.to.time }];
    return defs.map(function (d) { return { frac: d.f, name: d.name, label: d.l, role: d.role, time: d.t }; });
  }
  function roleFrac(keys, role) {
    for (var i = 0; i < keys.length; i++) if ((' ' + keys[i].role + ' ').indexOf(' ' + role + ' ') >= 0) return keys[i].frac;
    return keys.length ? keys[0].frac : 0;
  }
  function nextStationName(stops, now, afterIdx) {
    for (var i = Math.max(0, (afterIdx || 0) + 1); i < stops.length; i++) {
      var s = stops[i];
      var a = asMs(s.actualArrival) || asMs(s.scheduledArrival) || asMs(s.actualDeparture) || asMs(s.scheduledDeparture);
      if (a != null && a > now + 15000) return s;
    }
    return null;
  }
  function latestStopName(cfg, raw, now) {
    // Project only on the booked/displayed route for clarity; raw stop names are retained for labels.
    var stops = rawStops(raw);
    for (var i = stops.length - 1; i >= 0; i--) {
      var s = stops[i];
      var ar = asMs(s.actualArrival) || asMs(s.scheduledArrival);
      if (s.passed === true || (ar != null && ar < now)) return s.name;
    }
    return '';
  }

  function deriveTrain(cfg, raw, now, snapshot) {
    var isDb = cfg.kind === 'db';
    var tz = isDb ? TZ_DE : TZ_IT;
    var planDep = Date.parse(cfg.date + 'T' + cfg.from.time + ':00+01:00');
    var planArr = Date.parse(cfg.date + 'T' + cfg.to.time + ':00+01:00');
    var rawStatus = raw && typeof raw.status === 'string' ? raw.status : 'missing';
    var stops = rawStops(raw);
    var keys = isDb ? dbKeys(cfg) : itKeys(cfg, raw);
    if (isDb && raw && stops.length) {
      var b = stops[findStopIndex(stops, boardNames(cfg))];
      var a = stops[findStopIndex(stops, alightNames(cfg))];
      keys.forEach(function (k) {
        var role = ' ' + k.role + ' ';
        var s = role.indexOf(' board ') >= 0 ? b : role.indexOf(' alight ') >= 0 ? a : null;
        if (s) {
          var tv = role.indexOf(' board ') >= 0 ? (s.actualDeparture || s.scheduledDeparture) : (s.actualArrival || s.scheduledArrival);
          k.time = fmtTime(tv, tz);
        } else if (role.indexOf(' origin ') >= 0) {
          var first = stops[0]; k.time = fmtTime(first && (first.actualDeparture || first.scheduledDeparture), tz);
        } else if (role.indexOf(' destination ') >= 0) {
          var last = stops[stops.length - 1]; k.time = fmtTime(last && (last.actualArrival || last.scheduledArrival), tz);
        }
      });
    }
    var boardFrac = roleFrac(keys, 'board');
    var alightFrac = roleFrac(keys, 'alight');
    var destFrac = keys.length ? keys[keys.length - 1].frac : 1;
    var out = {
      mode: 'upcoming', pill: '未发车', primary: '', desc: '', keys: keys,
      progress: null, markerAt: boardFrac, markerKind: 'plan',
      delay: null, delayText: '', updatedTs: asMs(raw && (raw.fetchedAt || raw.lastUpdated)) || asMs(snapshot && snapshot.generatedAt),
      ageTs: asMs(snapshot && snapshot.generatedAt) || asMs(raw && raw.fetchedAt), sourceNote: raw && raw.provider === 'viaggiatreno' ? '官方最后探测站，非连续 GPS' : '公开运行数据，仅供参考'
    };
    function set(mode, pill, primary, desc, markerAt, progress, markerKind) {
      out.mode = mode; out.pill = pill; out.primary = primary; out.desc = desc;
      out.markerAt = markerAt == null ? boardFrac : markerAt;
      out.progress = progress == null ? null : clamp(progress, 0, 1);
      out.markerKind = markerKind || 'plan';
      return out;
    }
    var depLabel = cnDate(cfg.date, false) + ' ' + cfg.from.time;

    if (rawStatus === 'missing') {
      return set('waiting', '实时待连接', '正在读取列车运行数据…', '票面计划时刻仍可查看；到运行日将自动显示官方到发与位置。', boardFrac);
    }
    if (rawStatus === 'error') {
      return set('error', '实时离线', '实时数据暂时没有取到', '请先按票面计划时刻出行，稍后手动刷新；进站后以车站大屏和广播为准。', boardFrac);
    }
    if (rawStatus === 'no_data' || rawStatus === 'today_no_data') {
      return set('waiting', '等待官方数据', '官方实时接口暂未返回这趟车的信息', isDb ? '可能尚未开始运行、当日运行图调整或数据源延迟。请稍后刷新并核对车站大屏。' : '可能尚未发车、运行日数据未上线或接口暂不可用。票面计划时刻不变，请稍后刷新并核对站台屏幕。', boardFrac);
    }
    if (rawStatus === 'past') {
      return set('past', '行程已结束', '该运行日已结束，不再更新列车位置', '保留票面计划时刻作为行程记录。历史日期不会请求或显示实时位置。', alightFrac, null, 'past');
    }
    if (rawStatus === 'scheduled') {
      if (now >= planDep - 12 * 60000 && now < planArr + 6 * 3600000) {
        return set('waiting', '等待发车', now >= planDep ? '已到计划发车时段 · 等待官方实时数据' : '列车即将进入运行时段 · 正在等待实时数据', '计划 ' + depLabel + ' 从 ' + cfg.from.station + ' 出发。若正在站台候车，请以现场屏幕、广播与车体显示为准。', boardFrac);
      }
      if (now >= planArr + 6 * 3600000) {
        return set('past', '行程已结束', '本次列车计划运行时段已过', '未获取到持续实时到发记录，保留票面计划时刻作为行程记录。', alightFrac, null, 'past');
      }
      return set('upcoming', '未发车', '计划 ' + depLabel + ' 从 ' + cfg.from.station + ' 出发', '全程 ' + cfg.duration + '，计划 ' + cfg.to.time + ' 抵达 ' + cfg.to.station + '。未到运行日，仅显示官方时刻表与票面站台；运行日自动接入实时到发' + (isDb ? '和列车坐标。' : '，位置由意大利国铁最后探测站更新。'), boardFrac);
    }

    /* ---------- DB: bahn.expert journey details ---------- */
    if (isDb) {
      var bIdx = findStopIndex(stops, boardNames(cfg));
      var aIdx = findStopIndex(stops, alightNames(cfg));
      var bStop = bIdx >= 0 ? stops[bIdx] : null;
      var aStop = aIdx >= 0 ? stops[aIdx] : null;
      var firstStop = stops[0] || null;
      var lastStop = stops[stops.length - 1] || null;
      var actualTarget = asMs(aStop && (aStop.actualArrival || aStop.scheduledArrival)) || planArr;
      var actualBoardDep = asMs(bStop && (bStop.actualDeparture || bStop.scheduledDeparture)) || planDep;
      var startDep = asMs(firstStop && (firstStop.actualDeparture || firstStop.scheduledDeparture));
      var pos = rawStatus === 'live' ? dbStationProgress(cfg, raw, now) : null;
      var gps = rawStatus === 'live' ? visiblePosition(raw) : null;
      var delayVal = null;
      if (rawStatus === 'live' || rawStatus === 'arrived') {
        if (aStop && typeof aStop.arrivalDelay === 'number') delayVal = aStop.arrivalDelay;
        else if (bStop && typeof bStop.departureDelay === 'number') delayVal = bStop.departureDelay;
      }
      setDelay(out, delayVal, rawStatus);
      var goodStops = stops.length >= 2;
      if (rawStatus === 'arrived') {
        var terminal = raw.destination || (lastStop && lastStop.name) || cfg.to.station;
        var descDone = '德铁公开数据已标记列车到达全程终点。按行程，您在 ' + cfg.to.station + ' 下车（票面计划 ' + cfg.to.time + '）。';
        return set('arrived', '已到终点', '列车已抵达全程终点 ' + friendlyStation(terminal), descDone, destFrac, destFrac, 'past');
      }
      // status === live
      if (aStop && (aStop.passed === true || now >= actualTarget + 30000)) {
        var terminalName = (lastStop && lastStop.name) || cfg.to.station;
        var continues = canonical(terminalName) !== canonical(aStop.name);
        var descUserDone = '官方到发：' + cfg.to.station + ' 到达 ' + fmtTime(actualTarget, tz) + (delayVal ? '（' + dbDelayWord(delayVal) + '）' : '') + '。' +
          (continues ? '列车可能继续前往 ' + friendlyStation(terminalName) + '，请带好行李下车；地图标记仍代表列车当前所在位置。' : '列车已到达本次行程终点。');
        return set('arrived', '已抵达', '已抵达 ' + cfg.to.city + ' · ' + fmtTime(actualTarget, tz), descUserDone, pos != null ? pos : alightFrac, pos != null ? pos : alightFrac, 'live');
      }
      if (startDep && now < startDep - 30000) {
        return set('upcoming', '即将发车', '列车即将从 ' + friendlyStation(raw.origin || (firstStop && firstStop.name) || '始发站') + ' 始发', '实时运行数据已接入，尚未到始发时刻。您将在 ' + cfg.from.station + ' 上车（计划 ' + cfg.from.time + '）。', boardFrac);
      }
      var markerP = pos != null ? pos : boardFrac;
      if (bIdx > 0 && now < actualBoardDep - 15000) {
        return set('live', '运行中', '列车已从 ' + friendlyStation(raw.origin || (firstStop && firstStop.name)) + ' 发出，正前往 ' + cfg.from.station, '该车并非从您的上车站始发。' + (gps ? '位置来自德铁实时列车坐标，已投影到全程线路示意。' : '尚未取到连续坐标，标记按最近已过站推算。') + '请在 ' + cfg.from.time + ' 前到 ' + cfg.from.station + ' 候车，留意实际到发与大屏。', markerP, pos, pos != null ? 'live' : 'station');
      }
      var next = goodStops ? nextStationName(stops, now, 0) : null;
      var primary;
      if (next && canonical(next.name) === canonical(aStop && aStop.name)) primary = '即将抵达 ' + cfg.to.city + ' · 预计 ' + fmtTime(next.actualArrival || next.scheduledArrival, tz);
      else if (next) primary = '列车运行中 · 下一站 ' + friendlyStation(next.name);
      else primary = '列车运行中 · 正前往 ' + cfg.to.city;
      var how = gps ? '位置来自德铁公开的列车实时坐标，已投影到运行线路示意。' : (pos != null ? '未取到连续坐标，线路标记按最近已过站推算。' : '正在等待位置回传；站台与预测到发仍来自实时数据。');
      return set('live', '运行中', primary, how + ' 您将在 ' + cfg.to.station + ' 下车（票面 ' + cfg.to.time + '）。信号或接口波动时请以站台大屏为准。', markerP, pos, pos != null ? 'live' : 'station');
    }

    /* ---------- Italy: ViaggiaTreno (official last-detected station) ---------- */
    var iBoard = findStopIndex(stops, boardNames(cfg));
    var iAlight = findStopIndex(stops, alightNames(cfg));
    var iBoardStop = iBoard >= 0 ? stops[iBoard] : null;
    var iAlightStop = iAlight >= 0 ? stops[iAlight] : null;
    var lastStation = raw.lastStation || null;
    var lastIdx = lastStation ? findStopIndex(stops, [lastStation]) : -1;
    var posFrac = lastIdx >= 0 && stops.length > 1 ? lastIdx / (stops.length - 1) : null;
    var delayNow = typeof raw.delay === 'number' && isFinite(raw.delay) ? raw.delay : null;
    if (rawStatus === 'live' || rawStatus === 'arrived') setDelay(out, delayNow, rawStatus);

    if (rawStatus === 'arrived' || raw.arrived === true) {
      var arrivedAt = asMs(iAlightStop && (iAlightStop.actualArrival || iAlightStop.scheduledArrival));
      var termName = raw.destination || (stops.length ? stops[stops.length - 1].name : cfg.to.station);
      var descItDone = '意大利国铁实时数据已显示列车到达终点 ' + friendlyStation(termName) + '。您在 ' + cfg.to.city + '（' + cfg.to.station + '）下车' + (arrivedAt ? '，实际到达 ' + fmtTime(arrivedAt, tz) : '，票面计划 ' + cfg.to.time) + '。';
      return set('arrived', '已抵达', '已抵达 ' + cfg.to.city + (arrivedAt ? ' · ' + fmtTime(arrivedAt, tz) : ''), descItDone, posFrac != null ? posFrac : alightFrac, posFrac != null ? posFrac : alightFrac, 'past');
    }
    if (rawStatus === 'live') {
      if (raw.notDeparted || raw.nonPartito) {
        return set('waiting', '尚未发车', '官方状态：尚未发车 · 计划 ' + cfg.from.time + ' 从 ' + cfg.from.station + ' 出发', '实时接口已响应，但列车尚未启程。请留在站台附近，留意大屏/广播的站台与晚点通知。', boardFrac);
      }
      var aMs = asMs(iAlightStop && (iAlightStop.actualArrival || iAlightStop.scheduledArrival));
      if (iAlightStop && (iAlightStop.passed === true || (aMs != null && now >= aMs - 5000 && iAlightStop.actualArrival))) {
        var actualA = asMs(iAlightStop.actualArrival) || aMs || planArr;
        var stillGoing = lastIdx >= 0 && lastIdx > iAlight || raw.destination && canonical(raw.destination) !== canonical(iAlightStop.name);
        return set('arrived', '已抵达', '已抵达 ' + cfg.to.city + ' · ' + fmtTime(actualA, tz), '官方到发显示已在 ' + cfg.to.station + ' 到达' + (typeof iAlightStop.arrivalDelay === 'number' ? '（' + itDelayText(iAlightStop.arrivalDelay) + '）' : '') + '。' + (stillGoing ? '本车终点是 ' + friendlyStation(raw.destination || lastStation || '') + '，它可能继续行驶；请按本票站下车。地图仍显示整列车的最后探测站。' : '列车已到达终点。'), posFrac != null ? posFrac : alightFrac, posFrac != null ? posFrac : alightFrac, 'live');
      }
      var nextIt = lastIdx >= 0 && lastIdx + 1 < stops.length ? stops[lastIdx + 1] : (lastIdx < 0 ? nextStationName(stops, now, iBoard) : null);
      var itPrimary = lastStation ? '列车运行中 · 最近探测站 ' + friendlyStation(lastStation) : '列车运行中 · 等待位置回传';
      var nextText = '';
      if (nextIt) {
        var nt = asMs(nextIt.actualArrival) || asMs(nextIt.scheduledArrival) || asMs(nextIt.scheduledDeparture);
        nextText = '下一站 ' + friendlyStation(nextIt.name) + (nt ? '，计划 ' + fmtTime(nt, tz) : '') + '。';
      }
      var itDesc = (delayNow == null ? '官方暂未报告整列晚点。' : (delayNow > 0 ? '官方报告整列约晚点 ' + delayNow + ' 分钟。' : '官方报告当前正点。')) + ' ' + nextText + ' 位置来自意大利国铁「最后探测站」更新，是站点级信息而非连续 GPS；请提前返回站台并核对现场大屏。';
      return set('live', '运行中', itPrimary, itDesc, posFrac != null ? posFrac : boardFrac, posFrac, 'station');
    }
    return set('error', '状态未知', '暂无法判断列车当前状态', '已收到无法识别的数据格式，已回退为票面计划；请稍后刷新。', boardFrac);
  }
  function dbDelayWord(d) { return d > 0 ? '晚点 ' + d + ' 分钟' : d < 0 ? '早到 ' + Math.abs(d) + ' 分钟' : '正点'; }
  function itDelayText(d) { if (typeof d !== 'number' || !isFinite(d)) return ''; return d > 0 ? '晚点 ' + d + ' 分钟' : d < 0 ? '提前 ' + Math.abs(d) + ' 分钟' : '正点'; }
  function setDelay(out, d, rawStatus) {
    if (typeof d !== 'number' || !isFinite(d)) { out.delayText = ''; return; }
    out.delay = d;
    out.delayText = d > 0 ? '晚点 +' + Math.round(d) + ' 分钟' : d < 0 ? '提前 ' + Math.abs(Math.round(d)) + ' 分钟' : '正点';
    out.delayClass = d > 0 ? 'late' : 'ok';
    if (rawStatus === 'arrived' && d === 0) out.delayText = '准点到达';
  }

  /* ------------------------------------------------------------
     4. Page renderers
     ------------------------------------------------------------ */
  function renderCover() {
    var m = TRIP.meta;
    var cities = m.cities.map(function (c, i) {
      return (i ? '<span class="cr-line" aria-hidden="true"></span>' : '') + '<span class="cr-node"><i></i>' + esc(c) + '</span>';
    }).join('');
    var stats = [
      [m.nights, 'nights · 夜'],
      [Object.keys(TRIP.trains).length, 'trains · 段列车'],
      [TRIP.days.filter(function (d) { return d.hotel; }).length, 'stays · 间酒店'],
      [m.cities.length, 'cities · 座城']
    ].map(function (s) { return '<span class="cr-stat"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></span>'; }).join('');
    return '<section class="page cover-page" data-page="0" aria-label="封面：冬日出走">' +
      '<div class="cover">' +
        '<div class="cover-copy">' +
          '<div class="cover-eyebrow"><span class="rule"></span>WINTER JOURNEY<span class="dot"></span>2027<span class="vol">VOL. 01 · 私人手账</span></div>' +
          '<h1 class="cover-title"><span class="zh">冬日出走</span><span class="en">from the Rhine to the Tiber</span></h1>' +
          '<p class="cover-sub">德意七城<span>·</span>一场从莱茵河到台伯河的十二夜</p>' +
          '<p class="cover-lead">从莱茵河畔的哥特双塔，到阿尔卑斯山脚的童话城堡；从米兰的最后一顿晚餐，到托斯卡纳的红瓦与罗马的晨光。十三页冬日，六个站台，一本只属于你的旅行手账。</p>' +
          '<div class="cover-route" aria-label="路线：' + esc(m.cities.join('、')) + '">' + cities + '</div>' +
          '<div class="cover-stats">' + stats + '</div>' +
          '<div class="cover-actions"><button class="btn-primary" type="button" data-go="1">翻开第一日 ' + ICONS.arrowRight + '</button><small>左右滑动 · 键盘 ← → 翻阅</small></div>' +
          '<div class="cover-foot"><span>' + esc(m.dates) + '</span><span>RHINE → ALPS → TUSCANY → ROME</span></div>' +
        '</div>' +
        '<div class="cover-visual">' +
          '<img src="assets/photos/cologne.webp" alt="暮色里的科隆大教堂与霍亨索伦桥" decoding="async" draggable="false">' +
          '<div class="cover-edition">TRAVEL JOURNAL<b>No. 01</b></div>' +
          '<div class="cover-stamp"><small>WINTER</small><b>22·01</b><span>— 03·02 —</span><small>MMXXVII</small></div>' +
          '<div class="cover-photo-caption"><small>PROLOGUE · KÖLN</small><strong>第一声早安，给莱茵河。</strong><span>Und dann kam der Winter, leise wie ein Gedicht.</span></div>' +
          '<div class="cover-credit">KÖLN · RHINELAND · WINTER 2027</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function renderFlight(f) {
    return '<article class="flight-card accent-' + esc(f.accent || 'night') + '">' +
      '<div class="fc-top"><span class="fc-label">' + ICONS.plane + esc(f.label) + '</span><span class="fc-status">' + esc(f.status) + '</span></div>' +
      '<div class="fc-route">' + f.route.split('→').map(esc).join('<span class="arrow">' + '<svg viewBox="0 0 36 16" aria-hidden="true"><path d="M1 8h32M27 3l6 5-6 5"/></svg></span>') + '</div>' +
      '<div class="fc-number">' + esc(f.number) + '</div>' +
      '<div class="fc-meta"><div><small>日期 · 时刻</small><b>' + esc(f.time) + '</b></div><div><small>出发 · 航站楼</small><b>' + esc(f.airport) + '</b></div></div>' +
      (f.note ? '<p class="fc-note">' + esc(f.note) + '</p>' : '') +
    '</article>';
  }

  function renderHotel(h) {
    return '<article class="hotel-card">' +
      '<div class="hc-top"><span class="hc-label">' + ICONS.bed + 'STAY · 已预订</span><span class="hc-status">' + esc(h.status) + '</span></div>' +
      '<h3 class="hc-name">' + esc(h.name) + '</h3><div class="hc-sub">' + esc(h.sub) + '</div>' +
      '<div class="hc-dates"><div><small>入住 CHECK-IN</small><b>' + esc(shortDate(h.checkIn)) + '</b></div><div class="hc-nights">—<br>' + esc(h.nights) + ' 晚<br>—</div><div class="hc-end"><small>退房 CHECK-OUT</small><b>' + esc(shortDate(h.checkOut)) + '</b></div></div>' +
      '<div class="hc-room"><span>' + esc(h.room) + '</span><span class="hc-price">' + esc(h.total) + '</span></div>' +
      (h.note ? '<p class="hc-note">' + esc(h.note) + '</p>' : '') +
    '</article>';
  }

  function renderVoucher(v) {
    var bits = String(v.date || '').split(' ');
    var day = bits[0] ? shortDate(bits[0]).replace('.', ' / ') : '';
    var time = bits[1] || '';
    return '<article class="voucher-card">' +
      '<div class="v-top"><span class="v-label">' + ICONS.spark + 'E-TICKET · 已出票预约</span><span class="v-price">' + esc(v.price) + '</span></div>' +
      '<h3 class="v-title">' + esc(v.title) + '</h3><p class="v-sub">' + esc(v.sub) + '</p>' +
      '<div class="v-main"><div class="v-when"><small>入场日期 · 预约时段</small><b>' + esc(day) + (time ? ' · ' + esc(time) : '') + '</b><span>' + esc(v.extra) + '</span></div>' +
      '<a class="v-thumb" href="' + esc(v.image) + '" target="_blank" rel="noopener noreferrer" aria-label="在新标签页打开完整票面与票码"><img src="' + esc(v.image) + '" alt="' + esc(v.imageAlt) + '" loading="lazy" decoding="async" draggable="false"><span>查看完整票码 ↗</span></a></div>' +
      '<div class="v-foot"><div class="v-code"><small>票号 / 预约码</small><b>' + esc(v.code) + '</b></div><a class="ticket-btn" href="' + esc(v.image) + '" target="_blank" rel="noopener noreferrer">' + ICONS.ticket + '<span>' + esc(v.linkLabel || '打开票码') + '</span></a></div>' +
    '</article>';
  }

  function renderMap(cfg, raw, d) {
    var W = 760, H = 178, L = 36, R = 724, BASE = 98, AMP = 16;
    var phase = ({ ice316: 0.25, ice1073: 1.35, fr9527: 0.85, reg18359: 0.2, reg18413: 1.6, fr9519: 0.55 })[cfg.id] || 0.4;
    function xAt(p) { return L + p * (R - L); }
    function yAt(p) { return BASE + AMP * Math.sin(p * Math.PI * 1.7 + phase); }
    var pts = [];
    for (var i = 0; i <= 80; i++) { var p = i / 80; pts.push(xAt(p).toFixed(1) + ' ' + yAt(p).toFixed(1)); }
    var pathD = 'M ' + pts.join(' L ');
    var activePct = d.progress == null ? 0 : Math.round(clamp(d.progress, 0, 1) * 1000) / 10;
    var gradId = 'rg-' + cfg.id;
    var svg = '<svg class="route-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(cfg.name) + ' 线路示意">' +
      '<defs><linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="var(--map-a)"/><stop offset="100%" stop-color="var(--map-b)"/></linearGradient></defs>' +
      '<path class="base-route" d="' + pathD + '"/>' +
      (activePct > 0 ? '<path class="active-glow" d="' + pathD + '" pathLength="100" stroke-dasharray="' + activePct + ' 100" style="stroke:url(#' + gradId + ')"/>' +
        '<path class="active-route" d="' + pathD + '" pathLength="100" stroke-dasharray="' + activePct + ' 100" style="stroke:url(#' + gradId + ')"/>' : '') +
      d.keys.map(function (k) { return '<circle class="map-dot" cx="' + xAt(k.frac).toFixed(1) + '" cy="' + yAt(k.frac).toFixed(1) + '" r="' + (k.frac === 0 || k.frac === 1 ? 4.3 : 3.5) + '"/>'; }).join('') +
    '</svg>';
    var labels = d.keys.map(function (k, idx) {
      var x = xAt(k.frac), y = yAt(k.frac);
      var side = idx % 2 === 0 ? 'top' : 'bottom';
      // Visual rhythm: outer stations point outwards; middle alternates around the curve.
      if (d.keys.length === 3) side = idx === 1 ? 'bottom' : 'top';
      if (d.keys.length === 4) side = idx === 1 || idx === 2 ? 'bottom' : 'top';
      var align = k.frac < 0.08 ? 'left' : k.frac > 0.92 ? 'right' : 'center';
      return '<div class="map-station pos-' + side + ' align-' + align + '" style="left:' + (x / W * 100).toFixed(2) + '%">' +
        '<b>' + esc(k.label || friendlyStation(k.name)) + '</b>' + (k.time ? '<span>' + esc(k.time) + '</span>' : '') + '</div>';
    }).join('');
    var markerHtml = '';
    if (d.markerAt != null && isFinite(d.markerAt)) {
      var mp = clamp(d.markerAt, 0, 1);
      var mx = xAt(mp) / W * 100, my = yAt(mp) / H * 100;
      var kind = d.markerKind || 'plan';
      markerHtml = '<div class="map-train kind-' + kind + '" style="left:' + mx.toFixed(2) + '%;top:' + my.toFixed(2) + '%" title="' + esc(cfg.name) + '" aria-hidden="true">' + ICONS.train + '</div>';
    }
    return '<div class="tc-map"><div class="scheme">' + svg + labels + markerHtml + '</div></div>';
  }

  function renderTrainCard(cfg, now, snapshot) {
    var raw = snapshot.trains[cfg.id] || null;
    var d = deriveTrain(cfg, raw, now, snapshot);
    var pf = platformOf(raw, cfg, 'from');
    var pt = platformOf(raw, cfg, 'to');
    var hasQr = !cfg.needsAppCheck;
    var delayHtml = d.delayText ? '<span class="tc-live-delay ' + esc(d.delayClass || '') + '">' + esc(d.delayText) + '</span>' : '<span class="tc-live-delay"></span>';
    var updatedLines = d.updatedTs != null
      ? '更新 ' + esc(fmtStamp(d.updatedTs)) + '<br>' + esc(ageText(d.updatedTs, now)) + (state.fetchError ? '<br>刷新失败，稍后重试' : '')
      : (state.fetchError ? '刷新失败<br>稍后重试' : '等待同步');
    var mapHeading = cfg.kind === 'db'
      ? (d.mode === 'live' || (d.mode === 'arrived' && d.markerKind === 'live') ? 'LIVE MAP · 德铁实时线路' : 'ROUTE PREVIEW · 运行线路示意')
      : (d.mode === 'live' || d.mode === 'arrived' ? 'LIVE MAP · 意大利国铁最后探测站' : 'ROUTE PREVIEW · 运行线路示意');
    var ticketLabel = cfg.needsAppCheck ? '查看 Omio 行程凭证' : (cfg.kind === 'db' ? '打开 DB 车票码' : '打开电子票与票码');
    return '<article class="train-card accent-' + esc(cfg.accent) + '" data-train="' + esc(cfg.id) + '" id="train-' + esc(cfg.id) + '" aria-label="' + esc(cfg.name) + ' 实时列车动态">' +
      '<div class="tc-top"><div class="tc-id"><span class="tc-badge' + (String(cfg.badge).length > 2 ? ' text' : '') + '">' + esc(cfg.badge) + '</span><div><span class="tc-op">' + esc(cfg.da) + ' · ' + esc(cnDate(cfg.date, false)) + ' ' + esc(cfg.weekday || '') + '</span><h3 class="tc-name">' + esc(cfg.name) + '</h3></div></div><span class="live-status st-' + esc(d.mode) + '">' + esc(d.pill) + '</span></div>' +
      '<div class="tc-route">' +
        '<div class="tc-end"><span class="label">DEPARTURE · 出发</span><span class="tc-time">' + esc(cfg.from.time) + '</span><span class="tc-station">' + esc(cfg.from.station) + '</span><span class="tc-city">' + esc(cfg.from.city) + '</span><span class="tc-platform' + (pf.tbd ? ' is-tbd' : '') + '"><i>站台</i><b>' + esc(pf.text) + '</b></span></div>' +
        '<div class="tc-mid"><span class="tc-duration">' + esc(cfg.duration) + '</span><span class="tc-rail"><span class="rail-end l"></span><span class="rail-icon">' + ICONS.trainMark + '</span><span class="rail-end r"></span></span>' + delayHtml + '</div>' +
        '<div class="tc-end right"><span class="label">ARRIVAL · 到达</span><span class="tc-time">' + esc(cfg.to.time) + '</span><span class="tc-station">' + esc(cfg.to.station) + '</span><span class="tc-city">' + esc(cfg.to.city) + '</span><span class="tc-platform' + (pt.tbd ? ' is-tbd' : '') + '"><i>站台</i><b>' + esc(pt.text) + '</b></span></div>' +
      '</div>' +
      '<div class="tc-sub"><span class="tc-seat">' + ICONS.seat + esc(cfg.seat) + '</span><span class="tc-price">' + esc(cfg.price) + '</span></div>' +
      '<p class="tc-note">' + esc(cfg.validity || cfg.note) + '</p>' +
      (cfg.needsAppCheck ? '<div class="tc-warning">' + ICONS.warn + '<span><b>先确认有效票：</b>' + esc(cfg.note.replace(/^重要：/, '')) + '</span></div>' : (cfg.note ? '<p class="tc-note">' + esc(cfg.note) + '</p>' : '')) +
      '<div class="tc-live">' +
        '<div class="tc-live-top"><span class="lt-left"><span class="lt-dot" aria-hidden="true"></span>' + esc(mapHeading) + '</span><button type="button" class="live-refresh' + (state.fetching ? ' is-loading' : '') + '" data-live-refresh aria-label="立即刷新实时列车数据">' + ICONS.refresh + '刷新</button></div>' +
        renderMap(cfg, raw, d) +
        '<div class="live-info is-' + esc(d.mode) + '"><div><div class="live-primary">' + esc(d.primary) + '</div><p class="live-desc">' + esc(d.desc) + '</p></div><div class="live-updated">' + updatedLines + '</div></div>' +
      '</div>' +
      '<div class="tc-actions"><a class="ticket-btn" href="' + esc(cfg.image) + '" target="_blank" rel="noopener noreferrer">' + ICONS.ticket + '<span>' + esc(ticketLabel) + '</span><span class="arr">↗</span></a><div><div class="tc-pax">' + esc(cfg.pax) + '</div><div class="tc-code">' + (cfg.needsAppCheck ? '凭证号' : '票号 / PNR') + ' <b>' + esc(cfg.needsAppCheck ? cfg.ticketCode : (cfg.ticketCode || '—')) + '</b></div></div></div>' +
    '</article>';
  }

  function renderTimeline(d) {
    var items = (d.schedule || []).map(function (it) {
      var t = String(it.t || '');
      var long = !/^\d{1,2}:\d{2}$/.test(t);
      var cls = ['tl-item'];
      if (it.alert) cls.push('is-alert'); else if (it.train || !long) cls.push('is-key');
      if (long) cls.push('is-long');
      return '<li class="' + cls.join(' ') + '">' +
        '<div class="tl-time">' + esc(t) + '</div>' +
        '<div class="tl-rail" aria-hidden="true"><span class="tl-dot"></span></div>' +
        '<div class="tl-content">' + (it.tag ? '<span class="tl-tag">' + esc(it.tag) + '</span>' : '') + '<h4 class="tl-title">' + esc(it.title) + '</h4><p class="tl-text">' + esc(it.text) + '</p></div>' +
      '</li>';
    }).join('');
    return '<div class="timeline-wrap"><div class="tl-heading"><span class="zh">当日行程</span><span class="en">The day, hour by hour</span><span class="rule"></span></div><ol class="tl-list">' + items + '</ol>' +
      ((d.tips && d.tips.length) ? '<div class="tips-box"><div class="tips-head">' + ICONS.bookmark + '旅行者备忘</div><ul>' + d.tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
    '</div>';
  }

  function renderDay(d, pageIndex, now, snapshot) {
    var chips = (d.chips || []).map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('');
    var stayMini = d.staySmall ? '<div class="stay-mini">' + ICONS.bed + '<span>今晚继续住 <b>' + esc(d.staySmall.replace(/^连住\s*/, '')) + '</b></span></div>' : '';
    var main = '';
    if (d.trains && d.trains.length) {
      main += '<div class="train-stack">' + d.trains.map(function (id) { return TRIP.trains[id] ? renderTrainCard(TRIP.trains[id], now, snapshot) : ''; }).join('') + '</div>';
    }
    if (d.flight) main += renderFlight(d.flight);
    if (d.hotel) main += renderHotel(d.hotel);
    if (d.vouchers && d.vouchers.length) main += '<div class="voucher-stack">' + d.vouchers.map(renderVoucher).join('') + '</div>';
    main += renderTimeline(d);
    var pos = d.photoPos ? ' style="object-position:' + esc(d.photoPos) + '"' : '';
    return '<section class="page day-page theme-' + esc(d.theme) + '" data-page="' + pageIndex + '" data-day="' + esc(d.n) + '" aria-label="第 ' + esc(d.n) + ' 日：' + esc(d.title) + '">' +
      '<div class="day-inner">' +
        '<header class="day-head">' +
          '<div class="day-eyebrow"><span class="day-no"><span>DAY</span><b>' + pad(d.n) + '</b></span><span>' + esc(d.short) + ' · ' + esc(d.wd) + '</span><span class="bar"></span><span>' + esc(d.phase) + '</span><span class="en">' + esc(d.en) + '</span></div>' +
          '<div class="day-title-row"><h2 class="day-title">' + esc(d.title) + '</h2><span class="day-place-big" aria-hidden="true">' + esc(d.place) + '</span></div>' +
          '<p class="day-lead">' + esc(d.lead) + '</p>' +
        '</header>' +
        '<div class="day-grid">' +
          '<aside class="day-aside">' +
            '<figure class="photo-card"><span class="photo-frame">FRAME ' + pad(d.n) + ' / 13</span><img src="' + esc(d.photo) + '" alt="' + esc(d.photoCaption) + '" loading="' + (pageIndex <= 2 ? 'eager' : 'lazy') + '" decoding="async" draggable="false"' + pos + '><figcaption>' + esc(d.photoCaption) + '</figcaption></figure>' +
            '<div class="day-chips">' + chips + '</div>' + stayMini +
          '</aside>' +
          '<div class="day-main">' + main + '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------
     5. Overlays
     ------------------------------------------------------------ */
  function walletItems() {
    var arr = [];
    // Built in travel order: each day's trains first, then any timed admission voucher.
    TRIP.days.forEach(function (d) {
      (d.trains || []).forEach(function (id) {
        var t = TRIP.trains[id];
        if (!t) return;
        arr.push({ kind: t.kind, cls: t.kind === 'db' ? 'db' : (t.accent === 'fr' ? 'fr' : 'reg'), icon: t.kind === 'db' ? 'DB' : (t.accent === 'fr' ? 'FR' : 'R'), title: t.name + ' · ' + t.from.city + ' → ' + t.to.city, meta: cnDate(t.date, false) + ' · ' + t.from.time + ' → ' + t.to.time + ' · ' + t.from.station + ' → ' + t.to.station, code: t.needsAppCheck ? '凭证 ' + t.ticketCode : '票号 ' + t.ticketCode + (t.bookingNo && t.kind === 'db' ? ' · 订单 ' + t.bookingNo : ''), href: t.image, label: t.needsAppCheck ? '查看凭证 ↗' : '打开车票码 ↗', warn: !!t.needsAppCheck });
      });
      (d.vouchers || []).forEach(function (v) { arr.push({ kind: 'voucher', cls: 'art', icon: '票', title: v.title, meta: v.date + ' · ' + v.sub, code: '预约码 ' + v.code, href: v.image, label: v.linkLabel || '打开预约凭证 ↗' }); });
    });
    return arr;
  }
  function openOverview() {
    var m = TRIP.meta;
    var html = '<p class="ov-intro">左右滑动，或在下方任选一天直接翻到对应页。' + esc(m.dates) + ' · 十二夜 · 十三日。带「实时列车」的日期，运行日会自动显示官方到发与位置。</p><div class="ov-grid">' +
      '<button class="ov-cover" type="button" data-goto="0"><b>封面 · 冬日出走</b><span>从莱茵河到台伯河 · 2027 私人手账</span></button>';
    TRIP.days.forEach(function (d) {
      var nTrains = (d.trains || []).length;
      var extra = nTrains ? ' · ' + nTrains + ' 段实时列车' : (d.vouchers && d.vouchers.length ? ' · 含预约票码' : (d.flight ? ' · 航班' : ''));
      html += '<button class="ov-day' + (state.index === d.n ? ' is-current' : '') + '" type="button" data-goto="' + d.n + '"><span class="ov-num">' + pad(d.n) + '</span><span class="ov-info"><small>' + esc(d.date.replace(/-/g, '.')) + ' · ' + esc(d.wd) + ' · ' + esc(d.phase) + '</small><b>' + esc(d.title) + '</b><em>' + esc(d.place) + extra + '</em></span></button>';
    });
    html += '</div>';
    showOverlay('overview', 'CONTENTS · 2027', '十三日 · 全部行程', html);
  }
  function openWallet() {
    var items = walletItems();
    var html = '<p class="ov-intro">共 ' + items.length + ' 份凭证 · 点击「打开车票码」在新标签页查看完整票面。二维码 / Aztec 码含真实乘车或入场信息，仅限本人检票使用。</p><div class="wallet-list">' +
      items.map(function (it) {
        return '<div class="w-row"><span class="w-ico ' + esc(it.cls) + '">' + esc(it.icon) + '</span><div class="w-main"><b>' + esc(it.title) + '</b><small>' + esc(it.meta) + '</small><br><small><code>' + esc(it.code) + '</code>' + (it.warn ? ' · <b>需在 Omio App 出示有效票</b>' : '') + '</small></div><a class="w-open" href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer">' + esc(it.label) + '</a></div>';
      }).join('') +
      '</div><div class="warn-note">注意：两张 Regionale（18359 / 18413）的 Omio PDF 只是行程凭证，票面印有 NOT VALID FOR TRAVEL；站内链接不能替代有效车票，请提前在 Omio App 内确认并激活/下载有效票。DB 车票为指定车次票（Zugbindung），《最后的晚餐》与梵蒂冈博物馆须按时段入场。</div>' +
      '<p class="overlay-foot"><b>隐私提醒：</b>本页把票据图片直接发布在静态站点中，推荐仅为本人私有访问；请勿将票夹链接或票据截图公开转发到社交平台。若链接不慎外泄，请立即联系出票方改签/重发并下线站点。</p>';
    showOverlay('wallet', 'TRAVEL WALLET · 8 份凭证', '随身票夹', html);
  }
  function showOverlay(kind, kicker, title, html) {
    var overlay = $('#overlay');
    if (!overlay) return;
    if (!state.overlay) state.lastFocus = document.activeElement;
    state.overlay = kind;
    $('#overlayKicker').textContent = kicker;
    $('#overlayTitle').textContent = title;
    $('#overlayBody').innerHTML = html;
    overlay.hidden = false;
    document.body.classList.add('has-overlay');
    var close = $('.overlay-close', overlay);
    if (close) close.focus({ preventScroll: true });
  }
  function closeOverlay() {
    var overlay = $('#overlay');
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    state.overlay = null;
    document.body.classList.remove('has-overlay');
    if (state.lastFocus && typeof state.lastFocus.focus === 'function') { try { state.lastFocus.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    state.lastFocus = null;
  }

  /* ------------------------------------------------------------
     6. Navigation
     ------------------------------------------------------------ */
  function applyTransform(offsetPx, instant) {
    var track = $('#track');
    if (!track) return;
    if (instant) track.style.transition = 'none';
    var dx = offsetPx || 0;
    track.style.transform = dx ? 'translate3d(calc(' + (-state.index * 100) + '% + ' + dx + 'px),0,0)' : 'translate3d(' + (-state.index * 100) + '%,0,0)';
    if (instant) { void track.offsetWidth; track.style.transition = ''; }
  }
  function goTo(index, opts) {
    opts = opts || {};
    var next = clamp(Math.round(Number(index) || 0), 0, PAGES - 1);
    state.index = next;
    var track = $('#track');
    if (track) track.classList.remove('dragging');
    applyTransform(0, !!opts.instant);
    $$('.page', track).forEach(function (p, i) { p.inert = i !== next; p.setAttribute('aria-hidden', i === next ? 'false' : 'true'); });
    updateChrome();
    hideSwipeTip();
  }
  function updateChrome() {
    var pct = (state.index / (PAGES - 1)) * 100;
    var prog = $('#topProgress'); if (prog) prog.style.width = pct + '%';
    var prev = $('#prevBtn'), next = $('#nextBtn');
    if (prev) prev.disabled = state.index === 0;
    if (next) next.disabled = state.index === PAGES - 1;
    var kicker = $('#dockKicker'), title = $('#dockTitle');
    if (state.index === 0) {
      if (kicker) kicker.textContent = 'TRAVEL JOURNAL · 2027';
      if (title) title.textContent = '2027 · 冬日出走';
    } else {
      var d = TRIP.days[state.index - 1];
      if (kicker) kicker.textContent = 'DAY ' + pad(d.n) + ' / ' + DAY_COUNT + ' · ' + d.short + ' ' + d.wd + ' · ' + d.phase;
      if (title) title.textContent = d.title;
    }
    var dots = $('#dockDots');
    if (dots) {
      var dotHtml = '';
      for (var i = 0; i < PAGES; i++) dotHtml += '<span class="dock-dot' + (i === 0 ? ' is-cover' : '') + (i === state.index ? ' is-active' : '') + '"></span>';
      dots.innerHTML = dotHtml;
    }
    var center = $('#dockCenter');
    if (center) center.setAttribute('aria-label', state.index === 0 ? '打开全部行程总览' : '打开全部行程总览，当前第 ' + state.index + ' 日');
  }
  function showSwipeTip() {
    var tip = $('#swipeTip');
    if (!tip || state.index !== 0 || state.overlay) return;
    tip.classList.add('show');
    clearTimeout(state.tipTimer);
    state.tipTimer = setTimeout(hideSwipeTip, 5200);
  }
  function hideSwipeTip() { var tip = $('#swipeTip'); if (tip) tip.classList.remove('show'); clearTimeout(state.tipTimer); }

  /* pointer / touch drag with axis locking, so vertical reading stays natural */
  function bindGestures() {
    var viewport = $('#viewport');
    if (!viewport) return;
    viewport.addEventListener('pointerdown', function (e) {
      if (state.overlay || state.drag) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest && e.target.closest('a,button,input,select,textarea')) return;
      state.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, dx: 0, axis: null, t: performance.now() };
    });
    viewport.addEventListener('pointermove', function (e) {
      var g = state.drag;
      if (!g || g.id !== e.pointerId) return;
      var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          g.axis = 'x';
          try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
          $('#track').classList.add('dragging');
          $$('.page').forEach(function (p) { p.classList.add('is-dragging'); });
          hideSwipeTip();
        } else { g.axis = 'y'; state.drag = null; return; }
      }
      if (g.axis !== 'x') return;
      var resist = 1;
      if ((state.index === 0 && dx > 0) || (state.index === PAGES - 1 && dx < 0)) resist = 0.26;
      g.dx = dx * resist;
      g.lastT = performance.now();
      applyTransform(g.dx, false);
      if (e.pointerType !== 'touch' && e.cancelable) e.preventDefault();
    }, { passive: false });
    function finish(e) {
      var g = state.drag;
      if (!g || g.id !== e.pointerId) return;
      state.drag = null;
      var track = $('#track');
      if (track) track.classList.remove('dragging');
      $$('.page').forEach(function (p) { p.classList.remove('is-dragging'); });
      if (g.axis !== 'x') return;
      var elapsed = Math.max(1, performance.now() - (g.lastT || g.t));
      var velocity = g.dx / elapsed; // px per ms
      var threshold = Math.min(110, Math.max(42, viewport.clientWidth * 0.13));
      var target = state.index;
      if (g.dx < -threshold || velocity < -0.45) target = state.index + 1;
      else if (g.dx > threshold || velocity > 0.45) target = state.index - 1;
      goTo(target);
    }
    viewport.addEventListener('pointerup', finish);
    viewport.addEventListener('pointercancel', finish);
    viewport.addEventListener('dragstart', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
    // Horizontal trackpad / shift-wheel flipping (throttled)
    var acc = 0, lastWheel = 0;
    viewport.addEventListener('wheel', function (e) {
      if (state.overlay) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.35 || Math.abs(e.deltaX) < 6) { acc = 0; return; }
      var now = Date.now();
      if (now - lastWheel > 420) acc = 0;
      lastWheel = now;
      acc += e.deltaX;
      if (Math.abs(acc) > 58 && now - state.wheelLock > 720) {
        goTo(state.index + (acc > 0 ? 1 : -1));
        acc = 0; state.wheelLock = now;
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------
     7. Live snapshot refresh
     ------------------------------------------------------------ */
  function updateLiveCards() {
    var now = Date.now();
    $$('#track .train-card').forEach(function (card) {
      var id = card.getAttribute('data-train');
      var cfg = TRIP.trains[id];
      if (!cfg) return;
      var tmp = document.createElement('div');
      tmp.innerHTML = renderTrainCard(cfg, now, state.live);
      var fresh = tmp.firstElementChild;
      if (fresh) card.parentNode.replaceChild(fresh, card);
    });
  }
  function fetchLive(manual) {
    if (state.fetching) return Promise.resolve();
    if (!manual && state.fetchedAt && Date.now() - state.fetchedAt < 45000) return Promise.resolve();
    if (!('fetch' in window)) return Promise.resolve();
    state.fetching = true;
    state.fetchError = null;
    setRefreshSpinning(true);
    return fetch(LIVE_URL + '?t=' + Date.now(), { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then(function (data) {
        var snap = normalizeSnapshot(data);
        if (!snap || !snap.trains) throw new Error('bad snapshot');
        // Keep the most recently fetched record per train if a partial snapshot arrives.
        state.live = snap;
        state.fetchedAt = Date.now();
        state.fetchError = null;
      })
      .catch(function (err) { state.fetchError = String(err && err.message || err); })
      .then(function () { state.fetching = false; updateLiveCards(); });
  }
  function setRefreshSpinning(on) {
    $$('[data-live-refresh]').forEach(function (b) { b.classList.toggle('is-loading', on); });
  }

  /* ------------------------------------------------------------
     8. Boot
     ------------------------------------------------------------ */
  function init() {
    var track = $('#track');
    if (!track) return;
    var now = Date.now();
    var html = renderCover();
    TRIP.days.forEach(function (d, i) { html += renderDay(d, i + 1, now, state.live); });
    track.innerHTML = html;

    var brand = $('#brandHome'); if (brand) brand.addEventListener('click', function () { closeOverlay(); goTo(0); });
    var prev = $('#prevBtn'); if (prev) prev.addEventListener('click', function () { goTo(state.index - 1); });
    var next = $('#nextBtn'); if (next) next.addEventListener('click', function () { goTo(state.index + 1); });
    var center = $('#dockCenter'); if (center) center.addEventListener('click', openOverview);
    var ovBtn = $('#openOverview'); if (ovBtn) ovBtn.addEventListener('click', openOverview);
    var wBtn = $('#openWallet'); if (wBtn) wBtn.addEventListener('click', openWallet);
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      var go = t.closest('[data-goto]');
      if (go) { var idx = Number(go.getAttribute('data-goto')); closeOverlay(); goTo(idx); return; }
      if (t.closest('[data-go]')) { goTo(Number(t.closest('[data-go]').getAttribute('data-go'))); return; }
      if (t.closest('[data-close]')) { closeOverlay(); return; }
      if (t.closest('[data-live-refresh]')) { fetchLive(true); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (state.overlay) { e.preventDefault(); closeOverlay(); } return; }
      if (state.overlay) {
        if (e.key === 'Tab') {
          var focusables = $$('a[href],button:not([disabled])', $('#overlay')).filter(function (el) { return el.offsetParent !== null; });
          if (!focusables.length) return;
          var first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(state.index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(state.index - 1); }
      else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); goTo(PAGES - 1); }
    });
    bindGestures();
    goTo(0, { instant: true });
    setTimeout(showSwipeTip, 1300);

    // Live data: initial snapshot renders immediately; refresh from the live branch in background.
    setTimeout(function () { fetchLive(false); }, 900);
    setInterval(function () { fetchLive(false); }, REFRESH_MS);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) fetchLive(false); });
    // Time-based status changes (departure / arrival thresholds) without refetching.
    setInterval(function () { if (!state.fetching) updateLiveCards(); }, 60000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
