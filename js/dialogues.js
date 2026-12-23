/* ==================================================================
 * dialogues.js — Dialogues
 * Boîte de dialogue (confirmation, saisie de texte) et protection des changements non enregistrés.
 * ================================================================== */


// Boîte de dialogue : question q, bouton 1 (a), bouton 2 optionnel (b), champ de texte optionnel (inp).
// Retourne une promesse : 1 ou 2 selon le bouton, 0 si annulé. Le texte saisi est dans #mi.
function ask(q, a, b, inp) {
  return new Promise(r => {
    $('#mq').textContent = q;
    $('#mi').style.display = inp == null ? 'none' : '';
    if (inp != null) {
      $('#mi').value = inp;
      setTimeout(() => $('#mi').focus(), 60)
    }
    $('#m1').textContent = a;
    $('#m2').textContent = b || '';
    $('#m2').style.display = b ? '' : 'none';
    $('#md').style.display = 'flex';
    const f = v => {
      $('#md').style.display = 'none';
      r(v)
    };
    $('#m1').onclick = () => f(1);
    $('#m2').onclick = () => f(2);
    $('#m3').onclick = () => f(0)
  })
}

// Exécute fn, après avoir arrêté la lecture et proposé d'enregistrer si la capsule a des changements non enregistrés.
async function go(fn) {
  if (playing) stopP();
  if (dirty()) {
    const v = await ask('Cette capsule a des changements non enregistrés.', 'Enregistrer', 'Ignorer');
    if (!v) return;
    if (v === 1) save()
  }
  fn()
}
