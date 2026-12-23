/* ==================================================================
 * options-generales.js — Options générales
 * Valeurs par défaut des nouvelles musiques, mode sombre, hauteur du clavier, couleurs par défaut.
 * ================================================================== */


// Exécute f avec la palette et l'option « couleurs » de la musique m (pour dessiner une autre musique que la courante).
function withMusic(m, f) {
  const sp = pal,
    su = useCol;
  pal = m.pal;
  useCol = !!m.opt.co;
  try {
    f()
  } finally {
    pal = sp;
    useCol = su
  }
}


// Mode sombre (commun à toutes les musiques) : applique le thème, met à jour les deux interrupteurs et enregistre.
function setDark(v, ns) {
  GEN.dk = v ? 1 : 0;
  document.documentElement.dataset.theme = v ? 'dark' : 'light';
  $('#dk').checked = !!v;
  $('#gdk').checked = !!v;
  layout();
  list();
  renderHome();
  if (!ns) dbPut(GEN)
}
$('#dk').onchange = () => setDark($('#dk').checked);
$('#gdk').onchange = () => setDark($('#gdk').checked);


// Hauteur du clavier : réglage de l'appareil, commun à toutes les musiques (affichage puis changement par pas de 10).
function khUI() {
  $('#khv').textContent = GEN.kh
}

// Change la hauteur du clavier et l'enregistre.
const setKH = d => {
  GEN.kh = Math.max(60, Math.min(240, (GEN.kh || 110) + d));
  KH = GEN.kh;
  khUI();
  layout();
  dbPut(GEN)
};
$('#khm').onclick = () => setKH(-10);
$('#khp').onclick = () => setKH(10);


// Remplit la fenêtre des options générales avec les valeurs courantes.
function genUI() {
  $('#gtv').textContent = GEN.bpm;
  $('#gnv').textContent = GEN.sub;
  $('#gsn').checked = !!GEN.sn;
  $('#gss').checked = !!GEN.ss;
  $('#gdk').checked = !!GEN.dk
}

// Modifie une valeur par défaut (tempo ou notes par temps) dans les options générales.
const gp = (k, d, lo, hi) => {
  GEN[k] = Math.max(lo, Math.min(hi, GEN[k] + d));
  genUI();
  dbPut(GEN)
};
$('#gtm').onclick = () => gp('bpm', -5, 30, 240);
$('#gtp').onclick = () => gp('bpm', 5, 30, 240);
$('#gnm').onclick = () => gp('sub', -1, 1, 8);
$('#gnp').onclick = () => gp('sub', 1, 1, 8);
$('#gsn').onchange = () => {
  GEN.sn = +$('#gsn').checked;
  dbPut(GEN)
};
$('#gss').onchange = () => {
  GEN.ss = +$('#gss').checked;
  dbPut(GEN)
};
$('#hg').onclick = () => {
  genUI();
  $('#go').hidden = false
};
$('#gx').onclick = () => {
  $('#go').hidden = true
};

// Couleurs par défaut : la fenêtre des couleurs sert aussi pour les options générales (ptgt = 'g'). svp = palette de la musique mise de côté.
let ptgt = 'm',
  svp = null;
$('#gc').onclick = () => {
  ptgt = 'g';
  svp = pal;
  pal = cl(GEN.pal);
  cpc = -1;
  $('#ed').hidden = true;
  swatches();
  $('#cm').style.display = 'flex'
};


// Ferme la fenêtre des couleurs ; en mode « options générales », enregistre la palette par défaut.
function closeCm() {
  $('#cm').style.display = 'none';
  if (ptgt === 'g') {
    GEN.pal = cl(pal);
    pal = svp;
    dbPut(GEN)
  }
  ptgt = 'm'
}
$('#cfm').onclick = closeCm;
document.querySelectorAll('.sq').forEach(b => b.onclick = () => useSound(b.dataset.s));
