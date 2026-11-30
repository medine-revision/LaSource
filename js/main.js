/* Démarrage : affiche l'accueil, tente de se connecter à la base claude.ai, recharge le profil mémorisé.
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* Version affichée en bas de page. Mise à jour automatiquement par tools/bump_version.py (avec les ?v= de index.html). */
const APP_VERSION='2026-11-30-1356';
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
/* « Télécharger l'application » : bouton permanent en bas de page + fenêtre d'explication
   (ouverte toute seule à la 1re visite, une seule fois : clé m1inst). Rien dans l'artefact claude.ai. */
let INST_EV=null;/* événement beforeinstallprompt (Android / PC Chrome-Edge) : permet le bouton « Installer maintenant » */
const IS_APP=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const DEV=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?'ios':/android/i.test(navigator.userAgent)?'android':'pc';
const INST_STEPS={
 ios:['iPhone / iPad',['Ouvre ce site dans <b>Safari</b>.','Touche le bouton <b>Partager</b> <span class="ikey">⬆︎</span> (en bas de l\'écran).','Choisis <b>« Sur l\'écran d\'accueil »</b>.','Touche <b>Ajouter</b>. C\'est fini !']],
 android:['Android',['Ouvre ce site dans <b>Chrome</b>.','Touche le menu <span class="ikey">⋮</span> (en haut à droite).','Choisis <b>« Installer l\'application »</b> ou <b>« Ajouter à l\'écran d\'accueil »</b>.','Confirme. C\'est fini !']],
 pc:['Ordinateur',['Ouvre ce site dans <b>Chrome</b> ou <b>Edge</b>.','Clique sur l\'icône <b>Installer</b> <span class="ikey">⊕</span> à droite de la barre d\'adresse (ou menu <span class="ikey">⋮</span> → <b>Installer</b>).','Confirme. C\'est fini !']]};
function installHelp(){
 if(IS_APP()){openPanel('<b>L\'application est déjà installée ✓</b>','<p>Tu l\'utilises déjà comme une appli.</p>');return}
 const steps=k=>`<ol class="isteps">${INST_STEPS[k][1].map(x=>`<li>${x}</li>`).join('')}</ol>`;
 const other=Object.keys(INST_STEPS).filter(k=>k!==DEV).map(k=>`<details class="iother"><summary>${INST_STEPS[k][0]}</summary>${steps(k)}</details>`).join('');
 openPanel(`<span class="bil" style="gap:10px"><b>📲 Installer l'application</b><span class="ar" lang="ar">ثَبِّتِ التَّطْبِيقَ</span></span>`,
 `<div class="ihead"><img src="icons/icon-192.png" alt="" width="64" height="64"><div><b>Médine 1 · La Source</b><br><span class="hint">Une icône sur ton écran d'accueil, en plein écran, et ça marche <b>même sans internet</b>. Gratuit, sans compte.</span></div></div>
 ${INST_EV?`<button class="go" id="instnow" type="button">📲 Installer maintenant</button><p class="hint" style="text-align:center">Ou à la main :</p>`:''}
 <h3 class="ititle">Sur ${DEV==='pc'?'ton ordinateur':'ton '+INST_STEPS[DEV][0]}</h3>${steps(DEV)}
 <p class="hint" style="margin-bottom:4px">Autre appareil ?</p>${other}
 <div class="actions"><button class="btn ghost" id="instlater" type="button">Plus tard</button></div>
 <p class="hint" style="font-size:12px">Tu peux revenir ici quand tu veux : bouton « Télécharger l'application » en bas de la page.</p>`,
 async(e,close)=>{if(e.target.closest('#instlater'))close();
  else if(e.target.closest('#instnow')&&INST_EV){const ev=INST_EV;INST_EV=null;close();ev.prompt();try{await ev.userChoice}catch(_){}}});
}
{const box=document.getElementById('inst');const real=!window.claude&&(location.protocol==='https:'||location.hostname==='localhost');
 const paint=()=>{if(!box)return;box.innerHTML=real&&!IS_APP()?'<button class="instbtn" id="instbtn" type="button">📲 Télécharger l\'application<small>gratuit · marche sans internet</small></button><br>':'';
  const b=document.getElementById('instbtn');if(b)b.onclick=installHelp};
 paint();
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST_EV=e});
 addEventListener('appinstalled',()=>{INST_EV=null;paint()});
 /* 1re visite : on explique une fois (pas pendant une série, pas si déjà installée) */
 if(real&&!IS_APP()&&!LS.get('m1inst',0))setTimeout(()=>{if(document.querySelector('.sheet')||(view==='train'&&Q.length&&qi<Q.length))return;LS.set('m1inst',1);installHelp()},1800);
}
