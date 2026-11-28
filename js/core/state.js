/* Réglages (S, sauvés dans localStorage 'm1set'), profil invité (GP, par défaut) et profils par prénom FACULTATIFS (ME), statistiques et historique, synchronisation optionnelle via la base 'db' de claude.ai (DB = null sur GitHub Pages).
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- état, profils ---------- */
const S=Object.assign({pick:'lesson',from:1,to:3,mode:'mix',dir:'both',diff:'easy',count:20,har:true,kb:true,pckb:true},LS.get('m1set',{}));
if(S.fmt)delete S.fmt;
/* « Que réviser ? » : S.what = all | vocab | gram ; S.vsub (dans le vocabulaire) = both | words | phrases.
   S.mode (code utilisé par pool(), la session et l'historique) en est déduit par syncMode(). */
if(!S.what){S.what=S.mode==='grammar'?'gram':(S.mode==='words'||S.mode==='phrases')?'vocab':'all';S.vsub=(S.mode==='words'||S.mode==='phrases')?S.mode:'both'}
if(!S.vsub)S.vsub='both';
if(!S.fcSide)S.fcSide='ar';if(!['all','p','g'].includes(S.fcWhat))S.fcWhat='all';if(!['easy','medium','hard'].includes(S.fcLvl))S.fcLvl='easy';/* « Mots » retiré des cartes *//* cartes mémoire */
if(!['easy','medium','hard'].includes(S.diff))S.diff='easy';
if(![10,20,40,999].includes(S.count))S.count=40;/* « 80 » a été retiré *//* « Mélangé » a été retiré */
if(S.ed!=='fr'){S.ed='fr';S.page=null;S.cpage=null}/* anciennes pages = version arabe */
function syncMode(){S.mode=S.what==='gram'?'grammar':S.what==='vocab'?(S.vsub==='both'?'vocab':S.vsub):(S.vsub==='both'?'mix':'mix-'+S.vsub)}
syncMode();
const save=()=>LS.set('m1set',S);
let DB=null,dbState='wait';
let ME=null; // {name,key,stats,hist}
const keyOf=n=>(n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60))||'p'+[...n].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
/* Profil « invité » : utilisé tant qu'aucun prénom n'est choisi (cas normal : un élève = un téléphone). */
const GP=LS.get('m1p:guest',null)||{name:'',key:'guest',stats:LS.get('m1stats',{}),hist:[]};
const CUR=()=>ME||GP;
const STATS=()=>CUR().stats;
let saving=false,pend=false;
async function persist(){
 if(!ME){LS.set('m1p:guest',GP);return}
 LS.set('m1p:'+ME.key,ME);
 if(!DB)return;if(saving){pend=true;return}saving=true;
 try{await DB.doc('profiles/'+ME.key).set({name:ME.name,stats:ME.stats,hist:ME.hist.slice(-150),updated:Date.now()})}catch(e){if(e&&e.code==='unavailable'){try{await new Promise(r=>setTimeout(r,800+Math.random()*700));await DB.doc('profiles/'+ME.key).set({name:ME.name,stats:ME.stats,hist:ME.hist.slice(-150),updated:Date.now()})}catch(_){}}}
 saving=false;if(pend){pend=false;persist()}
}
async function login(name){
 name=name.trim().slice(0,40);if(!name)return;const key=keyOf(name);
 let p=LS.get('m1p:'+key,null);
 if(DB){try{const s=await Promise.race([DB.doc('profiles/'+key).get(),new Promise((_,r)=>setTimeout(()=>r('t'),10000))]);if(s.exists){const d=s.data();p={name:String(d.name||name),key,stats:JSON.parse(JSON.stringify(d.stats||{})),hist:Array.isArray(d.hist)?d.hist.slice():[]}}}catch(e){}}
 const fresh=!p;
 if(!p)p={name,key,stats:{},hist:[]};
 ME=p;LS.set('m1me',name);
 if(fresh&&Object.keys(GP.stats).length){ME.stats=Object.assign({},GP.stats);ME.hist=GP.hist.slice()}
 if(fresh&&!LS.get('m1err:'+key,null))LS.set('m1err:'+key,LS.get('m1err:guest',[]));
 if(fresh)persist();
 render();
}
function logout(){ME=null;LS.set('m1me',null);render()}
let KNOWN=[];
async function loadNames(){
 const loc=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('m1p:')&&k!=='m1p:guest'){const p=LS.get(k,null);if(p&&p.name)loc.push(p.name)}}}catch(e){}
 let rem=[];if(DB){try{const s=await Promise.race([DB.collection('profiles').limit(200).get(),new Promise((_,r)=>setTimeout(()=>r('t'),10000))]);rem=s.docs.map(d=>String((d.data()||{}).name||'')).filter(Boolean)}catch(e){}}
 const seen=new Set();KNOWN=rem.concat(loc).filter(n=>{const k=keyOf(n);if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>a.localeCompare(b,'fr'));
 if(view==='train'&&!Q.length)homeView();
}
/* ---------- « Mes erreurs » : toutes les fautes, gardées sur l'appareil (localStorage 'm1err:<profil>') ----------
   Une entrée par question (clé errKey). Si on la réussit plus tard, elle disparaît de la liste. Max 300. */
const errLS=()=>'m1err:'+CUR().key;
const MISTAKES=()=>LS.get(errLS(),[]);
const errKey=it=>it.gen?'G:'+it.q+'|'+it.ok:it.id;
function logMistake(q,user,ok){
 const k=errKey(q.it);let L=MISTAKES().filter(e=>e.k!==k);
 if(!ok){const it=q.it;L.unshift({k,t:Date.now(),id:it.id,it:it.gen?it:null,L:it.L,type:it.type,ask:q.askAr||q.ask,prompt:q.prompt,pAr:!!q.pAr,ans:q.real||q.ans,oAr:!!q.oAr,keepHar:!!q.keepHar,user:user==null?'':String(user),lvl:q.lvl,cz:q.cloze?{full:q.cloze.full,fr:q.cloze.fr}:null});
  L=L.slice(0,300)}
 LS.set(errLS(),L);
}
