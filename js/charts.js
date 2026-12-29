/* Kleine SVG-Diagramme ohne Bibliothek. Farben kommen aus CSS-Variablen (hell/dunkel). */
(function () {
  "use strict";
  const C = window.Cockpit;

  /* Gestapelter Balken. parts: [{value, cls, label}]. cls = CSS-Klasse für die Farbe (z.B. "green"). */
  function stackedBar(parts, { width = 160, height = 12 } = {}) {
    const total = parts.reduce((s, p) => s + p.value, 0);
    if (!total) return `<svg class="bar" width="${width}" height="${height}" aria-hidden="true"></svg>`;
    let x = 0;
    const rects = parts.filter((p) => p.value > 0).map((p) => {
      const w = (p.value / total) * width;
      const r = `<rect class="${p.cls}" x="${x.toFixed(1)}" y="0" width="${Math.max(w - 1, 0.5).toFixed(1)}" height="${height}" rx="2"><title>${C.util.esc(p.label)}: ${p.value}</title></rect>`;
      x += w;
      return r;
    }).join("");
    const label = parts.map((p) => `${p.label}: ${p.value}`).join(", ");
    return `<svg class="bar" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${C.util.esc(label)}">${rects}</svg>`;
  }

  // Status-Pille mit Symbol und Text (Farbe nie allein): grün = Haken, gelb = Pfeil, rot = «!», grau = Strich, warn (prüfen) = «?».
  const SHAPES = {
    green: '<path d="M3 7.4l2.6 2.6L11 4.4"/>',
    yellow: '<path d="M2.5 7h8.5M7.8 3.6 11.2 7l-3.4 3.4"/>',
    red: '<path d="M7 2.5v5.2"/><circle class="dot" cx="7" cy="11" r=".6"/>',
    grey: '<path d="M3 7h8"/>',
    warn: '<path d="M4.8 5a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .8-1 1.5v.4"/><circle class="dot" cx="7" cy="11.4" r=".6"/>',
  };
  const light = (cls, text) => `<span class="light ${cls}"><svg class="shape" viewBox="0 0 14 14" aria-hidden="true">${SHAPES[cls] || SHAPES.grey}</svg>${C.util.esc(text)}</span>`;

  C.charts = { stackedBar, light };
})();
