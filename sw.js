/* ==================================================================
 * sw.js — Fonctionnement hors ligne (service worker)
 * Au premier lancement, tous les fichiers de la liste FILES sont gardés en mémoire
 * sur le téléphone. Ensuite l'appli démarre sans internet.
 * - Sons et icônes : lus dans la mémoire d'abord.
 * - Code (html, css, js) : on essaie internet d'abord pour récupérer les mises à jour,
 *   et on utilise la mémoire s'il n'y a pas de connexion.
 * Si tu ajoutes ou retires un fichier, mets-le à jour dans FILES et augmente CACHE (v1 -> v2).
 * ================================================================== */
const CACHE = 'mon-piano-v2';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/styles.css",
  "js/config.js",
  "js/etat.js",
  "js/audio.js",
  "js/dessin.js",
  "js/notes.js",
  "js/clavier.js",
  "js/lecture.js",
  "js/capsules.js",
  "js/dialogues.js",
  "js/rendu.js",
  "js/liste-capsules.js",
  "js/couleurs.js",
  "js/reglages.js",
  "js/stockage.js",
  "js/accueil.js",
  "js/options-generales.js",
  "js/export.js",
  "js/demarrage.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "sons/piano/A0.ogg",
  "sons/piano/A1.ogg",
  "sons/piano/A2.ogg",
  "sons/piano/A3.ogg",
  "sons/piano/A4.ogg",
  "sons/piano/A5.ogg",
  "sons/piano/A6.ogg",
  "sons/piano/A7.ogg",
  "sons/piano/C1.ogg",
  "sons/piano/C2.ogg",
  "sons/piano/C3.ogg",
  "sons/piano/C4.ogg",
  "sons/piano/C5.ogg",
  "sons/piano/C6.ogg",
  "sons/piano/C7.ogg",
  "sons/piano/C8.ogg",
  "sons/piano/Ds1.ogg",
  "sons/piano/Ds2.ogg",
  "sons/piano/Ds3.ogg",
  "sons/piano/Ds4.ogg",
  "sons/piano/Ds5.ogg",
  "sons/piano/Ds6.ogg",
  "sons/piano/Ds7.ogg",
  "sons/piano/Fs1.ogg",
  "sons/piano/Fs2.ogg",
  "sons/piano/Fs3.ogg",
  "sons/piano/Fs4.ogg",
  "sons/piano/Fs5.ogg",
  "sons/piano/Fs6.ogg",
  "sons/piano/Fs7.ogg",
  "sons/violon/A3.ogg",
  "sons/violon/A4.ogg",
  "sons/violon/A5.ogg",
  "sons/violon/A6.ogg",
  "sons/violon/C3.ogg",
  "sons/violon/C4.ogg",
  "sons/violon/C5.ogg",
  "sons/violon/C6.ogg",
  "sons/violon/C7.ogg",
  "sons/violon/Ds3.ogg",
  "sons/violon/Ds4.ogg",
  "sons/violon/Ds5.ogg",
  "sons/violon/Ds6.ogg",
  "sons/violon/Fs3.ogg",
  "sons/violon/Fs4.ogg",
  "sons/violon/Fs5.ogg",
  "sons/violon/Fs6.ogg"
];

// Installation : met tous les fichiers en mémoire.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Activation : supprime les anciennes mémoires et prend le contrôle des pages ouvertes.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

// Garde une copie de la réponse x pour la requête r.
const keep = (r, x) => { const y = x.clone(); caches.open(CACHE).then(c => c.put(r, y)); return x; };

// Chaque demande de fichier passe ici.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/\.(ogg|png)$/.test(r.url)) {            // sons et icônes : mémoire d'abord
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => keep(r, x))));
    return;
  }
  e.respondWith(fetch(r).then(x => keep(r, x))   // code : internet d'abord, sinon mémoire
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
