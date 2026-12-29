/* App-Rahmen: Reiter, Sprachumschaltung, gemeinsamer Zustand.
 * Jeder Reiter ist eine «View» in js/views/*.js mit einer Funktion render(element).
 */
(function () {
  "use strict";
  const C = window.Cockpit;
  const { t } = C.i18n;

  // Zustand nur im Arbeitsspeicher. loaded: Tabellen-ID → Ergebnis von parse.readSheet.
  // stichtag: gemeinsam für Cockpit und Ziel-Reiter. done: im Cockpit als erledigt markierte Punkte.
  C.state = { loaded: {}, unrecognised: [], stichtag: C.rules.todayIso(), done: new Set(), source: null };

  // Kleine Helfer, die alle Views nutzen.
  C.util = {
    $: (sel, root = document) => root.querySelector(sel),
    esc: (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    fmtDate: (iso) => (iso ? iso.split("-").reverse().join(".") : ""),
  };

  const TABS = ["daten", "cockpit", "ziel1", "ziel2", "ziel3", "muster"];
  C.views = C.views || {};

  // Aktiver Reiter steht im URL-Fragment (#ziel1), damit Neuladen und Zurück-Taste funktionieren.
  const currentTab = () => (TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "daten"); // Startseite: Daten laden

  // Einfache Umriss-Symbole (18 px) für das Hauptmenü und die Kopfleiste.
  const svg = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    daten: svg('<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>'),
    cockpit: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
    ziel1: svg('<path d="M4 5.5h16v10H9.5L5 19.5v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
    ziel2: svg('<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>'),
    ziel3: svg('<path d="M4 11 12 4.5l8 6.5M6 9.5v10h12v-10"/><path d="M10 19.5v-5h4v5"/>'),
    muster: svg('<path d="M4 20h16"/><rect x="5.5" y="12" width="3" height="5.5" rx=".8"/><rect x="10.5" y="7" width="3" height="10.5" rx=".8"/><rect x="15.5" y="10" width="3" height="7.5" rx=".8"/>'),
    cal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  };

  /* Kopfkarte oben in jedem Reiter. title/desc: fertiges HTML (aus t()), dot: Zielfarbe (1–3) oder leer. */
  C.util.hero = (title, desc, dot) => `<header class="hero">
      <span class="hero-pill">HACKATHON · SYNTHETISCHE DATEN</span>
      <span class="hero-bar" aria-hidden="true"></span>
      <h2>${dot ? `<span class="hero-dot g${dot}" aria-hidden="true"></span>` : ""}${title}</h2>
      ${desc ? `<p>${desc}</p>` : ""}
    </header>`;

  // Neuestes Datum in den geladenen Exporten (bis zum Stichtag) – als «Export»-Stand in der Seitenleiste.
  function exportDate() {
    let max = null;
    for (const s of Object.values(C.state.loaded)) {
      const ids = s.table.columns.filter((c) => c.type === "date").map((c) => c.id);
      for (const r of s.rows) for (const id of ids) { const v = r[id]; if (v && v <= C.state.stichtag && (!max || v > max)) max = v; }
    }
    return max;
  }

  function renderShell() {
    const { $ } = C.util;
    // Datenschutz-Hinweis als kleines Schloss-Abzeichen; ausführlicher Text als Tooltip
    const priv = $("#privacy");
    priv.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 1 1 8 0v2h1v8H3V7h1zm2 0h4V5a2 2 0 1 0-4 0v2z"/></svg>${t("privacyBadge")}`;
    priv.title = t("privacy");
    $(".brand").title = t("appSubtitle");
    $("#stichtag-pill").innerHTML = `${ICONS.cal}${t("stichtag")} <b>${C.util.fmtDate(C.state.stichtag)}</b>`;
    const ed = exportDate();
    $("#export-date").textContent = ed ? `Export ${C.util.fmtDate(ed)}` : "";
    // Hauptmenü: Symbol + Name; aktiver Reiter mit aria-current
    $("#tabs").innerHTML = TABS.map((id) => {
      const on = id === currentTab();
      return `<a href="#${id}" class="tab-${id} ${on ? "on" : ""}"${on ? ' aria-current="page"' : ""}>${ICONS[id]}<span>${t("tab." + id)}</span></a>`;
    }).join("");
    document.querySelectorAll("#lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === C.i18n.getLang()));
  }

  // Zeichnet den aktiven Reiter neu. Wird nach jedem Laden von Daten und bei Sprachwechsel aufgerufen.
  C.render = function () {
    renderShell();
    const id = currentTab();
    const el = C.util.$("#view");
    el.dataset.tab = id; // für Akzentfarbe des Reiters (CSS)
    const view = C.views[id];
    if (view) view.render(el);
    else el.innerHTML = `<p class="placeholder">${t("comingSoon")}</p>`;
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.lang = C.i18n.getLang();
    document.querySelectorAll("#lang button").forEach((b) => b.addEventListener("click", () => C.i18n.setLang(b.dataset.l)));
    C.i18n.onChange(C.render);
    window.addEventListener("hashchange", C.render);
    C.render();
  });
})();
