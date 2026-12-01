/* Cálculo do perfil e gráficos em SVG (usados na tela e no PDF). */
window.DiscEngine = (function () {
  const { FACTORS, COLORS, QUESTIONS, POS_VALUES, PATTERNS, INFO } = window.DISC;
  const FONT = "Inter, 'Segoe UI', Roboto, Arial, sans-serif";
  const NAVY = '#0F2A4A', GRID = '#E3E8EF', MUTED = '#6B7A90';

  const fmt = (n, d = 1) => Number(n).toFixed(d).replace('.', ',');
  const to100 = (s) => Math.round(((s - 1) / 6) * 100);

  function valueOf(q, pos) { return q.inv ? POS_VALUES[5 - pos] : POS_VALUES[pos]; }

  function compute(answers) {
    const values = { D: [], I: [], S: [], C: [] };
    const bySteps = { D: [[], [], [], []], I: [[], [], [], []], S: [[], [], [], []], C: [[], [], [], []] };
    QUESTIONS.forEach((q, idx) => {
      const pos = answers[q.id];
      if (pos === undefined || pos === null) return;
      const v = valueOf(q, pos);
      values[q.f].push(v);
      bySteps[q.f][Math.floor(idx / 10)].push(v);
    });
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
    const scores = {};
    FACTORS.forEach((f) => { scores[f] = Math.round(avg(values[f]) * 10) / 10; });
    const steps = {};
    FACTORS.forEach((f) => { steps[f] = bySteps[f].map(avg); });

    const order = [...FACTORS].sort((a, b) => scores[b] - scores[a] || FACTORS.indexOf(a) - FACTORS.indexOf(b));
    const [p, s] = order;
    const combina = scores[s] >= 4 && to100(scores[p]) - to100(scores[s]) < 20;
    const code = combina ? p + s : p;
    const total = FACTORS.reduce((t, f) => t + scores[f], 0) || 1;
    const pct = {};
    FACTORS.forEach((f) => { pct[f] = (scores[f] / total) * 100; });
    const ritmo = ((scores.D + scores.I) - (scores.S + scores.C)) / 2; // -6..6 (ativo +)
    const foco = ((scores.I + scores.S) - (scores.D + scores.C)) / 2; // -6..6 (pessoas +)
    const altos = FACTORS.filter((f) => scores[f] >= 4);
    const amplitude = scores[p] - scores[order[3]];
    const desvio = {};
    FACTORS.forEach((f) => {
      const m = avg(values[f]);
      desvio[f] = Math.sqrt(avg(values[f].map((v) => (v - m) ** 2)));
    });
    return {
      scores, values, steps, order, primary: p, secondary: s, code, combina,
      pattern: PATTERNS[code], pct, ritmo, foco, altos, amplitude, desvio
    };
  }

  /* ---------- helpers ---------- */
  const svg = (w, h, body, extra = '') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" style="font-family:${FONT};display:block" ${extra}>${body}</svg>`;
  const txt = (x, y, t, o = {}) =>
    `<text x="${x}" y="${y}" font-size="${o.size || 12}" font-weight="${o.w || 500}" fill="${o.fill || NAVY}" text-anchor="${o.anchor || 'middle'}" ${o.extra || ''}>${t}</text>`;

  /* 1. Colunas */
  function bars(scores, opt = {}) {
    const W = 420, H = opt.h || 260, top = 30, bottom = 34, left = 30, right = 10;
    const ch = H - top - bottom, cw = W - left - right, bw = cw / 4 * 0.55;
    const y = (v) => top + ch - ((v - 1) / 6) * ch;
    let b = '';
    for (let v = 1; v <= 7; v++) {
      b += `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" stroke="${GRID}" stroke-width="1"/>`;
      b += txt(left - 8, y(v) + 4, v, { size: 10, fill: MUTED, anchor: 'end' });
    }
    FACTORS.forEach((f, i) => {
      const cx = left + cw / 4 * (i + 0.5), v = scores[f];
      const h = Math.max(2, ((v - 1) / 6) * ch);
      b += `<rect x="${cx - bw / 2}" y="${y(v)}" width="${bw}" height="${h}" rx="8" fill="${COLORS[f]}"/>`;
      b += `<rect x="${cx - bw / 2}" y="${y(v) + h - 8}" width="${bw}" height="8" fill="${COLORS[f]}"/>`;
      b += txt(cx, y(v) - 8, fmt(v), { size: 14, w: 700, fill: COLORS[f] });
      b += txt(cx, H - 12, f, { size: 15, w: 800, fill: COLORS[f] });
    });
    b += `<line x1="${left}" x2="${W - right}" y1="${y(4)}" y2="${y(4)}" stroke="#F29A2E" stroke-width="2" stroke-dasharray="6 5"/>`;
    b += txt(W - right, y(4) - 5, 'meio da escala (4)', { size: 9, fill: '#C9721A', anchor: 'end' });
    return svg(W, H, b);
  }

  /* 2. Radar */
  function radar(scores, opt = {}) {
    const W = 320, H = opt.h || 280, cx = W / 2, cy = H / 2 + 2, R = Math.min(W, H) / 2 - 34;
    const ang = { D: -90, I: 0, S: 90, C: 180 };
    const pt = (f, v) => {
      const a = (ang[f] * Math.PI) / 180, r = ((v - 1) / 6) * R;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    };
    let b = '';
    [2.5, 4, 5.5, 7].forEach((lvl) => {
      const pts = FACTORS.map((f) => pt(f, lvl).join(',')).join(' ');
      b += `<polygon points="${pts}" fill="none" stroke="${lvl === 4 ? '#F29A2E' : GRID}" stroke-width="${lvl === 4 ? 1.6 : 1}" ${lvl === 4 ? 'stroke-dasharray="5 4"' : ''}/>`;
    });
    FACTORS.forEach((f) => { const [x, yy] = pt(f, 7); b += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${yy}" stroke="${GRID}"/>`; });
    const poly = FACTORS.map((f) => pt(f, scores[f]).join(',')).join(' ');
    b += `<polygon points="${poly}" fill="rgba(31,95,224,.18)" stroke="#1F5FE0" stroke-width="2.4" stroke-linejoin="round"/>`;
    FACTORS.forEach((f) => {
      const [x, yy] = pt(f, scores[f]);
      b += `<circle cx="${x}" cy="${yy}" r="6" fill="${COLORS[f]}" stroke="#fff" stroke-width="2"/>`;
      const [lx, ly] = pt(f, 7);
      const dx = f === 'I' ? 16 : f === 'C' ? -16 : 0, dy = f === 'D' ? -10 : f === 'S' ? 20 : 5;
      b += txt(lx + dx, ly + dy, `${f} ${fmt(scores[f])}`, { size: 13, w: 800, fill: COLORS[f] });
    });
    return svg(W, H, b);
  }

  /* 3. Barra de distribuição (100%) */
  function stacked(pct, opt = {}) {
    const W = 600, H = opt.h || 70; let x = 0, b = '';
    b += `<clipPath id="clipSt"><rect x="0" y="6" width="${W}" height="30" rx="15"/></clipPath><g clip-path="url(#clipSt)">`;
    FACTORS.forEach((f) => { const w = (pct[f] / 100) * W; b += `<rect x="${x}" y="6" width="${w}" height="30" fill="${COLORS[f]}"/>`; x += w; });
    b += '</g>'; x = 0;
    FACTORS.forEach((f) => {
      const w = (pct[f] / 100) * W;
      b += txt(x + w / 2, 26, `${f} ${Math.round(pct[f])}%`, { size: 12, w: 700, fill: '#fff' });
      x += w;
    });
    b += txt(0, 58, 'Soma dos quatro fatores = 100%', { size: 10, fill: MUTED, anchor: 'start' });
    return svg(W, H, b);
  }

  /* 4. Rosca */
  function donut(pct, center, opt = {}) {
    const S = opt.size || 220, cx = S / 2, cy = S / 2, R = S / 2 - 8, r = R - 30;
    let a0 = -Math.PI / 2, b = '';
    FACTORS.forEach((f) => {
      const a1 = a0 + (pct[f] / 100) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
      const [x0, y0] = p(a0, R), [x1, y1] = p(a1, R), [x2, y2] = p(a1, r), [x3, y3] = p(a0, r);
      b += `<path d="M${x0},${y0} A${R},${R} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r},${r} 0 ${large} 0 ${x3},${y3} Z" fill="${COLORS[f]}" stroke="#fff" stroke-width="2"/>`;
      const [lx, ly] = p((a0 + a1) / 2, (R + r) / 2);
      if (pct[f] > 7) b += txt(lx, ly + 4, `${Math.round(pct[f])}%`, { size: 11, w: 700, fill: '#fff' });
      a0 = a1;
    });
    b += txt(cx, cy - 2, center[0], { size: 26, w: 800 });
    b += txt(cx, cy + 18, center[1], { size: 10, fill: MUTED });
    return svg(S, S, b);
  }

  /* 5. Mapa dos estilos (quadrantes) */
  function styleMap(r, opt = {}) {
    const S = opt.size || 320, pad = 26, q = (S - pad * 2) / 2;
    const quad = [['D', 0, 0], ['I', 1, 0], ['C', 0, 1], ['S', 1, 1]];
    let b = '';
    quad.forEach(([f, i, j]) => {
      const x = pad + i * q, y = pad + j * q;
      b += `<rect x="${x}" y="${y}" width="${q}" height="${q}" fill="${COLORS[f + 'soft']}"/>`;
      b += txt(x + q / 2, y + q / 2 + 2, f, { size: 40, w: 800, fill: COLORS[f], extra: 'opacity=".55"' });
      b += txt(x + q / 2, y + q / 2 + 20, INFO[f].nome, { size: 10, w: 600, fill: COLORS[f], extra: 'opacity=".8"' });
    });
    b += `<rect x="${pad}" y="${pad}" width="${q * 2}" height="${q * 2}" rx="14" fill="none" stroke="${GRID}" stroke-width="2"/>`;
    b += `<line x1="${pad + q}" x2="${pad + q}" y1="${pad}" y2="${pad + 2 * q}" stroke="#fff" stroke-width="2"/>`;
    b += `<line y1="${pad + q}" y2="${pad + q}" x1="${pad}" x2="${pad + 2 * q}" stroke="#fff" stroke-width="2"/>`;
    const px = pad + q + (r.foco / 6) * q * 0.92, py = pad + q - (r.ritmo / 6) * q * 0.92;
    b += `<circle cx="${px}" cy="${py}" r="16" fill="rgba(15,42,74,.12)"/><circle cx="${px}" cy="${py}" r="8" fill="${NAVY}" stroke="#fff" stroke-width="3"/>`;
    b += txt(S / 2, 16, 'Ritmo ativo ▲', { size: 10, w: 700, fill: MUTED });
    b += txt(S / 2, S - 8, '▼ Ritmo ponderado', { size: 10, w: 700, fill: MUTED });
    b += txt(14, S / 2, 'Foco em tarefas', { size: 10, w: 700, fill: MUTED, extra: `transform="rotate(-90 14 ${S / 2})"` });
    b += txt(S - 8, S / 2, 'Foco em pessoas', { size: 10, w: 700, fill: MUTED, extra: `transform="rotate(-90 ${S - 8} ${S / 2})"` });
    return svg(S, S, b);
  }

  /* 6. Medidor semicircular */
  function gauge(v, color, opt = {}) {
    const W = opt.w || 200, H = W * 0.62, cx = W / 2, cy = H - 14, R = W / 2 - 14, sw = 16;
    const arc = (from, to, col) => {
      const a0 = Math.PI + ((from - 1) / 6) * Math.PI, a1 = Math.PI + ((to - 1) / 6) * Math.PI;
      const p = (a) => [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `<path d="M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
    };
    let b = arc(1, 7, GRID) + arc(1, Math.max(1.05, v), color);
    const am = Math.PI + (3 / 6) * Math.PI;
    b += `<line x1="${cx + (R - 12) * Math.cos(am)}" y1="${cy + (R - 12) * Math.sin(am)}" x2="${cx + (R + 12) * Math.cos(am)}" y2="${cy + (R + 12) * Math.sin(am)}" stroke="#F29A2E" stroke-width="2.5"/>`;
    b += txt(cx, cy - 12, fmt(v), { size: W * 0.17, w: 800, fill: color });
    b += txt(cx, cy + 6, v >= 4 ? 'intensidade alta' : 'intensidade baixa', { size: 10, w: 600, fill: MUTED });
    b += txt(14, cy + 12, '1', { size: 9, fill: MUTED }) + txt(W - 14, cy + 12, '7', { size: 9, fill: MUTED });
    return svg(W, H + 6, b);
  }

  /* 7. Eixo bipolar (ritmo / foco) */
  function axisBar(value, leftLabel, rightLabel, opt = {}) {
    const W = 600, H = 64, pad = 8, mid = W / 2;
    const x = mid + (value / 6) * (W / 2 - pad - 10);
    let b = `<defs><linearGradient id="g${leftLabel.length}${rightLabel.length}" x1="0" x2="1"><stop offset="0" stop-color="${opt.c1 || '#14284B'}"/><stop offset="1" stop-color="${opt.c2 || '#1F5FE0'}"/></linearGradient></defs>`;
    b += `<rect x="${pad}" y="22" width="${W - pad * 2}" height="12" rx="6" fill="url(#g${leftLabel.length}${rightLabel.length})" opacity=".22"/>`;
    b += `<line x1="${mid}" x2="${mid}" y1="16" y2="40" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    b += `<circle cx="${x}" cy="28" r="11" fill="${NAVY}" stroke="#fff" stroke-width="3"/>`;
    b += txt(pad, 58, leftLabel, { size: 11, w: 700, anchor: 'start', fill: MUTED });
    b += txt(W - pad, 58, rightLabel, { size: 11, w: 700, anchor: 'end', fill: MUTED });
    b += txt(x, 12, (value > 0 ? '+' : '') + fmt(value), { size: 11, w: 800 });
    return svg(W, H, b);
  }

  /* 8. Dispersão das respostas por fator */
  function strip(values, opt = {}) {
    const W = 600, H = opt.h || 200, left = 40, right = 16, top = 16, rowH = (H - top - 30) / 4;
    const x = (v) => left + ((v - 1) / 6) * (W - left - right);
    let b = '';
    [1, 2, 3, 4, 5, 6, 7].forEach((v) => {
      b += `<line x1="${x(v)}" x2="${x(v)}" y1="${top}" y2="${H - 26}" stroke="${v === 4 ? '#F29A2E' : GRID}" ${v === 4 ? 'stroke-dasharray="5 4" stroke-width="1.6"' : ''}/>`;
      b += txt(x(v), H - 10, v, { size: 10, fill: MUTED });
    });
    FACTORS.forEach((f, i) => {
      const cy = top + rowH * (i + 0.5);
      b += txt(left - 14, cy + 5, f, { size: 14, w: 800, fill: COLORS[f] });
      const counts = {};
      values[f].forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
      Object.keys(counts).forEach((v) => {
        const n = counts[v], rr = Math.min(rowH / 2 - 2, 5 + Math.sqrt(n) * 4.2);
        b += `<circle cx="${x(+v)}" cy="${cy}" r="${rr}" fill="${COLORS[f]}" opacity=".8"/>`;
        if (n > 1) b += txt(x(+v), cy + 4, n, { size: 10, w: 800, fill: '#fff' });
      });
      const m = values[f].reduce((a, c) => a + c, 0) / (values[f].length || 1);
      b += `<rect x="${x(m) - 1.5}" y="${cy - rowH / 2 + 4}" width="3" height="${rowH - 8}" fill="${NAVY}"/>`;
    });
    return svg(W, H, b);
  }

  /* 9. Matriz dos 16 padrões */
  function patternGrid(code) {
    const S = 300, pad = 30, c = (S - pad) / 4;
    let b = '';
    FACTORS.forEach((f, i) => {
      b += txt(pad + c * i + c / 2, 18, f, { size: 12, w: 800, fill: COLORS[f] });
      b += txt(12, pad + c * i + c / 2 + 4, f, { size: 12, w: 800, fill: COLORS[f] });
      FACTORS.forEach((g, j) => {
        const k = f === g ? f : f + g, on = k === code;
        const x = pad + c * j, y = pad + c * i;
        b += `<rect x="${x + 2}" y="${y + 2}" width="${c - 4}" height="${c - 4}" rx="9" fill="${on ? COLORS[f] : COLORS[f + 'soft']}" ${on ? '' : 'opacity=".9"'}/>`;
        b += txt(x + c / 2, y + c / 2 + 1, k, { size: 14, w: 800, fill: on ? '#fff' : COLORS[f] });
        b += txt(x + c / 2, y + c / 2 + 15, PATTERNS[k][0].split(' ')[0].slice(0, 12), { size: 7, w: 600, fill: on ? '#fff' : MUTED });
      });
    });
    b += txt(S / 2 + pad / 2, S + 14, 'linha = fator predominante · coluna = 2º fator', { size: 9, fill: MUTED });
    return svg(S + 6, S + 20, b);
  }

  /* 10. Linhas por etapa (consistência) */
  function stepsLine(steps, opt = {}) {
    const W = 600, H = opt.h || 220, left = 34, right = 70, top = 16, bottom = 30;
    const x = (i) => left + (i / 3) * (W - left - right), y = (v) => top + (H - top - bottom) * (1 - (v - 1) / 6);
    let b = '';
    for (let v = 1; v <= 7; v++) {
      b += `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 4 ? '#F29A2E' : GRID}" ${v === 4 ? 'stroke-dasharray="5 4"' : ''}/>`;
      b += txt(left - 8, y(v) + 4, v, { size: 10, fill: MUTED, anchor: 'end' });
    }
    [0, 1, 2, 3].forEach((i) => { b += txt(x(i), H - 8, `Etapa ${i + 1}`, { size: 10, w: 600, fill: MUTED }); });
    FACTORS.forEach((f) => {
      const pts = steps[f].map((v, i) => `${x(i)},${y(v)}`).join(' ');
      b += `<polyline points="${pts}" fill="none" stroke="${COLORS[f]}" stroke-width="3" stroke-linejoin="round"/>`;
      steps[f].forEach((v, i) => { b += `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="${COLORS[f]}" stroke="#fff" stroke-width="1.5"/>`; });
      b += txt(W - right + 10, y(steps[f][3]) + 4, `${f} ${fmt(steps[f][3])}`, { size: 11, w: 800, fill: COLORS[f], anchor: 'start' });
    });
    return svg(W, H, b);
  }

  /* 11. Barras horizontais 0–100 */
  function hbars(scores, opt = {}) {
    const W = 600, rowH = 38, H = rowH * 4 + 10;
    let b = '';
    (opt.order || FACTORS).forEach((f, i) => {
      const y = 6 + i * rowH, v = to100(scores[f]), w = (W - 150) * v / 100;
      b += txt(0, y + 19, `${f} · ${INFO[f].nome}`, { size: 12, w: 700, fill: COLORS[f], anchor: 'start' });
      b += `<rect x="130" y="${y + 6}" width="${W - 150}" height="18" rx="9" fill="${GRID}"/>`;
      b += `<rect x="130" y="${y + 6}" width="${Math.max(18, w)}" height="18" rx="9" fill="${COLORS[f]}"/>`;
      b += txt(W, y + 20, `${v}`, { size: 12, w: 800, anchor: 'end' });
    });
    const mx = 130 + (W - 150) * 0.5;
    b += `<line x1="${mx}" x2="${mx}" y1="2" y2="${H - 4}" stroke="#F29A2E" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    return svg(W, H, b);
  }

  return { compute, bars, radar, stacked, donut, styleMap, gauge, axisBar, strip, patternGrid, stepsLine, hbars, fmt, to100 };
})();
