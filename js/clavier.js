/* ==================================================================
 * clavier.js — Clavier
 * Gestes sur le clavier : jouer une note, naviguer, zoomer (pincement).
 * ================================================================== */


// Doigts posés sur le clavier (identifiant -> position, note jouée, glissé...). pd : distance précédente entre deux doigts (pincement).
const kp = new Map();
let pd = 0;

// Relâche la note jouée par le doigt id.
const rel = id => {
  const q = kp.get(id);
  if (q && q.m != null) {
    q.stop && q.stop();
    pressed.delete(q.m);
    q.m = null
  }
};

// APPUI sur le clavier : joue la note (un 2e doigt annule la note et active le pincement).
kc.addEventListener('pointerdown', e => {
  wake();
  kc.setPointerCapture(e.pointerId);
  const p = pos(e, kc),
    m = at(p.x, p.y < KH * .6),
    q = {
      lx: p.x,
      sx: p.x,
      x: p.x,
      y: p.y,
      m,
      pan: false
    };
  kp.set(e.pointerId, q);
  if (kp.size === 1 && m != null) {
    pressed.set(m, 1);
    q.stop = tone(m);
    draw()
  } else {
    [...kp.keys()].forEach(rel);
    pd = 0;
    draw()
  }
});

// GLISSÉ sur le clavier : 1 doigt = navigation gauche/droite ; 2 doigts = zoom horizontal (largeur des touches).
kc.addEventListener('pointermove', e => {
  const q = kp.get(e.pointerId);
  if (!q) return;
  const p = pos(e, kc);
  q.x = p.x;
  q.y = p.y;
  if (kp.size === 2) {
    const [a, b] = [...kp.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2;
    if (pd) {
      const u = first + cx / W;
      W *= d / pd;
      clampV();
      first = u - cx / W;
      layout()
    }
    pd = d
  } else if (kp.size === 1) {
    if (!q.pan && Math.abs(p.x - q.sx) > 10) {
      q.pan = true;
      rel(e.pointerId);
      draw()
    }
    if (q.pan) {
      first -= (p.x - q.lx) / W;
      clampV();
      draw()
    }
  }
  q.lx = p.x
});

// Fin d'un appui sur le clavier : on relâche la note.
const kend = e => {
  rel(e.pointerId);
  kp.delete(e.pointerId);
  pd = 0;
  draw()
};
kc.addEventListener('pointerup', kend);
kc.addEventListener('pointercancel', kend);
