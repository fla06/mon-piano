/* ==================================================================
 * capsules.js — Capsules
 * Données et actions des capsules : tiroir, ouvrir, nouvelle, enregistrer (Cap).
 * ================================================================== */


// CAPSULES de la musique ouverte. Chaque capsule : { notes, W, first, KH, v:{w,hN,PPB,t0}, ign, name, num }.
// act : indice de la capsule ouverte (-1 = nouvelle, non enregistrée) ; capN : compteur qui donne son numéro à chaque nouvelle capsule.
const caps = [];
let act = -1,
  capN = 0;

// cl = copie profonde d'un objet. dirty() = vrai si la capsule ouverte a des changements non enregistrés.
const cl = o => JSON.parse(JSON.stringify(o)),
  dirty = () => act >= 0 ? JSON.stringify(notes) !== JSON.stringify(caps[act].notes) : notes.length > 0;

// Affiche un court message en bas de l'écran.
const toast = t => {
  const e = $('#tm');
  e.textContent = t;
  e.style.display = 'block';
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.style.display = 'none', 1600)
};

// Tiroir de gauche : dr (panneau), sc (voile sombre) ; tg(true/false) l'ouvre ou le ferme.
const dr = $('#dr'),
  sc = $('#sc'),
  tg = o => {
    dr.classList.toggle('o', o);
    sc.classList.toggle('o', o)
  };

// Boutons du tiroir et de la barre d'outils.
$('#mb').onclick = () => tg(true);
sc.onclick = () => tg(false);


// Ouvre la capsule i : recharge ses notes, son zoom horizontal, sa hauteur de notes et son défilement.
function loadCap(i) {
  const c = caps[i];
  notes = cl(c.notes);
  W = c.W;
  first = c.first;
  act = i;
  clr();
  t0 = c.v ? c.v.t0 : 0;
  if (c.v) PPB = c.v.PPB;
  tg(false);
  layout();
  list()
}


// Prépare une nouvelle capsule vide (le zoom du clavier est conservé).
function newCap() {
  notes = [];
  act = -1;
  clr();
  t0 = 0;
  tg(false);
  list();
  draw()
}


// Bouton Cap : enregistre la capsule ouverte (écrase l'ancienne version) ou en crée une nouvelle. Sauvegarde aussitôt.
function save() {
  const c = {
    notes: cl(notes),
    W,
    first,
    KH,
    ign: act >= 0 && !!caps[act].ign,
    name: act >= 0 ? caps[act].name || '' : '',
    num: act >= 0 ? caps[act].num : ++capN,
    v: {
      w,
      hN,
      PPB,
      t0
    }
  };
  if (act < 0) {
    caps.push(c);
    act = caps.length - 1
  } else caps[act] = c;
  list();
  persist();
  toast('Capsule enregistrée')
}
