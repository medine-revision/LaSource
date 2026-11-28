/* Onglets, écran d'accueil (carte Salam, profil, réglages, choix de page avec bouton Valider) (homeView). L'onglet « Mes erreurs » est dans js/ui/errors.js.
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- onglets ---------- */
/* view = onglet actif. Chaque onglet a un bouton #tab-<nom> dans index.html et une vue (fonction qui remplit #app). */
let view='train';
const TABS={train:()=>homeView(),err:()=>errorsView(),cours:()=>cours()};
function selectTab(v){view=v;Object.keys(TABS).forEach(x=>$('#tab-'+x).setAttribute('aria-selected',x===v))}
function tab(v){selectTab(v);window.scrollTo(0,0);Q=[];render()}
function render(){TABS[view]()}
Object.keys(TABS).forEach(v=>$('#tab-'+v).onclick=()=>tab(v));
/* Lance une série sur une liste précise (ex. « Réviser mes erreurs ») en revenant sur l'onglet S'entraîner. */
function trainOn(list){selectTab('train');start(null,list)}

const inRange=it=>it.L>=S.from&&it.L<=S.to;
const HAS_W=['mix','words','vocab','mix-words'],HAS_P=['mix','phrases','vocab','mix-phrases'],HAS_G=['mix','grammar','mix-words','mix-phrases'];
const withGram=()=>HAS_G.includes(S.mode);
/* En Difficile, seulement les questions qui peuvent être posées 100 % en arabe (hardOK, build.js). */
function pool(){const m=S.mode;return ITEMS.filter(it=>inRange(it)&&(it.type==='w'?HAS_W.includes(m):it.type==='p'?HAS_P.includes(m):HAS_G.includes(m))&&(S.diff!=='hard'||hardOK(it)))}
/* Choix de leçon : un bouton qui montre numéro + titre court, et une liste en fenêtre avec TOUS les titres visibles. */
const lessonBtn=(id,n)=>{const L=D.find(x=>x.n===n);return `<button type="button" class="lpick" id="${id}" aria-haspopup="dialog"><span class="num">${n}</span><span class="lt"><b>Leçon ${n}</b><small>${fmtPrompt(L.s)}</small></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`};
/* Liste des 23 leçons en fenêtre, pour « De la leçon » / « Jusqu'à la leçon » (titres courts + pages visibles avant de choisir). */
function pickLesson(which){
 const cur=which==='from'?S.from:S.to;
 const {sh}=openPanel(`<div style="flex:1"><b>${which==='from'?'De la leçon':'Jusqu\'à la leçon'}</b><div class="muted">Touche une leçon pour la choisir</div></div>`,
  `<div class="llist">${D.map(L=>`<button type="button" class="lrow${L.n===cur?' on':''}" data-pick="${L.n}"><span class="num">${L.n}</span><span class="lt"><b>${fmtPrompt(L.s)}</b><small>Pages ${L.p}–${pageEnd(L)}</small></span></button>`).join('')}</div>`,
  (e,close)=>{const b=e.target.closest('[data-pick]');if(!b)return;const n=+b.dataset.pick;
   if(which==='from'){S.from=n;if(S.to<n)S.to=n}else{S.to=n;if(S.from>n)S.from=n}S.page=null;save();close();homeView()});
 const on=sh.querySelector('.lrow.on');if(on)on.scrollIntoView({block:'center'});
}
const seg=(key,opts,cls='')=>`<div class="seg ${cls}" data-key="${key}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(S[key])===String(v)}">${l}</button>`).join('')}</div>`;

/* Prénom FACULTATIF et discret : utile seulement si plusieurs personnes partagent l'appareil. */
function profileCard(){
 if(ME)return `<p class="pfline">Profil : <b>${esc(ME.name)}</b> · <button type="button" class="linkbtn" id="out">changer</button></p>`;
 return `<details class="pf"><summary>Plusieurs personnes sur cet appareil ? Ajouter mon prénom</summary>
 <form class="login" id="lf"><input type="text" id="nm" placeholder="Ton prénom" maxlength="40" autocomplete="nickname"><button class="btn">OK</button></form>
 ${KNOWN.length?`<div class="chips">${KNOWN.map(n=>`<button class="chip" type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
 <p class="note">Facultatif : chacun garde ses propres résultats sur cet appareil.</p></details>`;
}
function wireProfile(){
 const lf=$('#lf');if(lf){lf.onsubmit=e=>{e.preventDefault();login($('#nm').value)};app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>login(b.dataset.n))}
 const o=$('#out');if(o)o.onclick=logout;
}
function heroCard(){
 const hr=new Date().getHours();const hi=hr<18?'Salam':'Bonsoir';
 return `<section class="hero"><p class="hi">${hi}${ME?' '+esc(ME.name):''}</p><h2>Leçon ${S.from===S.to?S.to:S.from+' à '+S.to}</h2><p class="sub2">${fmtPrompt(D.find(L=>L.n===S.to).s)}</p>
 <div class="dots" role="group" aria-label="Choisir la dernière leçon étudiée">${D.map(L=>`<button type="button" data-d="${L.n}" class="${L.n>=S.from&&L.n<=S.to?'in':L.n<S.from?'past':''}" aria-label="Jusqu'à la leçon ${L.n}" title="Leçon ${L.n}"></button>`).join('')}</div>
 <div class="dots-l"><span>Leçon 1</span><span>Touche un point pour choisir</span><span>23</span></div></section>`;
}
function homeView(){
 const P=pool();const c={w:0,p:0,g:0,f:0};P.forEach(i=>c[i.type]++);
 const genN=withGram()?Math.max(20,c.g*2):0;
 const last=D.find(L=>L.n===S.to);
 app.innerHTML=heroCard()+`<section class="card">
 <h2>Jusqu'où as-tu étudié ?</h2>
 ${seg('pick',[['lesson','Par leçon'],['page','Page précise']])}
 ${S.pick==='page'?`<div class="lbl">Jusqu'à la page du livre</div>
 <div class="stepper"><button type="button" id="pm" aria-label="Page précédente">−</button><input type="number" id="page" inputmode="numeric" min="${BOOK.min}" max="${BOOK.max}" step="1" placeholder="ex. 45" value="${S.page||''}" aria-label="Page du livre"><button type="button" id="pp" aria-label="Page suivante">+</button><button type="button" id="pok" class="btn" disabled>Valider</button></div>
 <p class="hint" id="pgprev" style="margin-top:6px">${S.page?`Page ${S.page} → jusqu'à la leçon ${S.to}`:'Choisis une page puis appuie sur Valider.'}</p>`
 :`<div class="row"><div><div class="lbl">De la leçon</div>${lessonBtn('from',S.from)}</div>
 <div><div class="lbl">Jusqu'à la leçon</div>${lessonBtn('to',S.to)}</div></div>`}
 <p class="hint">Rien après la leçon ${S.to} n'apparaîtra dans les questions.</p>
 <div class="lbl">Difficulté</div>${seg('diff',[['easy','Facile<small>6 choix</small>'],['medium','Moyen<small>glisser-déposer</small>'],['hard','Difficile<small>tu écris, tout en arabe</small>']],'diff')}
 <p class="hint">${{easy:'Choix multiple, en français et en arabe.',medium:'Réponses en arabe, consignes en arabe, phrases à trous.',hard:'100 % arabe : consignes, questions et explications. Tu écris la réponse.'}[S.diff]||''}</p>
 <div class="lbl">Que réviser ?</div>${seg('what',[['all','Vocabulaire + grammaire'],['vocab','Vocabulaire'],['gram','Grammaire']],'what')}
 ${S.what!=='gram'?`<div class="sublbl">Dans le vocabulaire :</div>${seg('vsub',[['both','Mots et phrases'],['words','Mots'],['phrases','Phrases']],'sub')}
 ${S.diff==='easy'?`<div class="lbl">Sens de traduction</div>${seg('dir',[['both','Les deux'],['ar-fr','Arabe → Français'],['fr-ar','Français → Arabe']])}`:''}`:''}
 <div class="lbl">Nombre de questions</div>${seg('count',[[10,'10'],[20,'20'],[40,'40'],[80,'80'],[999,'Tout']])}
 <label class="sw"><input type="checkbox" id="har" ${S.har?'checked':''}> Afficher les voyelles (harakāt) — décoche pour plus de difficulté</label>
 <div class="counts"><span class="pill">${c.w} mots</span><span class="pill">${c.p} phrases</span><span class="pill">${c.g+genN} questions de grammaire${genN?' (dont '+genN+' générées à chaque série)':''}</span>${c.f?`<span class="pill">${c.f} pluriels / formes</span>`:''}</div>
 <button class="go" id="go" ${P.length||genN?'':'disabled'}>Commencer</button>
 </section>`+profileCard();
 wireProfile();
 app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.to=+b.dataset.d;S.page=null;if(S.from>S.to)S.from=S.to;save();homeView()});
 if(S.pick!=='page'){
 $('#from').onclick=()=>pickLesson('from');
 $('#to').onclick=()=>pickLesson('to');
 }else{
 const pg=$('#page'),ok=$('#pok'),prev=$('#pgprev');
 const preview=()=>{const v=+pg.value;const valid=v>=BOOK.min&&v<=BOOK.max;ok.disabled=!valid||v===S.page;
  prev.textContent=valid?(v===S.page?`Page ${v} → jusqu'à la leçon ${S.to}`:`Page ${v} → leçon ${lessonOfPage(v).n} · appuie sur Valider`):(pg.value?`Page entre ${BOOK.min} et ${BOOK.max}`:'Choisis une page puis appuie sur Valider.')};
 const bump=d=>{const base=+pg.value||S.page||D.find(L=>L.n===S.to).p;pg.value=Math.max(BOOK.min,Math.min(BOOK.max,base+d));preview()};
 const apply=()=>{const v=+pg.value;if(!(v>=BOOK.min&&v<=BOOK.max))return;S.page=v;S.to=lessonOfPage(v).n;S.from=1;save();homeView()};
 pg.addEventListener('input',preview);
 pg.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();bump(e.key==='ArrowUp'?1:-1)}else if(e.key==='Enter'){e.preventDefault();apply()}});
 $('#pm').onclick=()=>bump(-1);$('#pp').onclick=()=>bump(1);ok.onclick=apply;
 }
 app.querySelectorAll('.seg').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=g.dataset.key;S[k]=k==='count'?+b.dataset.v:b.dataset.v;syncMode();save();homeView()});
 $('#har').onchange=e=>{S.har=e.target.checked;save()};
 $('#go').onclick=()=>start(P);
}
