/* ==================================================================
 * lecture.js — Lecture
 * Lecture d'une capsule, tempo, noms des touches, zoom vertical.
 * ================================================================== */


// Arrête la lecture en cours (capsule seule ou toutes les capsules) et remet les boutons à zéro.
function stopP() {
  stops.forEach(f => f());
  stops = [];
  playing = null;
  $('#pl').textContent = '▶';
  $('#pa').textContent = '▶ Lire toutes les capsules';
  drawN()
}


// Boucle d'animation pendant la lecture : calcule le temps courant, change de capsule en lecture d'ensemble,
// fait défiler la zone des notes et dessine la ligne de lecture.
function loop() {
  if (!playing) return;
  let b = (ac.currentTime - playing.st) / playing.spb;
  if (b > playing.end + .5) {
    stopP();
    return
  }
  if (playing.segs) {
    const s = [...playing.segs].reverse().find(s => b >= s.off) || playing.segs[0];
    if (playing.cur !== s.i) {
      playing.cur = s.i;
      loadCap(s.i)
    }
    b -= s.off
  }
  playing.b = b;
  if (b > t0 + hN / PPB * .85 || b < t0) t0 = Math.max(0, b - 1);
  drawN();
  requestAnimationFrame(loop)
}

// Bouton Lecture : joue les notes de la capsule, de bas en haut, au tempo et à la vitesse réglés.
$('#pl').onclick = () => {
  if (playing) {
    stopP();
    return
  }
  if (!ready || !notes.length) return;
  wake();
  clr();
  const spb = 60 / (bpm * spd),
    st = ac.currentTime + .15;
  stops = notes.map(n => tone(n.m, n.d * spb, st + n.s * spb));
  playing = {
    st,
    spb,
    end: Math.max(...notes.map(n => n.s + n.d))
  };
  $('#pl').textContent = '■';
  loop()
};

// Change le tempo (30 à 240 BPM) et met à jour l'affichage.
const setB = v => {
  bpm = Math.max(30, Math.min(240, v));
  $('#bp').textContent = bpm
};
$('#bm').onclick = () => setB(bpm - 5);
$('#bq').onclick = () => setB(bpm + 5);

// Option « Noms des touches ».
$('#nm').onchange = drawK;

// Zoom vertical de la zone des notes (multiplie les pixels par temps par f).
const zv = f => {
  PPB = Math.max(24, Math.min(160, PPB * f));
  draw()
};
$('#zp').onclick = () => zv(1.25);
$('#zm').onclick = () => zv(.8);
