/* ==================================================================
 * export.js — Export et import
 * Fichiers : sauvegarde .json, images PNG (zip), import.
 * ================================================================== */


// Transforme un nom en nom de fichier sûr (sans caractères interdits, espaces remplacés par _).
const slug = s => (s || '').replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '_') || 'sans_titre';


// Enregistre un fichier : téléchargement du navigateur (dossier Téléchargements).
function saveFile(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(a.href)
  }, 4000);
  toast('Téléchargement : ' + name)
}

// Table pour le calcul du CRC32, exigé par le format zip.
const CT = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0)
  }
  return t
})();

// Somme de contrôle CRC32 d'un tableau d'octets.
const crc32 = u => {
  let r = -1;
  for (let i = 0; i < u.length; i++) r = (r >>> 8) ^ CT[(r ^ u[i]) & 255];
  return (r ^ -1) >>> 0
};


// Fabrique un fichier .zip (sans compression) à partir de [{name, data}]. Sert à regrouper les images PNG.
function zip(files) {
  const en = new TextEncoder(),
    parts = [],
    cd = [];
  let off = 0;
  for (const f of files) {
    const nm = en.encode(f.name),
      crc = crc32(f.data),
      sz = f.data.length,
      l = new DataView(new ArrayBuffer(30));
    l.setUint32(0, 0x04034b50, true);
    l.setUint16(4, 20, true);
    l.setUint16(6, 0x0800, true);
    l.setUint16(12, 0x21, true);
    l.setUint32(14, crc, true);
    l.setUint32(18, sz, true);
    l.setUint32(22, sz, true);
    l.setUint16(26, nm.length, true);
    parts.push(l.buffer, nm, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint16(14, 0x21, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, sz, true);
    c.setUint32(24, sz, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, off, true);
    cd.push(c.buffer, nm);
    off += 30 + nm.length + sz
  }
  const cs = cd.reduce((a, b) => a + b.byteLength, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, e.buffer], {
    type: 'application/zip'
  })
}

// Exporte les capsules non ignorées d'une musique en images PNG (1600 px de large, zoom de chaque capsule).
// Demande le fond : blanc (impression) ou noir (écran). Fichiers nommés titre-capsule.png, regroupés dans un zip.
async function exportPng(m) {
  const cs = m.caps.filter(c => !c.ign);
  if (!cs.length) {
    toast('Aucune capsule à exporter (les capsules ignorées sont exclues)');
    return
  }
  const v = await ask('Fond des images', 'Blanc (impression)', 'Noir (écran)');
  if (!v) return;
  const sC = C,
    files = [];
  C = v === 1 ? {
    '--bg': '#ffffff',
    '--grid': 'rgba(0,0,0,.14)',
    '--wk': '#ffffff',
    '--bk': '#26252a',
    '--line': '#9a9a9a',
    '--fg': '#000000'
  } : {
    '--bg': '#0f0f13',
    '--grid': 'rgba(255,255,255,.13)',
    '--wk': '#e8e6df',
    '--bk': '#0b0b0d',
    '--line': '#55555d',
    '--fg': '#ffffff'
  };
  try {
    for (const c of cs) {
      const cv = document.createElement('canvas');
      withMusic(m, () => thumb(c, cv, true));
      const b = await new Promise(r => cv.toBlob(r, 'image/png'));
      files.push({
        name: slug(m.name) + '-' + slug(c.name || 'Capsule ' + c.num) + '.png',
        data: new Uint8Array(await b.arrayBuffer())
      })
    }
  } finally {
    C = sC
  }
  saveFile(slug(m.name) + '-images-' + (v === 1 ? 'blanc' : 'noir') + '.zip', zip(files))
}


// Exporte une ou plusieurs musiques dans un fichier .json (sauvegarde, archivage, transfert).
function exportJson(list, name) {
  persist();
  saveFile(name, new Blob([JSON.stringify({
    app: 'mon-piano',
    v: 1,
    musics: cl(list)
  })], {
    type: 'application/json'
  }))
}

// Sauvegarde : exporter tout, exporter une musique, imprimer les capsules, importer.
$('#gex').onclick = () => musics.length ? exportJson(musics, 'mon-piano-' + new Date().toISOString().slice(0, 10) + '.json') : toast('Aucune musique à exporter');
$('#me').onclick = () => {
  mm.style.display = 'none';
  exportJson([mt], slug(mt.name) + '.json')
};
$('#mp').onclick = () => {
  mm.style.display = 'none';
  exportPng(mt)
};
$('#dpn').onclick = () => {
  persist();
  exportPng(cur)
};

// IMPORT : lit un fichier .json exporté par l'appli ; une musique déjà présente est ajoutée en copie « (import) », jamais écrasée.
$('#gim').onclick = () => $('#fj').click();
$('#fj').onchange = async () => {
  const f = $('#fj').files[0];
  $('#fj').value = '';
  if (!f) return;
  let o;
  try {
    o = JSON.parse(await f.text())
  } catch (e) {}
  if (!o || o.app !== 'mon-piano' || !Array.isArray(o.musics)) {
    toast('Fichier non reconnu');
    return
  }
  let n = 0;
  for (const x of o.musics) {
    if (!x || typeof x.name !== 'string' || !Array.isArray(x.caps) || x.id === '__gen') continue;
    const t = Date.now(),
      m = {
        id: newId(),
        fav: false,
        created: t,
        modified: t,
        img: '',
        bpm: 90,
        spd: 1,
        sub: 1,
        snd: 'piano',
        pal: defPal(),
        opt: {
          sn: 1,
          ss: 1,
          nm: 0,
          nn: 0,
          co: 1,
          zo: 1,
          zhc: 0
        },
        capN: 0,
        ...x
      };
    if (!x.id || musics.some(y => y.id === x.id)) {
      m.id = newId();
      if (x.id) m.name += ' (import)'
    }
    if (!Array.isArray(m.pal) || m.pal.length !== 12) m.pal = defPal();
    musics.push(m);
    dbPut(m);
    n++
  }
  renderHome();
  $('#go').hidden = true;
  toast(n + ' musique' + (n > 1 ? 's' : '') + ' importée' + (n > 1 ? 's' : ''))
};
