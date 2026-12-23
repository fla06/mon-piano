/* ==================================================================
 * stockage.js — Stockage
 * Réglages généraux, base de données locale (IndexedDB) et sauvegarde automatique des musiques.
 * ================================================================== */


// OP = liste des cases à cocher enregistrées avec chaque musique.
// GEN = réglages généraux de l'appareil (valeurs par défaut des nouvelles musiques, mode sombre, hauteur du clavier).
const OP = ['sn', 'ss', 'nm', 'nn', 'co', 'zo', 'zhc'];
let GEN = {
  id: '__gen',
  bpm: 90,
  sub: 1,
  sn: 1,
  ss: 1,
  dk: 1,
  kh: 110,
  pal: null
};

// musics = toutes les musiques (en mémoire) ; cur = musique ouverte ; last = dernier état sauvegardé ;
// mt = musique visée par un menu ; sk / sd = critère et sens du tri ; favOnly = filtre favoris ; q = recherche.
let musics = [],
  cur = null,
  last = '',
  mt = null,
  sk = 'modified',
  sd = -1,
  favOnly = false,
  q = '';

// BASE DE DONNÉES locale (IndexedDB) : une table « m » qui contient les musiques et les réglages généraux (id « __gen »).
// Si elle n'est pas disponible, l'appli fonctionne quand même, sans sauvegarde.
const DB = new Promise(res => {
  try {
    const r = indexedDB.open('monpiano', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m', {
      keyPath: 'id'
    });
    r.onsuccess = () => res(r.result);
    r.onerror = r.onblocked = () => res(null)
  } catch (e) {
    res(null)
  }
});

// Exécute une opération sur la base de données et attend sa fin.
const tx = async (mode, f) => {
  const d = await DB;
  if (!d) return;
  return new Promise(r => {
    try {
      const t = d.transaction('m', mode),
        o = f(t.objectStore('m'));
      t.oncomplete = () => r(o && o.result);
      t.onerror = t.onabort = () => r()
    } catch (e) {
      r()
    }
  })
};

// dbAll / dbPut / dbDel : tout lire, écrire (ajout ou mise à jour), supprimer par identifiant.
const dbAll = () => tx('readonly', s => s.getAll()),
  dbPut = m => tx('readwrite', s => s.put(m)),
  dbDel = id => tx('readwrite', s => s.delete(id));

// Génère un identifiant unique pour une musique.
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Photographie de l'état de la musique ouverte (réglages, palette, capsules) à enregistrer.
const mstate = () => ({
  name: $('#mn').value.trim() || 'Sans titre',
  bpm,
  spd,
  sub,
  snd,
  pal,
  opt: Object.fromEntries(OP.map(k => [k, $('#' + k).checked])),
  caps,
  capN
});


// Enregistre la musique ouverte si elle a changé depuis la dernière sauvegarde.
function persist() {
  if (!cur) return;
  const s = JSON.stringify(mstate());
  if (s === last) return;
  last = s;
  Object.assign(cur, JSON.parse(s));
  cur.modified = Date.now();
  dbPut(cur)
}
setInterval(persist, 60000);
addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => document.hidden && persist());
