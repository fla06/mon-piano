/* ==================================================================
 * dessin.js — Dessin
 * Dessin du clavier et de la zone des notes sur les deux canvas, et calcul des tailles.
 * ================================================================== */


// Lit les couleurs du thème (variables CSS) pour pouvoir les utiliser dans les canvas.
function css() {
  const s = getComputedStyle(document.documentElement);
  ['--grid', '--wk', '--bk', '--line', '--fg'].forEach(v => C[v] = s.getPropertyValue(v).trim())
}


// Dessine le clavier : touches blanches, puis noires, avec la bande de couleur de chaque note et les noms si activés.
function drawK() {
  K.clearRect(0, 0, w, KH);
  const bh = KH * .6;
  for (let m = LO; m <= HI; m++) {
    if (isB(m)) continue;
    const [a, b] = kx(m);
    if (b < 0 || a > w) continue;
    K.fillStyle = pressed.has(m) ? col(m) : C['--wk'];
    K.fillRect(a, 0, b - a, KH);
    K.strokeStyle = C['--line'];
    K.strokeRect(a + .5, .5, b - a - 1, KH - 1);
    K.fillStyle = col(m);
    K.fillRect(a + 2, KH - 8, b - a - 4, 6);
    if ($('#nm').checked && W > 26) {
      K.fillStyle = '#23221f';
      K.font = '11px system-ui';
      K.textAlign = 'center';
      K.fillText(NAMES[m % 12], (a + b) / 2, KH - 16)
    }
  }
  for (let m = LO; m <= HI; m++) {
    if (!isB(m)) continue;
    const [a, b] = kx(m);
    if (b < 0 || a > w) continue;
    K.fillStyle = pressed.has(m) ? col(m) : C['--bk'];
    K.fillRect(a, 0, b - a, bh);
    K.fillStyle = col(m);
    K.fillRect(a + 2, bh - 6, b - a - 4, 4)
  }
}


// Dessine la zone des notes : lignes verticales de touches, grille (temps + subdivisions plus discrètes),
// notes colorées, contour des notes sélectionnées, poignées (note seule), ligne de lecture.
function drawN() {
  N.clearRect(0, 0, w, hN);
  N.lineWidth = 1;
  N.strokeStyle = C['--grid'];
  N.globalAlpha = .5;
  for (let m = LO; m <= HI; m++)
    if (!isB(m)) {
      const x = Math.round(kx(m)[0]) + .5;
      if (x > 0 && x < w) {
        N.beginPath();
        N.moveTo(x, 0);
        N.lineTo(x, hN);
        N.stroke()
      }
    }
  N.globalAlpha = 1;
  for (let k = Math.ceil(t0 * sub); Y(k / sub) >= 0; k++) {
    const y = Math.round(Y(k / sub)) + .5;
    N.globalAlpha = k % sub ? .5 : 1;
    N.beginPath();
    N.moveTo(0, y);
    N.lineTo(w, y);
    N.stroke()
  }
  N.globalAlpha = 1;          // remet l'opacité normale avant de dessiner les notes
  for (const n of notes) {
    const [a, b] = kx(n.m);
    if (b < 0 || a > w) continue;
    const y1 = Y(n.s + n.d),
      y2 = Y(n.s);
    if (y2 < 0 || y1 > hN) continue;
    N.fillStyle = col(n.m);
    N.beginPath();
    N.roundRect(a + 1.5, y1, b - a - 3, y2 - y1, 5);
    N.fill();
    if ($('#nn').checked && y2 - y1 > 16 && b - a >= 18) {
      N.fillStyle = ink(n.m);
      N.font = '11px system-ui';
      N.textAlign = 'center';
      N.fillText(NAMES[n.m % 12], (a + b) / 2, y2 - 5)
    }
    if (ms.has(n)) {
      N.strokeStyle = C['--fg'];
      N.lineWidth = 3;
      N.stroke();
      N.lineWidth = 1
    }
    if (n === sel) {
      const cx = (a + b) / 2;
      for (const y of [y1, y2]) {
        const L = Math.max(7.5, (b - a) * .15);
        N.strokeStyle = '#e6e6ea';
        N.lineWidth = 4.5;
        N.lineCap = 'round';
        N.beginPath();
        N.moveTo(cx - L, y);
        N.lineTo(cx + L, y);
        N.stroke();
        N.lineCap = 'butt';
        N.lineWidth = 1
      }
    }
  }
  if (playing && playing.b != null) {
    const y = Y(playing.b);
    N.strokeStyle = C['--fg'];
    N.lineWidth = 2;
    N.beginPath();
    N.moveTo(0, y);
    N.lineTo(w, y);
    N.stroke();
    N.lineWidth = 1
  }
  if (!notes.length) {
    N.fillStyle = C['--fg'];
    N.globalAlpha = .55;
    N.font = '14px system-ui';
    N.textAlign = 'center';
    N.fillText('Touchez ici pour poser une note', w / 2, hN / 2);
    N.fillText('Glissez pour défiler · appui long pour supprimer', w / 2, hN / 2 + 22);
    N.globalAlpha = 1
  }
}

// Redessine tout (notes + clavier).
const draw = () => {
  drawN();
  drawK()
};


// Calcule les tailles, redimensionne les canvas (dpr) et redessine. À appeler après tout changement de taille.
function layout() {
  css();
  kc.style.height = KH + 'px';
  w = nc.clientWidth;
  hN = nc.clientHeight;
  nc.width = w * dpr;
  nc.height = hN * dpr;
  kc.width = w * dpr;
  kc.height = KH * dpr;
  N.setTransform(dpr, 0, 0, dpr, 0, 0);
  K.setTransform(dpr, 0, 0, dpr, 0, 0);
  clampV();
  draw()
}


// (Inutilisée depuis que la hauteur du clavier est un réglage.)
function khf() {
  return Math.round(160 - 90 * (W - w / 21) / (w / 5 - w / 21))
}


// Garde la largeur de touche et la position du clavier dans des limites valables.
function clampV() {
  W = Math.max(w / 21, Math.min(w / 5, W));
  first = Math.max(0, Math.min(nw - w / W, first))
}

// Redessine quand la fenêtre change de taille ou de thème système.
addEventListener('resize', layout);
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', layout);
