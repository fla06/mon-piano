/* ==================================================================
 * audio.js — Sons
 * Chargement des échantillons (piano, violon) et lecture d'une note avec la bonne hauteur.
 * ================================================================== */


// Contexte audio (Web Audio).
const ac = new(window.AudioContext || window.webkitAudioContext)(),
  S = [];
let ready = false;

// BK : échantillons décodés de chaque banque ; snd : banque courante ; ready : vrai quand elle est prête.
const BK = {
    piano: [],
    violon: []
  },
  LD = {};
let snd = 'piano';


// Télécharge et décode (une seule fois) tous les échantillons de la banque n.
function loadBank(n) {
  return LD[n] || (LD[n] = (async () => {
    const pc = {
      C: 0,
      'C#': 1,
      D: 2,
      'D#': 3,
      E: 4,
      F: 5,
      'F#': 6,
      G: 7,
      'G#': 8,
      A: 9,
      'A#': 10,
      B: 11
    };
    for (const nm of BANKS[n]) {
      const r = await fetch('sons/' + n + '/' + nm.replace('#', 's') + '.ogg');
      const buf = await ac.decodeAudioData(await r.arrayBuffer()),
        mm = nm.match(/^([A-G]#?)(\d)$/);
      BK[n].push({
        m: 12 * (+mm[2] + 1) + pc[mm[1]],
        buf
      })
    }
  })())
}


// Choisit la banque de sons courante, lance son chargement si besoin et met à jour les boutons Piano / Violon.
function useSound(n) {
  snd = BANKS[n] ? n : 'piano';
  ready = BK[snd].length > 0;
  document.querySelectorAll('.sq').forEach(b => b.classList.toggle('on', b.dataset.s === snd));
  if (!ready) {
    $('#st').textContent = 'Chargement du son…';
    loadBank(snd).then(() => {
      if (BK[snd].length) {
        ready = true;
        $('#st').textContent = ''
      }
    }).catch(() => {
      $('#st').textContent = 'Son indisponible'
    })
  }
}


// Joue la note MIDI m : prend l'échantillon le plus proche et change sa hauteur (playbackRate).
// dur = durée en secondes (note programmée), sinon la note est tenue jusqu'à l'appel de la fonction renvoyée.
// when = instant de départ (horloge audio). Renvoie stop() pour la couper en douceur.
function tone(m, dur, when) {
  if (!ready) return () => {};
  when = when ?? ac.currentTime;
  const s = BK[snd].reduce((a, b) => Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a);
  const src = ac.createBufferSource(),
    g = ac.createGain();
  src.buffer = s.buf;
  src.playbackRate.value = 2 ** ((m - s.m) / 12);
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(.85, when + .004);
  src.connect(g).connect(ac.destination);
  src.start(when);
  const stop = () => {
    try {
      const now = ac.currentTime;
      if (when > now) {               // note pas encore commencée : on l'annule complètement
        g.disconnect();
        src.stop(now);
        return
      }
      g.gain.cancelScheduledValues(now);   // note en cours : fondu de sortie rapide
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0, now + .25);
      src.stop(now + .3)
    } catch (e) {}
  };
  if (dur) {
    const e = when + dur;
    g.gain.setValueAtTime(.85, e);
    g.gain.linearRampToValueAtTime(0, e + .2);
    src.stop(e + .25)
  }
  return stop
}

// Réveille le contexte audio (les navigateurs l'endorment tant qu'il n'y a pas eu d'appui de l'utilisateur).
const wake = () => {
  if (ac.state !== 'running') ac.resume()
};
