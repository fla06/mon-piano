/* ==================================================================
 * etat.js — État et outils de base
 * Constantes, palette de couleurs, état de la page musique, géométrie du clavier et de la grille.
 * Tous les fichiers .js partagent la même portée globale : ce qui est déclaré ici est utilisable partout.
 * ================================================================== */


// Banques de sons disponibles. Chaque nom est une note échantillonnée ; le fichier est sons/<banque>/<note>.ogg
// (le # est remplacé par s : D#3 -> Ds3.ogg). Pour ajouter une banque : déposer ses fichiers dans sons/<nom>/ et la lister ici.
const BANKS = {
  "piano": ["A0", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "D#1", "D#2", "D#3", "D#4", "D#5", "D#6", "D#7", "F#1", "F#2", "F#3", "F#4", "F#5", "F#6", "F#7"],
  "violon": ["A3", "A4", "A5", "A6", "C3", "C4", "C5", "C6", "C7", "D#3", "D#4", "D#5", "D#6", "F#3", "F#4", "F#5", "F#6"]
};

// Raccourci $('#id') = document.querySelector.
// nc / N : canvas et contexte de la zone des notes ; kc / K : canvas et contexte du clavier.
const $ = s => document.querySelector(s),
  nc = $('#n'),
  kc = $('#k'),
  N = nc.getContext('2d'),
  K = kc.getContext('2d');

// Noms des 12 notes (indice = numéro MIDI modulo 12, do = 0).
const NAMES = ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'];

// Palette d'origine : 7 couleurs pour do, ré, mi, fa, sol, la, si.
// NAT : pour chacune des 12 notes, indice de la couleur de sa note naturelle (un dièse reprend celle de sa note, plus sombre).
const BASE = ['#2f80ed', '#f2994a', '#f2c94c', '#eb6aa8', '#27ae60', '#e74c3c', '#9b59b6'],
  NAT = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];

// Vrai si la note MIDI m est une touche noire (dièse).
const isB = m => [1, 3, 6, 8, 10].includes(m % 12);


// Assombrit une couleur #rrggbb de la proportion k (0 à 1).
function dark(h, k) {
  const v = parseInt(h.slice(1), 16);
  return '#' + [v >> 16 & 255, v >> 8 & 255, v & 255].map(c => Math.round(c * (1 - k)).toString(16).padStart(2, '0')).join('')
}

// Réglages courants de la musique ouverte : useCol = afficher les couleurs, spd = vitesse de lecture (x1),
// man = ancien réglage inutilisé.
let useCol = true,
  spd = 1,
  man = {};

// Palette d'origine sous forme d'un tableau de 12 couleurs (une par note).
const defPal = () => Array.from({
  length: 12
}, (_, pc) => isB(pc) ? dark(BASE[NAT[pc]], .3) : BASE[NAT[pc]]);

// Palette courante (12 couleurs) de la musique ouverte.
let pal = defPal();

// Couleur d'affichage d'une note MIDI (grise si les couleurs sont désactivées).
const col = m => useCol ? pal[m % 12] : isB(m) ? '#6e737b' : '#9aa0a8';

// Couleur de texte lisible (clair ou foncé) sur la couleur de la note m.
const ink = m => {
  const v = parseInt(col(m).slice(1), 16);
  return (.299 * (v >> 16) + .587 * (v >> 8 & 255) + .114 * (v & 255)) > 150 ? '#1b1b1b' : '#fff'
};

// Étendue du clavier : notes MIDI 21 (la0) à 108 (do8).
// wi[m] = rang de la touche blanche de la note m (pour un dièse : celle située juste en dessous) ; nw = nombre de touches blanches.
const LO = 21,
  HI = 108,
  wi = {};
let nw = 0;
for (let m = LO; m <= HI; m++) {
  if (isB(m)) wi[m] = nw - 1;
  else wi[m] = nw++
}

// ÉTAT DE LA PAGE MUSIQUE
//   dpr : densité de pixels de l'écran (netteté des canvas)
//   w, hN : largeur et hauteur (px) de la zone des notes ; KH : hauteur du clavier
//   W : largeur d'une touche blanche (px) ; first : rang de la première touche blanche visible
//   t0 : temps affiché en bas de la zone des notes ; PPB : pixels par temps
//   bpm : tempo ; notes : notes de la capsule en cours d'édition ; sel : note sélectionnée seule (poignées visibles)
//   playing / stops : lecture en cours ; C : couleurs du thème lues pour les canvas
let dpr = devicePixelRatio || 1,
  w = 300,
  hN = 300,
  KH = 110,
  W = 36,
  first = wi[48],
  t0 = 0,
  PPB = 56,
  bpm = 90,
  notes = [],
  sel = null,
  playing = null,
  stops = [],
  C = {};

// Touches du clavier actuellement enfoncées (note MIDI -> 1).
const pressed = new Map();

// Bornes horizontales [gauche, droite] (px) de la touche de la note m. Une touche noire fait 60 % d'une blanche.
const kx = m => {
  if (isB(m)) {
    const c = (wi[m] + 1 - first) * W;
    return [c - .3 * W, c + .3 * W]
  }
  return [(wi[m] - first) * W, (wi[m] + 1 - first) * W]
};


// Note MIDI située à l'abscisse x (touches noires testées d'abord si blk est vrai), ou null.
function at(x, blk = true) {
  if (blk)
    for (let m = LO; m <= HI; m++)
      if (isB(m)) {
        const [a, b] = kx(m);
        if (x >= a && x <= b) return m
      }
  for (let m = LO; m <= HI; m++)
    if (!isB(m)) {
      const [a, b] = kx(m);
      if (x >= a && x < b) return m
    } return null
}

// Conversions entre un temps musical et une ordonnée en pixels (Y), et inversement (T).
// Le temps croît vers le HAUT : t0 est en bas de la zone des notes.
const Y = b => hN - (b - t0) * PPB,
  T = y => t0 + (hN - y) / PPB;

// Notes par temps (finesse de la grille). md() = durée minimale d'une note. snap(b) = arrondit un temps à la grille
// (avec un léger aimant : on ne « colle » que si on est proche d'une ligne).
let sub = 1;
const md = () => Math.min(.25, 1 / sub);
const snap = b => {
  const r = Math.round(b * sub) / sub;
  return Math.abs(b - r) < .12 / sub ? r : Math.max(0, b)
};
