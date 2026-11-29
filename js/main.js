/* Démarrage : affiche l'accueil, tente de se connecter à la base claude.ai, recharge le profil mémorisé.
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* Version affichée en bas de page. Mise à jour automatiquement par tools/bump_version.py (avec les ?v= de index.html). */
const APP_VERSION='2026-11-30-0034';
{const v=document.getElementById('ver');if(v)v.textContent='Version '+APP_VERSION;}
/* ---------- démarrage ---------- */
homeView();
const remembered=LS.get('m1me',null);
(async()=>{
 try{if(window.claude&&claude.use){DB=await claude.use('db')}}catch(e){DB=null}
 dbState=DB?'ok':'none';
 if(remembered)await login(remembered);else if(view==='train'&&!Q.length)homeView();
 loadNames();
})();

/* ---------- PWA : marche sans internet + « Installer l'appli » (voir sw.js, manifest.webmanifest) ---------- */
/* Seulement sur le vrai site (https, pas dans l'artefact claude.ai). */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!window.claude){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{/* nouvelle version reçue : on recharge une fois, seulement hors d'une série */
  if(reloaded||!navigator.serviceWorker.controller)return;if(view==='train'&&Q.length&&qi<Q.length)return;reloaded=true;location.reload()});
}
{const box=document.getElementById('inst');let ev=null;
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.claude;
 if(box&&!standalone){
  if(ios)box.innerHTML='📲 Sur iPhone : <b>Partager</b> → <b>Sur l\'écran d\'accueil</b> pour installer l\'appli (marche sans internet).<br>';
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;box.innerHTML='<button class="instbtn" id="instbtn" type="button">📲 Installer l\'appli (marche sans internet)</button><br>';
   document.getElementById('instbtn').onclick=async()=>{ev.prompt();try{await ev.userChoice}catch(_){}ev=null;box.innerHTML=''}});
  addEventListener('appinstalled',()=>{box.innerHTML=''});
 }}
