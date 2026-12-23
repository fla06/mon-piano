/* ==================================================================
 * accueil.js — Accueil
 * Liste des musiques : ouvrir, créer, trier, rechercher, favoris, image, dupliquer, supprimer.
 * ================================================================== */


// Ouvre une musique : charge ses capsules et ses réglages dans la page musique et masque l'accueil.
function openMusic(m) {
  cur = m;
  caps.splice(0, caps.length, ...cl(m.caps));
  capN = m.capN;
  act = -1;
  notes = [];
  clr();
  t0 = 0;
  setB(m.bpm);
  setS(m.spd);
  setG(m.sub);
  useSound(m.snd || 'piano');
  pal = cl(m.pal);
  $('#mn').value = m.name;
  OP.forEach(k => {
    const e = $('#' + k);
    e.checked = !!m.opt[k];
    e.onchange && e.onchange()
  });
  $('#hm').style.display = 'none';
  tg(false);
  layout();
  list();
  if (caps.length) loadCap(caps.length - 1);   // ouvre la dernière capsule de la liste
  last = JSON.stringify(mstate())
}

// Bouton « ← Accueil » du tiroir : sauvegarde puis retour à la liste des musiques.
$('#bk').onclick = () => go(() => {
  persist();
  cur = null;
  renderHome();
  $('#hm').style.display = 'flex'
});

// Libellés des critères de tri de l'accueil.
const LB = {
  name: 'titre',
  created: 'date',
  modified: 'récent'
};


// Reconstruit la liste des musiques de l'accueil (filtre favoris, recherche, tri, image ou aperçu de la 1re capsule).
function renderHome() {
  const e = $('#hl');
  e.innerHTML = '';
  $('#ho').textContent = LB[sk];
  $('#hd').textContent = sd > 0 ? '↑' : '↓';
  $('#hf').textContent = favOnly ? '★' : '☆';
  const a = musics.filter(m => (!favOnly || m.fav) && m.name.toLowerCase().includes(q.toLowerCase()));
  a.sort((x, y) => sk === 'name' ? sd * x.name.localeCompare(y.name, 'fr') : sd * (x[sk] - y[sk]));
  if (!a.length) {
    e.innerHTML = '<p style="opacity:.6;text-align:center">' + (musics.length ? 'Aucun résultat.' : 'Aucune musique. Touchez ＋ pour commencer.') + '</p>'
  }
  a.forEach(m => {
    const d = document.createElement('div');
    d.className = 'm';
    d.innerHTML = (m.img ? '<img class="mi" alt="">' : m.caps.length ? '<canvas class="mi"></canvas>' : '<div class="mi">🎹</div>') + '<div class="mt"><span></span><small></small></div>';
    if (m.img) d.querySelector('img').src = m.img;
    d.querySelector('span').textContent = (m.fav ? '★ ' : '') + m.name;
    d.querySelector('small').textContent = m.caps.length + ' capsule' + (m.caps.length > 1 ? 's' : '') + ' · ' + new Date(m.modified).toLocaleDateString('fr-FR');
    d.onclick = () => openMusic(m);
    const b = document.createElement('button');
    b.textContent = '⋮';
    b.setAttribute('aria-label', 'Options de la musique');
    b.onclick = ev => {
      ev.stopPropagation();
      openMm(m, b)
    };
    d.append(b);
    e.append(d);
    if (!m.img && m.caps.length) withMusic(m, () => thumb(m.caps[0], d.querySelector('canvas.mi')))
  })
}

// Barre de l'accueil : nouvelle musique (valeurs par défaut des options générales), recherche, favoris, tri, options.
$('#hn').onclick = () => {
  const t = Date.now(),
    m = {
      id: newId(),
      name: 'Nouvelle musique',
      fav: false,
      created: t,
      modified: t,
      img: '',
      bpm: GEN.bpm,
      spd: 1,
      sub: GEN.sub,
      snd: 'piano',
      pal: cl(GEN.pal),
      opt: {
        sn: GEN.sn,
        ss: GEN.ss,
        nm: 0,
        nn: 0,
        co: 1,
        zo: 1,
        zhc: 0
      },
      caps: [],
      capN: 0
    };
  musics.push(m);
  dbPut(m);
  openMusic(m)
};
$('#hq').onclick = () => {
  const s = $('#hsr');
  s.hidden = !s.hidden;
  if (s.hidden) {
    q = '';
    s.value = '';
    renderHome()
  } else s.focus()
};
$('#hsr').oninput = e => {
  q = e.target.value;
  renderHome()
};
$('#hf').onclick = () => {
  favOnly = !favOnly;
  renderHome()
};
$('#ho').onclick = () => {
  const k = Object.keys(LB);
  sk = k[(k.indexOf(sk) + 1) % 3];
  renderHome()
};
$('#hd').onclick = () => {
  sd = -sd;
  renderHome()
};
$('#hg').onclick = () => toast('Options générales : à venir');

// Menu ⋮ d'une musique de l'accueil (favori, renommer, image, dupliquer, exporter, imprimer, supprimer).
const mm = $('#mm');


// Affiche le menu d'une musique près de son bouton ⋮.
function openMm(m, b) {
  mt = m;
  $('#mf').textContent = m.fav ? 'Retirer des favoris' : 'Ajouter aux favoris';
  mm.style.display = 'flex';
  const r = b.getBoundingClientRect();
  mm.style.top = Math.min(r.bottom + 4, innerHeight - 330) + 'px';
  mm.style.left = Math.max(8, r.right - mm.offsetWidth) + 'px'
}
addEventListener('pointerdown', e => {
  if (!mm.contains(e.target) && e.target.textContent !== '⋮') mm.style.display = 'none'
});
$('#mf').onclick = () => {
  mm.style.display = 'none';
  mt.fav = !mt.fav;
  dbPut(mt);
  renderHome()
};
$('#mr').onclick = async () => {
  mm.style.display = 'none';
  const m = mt;
  if (await ask('Nom de la musique', 'OK', null, m.name) === 1) {
    m.name = $('#mi').value.trim() || m.name;
    dbPut(m);
    renderHome()
  }
};
$('#mg').onclick = () => {
  mm.style.display = 'none';
  $('#fi').click()
};


// Redimensionne une image choisie en carré de 200 px (JPEG) pour l'accueil.
function resize(f) {
  return new Promise(r => {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(im.width, im.height),
          c = document.createElement('canvas');
        c.width = c.height = 200;
        c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 200, 200);
        r(c.toDataURL('image/jpeg', .8))
      };
      im.onerror = () => r(null);
      im.src = fr.result
    };
    fr.onerror = () => r(null);
    fr.readAsDataURL(f)
  })
}

// Image de musique : lecture du fichier choisi, réduction, enregistrement.
$('#fi').onchange = async () => {
  const f = $('#fi').files[0];
  $('#fi').value = '';
  if (!f || !mt) return;
  const u = await resize(f);
  if (u) {
    mt.img = u;
    dbPut(mt);
    renderHome()
  } else toast('Image illisible')
};
$('#mc').onclick = () => {
  mm.style.display = 'none';
  const m = cl(mt),
    t = Date.now();
  m.id = newId();
  m.name += ' (copie)';
  m.created = m.modified = t;
  musics.push(m);
  dbPut(m);
  renderHome()
};
$('#mx').onclick = async () => {
  mm.style.display = 'none';
  const m = mt;
  if (await ask('Supprimer « ' + m.name + ' » ?', 'Supprimer') !== 1) return;
  musics.splice(musics.indexOf(m), 1);
  dbDel(m.id);
  renderHome()
};
