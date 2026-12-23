/* ==================================================================
 * notes.js — Zone des notes
 * Gestes sur la zone des notes : poser, sélectionner (une ou plusieurs notes), déplacer, changer la durée, supprimer, défiler.
 * ================================================================== */


// Position du doigt (x, y) à l'intérieur du canvas c.
const pos = (e, c) => {
  const r = c.getBoundingClientRect();
  return {
    x: e.clientX - r.left,
    y: e.clientY - r.top
  }
};


// Retourne la note située sous le point p, ou null.
function hit(p) {
  for (let i = notes.length - 1; i >= 0; i--) {
    const n = notes[i],
      [a, b] = kx(n.m);
    if (p.x >= a && p.x <= b && p.y >= Y(n.s + n.d) && p.y <= Y(n.s)) return n
  }
  return null
}

// SÉLECTION : ms = ensemble des notes sélectionnées ; sel = la note quand il n'y en a qu'une (elle seule a des poignées).
const ms = new Set();

// Met à jour sel à partir de ms.
const fixSel = () => {
  sel = ms.size === 1 ? [...ms][0] : null
};


// Désélectionne toutes les notes.
function clr() {
  sel = null;
  ms.clear()
}

// Geste en cours sur la zone des notes (appui, glissé, poignée utilisée, minuterie de l'appui long...).
let g = null;

// APPUI sur la zone des notes : poignée de la note seule ? note existante (sélection, appui long = suppression) ? vide ?
nc.addEventListener('pointerdown', e => {
  wake();
  nc.setPointerCapture(e.pointerId);
  const p = pos(e, nc);
  g = {
    x: p.x,
    y: p.y,
    ly: p.y,
    mode: 'tap',
    n: null,
    moved: false
  };
  if (sel) {
    const [a, b] = kx(sel.m), y1 = Y(sel.s + sel.d), y2 = Y(sel.s), r = Math.max(8, Math.min(16, (y2 - y1) * .3)), ok = Math.abs(p.x - (a + b) / 2) < (b - a) / 2 + 8;
    if (ok && Math.abs(p.y - y1) < r) g.mode = 'top';
    else if (ok && Math.abs(p.y - y2) < r) g.mode = 'bot'
  }
  if (g.mode === 'tap') {
    g.n = hit(p);
    if (g.n) {
      g.s0 = g.n.s;
      g.s0m = new Map([...ms].map(n => [n, n.s]))
    }
    if (g.n) g.timer = setTimeout(() => {
      if (!g.moved) {
        notes = notes.filter(q => q !== g.n);
        ms.delete(g.n);
        fixSel();
        g.done = true;
        navigator.vibrate && navigator.vibrate(30);
        draw()
      }
    }, 800)
  }
});

// GLISSÉ : poignée = change début/fin de la note ; note sélectionnée = déplace toute la sélection dans le temps ;
// ailleurs = fait défiler la zone des notes.
nc.addEventListener('pointermove', e => {
  if (!g || g.done) return;
  const p = pos(e, nc);
  if (g.mode === 'top') {
    sel.d = Math.max(md(), snap(T(p.y)) - sel.s);
    draw()
  } else if (g.mode === 'bot') {
    const end = sel.s + sel.d,
      s = Math.max(0, Math.min(snap(T(p.y)), end - md()));
    sel.d = end - s;
    sel.s = s;
    draw()
  } else {
    if (!g.moved && Math.hypot(p.x - g.x, p.y - g.y) > 10) {
      g.moved = true;
      clearTimeout(g.timer)
    }
    if (g.moved) {
      if (g.n && ms.has(g.n)) {
        let dl = snap(Math.max(0, g.s0 + (g.y - p.y) / PPB)) - g.s0;
        dl = Math.max(dl, -Math.min(...g.s0m.values()));
        g.s0m.forEach((s, n) => n.s = s + dl)
      } else t0 = Math.max(0, t0 + (p.y - g.ly) / PPB);
      draw()
    }
  }
  g.ly = p.y
});

// RELÂCHEMENT : appui bref = sélectionner / ajouter à la sélection / désélectionner / poser une nouvelle note sur la grille.
nc.addEventListener('pointerup', e => {
  if (!g) return;
  clearTimeout(g.timer);
  if (!g.done && !g.moved && g.mode === 'tap') {
    const p = pos(e, nc);
    if (g.n) {
      if (ms.size > 1 && ms.has(g.n)) ms.delete(g.n);
      else ms.add(g.n);
      fixSel();
      if ($('#ss').checked && ms.has(g.n)) tone(g.n.m, .7)
    } else if (ms.size) clr();
    else {
      const m = at(p.x);
      if (m) {
        notes.push({
          m,
          s: Math.max(0, Math.floor(T(p.y) * sub) / sub),
          d: 1 / sub
        });
        if ($('#sn').checked) tone(m, .7)
      }
    }
    draw()
  }
  g = null
});

// Geste interrompu par le système : on annule.
nc.addEventListener('pointercancel', () => {
  if (g) clearTimeout(g.timer);
  g = null
});
