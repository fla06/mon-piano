/* ==================================================================
 * liste-capsules.js — Liste des capsules
 * Liste du tiroir (réordonner, menu ⋮), lecture d'ensemble.
 * ================================================================== */


// Reconstruit la liste des capsules du tiroir (aperçu, nom, nombre de notes, menu ⋮)
// et gère le glisser-déposer par appui long pour les réordonner.
function list() {
  const e = $('#cl');
  e.innerHTML = '';
  caps.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'c' + (i === act ? ' a' : '') + (c.ign ? ' ig' : '');
    d.innerHTML = '<canvas class="th"></canvas><div class="ct"><div class="nm"></div><div class="ft"><small>' + c.notes.length + ' note' + (c.notes.length > 1 ? 's' : '') + '</small></div></div>';
    d.querySelector('.nm').textContent = c.name || 'Capsule ' + c.num;
    d.onclick = () => {
      if (dg.done) return;
      if (i !== act) go(() => loadCap(i))
    };
    d.onpointerdown = ev => {
      if (ev.target.tagName === 'BUTTON') return;
      const id = ev.pointerId;
      dg.x = ev.clientX;
      dg.y0 = ev.clientY;
      clearTimeout(dg.t);
      dg.t = setTimeout(() => {
        dg.on = true;
        dg.t2 = i;
        d.setPointerCapture(id);
        d.classList.add('dg');
        navigator.vibrate && navigator.vibrate(20)
      }, 500)
    };
    d.onpointermove = ev => {
      if (!dg.on) {
        if (Math.hypot(ev.clientX - dg.x, ev.clientY - dg.y0) > 8) clearTimeout(dg.t);
        return
      }
      const its = [...$('#cl').children],
        hh = d.offsetHeight + 6,
        dy = ev.clientY - dg.y0,
        t = Math.max(0, Math.min(caps.length - 1, i + Math.round(dy / hh)));
      dg.t2 = t;
      its.forEach((o, j) => {
        o.style.transform = j === i ? 'translateY(' + dy + 'px)' : (i < t && j > i && j <= t) ? 'translateY(' + -hh + 'px)' : (i > t && j < i && j >= t) ? 'translateY(' + hh + 'px)' : ''
      })
    };
    d.onpointerup = d.onpointercancel = () => {
      clearTimeout(dg.t);
      if (!dg.on) return;
      dg.on = false;
      dg.done = true;
      setTimeout(() => dg.done = false, 80);
      const t = dg.t2;
      if (t !== i) {
        const [c] = caps.splice(i, 1);
        caps.splice(t, 0, c);
        if (act === i) act = t;
        else if (i < act && t >= act) act--;
        else if (i > act && t <= act) act++
      }
      list()
    };
    const x = document.createElement('button');
    x.textContent = '⋮';
    x.setAttribute('aria-label', 'Options de la capsule');
    x.onclick = ev => {
      ev.stopPropagation();
      openPm(i, x)
    };
    d.querySelector('.ft').append(x);
    e.append(d);
    thumb(c, d.querySelector('.th'))
  });
  if (act < 0) {
    const d = document.createElement('div');
    d.className = 'c a';
    d.innerHTML = '<canvas class="th"></canvas><div class="ct"><div class="nm">Nouvelle capsule</div><small>non enregistrée</small></div>';
    e.append(d)
  }
}

// Boutons du tiroir : Cap, nouvelle capsule.
$('#cp').onclick = save;
$('#cn').onclick = () => go(newCap);


// Lecture d'ensemble : programme les capsules non ignorées à la suite les unes des autres.
function startAll() {
  if (!ready) return;
  if (!caps.some(c => !c.ign)) {
    toast(caps.length ? 'Toutes les capsules sont ignorées' : 'Aucune capsule enregistrée');
    return
  }
  wake();
  tg(false);
  const spb = 60 / (bpm * spd),
    st = ac.currentTime + .15;
  let off = 0;
  const segs = [];
  caps.forEach((c, i) => {
    if (c.ign) return;
    const len = Math.max(1, ...c.notes.map(n => n.s + n.d));
    c.notes.forEach(n => stops.push(tone(n.m, n.d * spb, st + (off + n.s) * spb)));
    segs.push({
      off,
      i
    });
    off += len + 1
  });
  playing = {
    st,
    spb,
    end: off,
    segs,
    cur: -1
  };
  $('#pa').textContent = '■ Arrêter';
  loop()
}

// Bouton « Lire toutes les capsules ».
$('#pa').onclick = () => playing ? stopP() : go(startAll);

// Menu ⋮ d'une capsule (renommer, dupliquer, ignorer, supprimer). openPm l'affiche près du bouton ; pi = capsule visée.
const pm = $('#pm');
let pi = -1;


// Affiche le menu d'une capsule près de son bouton ⋮.
function openPm(i, b) {
  pi = i;
  $('#pi').textContent = caps[i].ign ? 'Ne plus ignorer' : 'Ignorer';
  pm.style.display = 'flex';
  const r = b.getBoundingClientRect();
  pm.style.top = Math.min(r.bottom + 4, innerHeight - 200) + 'px';
  pm.style.left = Math.max(8, r.right - pm.offsetWidth) + 'px'
}
addEventListener('pointerdown', e => {
  if (!pm.contains(e.target) && e.target.textContent !== '⋮') pm.style.display = 'none'
});
$('#pr').onclick = async () => {
  pm.style.display = 'none';
  const i = pi;
  if (await ask('Nom de la capsule', 'OK', null, caps[i].name || '') === 1) {
    caps[i].name = $('#mi').value.trim();
    list()
  }
};
$('#pd').onclick = () => {
  pm.style.display = 'none';
  caps.splice(pi + 1, 0, {
    ...cl(caps[pi]),
    ign: false,
    num: ++capN,
    name: caps[pi].name ? caps[pi].name + ' (copie)' : ''
  });
  if (act > pi) act++;
  list();
  toast('Capsule dupliquée')
};
$('#pi').onclick = () => {
  pm.style.display = 'none';
  caps[pi].ign = !caps[pi].ign;
  list()
};
$('#px').onclick = async () => {
  pm.style.display = 'none';
  const i = pi;
  if (await ask('Supprimer « ' + (caps[i].name || 'Capsule ' + caps[i].num) + ' » ?', 'Supprimer') !== 1) return;
  caps.splice(i, 1);
  if (act === i) {
    act = -1;
    notes = [];
    clr()
  } else if (act > i) act--;
  list();
  draw()
};

// État du glisser-déposer des capsules.
const dg = {};
$('#cl').addEventListener('touchmove', e => {
  if (dg.on) e.preventDefault()
}, {
  passive: false
});
$('#gr').onclick = () => {
  const q = $('#so');
  q.hidden = !q.hidden
};
$('#zo').onchange = () => {
  $('#zr').style.display = $('#zo').checked ? '' : 'none'
};
$('#nn').onchange = draw;
