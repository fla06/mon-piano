// Service worker : fait fonctionner l'appli hors ligne.
// Change le numéro de version si tu ajoutes ou retires des fichiers de la liste.
const CACHE='mon-piano-v1';
const FILES=["./", "index.html", "styles.css", "app.js", "config.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "piano_A0.ogg", "piano_A1.ogg", "piano_A2.ogg", "piano_A3.ogg", "piano_A4.ogg", "piano_A5.ogg", "piano_A6.ogg", "piano_A7.ogg", "piano_C1.ogg", "piano_C2.ogg", "piano_C3.ogg", "piano_C4.ogg", "piano_C5.ogg", "piano_C6.ogg", "piano_C7.ogg", "piano_C8.ogg", "piano_Ds1.ogg", "piano_Ds2.ogg", "piano_Ds3.ogg", "piano_Ds4.ogg", "piano_Ds5.ogg", "piano_Ds6.ogg", "piano_Ds7.ogg", "piano_Fs1.ogg", "piano_Fs2.ogg", "piano_Fs3.ogg", "piano_Fs4.ogg", "piano_Fs5.ogg", "piano_Fs6.ogg", "piano_Fs7.ogg", "violon_A3.ogg", "violon_A4.ogg", "violon_A5.ogg", "violon_A6.ogg", "violon_C3.ogg", "violon_C4.ogg", "violon_C5.ogg", "violon_C6.ogg", "violon_C7.ogg", "violon_Ds3.ogg", "violon_Ds4.ogg", "violon_Ds5.ogg", "violon_Ds6.ogg", "violon_Fs3.ogg", "violon_Fs4.ogg", "violon_Fs5.ogg", "violon_Fs6.ogg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const keep=(r,x)=>{const y=x.clone();caches.open(CACHE).then(c=>c.put(r,y));return x};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(/\.(ogg|png)$/.test(r.url)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>keep(r,x))));return}
e.respondWith(fetch(r).then(x=>keep(r,x)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
