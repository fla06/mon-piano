/* ==================================================================
 * couleurs.js — Couleurs
 * Fenêtre de choix des couleurs des notes, conversions de couleurs, interrupteurs d'affichage.
 * ================================================================== */


// Convertit une couleur teinte/saturation/luminosité (HSL) en #rrggbb.
const h2c = (H, S, L) => {
  S /= 100;
  L /= 100;
  const a = S * Math.min(L, 1 - L),
    f = n => {
      const k = (n + H / 30) % 12;
      return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
    };
  return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('')
};

// Convertit une couleur #rrggbb en [teinte, saturation, luminosité].
const c2h = hx => {
  const v = parseInt(hx.slice(1), 16),
    r = (v >> 16) / 255,
    g = (v >> 8 & 255) / 255,
    b = (v & 255) / 255,
    M = Math.max(r, g, b),
    m = Math.min(r, g, b),
    L = (M + m) / 2,
    d = M - m;
  let H = 0,
    S = 0;
  if (d) {
    S = d / (1 - Math.abs(2 * L - 1));
    H = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    H *= 60
  }
  return [Math.round(H) % 360, Math.round(S * 100), Math.round(L * 100)]
};

// Couleur de texte lisible (clair ou foncé) sur une couleur #rrggbb.
const inkH = hx => {
  const v = parseInt(hx.slice(1), 16);
  return (.299 * (v >> 16) + .587 * (v >> 8 & 255) + .114 * (v & 255)) > 150 ? '#1b1b1b' : '#fff'
};

// FENÊTRE DES COULEURS : cpc = note choisie (0-11, -1 = aucune) ; after = nouvelle couleur en cours de réglage.
let cpc = -1,
  after = '';


// Dessine les 12 pastilles de la palette, dièses en haut, placés comme sur un clavier.
function swatches() {
  const e = $('#sw');
  e.innerHTML = '';
  const nat = [0, 2, 4, 5, 7, 9, 11];
  const mk = (pc, c, r) => {
    const b = document.createElement('button');
    b.className = 'sw' + (pc === cpc ? ' s' : '');
    b.style.cssText = 'grid-column:' + c + ' / span 2;grid-row:' + r + ';background:' + pal[pc] + ';color:' + inkH(pal[pc]);
    b.textContent = NAMES[pc];
    b.onclick = () => pick(pc);
    e.append(b)
  };
  [1, 3, 6, 8, 10].forEach(pc => mk(pc, nat.indexOf(pc - 1) * 2 + 2, 1));
  nat.forEach((pc, i) => mk(pc, i * 2 + 1, 2));
  $('#crs').textContent = cpc >= 0 ? 'Cette note par défaut' : 'Toutes les couleurs par défaut'
}


// Met à jour la couleur « Après » et les dégradés des curseurs.
function upd() {
  const H = +$('#rh').value,
    S = +$('#rs').value,
    L = +$('#rl').value;
  after = h2c(H, S, L);
  $('#pa1').style.background = after;
  $('#rh').style.background = 'linear-gradient(90deg,' + [0, 60, 120, 180, 240, 300, 359].map(x => h2c(x, S, L)).join(',') + ')';
  $('#rs').style.background = 'linear-gradient(90deg,' + h2c(H, 0, L) + ',' + h2c(H, 100, L) + ')';
  $('#rl').style.background = 'linear-gradient(90deg,#000,' + h2c(H, S, 50) + ',#fff)'
}


// Sélectionne une note : affiche les curseurs et la couleur « Avant ».
function pick(pc) {
  cpc = pc;
  const [H, S, L] = c2h(pal[pc]);
  $('#ed').hidden = false;
  $('#en').textContent = 'Note : ' + NAMES[pc];
  $('#rh').value = H;
  $('#rs').value = S;
  $('#rl').value = L;
  $('#pa0').style.background = pal[pc];
  upd();
  swatches()
}

// Redessine la fenêtre des couleurs et tout l'affichage.
const redo = () => {
  swatches();
  layout();
  list()
};

// Curseurs de teinte, saturation, luminosité, puis boutons OK / par défaut / fermer.
['#rh', '#rs', '#rl'].forEach(s => $(s).oninput = upd);
$('#cc').onclick = () => {
  cpc = -1;
  $('#ed').hidden = true;
  swatches();
  $('#cm').style.display = 'flex'
};
$('#cfm').onclick = () => {
  $('#cm').style.display = 'none'
};
$('#cok').onclick = () => {
  pal[cpc] = after;
  if (!isB(cpc) && isB(cpc + 1)) pal[cpc + 1] = dark(after, .3);
  cpc = -1;
  $('#ed').hidden = true;
  redo()
};
$('#crs').onclick = () => {
  if (cpc < 0) {
    pal = defPal();
    $('#ed').hidden = true;
    redo();
    return
  }
  const d = defPal();
  if (isB(cpc)) pal[cpc] = dark(pal[cpc - 1], .3);
  else {
    pal[cpc] = d[cpc];
    if (isB(cpc + 1)) pal[cpc + 1] = d[cpc + 1]
  }
  redo();
  pick(cpc)
};

// Interrupteurs d'affichage : couleurs, mode sombre, boutons de zoom horizontal.
$('#co').onchange = () => {
  useCol = $('#co').checked;
  draw();
  list()
};
$('#dk').onchange = () => {
  document.documentElement.dataset.theme = $('#dk').checked ? 'dark' : 'light';
  layout();
  list()
};
$('#zhc').onchange = () => {
  $('#zhr').style.display = $('#zhc').checked ? '' : 'none'
};
