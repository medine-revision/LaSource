/* Service worker (PWA) : garde le site sur le téléphone pour qu'il marche SANS INTERNET.
   - La page (index.html) : réseau d'abord (pour avoir la dernière version), sinon la copie gardée.
   - CSS / JS / icônes (URL avec ?v=VERSION) : copie gardée d'abord (rapide, hors ligne).
   - Polices Google : gardées dans un cache à part (voyelles lisibles hors ligne).
   V est mis à jour par tools/bump_version.py → nouveau cache, l'ancien est effacé. */
const V='2026-12-01-1555';
const CACHE='m1-'+V,FONTS='m1-fonts';
const JS=['data/lessons','data/toc','data/summaries','data/arabic','data/clues','data/grammar_bank','core/utils','core/items','core/generators','core/state','ui/theme-audio','ui/home','quiz/build','quiz/keyboard','quiz/dnd','quiz/session','ui/cours','ui/errors','ui/cards','main'];
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-180.png','css/style.css?v='+V].concat(JS.map(f=>'js/'+f+'.js?v='+V));
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('m1-')&&k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){/* polices : copie gardée, mise à jour en arrière-plan */
  e.respondWith(caches.open(FONTS).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}));return}
 if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){/* page : réseau d'abord, sinon copie */
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html',{ignoreSearch:true}).then(x=>x||caches.match('./'))));return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
});
