/* ===================== 6. CHARTS =====================
   Survey charts on the Project Report page.
   1. Draw built-in SVG charts at once (always works, also offline).
   2. Try to load Chart.js (with SRI) ONLY on this page; if it arrives within
      4 seconds, replace the SVG charts with Chart.js charts. */

let chartPromise = null;
let chartInstances = [];

function loadChartJs() {
  if (window.Chart) return Promise.resolve(true);
  if (chartPromise) return chartPromise;
  chartPromise = new Promise(resolve => {
    const s = document.createElement('script');
    s.src = CHART_URL;
    s.integrity = CHART_SRI;
    s.crossOrigin = 'anonymous';
    s.referrerPolicy = 'no-referrer';
    const timer = setTimeout(() => resolve(false), CHART_TIMEOUT_MS);
    s.onload = () => { clearTimeout(timer); resolve(!!window.Chart); };
    s.onerror = () => { clearTimeout(timer); chartPromise = null; resolve(false); };
    document.head.appendChild(s);
  });
  return chartPromise;
}

function surveyData() { return state.report || validateSurvey(BUILTIN_SURVEY); }

/* --- Fallback SVG charts (no library, no inline styles) --- */
function svgBarChart(ch) {
  const max = Math.max(1, ...ch.values);
  const rowH = 34, labelW = 200, barW = 290, W = labelW + barW + 50;
  const H = ch.values.length * rowH + 10;
  const rows = ch.labels.map((label, i) => {
    const w = Math.max(2, Math.round(ch.values[i] / max * barW));
    const y = 5 + i * rowH;
    const short = Array.from(label).length > 26 ? Array.from(label).slice(0, 25).join('') + '…' : label;
    return `<g><title>${esc(label)}: ${esc(ch.values[i])}</title>
      <text x="${labelW - 8}" y="${y + 21}" text-anchor="end">${esc(short)}</text>
      <rect x="${labelW}" y="${y + 6}" width="${w}" height="22" rx="6" fill="${PALETTE[ch.type === 'bar' ? i % PALETTE.length : 0]}"></rect>
      <text x="${labelW + w + 6}" y="${y + 22}" font-weight="700">${esc(ch.values[i])}</text></g>`;
  }).join('');
  return `<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ch.title)}" direction="ltr">${rows}</svg>`;
}
function svgDoughnut(ch) {
  const total = sum(ch.values) || 1;
  const r = 60, C = 2 * Math.PI * r;
  let acc = 0;
  const segs = ch.values.map((v, i) => {
    const len = v / total * C;
    const seg = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="${ch.type === 'pie' ? 60 : 32}"
      stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}" transform="rotate(-90 90 90)"><title>${esc(ch.labels[i])}: ${esc(v)}</title></circle>`;
    acc += len;
    return seg;
  }).join('');
  const legend = ch.labels.map((l, i) => `<g transform="translate(200 ${20 + i * 26})"><rect width="16" height="16" rx="4" fill="${PALETTE[i % PALETTE.length]}"></rect>
    <text x="24" y="13">${esc(l)}: ${esc(ch.values[i])} (${Math.round(ch.values[i] / total * 100)}%)</text></g>`).join('');
  const h = Math.max(185, 30 + ch.labels.length * 26);
  return `<svg class="chart-svg" viewBox="0 0 480 ${h}" role="img" aria-label="${esc(ch.title)}" direction="ltr">${segs}${legend}</svg>`;
}
function fallbackChart(ch) { return (ch.type === 'pie' || ch.type === 'doughnut') ? svgDoughnut(ch) : svgBarChart(ch); }

function chartCard(ch, i) {
  const table = `<details><summary>${T('showNumbers')}</summary><div class="table-wrap"><table class="data"><thead><tr><th>${esc(ch.title)}</th><th>${esc(ch.unit || '#')}</th></tr></thead>
    <tbody>${ch.labels.map((l, j) => `<tr><td>${esc(l)}</td><td>${esc(ch.values[j])}</td></tr>`).join('')}</tbody></table></div></details>`;
  return `<figure class="card chart-card"><h3>${esc(ch.title)}</h3><div class="chart-box" data-chart="${i}">${fallbackChart(ch)}</div>
    <figcaption class="small muted">${ch.unit ? esc(ch.unit) : ''}</figcaption>${table}</figure>`;
}

function destroyCharts() { chartInstances.forEach(c => { try { c.destroy(); } catch (e) { /* ignore */ } }); chartInstances = []; }

/* Called after the report page is on screen. */
function enhanceCharts() {
  destroyCharts();
  ui.chartEngine = 'fallback';
  const data = surveyData();
  if (!data) return;
  loadChartJs().then(ok => {
    if (!ok || !window.Chart || parseRoute().name !== 'report') return;
    const reduce = state.reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-chart]').forEach(box => {
      const ch = data.charts[Number(box.dataset.chart)];
      if (!ch) return;
      const canvas = document.createElement('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', ch.title);
      box.textContent = '';
      box.classList.add('has-canvas');
      box.appendChild(canvas);
      const round = ch.type === 'pie' || ch.type === 'doughnut';
      chartInstances.push(new window.Chart(canvas, {
        type: round ? ch.type : 'bar',
        data: { labels: ch.labels, datasets: [{ label: ch.unit || ch.title, data: ch.values,
          backgroundColor: round || ch.type === 'bar' ? ch.labels.map((_, k) => PALETTE[k % PALETTE.length]) : PALETTE[0], borderRadius: round ? 0 : 6 }] },
        options: { responsive: true, maintainAspectRatio: false, indexAxis: ch.type === 'hbar' ? 'y' : 'x', animation: reduce ? false : { duration: 600 },
          plugins: { legend: { display: round, position: 'bottom' } } },
      }));
    });
    ui.chartEngine = 'chartjs';
    const note = document.getElementById('chartEngine');
    if (note) note.textContent = t('engineChartjs');
  });
}
