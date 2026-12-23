/* ==================================================================
 * rendu.js — Rendu d'une capsule
 * Dessine une capsule en aperçu réduit ou en grande image (export PNG).
 * ================================================================== */


// Dessine une capsule (grille, lignes de touches, notes, clavier) dans le canvas cv.
// full = faux : aperçu réduit dans la liste ; vrai : image complète de 1600 px de large (export PNG).
function thumb(c, cv, full) {
  const v = c.v || {
      w,
      hN,
      PPB,
      t0: 0
    },
    w0 = v.w,
    h0 = v.hN,
    PP = v.PPB,
    T0 = v.t0,
    Wc = c.W,
    fi = c.first,
    K0 = c.KH,
    tot = h0 + K0;
  const bw = full ? 1600 : cv.clientWidth,
    bh = full ? Math.round(1600 * tot / w0) : cv.clientHeight;
  if (!bw || !bh) return;
  const d = full ? 1 : devicePixelRatio || 1;
  cv.width = bw * d;
  cv.height = bh * d;
  const x = cv.getContext('2d'),
    s = Math.min(bw / w0, bh / tot);
  x.scale(d, d);
  x.translate((bw - w0 * s) / 2, (bh - tot * s) / 2);
  x.scale(s, s);
  x.beginPath();
  x.rect(0, 0, w0, tot);
  x.clip();
  x.lineWidth = 1 / s;
  const kk = m => {
      if (isB(m)) {
        const q = (wi[m] + 1 - fi) * Wc;
        return [q - .3 * Wc, q + .3 * Wc]
      }
      return [(wi[m] - fi) * Wc, (wi[m] + 1 - fi) * Wc]
    },
    Yb = b => h0 - (b - T0) * PP;
  x.fillStyle = C['--bg'];
  x.fillRect(0, 0, w0, h0);
  x.strokeStyle = C['--grid'];
  for (let b = Math.ceil(T0); Yb(b) >= 0; b++) {
    x.beginPath();
    x.moveTo(0, Yb(b));
    x.lineTo(w0, Yb(b));
    x.stroke()
  }
  x.globalAlpha = .7;
  for (let m = LO; m <= HI; m++)
    if (!isB(m)) {
      const a = kk(m)[0];
      x.beginPath();
      x.moveTo(a, 0);
      x.lineTo(a, h0);
      x.stroke()
    } x.globalAlpha = 1;
  for (const n of c.notes) {
    const [a, b] = kk(n.m);
    x.fillStyle = col(n.m);
    x.beginPath();
    x.roundRect(a + 1.5, Yb(n.s + n.d), b - a - 3, n.d * PP, 5);
    x.fill()
  }
  x.translate(0, h0);
  for (let m = LO; m <= HI; m++)
    if (!isB(m)) {
      const [a, b] = kk(m);
      if (b < 0 || a > w0) continue;
      x.fillStyle = C['--wk'];
      x.fillRect(a, 0, b - a, K0);
      x.strokeStyle = C['--line'];
      x.strokeRect(a, 0, b - a, K0);
      x.fillStyle = col(m);
      x.fillRect(a + 2, K0 - 8, b - a - 4, 6)
    }
  for (let m = LO; m <= HI; m++)
    if (isB(m)) {
      const [a, b] = kk(m);
      if (b < 0 || a > w0) continue;
      x.fillStyle = C['--bk'];
      x.fillRect(a, 0, b - a, K0 * .6);
      x.fillStyle = col(m);
      x.fillRect(a + 2, K0 * .6 - 6, b - a - 4, 4)
    }
}
