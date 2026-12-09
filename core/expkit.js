/* =====================================================================
   ExpKit v1.0 — a shared experiment toolkit for browser experiments.
   Plain JavaScript, no build step. Exposes window.ExpKit.

   What it gives every demo:
   1. App shell: setup screen (participant, seed, settings form, presets),
      full-screen stage, Esc-to-stop, debrief screen.
   2. Settings layer: a form generated from a parameter list; presets;
      URL overrides (?n=2&trials=40); copy / paste / download config JSON.
   3. Session logger: meta (device, screen, refresh rate), config snapshot,
      trials table, timestamped event log, named data streams.
   4. Measurement: keyboard + click logging, mouse sampling (coalesced
      events), mouse kinematics, dwell heatmap.
   5. Debrief: summary tiles, charts, trajectory plots, trials table,
      data dictionary, export to CSV / JSON / PNG, copy, raw view.
   All times are milliseconds from session start (performance.now()).
   ===================================================================== */
(function () {
  'use strict';
  const K = { version: '1.0.0' };

  /* ---------- small utilities ---------- */
  K.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.rng = seed => { let a = (seed >>> 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  K.shuffle = (arr, r = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  K.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
  K.sleep = ms => new Promise(r => setTimeout(r, ms));
  K.frame = () => new Promise(r => requestAnimationFrame(() => r(performance.now())));
  K.mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN;
  K.median = a => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  K.sd = a => { if (a.length < 2) return NaN; const m = K.mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  K.round = (x, d = 1) => (x == null || !isFinite(x)) ? null : +x.toFixed(d);
  K.fmt = (x, d = 0) => (x == null || !isFinite(x)) ? '—' : Number(x).toFixed(d);
  K.stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };

  /* Inverse of the standard normal distribution (Acklam's method) — used for d' (sensitivity). */
  K.zInv = p => {
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const lo = 0.02425; let q, r;
    if (p < lo) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - lo) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };
  /* Signal detection: hit rate, false-alarm rate, d' and criterion c, with the log-linear correction
     (add 0.5 to each count, 1 to each total) so 100% or 0% rates do not give infinity. */
  K.sdt = (hits, misses, fas, crs) => {
    const hr = (hits + 0.5) / (hits + misses + 1), far = (fas + 0.5) / (fas + crs + 1);
    return { hr, far, dprime: K.zInv(hr) - K.zInv(far), c: -(K.zInv(hr) + K.zInv(far)) / 2 };
  };

  /* ---------- export helpers ---------- */
  K.toCSV = rows => {
    if (!rows || !rows.length) return '';
    const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
    const cell = v => { if (v == null) return ''; if (typeof v === 'object') v = JSON.stringify(v); v = String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\n');
  };
  K.toast = msg => { const t = document.createElement('div'); t.className = 'xk-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); };
  K.save = (filename, data, mime = 'text/plain') => {
    try {
      const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      K.toast('Saving ' + filename + ' — if nothing downloads (preview frames block it), use Copy or Raw data.');
    } catch (e) { K.toast('Download blocked here — use Copy or Raw data.'); }
  };
  K.copy = async text => { try { await navigator.clipboard.writeText(text); K.toast('Copied to clipboard'); } catch (e) { K.toast('Copy blocked — open "Raw data" below and select the text.'); } };

  /* ---------- session: the single source of truth for all data ---------- */
  K.session = o => {
    const t0 = performance.now();
    const S = {
      t0, config: o.config || {}, trials: [], events: [], streams: {},
      meta: {
        task: o.task, task_version: o.version || '1', kit_version: K.version,
        participant: o.participant || 'P000', session_id: Math.random().toString(36).slice(2, 10), seed: o.seed,
        started_iso: new Date().toISOString(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        user_agent: navigator.userAgent, screen_px: `${screen.width}x${screen.height}`, viewport_px: `${innerWidth}x${innerHeight}`,
        device_pixel_ratio: devicePixelRatio, refresh_hz: null, aborted: false
      }
    };
    S.t = (ts = performance.now()) => +(ts - t0).toFixed(2);
    S.log = (type, data = {}, ts) => { const ev = { t: S.t(ts), type, ...data }; S.events.push(ev); return ev; };
    S.trial = row => { const r = { participant: S.meta.participant, session_id: S.meta.session_id, trial: S.trials.length + 1, ...row }; S.trials.push(r); return r; };
    S.stream = (name, row) => (S.streams[name] ||= []).push(row);
    S.end = () => { S.meta.ended_iso = new Date().toISOString(); S.meta.duration_s = K.round((performance.now() - t0) / 1000, 1); };
    S.json = dict => JSON.stringify({ meta: S.meta, config: S.config, dictionary: dict, trials: S.trials, events: S.events, streams: S.streams }, null, 1);
    return S;
  };
  /* Measures the screen refresh rate over ~40 frames (stimulus timing is quantised to frames). */
  K.estimateHz = async (n = 40) => { let last = await K.frame(); const d = []; for (let i = 0; i < n; i++) { const t = await K.frame(); d.push(t - last); last = t; } return K.round(1000 / K.median(d), 1); };

  /* ---------- mouse sampling ---------- */
  K.mouseTracker = (el, opts = {}) => {
    const T = { all: [], cur: null, clicks: [] }, maxAll = opts.maxAll || 250000;
    const rel = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const move = e => {
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      for (const ev of (list && list.length ? list : [e])) {
        const p = rel(ev), s = { t: ev.timeStamp, x: p.x, y: p.y };
        if (T.cur) T.cur.push(s);
        if (T.all.length < maxAll) T.all.push(s);
      }
    };
    const down = e => { const p = rel(e), a = e.target.closest && e.target.closest('[data-aoi]'); T.clicks.push({ t: e.timeStamp, x: p.x, y: p.y, button: e.button, aoi: a ? a.dataset.aoi : '' }); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', down);
    T.begin = () => (T.cur = []);
    T.end = () => { const c = T.cur || []; T.cur = null; return c; };
    T.stop = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down); };
    T.size = () => { const r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; };
    return T;
  };

  /* ---------- mouse kinematics ----------
     pts: [{t,x,y}] in any spatial unit (px or normalised). Options:
     t0 = trial onset (ms), end = {x,y} ideal end point, pauseMs = gap that counts as a pause,
     minMove = smallest x movement that counts toward a direction change.
     Deviation sign: positive = to the LEFT of the straight start→end line as seen on screen. */
  K.kinematics = (pts, o = {}) => {
    const out = { samples: pts.length };
    if (pts.length < 2) return out;
    const s = pts[0], e = o.end || pts[pts.length - 1], t0 = o.t0 ?? s.t;
    const dx = e.x - s.x, dy = e.y - s.y, L = Math.hypot(dx, dy) || 1e-9;
    let path = 0, md = 0, auc = 0, pDev = 0, pProj = 0, vmax = 0, tv = null, pauses = 0, flips = 0, dir = 0, acc = 0, init = null;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const dev = -((dx * (p.y - s.y) - dy * (p.x - s.x)) / L);
      const proj = (dx * (p.x - s.x) + dy * (p.y - s.y)) / L;
      if (Math.abs(dev) > Math.abs(md)) md = dev;
      if (init == null && Math.hypot(p.x - s.x, p.y - s.y) > (o.initDist ?? 0.01 * L)) init = p.t - t0;
      if (i) {
        const q = pts[i - 1], d = Math.hypot(p.x - q.x, p.y - q.y), dt = p.t - q.t;
        path += d; auc += (dev + pDev) / 2 * (proj - pProj);
        if (dt > 0) { const v = d / dt * 1000; if (v > vmax) { vmax = v; tv = p.t - t0; } }
        if (dt >= (o.pauseMs ?? 100)) pauses++;
        acc += p.x - q.x;
        if (Math.abs(acc) >= (o.minMove ?? 0.02 * L)) { const nd = Math.sign(acc); if (dir && nd !== dir) flips++; dir = nd; acc = 0; }
      }
      pDev = dev; pProj = proj;
    }
    const mt = pts[pts.length - 1].t - s.t;
    Object.assign(out, {
      initiation_ms: K.round(init, 1), movement_ms: K.round(mt, 1), path_length: K.round(path, 4), straight_length: K.round(L, 4),
      efficiency: K.round(L / (path || 1e-9), 3), max_deviation: K.round(md, 4), auc: K.round(auc, 5),
      peak_velocity: K.round(vmax, 3), t_peak_velocity_ms: K.round(tv, 1), mean_velocity: K.round(path / Math.max(mt, 1) * 1000, 3),
      pauses, x_flips: flips
    });
    return out;
  };
  /* Resample a path to n equal time steps (to average trajectories across trials). */
  K.timeNormalize = (pts, n = 101) => {
    if (pts.length < 2) return [];
    const t0 = pts[0].t, T = pts[pts.length - 1].t - t0 || 1, out = []; let j = 0;
    for (let i = 0; i < n; i++) {
      const tt = t0 + T * i / (n - 1);
      while (j < pts.length - 2 && pts[j + 1].t < tt) j++;
      const a = pts[j], b = pts[j + 1], f = b.t === a.t ? 0 : Math.min(1, Math.max(0, (tt - a.t) / (b.t - a.t)));
      out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
    }
    return out;
  };

  /* ---------- heatmap (dwell-weighted or click-weighted) ---------- */
  K.heatmap = (w, h, cell = 6) => {
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell), g = new Float32Array(cols * rows);
    const H = {
      w, h, cell, cols, rows, g,
      add(x, y, wt = 1) { const c = Math.floor(x / cell), r = Math.floor(y / cell); if (c >= 0 && r >= 0 && c < cols && r < rows) g[r * cols + c] += wt; },
      /* each sample weighted by how long the pointer stayed there (time to next sample, capped) */
      addPath(pts, cap = 300) { for (let i = 0; i < pts.length - 1; i++) H.add(pts[i].x, pts[i].y, Math.min(pts[i + 1].t - pts[i].t, cap)); },
      render(canvas, o = {}) {
        const radius = o.radius || 26, ctx = canvas.getContext('2d');
        canvas.width = w; canvas.height = h;
        if (o.background) o.background(ctx, w, h); else ctx.clearRect(0, 0, w, h);
        let max = 0; for (const v of g) if (v > max) max = v;
        if (!max) return canvas;
        const brush = document.createElement('canvas'); brush.width = brush.height = radius * 2;
        const bc = brush.getContext('2d'), gr = bc.createRadialGradient(radius, radius, 0, radius, radius, radius);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); bc.fillStyle = gr; bc.fillRect(0, 0, radius * 2, radius * 2);
        const off = document.createElement('canvas'); off.width = w; off.height = h; const oc = off.getContext('2d');
        for (let i = 0; i < g.length; i++) if (g[i] > 0) {
          oc.globalAlpha = Math.min(1, Math.sqrt(g[i] / max)) * 0.35;
          oc.drawImage(brush, (i % cols) * cell + cell / 2 - radius, Math.floor(i / cols) * cell + cell / 2 - radius);
        }
        const lutC = document.createElement('canvas'); lutC.width = 256; lutC.height = 1; const lc = lutC.getContext('2d'), lg = lc.createLinearGradient(0, 0, 256, 0);
        [[0, '#0a5cff'], [0.35, '#00c2d6'], [0.55, '#00a05a'], [0.75, '#ffb400'], [1, '#e6261f']].forEach(([s, c]) => lg.addColorStop(s, c));
        lc.fillStyle = lg; lc.fillRect(0, 0, 256, 1); const lut = lc.getImageData(0, 0, 256, 1).data;
        const img = oc.getImageData(0, 0, w, h), d = img.data;
        for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (!a) continue; const k = a * 4; d[i] = lut[k]; d[i + 1] = lut[k + 1]; d[i + 2] = lut[k + 2]; d[i + 3] = Math.min(255, 40 + a * (o.alpha || 0.9)); }
        oc.putImageData(img, 0, 0); ctx.drawImage(off, 0, 0);
        return canvas;
      }
    };
    return H;
  };

  /* ---------- charts (SVG, responsive by viewBox) ---------- */
  const niceTicks = (a, b, n = 5) => { const st0 = (b - a) / n, mag = 10 ** Math.floor(Math.log10(st0 || 1)), f = st0 / mag, st = (f > 5 ? 10 : f > 2 ? 5 : f > 1 ? 2 : 1) * mag, out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(+v.toFixed(10)); return out; };
  K.chart = (el, o) => {
    const W = 640, H = o.height || 260, m = { l: 56, r: 16, t: 26, b: 42 };
    const all = o.series.flatMap(s => s.points).filter(p => isFinite(p.x) && isFinite(p.y));
    if (!all.length) { el.innerHTML = '<p class="xk-mute">No data for this chart.</p>'; return; }
    let x0 = o.xMin ?? Math.min(...all.map(p => p.x)), x1 = o.xMax ?? Math.max(...all.map(p => p.x));
    let y0 = o.yMin ?? Math.min(0, ...all.map(p => p.y)), y1 = o.yMax ?? Math.max(...all.map(p => p.y)) * 1.05;
    if (x1 === x0) x1 = x0 + 1; if (y1 === y0) y1 = y0 + 1;
    const X = x => m.l + (x - x0) / (x1 - x0) * (W - m.l - m.r), Y = y => H - m.b - (y - y0) / (y1 - y0) * (H - m.t - m.b);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${K.esc(o.title || 'chart')}" font-size="12" fill="currentColor">`;
    for (const v of niceTicks(y0, y1)) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end" opacity=".7">${v}</text>`;
    for (const v of (o.xTicks || niceTicks(x0, x1, 6))) s += `<text x="${X(v)}" y="${H - m.b + 16}" text-anchor="middle" opacity=".7">${v}</text>`;
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(y0)}" y2="${Y(y0)}" stroke="currentColor" stroke-opacity=".5"/>`;
    s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle">${K.esc(o.xLabel || '')}</text><text transform="translate(14 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle">${K.esc(o.yLabel || '')}</text>`;
    o.series.forEach((se, i) => {
      const c = se.color || ['#0a5cff', '#e6261f', '#00a05a', '#ffb400'][i % 4], pts = se.points.filter(p => isFinite(p.x) && isFinite(p.y));
      if (se.type !== 'dots' && pts.length > 1) s += `<polyline fill="none" stroke="${c}" stroke-width="${se.width || 2.5}" points="${pts.map(p => X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join(' ')}"/>`;
      if (se.type !== 'line') s += pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${se.r || 3.5}" fill="${c}" fill-opacity="${p.o ?? 0.85}"/>`).join('');
      s += `<rect x="${m.l + 8 + i * 150}" y="6" width="12" height="12" rx="2" fill="${c}"/><text x="${m.l + 26 + i * 150}" y="16">${K.esc(se.name || '')}</text>`;
    });
    el.innerHTML = s + '</svg>';
  };
  K.bars = (el, items, o = {}) => {
    const max = Math.max(...items.map(i => i.value || 0), 1e-9);
    el.innerHTML = items.map(i => `<div style="display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr) 6.5em;gap:8px;align-items:center;margin:6px 0;font-size:14px"><span>${K.esc(i.label)}</span><div style="background:color-mix(in srgb,currentColor 8%,transparent);border-radius:4px;height:18px"><i style="display:block;height:100%;border-radius:4px;width:${Math.max(0, (i.value || 0) / max * 100)}%;background:${i.color || 'var(--blue)'}"></i></div><b style="text-align:end;font-variant-numeric:tabular-nums">${K.fmt(i.value, o.digits || 0)}${o.unit || ''}</b></div>`).join('');
  };
  /* Paths in their own coordinate system (w×h), e.g. normalised mouse trajectories. */
  K.paths = (el, o) => {
    const { w, h } = o; let s = `<svg viewBox="${o.x0 || 0} ${o.y0 || 0} ${w} ${h}" font-size="${h * 0.035}" fill="currentColor">${o.under || ''}`;
    for (const p of o.paths) if (p.pts.length > 1) s += `<polyline fill="none" stroke="${p.color}" stroke-width="${p.width || h * 0.004}" stroke-opacity="${p.opacity ?? 0.5}" stroke-linejoin="round" points="${p.pts.map(q => q.x.toFixed(4) + ',' + q.y.toFixed(4)).join(' ')}"/>`;
    el.innerHTML = s + (o.over || '') + '</svg>';
  };
  K.tiles = (el, items) => { el.innerHTML = items.map(i => `<div class="xk-tile"><b>${K.esc(i.value)}</b><span>${K.esc(i.label)}</span></div>`).join(''); };
  K.table = (rows, max = 400) => {
    if (!rows.length) return '<p class="xk-mute">No rows.</p>';
    const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
    return `<div class="xk-scroll"><table class="xk-t"><thead><tr>${cols.map(c => `<th>${K.esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, max).map(r => `<tr>${cols.map(c => `<td>${K.esc(typeof r[c] === 'object' && r[c] ? JSON.stringify(r[c]) : r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length > max ? `<p class="xk-mute">Showing ${max} of ${rows.length} rows — export for all.</p>` : ''}`;
  };

  /* ---------- the app shell ---------- */
  const COMMON_DICT = [
    { name: 'participant', unit: 'text', desc: 'Participant code typed on the setup screen.' },
    { name: 'session_id', unit: 'text', desc: 'Random id of this run; joins trials, events and streams.' },
    { name: 'trial', unit: 'count', desc: 'Trial number, starting at 1.' },
    { name: 't (events)', unit: 'ms', desc: 'Time since session start, from performance.now() (sub-millisecond clock).' }
  ];

  K.app = A => {
    const LS = 'expkit:' + A.id;
    const defaults = Object.fromEntries(A.params.filter(p => p.key).map(p => [p.key, p.default]));
    let values = { ...defaults };
    try { Object.assign(values, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) { }
    const q = new URLSearchParams(location.search);
    for (const p of A.params) if (p.key && q.has(p.key)) values[p.key] = cast(p, q.get(p.key));
    function cast(p, v) { if (p.type === 'bool') return v === true || v === 'true' || v === '1' || v === 'on'; if (p.type === 'number') return Number(v); return v; }
    const dict = COMMON_DICT.concat(A.measures || []);

    document.title = A.title + ' · Experiment Prompt Lab';
    document.body.style.setProperty('--lc', A.color || '#0a5cff');
    document.body.insertAdjacentHTML('afterbegin', `
<header class="xk-top"><span class="lvl">${K.esc(A.level)}</span><div><h1>${K.esc(A.title)}</h1><div class="xk-mute">${K.esc(A.blurb || '')}</div></div><a class="back" href="../index.html">← Back to the lab map</a></header>
<main class="xk-wrap">
 <div id="xk-setup" class="xk-grid">
  <section class="xk-card"><h2>What happens</h2><div>${A.instructions || ''}</div>
   <h3>Run</h3><div class="xk-form">
    <div class="xk-field"><label for="xk-pid">Participant code</label><input id="xk-pid" type="text" value="P001"></div>
    <div class="xk-field"><label for="xk-seed">Random seed (blank = new each run)</label><input id="xk-seed" type="text" inputmode="numeric" placeholder="e.g. 42"></div>
    <small class="xk-mute">Same seed + same settings = the same trial order. Esc stops a run at any time and opens the debrief with what was recorded.</small>
    <div class="xk-row"><button class="xk-btn primary" id="xk-start">Start</button>${A.demoButton ? `<button class="xk-btn" id="xk-auto">Autopilot test run</button>` : ''}</div>
   </div>
   ${A.prompt ? `<h3>Prompt that builds this page</h3><details class="xk-raw"><summary>Show prompt</summary><textarea readonly id="xk-prompt">${K.esc(A.prompt)}</textarea><button class="xk-btn" id="xk-copyprompt">Copy prompt</button></details>` : ''}
  </section>
  <section class="xk-card"><h2>Settings</h2>
   <div class="xk-row" style="margin-bottom:10px"><label for="xk-preset">Preset</label><select id="xk-preset" style="max-width:240px"><option value="">— choose —</option>${Object.keys(A.presets || {}).map(k => `<option>${K.esc(k)}</option>`).join('')}</select><button class="xk-btn" id="xk-reset">Defaults</button></div>
   <form class="xk-form" id="xk-form"></form>
   <details class="xk-raw"><summary>Config as JSON (copy, paste, share)</summary><textarea id="xk-cfgtxt"></textarea>
    <div class="xk-row"><button class="xk-btn" id="xk-cfgapply">Apply pasted JSON</button><button class="xk-btn" id="xk-cfgcopy">Copy</button><button class="xk-btn" id="xk-cfgsave">Download .json</button></div>
    <p class="xk-mute">Tip: on a deployed copy you can also override any setting in the address, e.g. <code>?${A.params.filter(p => p.key).slice(0, 2).map(p => p.key + '=' + p.default).join('&')}</code></p></details>
  </section>
 </div>
 <div id="xk-debrief" hidden></div>
</main>
<div class="xk-stage" id="xk-stage"><div class="xk-hint">Esc = stop and open the debrief</div></div>`);
    const $ = id => document.getElementById(id);
    const form = $('xk-form'), stage = $('xk-stage');

    function renderForm() {
      form.innerHTML = A.params.map(p => {
        if (p.group) return `<div class="xk-group">${K.esc(p.group)}</div>`;
        const v = values[p.key], id = 'xk-p-' + p.key;
        let inp;
        if (p.type === 'select') inp = `<select id="${id}" data-k="${p.key}">${p.options.map(o => `<option ${String(o) === String(v) ? 'selected' : ''}>${K.esc(o)}</option>`).join('')}</select>`;
        else if (p.type === 'bool') inp = `<input type="checkbox" id="${id}" data-k="${p.key}" ${v ? 'checked' : ''}>`;
        else if (p.type === 'number') inp = `<input type="number" id="${id}" data-k="${p.key}" value="${v}" ${p.min != null ? `min="${p.min}"` : ''} ${p.max != null ? `max="${p.max}"` : ''} step="${p.step || 1}">`;
        else inp = `<input type="text" id="${id}" data-k="${p.key}" value="${K.esc(v)}">`;
        return `<div class="xk-field"><label for="${id}">${K.esc(p.label)}${p.unit ? ` <span class="xk-mute">(${K.esc(p.unit)})</span>` : ''}</label>${inp}${p.help ? `<small>${K.esc(p.help)}</small>` : ''}</div>`;
      }).join('');
      $('xk-cfgtxt').value = JSON.stringify(values, null, 2);
    }
    form.addEventListener('input', e => {
      const k = e.target.dataset.k; if (!k) return; const p = A.params.find(x => x.key === k);
      let v = p.type === 'bool' ? e.target.checked : e.target.value; v = cast(p, v);
      if (p.type === 'number' && !isFinite(v)) return;
      values[k] = v; $('xk-preset').value = ''; $('xk-cfgtxt').value = JSON.stringify(values, null, 2);
      try { localStorage.setItem(LS, JSON.stringify(values)); } catch (er) { }
    });
    $('xk-preset').onchange = e => { const p = A.presets[e.target.value]; if (p) { values = { ...defaults, ...p }; renderForm(); $('xk-preset').value = e.target.value; } };
    $('xk-reset').onclick = () => { values = { ...defaults }; renderForm(); };
    $('xk-cfgapply').onclick = () => { try { values = { ...defaults, ...JSON.parse($('xk-cfgtxt').value) }; renderForm(); K.toast('Config applied'); } catch (e) { K.toast('That is not valid JSON'); } };
    $('xk-cfgcopy').onclick = () => K.copy($('xk-cfgtxt').value);
    $('xk-cfgsave').onclick = () => K.save(`${A.id}_config.json`, $('xk-cfgtxt').value, 'application/json');
    if ($('xk-copyprompt')) $('xk-copyprompt').onclick = () => K.copy(A.prompt);
    renderForm();

    let lastCtx = null;
    async function start(autopilot = false) {
      const seedTxt = $('xk-seed').value.trim(), seed = seedTxt ? (parseInt(seedTxt, 10) >>> 0) : Math.floor(Math.random() * 1e9);
      const S = K.session({ task: A.id, version: A.version, participant: $('xk-pid').value.trim() || 'P000', seed, config: { ...values } });
      S.meta.autopilot = autopilot;
      $('xk-setup').hidden = true; $('xk-debrief').hidden = true;
      stage.classList.add('on');
      let abortFn; const aborted = new Promise(r => abortFn = r);
      const ctx = {
        S, cfg: { ...values }, stage, rng: K.rng(seed), autopilot, aborted: false, figures: [],
        clear() { [...stage.children].forEach(c => { if (!c.classList.contains('xk-hint')) c.remove(); }); },
        add(html) { const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild; stage.appendChild(el); return el; },
        async wait(ms) { await Promise.race([K.sleep(ms), aborted]); if (ctx.aborted) throw new Error('aborted'); },
        /* waits for one of `keys` (KeyboardEvent.key values, ' ' = space) or timeout; rt measured from `since` */
        waitKey(keys, timeout = Infinity, since = performance.now()) {
          return new Promise(res => {
            let to;
            const h = e => { if (keys.includes(e.key)) { e.preventDefault(); done({ key: e.key, t: e.timeStamp, rt: e.timeStamp - since }); } };
            const done = r => { clearTimeout(to); removeEventListener('keydown', h); res(r); };
            addEventListener('keydown', h);
            if (isFinite(timeout)) to = setTimeout(() => done({ key: null, t: null, rt: null }), timeout);
            aborted.then(() => done({ key: null, t: null, rt: null }));
          });
        },
        async message(html, btn = 'Continue (space)') {
          const el = ctx.add(`<div class="xk-center"><div style="max-width:640px;background:#fff;color:#111;padding:28px;border-radius:12px;text-align:start">${html}<p><button class="xk-btn primary">${K.esc(btn)}</button></p></div></div>`);
          await new Promise(r => { el.querySelector('button').onclick = r; const h = e => { if (e.key === ' ') { removeEventListener('keydown', h); r(); } }; addEventListener('keydown', h); aborted.then(r); if (autopilot) setTimeout(r, 300); });
          el.remove(); if (ctx.aborted) throw new Error('aborted');
        },
        /* single 0–100 rating (e.g. overall workload); NASA-TLX would be six of these */
        async rating(question, left = 'Very low', right = 'Very high') {
          const el = ctx.add(`<div class="xk-center"><div class="xk-rating"><b>${K.esc(question)}</b><input type="range" min="0" max="100" value="50"><div class="xk-row" style="justify-content:space-between"><span>${K.esc(left)}</span><output>50</output><span>${K.esc(right)}</span></div><button class="xk-btn primary">Submit</button></div></div>`);
          const r = el.querySelector('input'), out = el.querySelector('output'); r.oninput = () => out.textContent = r.value;
          const v = await new Promise(res => { el.querySelector('button').onclick = () => res(+r.value); aborted.then(() => res(null)); if (autopilot) setTimeout(() => res(Math.round(ctx.rng() * 100)), 300); });
          el.remove(); return v;
        }
      };
      lastCtx = ctx;
      const onKey = e => { S.log('key', { key: e.key, code: e.code, repeat: e.repeat }, e.timeStamp); if (e.key === 'Escape') { ctx.aborted = true; S.meta.aborted = true; abortFn(); } };
      addEventListener('keydown', onKey);
      ctx.clear(); ctx.add(`<div class="xk-center"><div style="font-size:22px">Measuring screen refresh…</div></div>`);
      S.meta.refresh_hz = await K.estimateHz(); ctx.clear();
      S.log('session_start', { refresh_hz: S.meta.refresh_hz });
      const runP = Promise.resolve().then(() => A.run(ctx)).catch(e => { if (e.message !== 'aborted') { console.error(e); S.log('error', { message: e.message }); } });
      await Promise.race([runP, aborted]);
      ctx.aborted = true; abortFn();
      await Promise.race([runP, K.sleep(500)]);   // grace period: lets the task write its partial trial after Esc
      S.log('session_end'); S.end();
      removeEventListener('keydown', onKey);
      if (ctx.cleanup) try { ctx.cleanup(); } catch (e) { }
      ctx.clear(); stage.classList.remove('on');
      showDebrief(ctx);
    }
    $('xk-start').onclick = () => start(false);
    if ($('xk-auto')) $('xk-auto').onclick = () => start(true);

    function showDebrief(ctx) {
      const S = ctx.S, d = $('xk-debrief'), base = `${A.id}_${S.meta.participant}_${K.stamp()}`;
      d.hidden = false;
      d.innerHTML = `
<div class="xk-row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0;font-size:26px">Debrief ${S.meta.aborted ? '<span class="xk-mute">(stopped early)</span>' : ''}</h2>
 <div class="xk-row"><button class="xk-btn primary" id="xk-again">Run again</button><button class="xk-btn" id="xk-back">Back to settings</button></div></div>
<section class="xk-card" style="margin-bottom:18px"><div id="xk-dtask"></div></section>
<div class="xk-grid">
 <section class="xk-card"><h2>Export data</h2>
  <p class="xk-mute">Trials = one row per trial. Events = every timestamped action. Streams = continuous samples (mouse, camera, tracking). JSON = everything, including settings and the data dictionary.</p>
  <div class="xk-row" id="xk-exp"></div>
  <details class="xk-raw"><summary>Raw data (select and copy if downloads are blocked)</summary><textarea readonly id="xk-rawtxt"></textarea></details></section>
 <section class="xk-card"><h2>Session</h2><div id="xk-meta"></div></section>
</div>
<section class="xk-card" style="margin-top:18px"><h2>Trials</h2>${K.table(S.trials)}</section>
<section class="xk-card" style="margin-top:18px"><h2>Data dictionary</h2><p class="xk-mute">What each exported column means, and its unit.</p><div class="xk-scroll"><table class="xk-t xk-dd"><thead><tr><th>Column</th><th>Unit</th><th>Meaning</th></tr></thead><tbody>${dict.map(m => `<tr><td>${K.esc(m.name)}</td><td>${K.esc(m.unit)}</td><td>${K.esc(m.desc)}</td></tr>`).join('')}</tbody></table></div></section>`;
      $('xk-meta').innerHTML = K.table(Object.entries(S.meta).map(([k, v]) => ({ field: k, value: v })), 50);
      const json = S.json(dict);
      $('xk-rawtxt').value = json;
      const btns = [
        ['Trials CSV', () => K.save(base + '_trials.csv', K.toCSV(S.trials), 'text/csv')],
        ['Events CSV', () => K.save(base + '_events.csv', K.toCSV(S.events), 'text/csv')],
        ...Object.keys(S.streams).map(n => [`${n} stream CSV`, () => K.save(`${base}_${n}.csv`, K.toCSV(S.streams[n]), 'text/csv')]),
        ['Full JSON', () => K.save(base + '.json', json, 'application/json')],
        ['Dictionary CSV', () => K.save(base + '_dictionary.csv', K.toCSV(dict), 'text/csv')],
        ['Copy JSON', () => K.copy(json)]
      ];
      $('xk-exp').innerHTML = btns.map((b, i) => `<button class="xk-btn" data-i="${i}">${K.esc(b[0])}</button>`).join('');
      $('xk-exp').onclick = e => { const i = e.target.dataset.i; if (i != null) btns[i][1](); };
      $('xk-again').onclick = () => start(false);
      $('xk-back').onclick = () => { d.hidden = true; $('xk-setup').hidden = false; scrollTo(0, 0); };
      try { A.debrief(ctx, $('xk-dtask')); } catch (e) { console.error(e); $('xk-dtask').textContent = 'Debrief error: ' + e.message; }
      for (const f of ctx.figures) {
        const b = document.createElement('button'); b.className = 'xk-btn'; b.textContent = f.name + ' PNG';
        b.onclick = () => f.canvas.toBlob(bl => bl && K.save(`${base}_${f.name.replace(/\W+/g, '_')}.png`, bl, 'image/png'));
        $('xk-exp').insertBefore(b, $('xk-exp').lastElementChild);
      }
      scrollTo(0, 0);
    }
    return { start };
  };

  window.ExpKit = K;
})();
