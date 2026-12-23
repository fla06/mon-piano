/* ==================================================================
 * reglages.js — Réglages de la page musique
 * Zoom horizontal, vitesse de lecture, notes par temps, premier affichage.
 * ================================================================== */


// Zoom horizontal du clavier (largeur des touches) autour du centre de l'écran.
const kz = f => {
  const u = first + w / 2 / W;
  W *= f;
  clampV();
  first = u - w / 2 / W;
  clampV();
  layout()
};
$('#zhp').onclick = () => kz(1.25);
$('#zhm').onclick = () => kz(.8);

// Vitesse de lecture (x0,25 à x2, pas de 0,05).
const setS = v => {
  spd = Math.round(Math.max(.25, Math.min(2, v)) * 20) / 20;
  $('#vv').textContent = '×' + String(spd).replace('.', ',')
};
$('#vm').onclick = () => setS(spd - .05);
$('#vp').onclick = () => setS(spd + .05);
document.querySelectorAll('.vq').forEach(b => b.onclick = () => setS(+b.dataset.v));

// Notes par temps (1 à 8) : finesse de la grille.
const setG = v => {
  sub = Math.max(1, Math.min(8, v));
  $('#gv').textContent = sub;
  draw()
};
$('#gm').onclick = () => setG(sub - 1);
$('#gp').onclick = () => setG(sub + 1);
document.documentElement.dataset.theme = 'dark';
list();
layout();
