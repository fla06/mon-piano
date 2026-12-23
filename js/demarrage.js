/* ==================================================================
 * demarrage.js — Démarrage
 * Dernier fichier chargé : tout est prêt, on peut charger les données et afficher l'accueil.
 * ================================================================== */

(async () => {
  try {
    navigator.storage && navigator.storage.persist && await navigator.storage.persist()
  } catch (e) {}
  const all = (await dbAll()) || [],
    g = all.find(x => x.id === '__gen');
  if (g) Object.assign(GEN, g);
  if (!GEN.pal) GEN.pal = defPal();
  musics = all.filter(x => x.id !== '__gen');
  KH = GEN.kh || 110;
  setDark(GEN.dk, 1);
  genUI();
  khUI();
  useSound('piano');
  renderHome()
})();

document.title = APP_NAME;
$('#hb').textContent = APP_NAME;
$('#go small').textContent += ' Version ' + APP_VERSION + '.';
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
