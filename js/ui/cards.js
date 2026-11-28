/* Onglet « Cartes » (flash cards) : on choisit les leçons, le côté visible (arabe ou français) et le type de cartes
   (mots, phrases à traduire, règles de grammaire à reconnaître). On touche la carte pour la retourner :
   elle tourne dans le sens de l'endroit touché (haut, bas, gauche, droite), puis « Je savais » / « À revoir ».
   Les cartes « À revoir » reviennent à la fin du paquet. Rien n'est noté dans « Mes erreurs ».
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
let FC=null;/* paquet en cours : {deck, i, known, again, flipped, axis, angle} */

/* Paquet de cartes pour les leçons S.from…S.to. Chaque carte : {L, kind:'w'|'p'|'g', front, back, frontAr, backAr, extra} */
function fcDeck(){
 const side=S.fcSide||'ar',what=S.fcWhat||'all',out=[];
 if(what==='all'||what==='w'||what==='p')for(const it of ITEMS){
  if(!inRange(it)||(it.type!=='w'&&it.type!=='p')||(what!=='all'&&what!==it.type))continue;
  const fr=it.fr.split('/').join(' / ');
  out.push(side==='ar'?{L:it.L,kind:it.type,front:it.ar,frontAr:true,back:fr,backAr:false}:{L:it.L,kind:it.type,front:fr,frontAr:false,back:it.ar,backAr:true});
 }
 if(what==='all'||what==='g')for(const L of D){if(L.n<S.from||L.n>S.to)continue;
  for(const [t,d,ex] of L.g||[])for(const [a,f] of ex||[])if(isArOnly(a))out.push({L:L.n,kind:'g',front:a,frontAr:true,back:t,backAr:false,rule:d,tr:f});
 }
 return shuf(out);
}
const FC_KIND={w:['كَلِمَةٌ','Mot'],p:['جُمْلَةٌ','Phrase à traduire'],g:['أَيُّ قاعِدَةٍ ؟','Quelle règle ?']};

function cardsView(){
 if(FC&&FC.deck.length)return fcShow();
 const n=fcDeck().length;
 app.innerHTML=`<section class="card">
 <h2 class="bil"><span>Cartes mémoire</span><span class="ar" lang="ar">بِطاقاتُ الْمُراجَعَةِ</span></h2>
 <p class="hint" style="margin-top:0">Une carte, une question. Touche la carte pour la retourner et voir la réponse.</p>
 <div class="row"><div>${lbl('De la leçon','مِنَ الدَّرْسِ')}${lessonBtn('from',S.from)}</div><div>${lbl('Jusqu\'à la leçon','إِلَى الدَّرْسِ')}${lessonBtn('to',S.to)}</div></div>
 ${lbl('Côté visible','وَجْهُ الْبِطاقَةِ')}${seg('fcSide',[['ar',bi('الْعَرَبِيَّةُ','Arabe d\'abord')],['fr',bi('الْفَرَنْسِيَّةُ','Français d\'abord')]],'bis')}
 ${lbl('Quelles cartes ?','أَيُّ بِطاقاتٍ ؟')}${seg('fcWhat',[['all',bi('الْكُلُّ','Tout')],['w',bi('الْكَلِماتُ','Mots')],['p',bi('الْجُمَلُ','Phrases à traduire')],['g',bi('الْقَواعِدُ','Règles de grammaire')]],'bis what fcw')}
 <p class="hint">${S.fcWhat==='g'?'Règles : une phrase en arabe, retrouve la règle de grammaire qu\'elle montre.':S.fcWhat==='p'?'Phrases : traduis la phrase dans ta tête, puis retourne la carte.':'Mots, phrases et règles mélangés.'}</p>
 <div class="counts"><span class="pill">${n} carte${n>1?'s':''}</span></div>
 <button class="go" id="fcgo" ${n?'':'disabled'}><span class="ar" lang="ar">اِبْدَأْ</span> · Commencer</button>
 </section>`;
 $('#from').onclick=()=>pickLesson('from');$('#to').onclick=()=>pickLesson('to');
 app.querySelectorAll('.seg').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;S[g.dataset.key]=b.dataset.v;save();cardsView()});
 $('#fcgo').onclick=()=>{FC={deck:fcDeck(),i:0,known:0,again:0,flipped:false,axis:'Y',angle:0};fcShow()};
}

function fcFace(c,back){
 const txt=back?c.back:c.front,ar=back?c.backAr:c.frontAr;const [ka,kf]=FC_KIND[c.kind];
 const top=`<div class="fc-top"><span>${back?'Réponse':kf} · Leçon ${c.L}</span><span class="ar" lang="ar">${back?'الْجَوابُ':ka}</span></div>`;
 if(back&&c.kind==='g')return top+`<div class="fc-main fc-rule">${fmtPrompt(txt)}</div><div class="fc-tr">« ${esc(c.tr)} »</div><div class="fc-ex">${c.rule}</div>`;
 return top+`<div class="fc-main ${ar?'ar':''}" ${ar?'dir="rtl" lang="ar"':''}>${esc(txt)}</div>${ar?sayBtn(stripH(txt)):''}`;
}
function fcShow(){
 if(FC.i>=FC.deck.length)return fcEnd();
 const c=FC.deck[FC.i];FC.flipped=false;FC.angle=0;
 app.innerHTML=`<div class="bar"><i style="width:${FC.i/FC.deck.length*100}%"></i></div>
 <div class="qhead"><span>Carte ${FC.i+1} / ${FC.deck.length}</span><span class="tag">✓ ${FC.known} · ↺ ${FC.again}</span></div>
 <div class="fc-wrap"><div class="fc" id="fc" tabindex="0" role="button" aria-label="Retourner la carte">
  <div class="fc-in" id="fcin"><div class="fc-face fc-front">${fcFace(c,false)}</div><div class="fc-face fc-back" id="fcback">${fcFace(c,true)}</div></div>
 </div></div>
 <p class="hint fc-hint" id="fchint">Touche la carte n'importe où pour la retourner · <span class="ar" lang="ar">اِلْمِسِ الْبِطاقَةَ لِتَقْلِبَها</span></p>
 <div class="actions fc-act"><button class="btn ghost" id="fcagain" type="button">↺ À revoir</button><button class="btn" id="fcok" type="button">✓ Je savais</button></div>
 <div class="actions"><button class="btn ghost" id="fcquit" type="button">Arrêter</button></div>`;
 const fc=$('#fc'),inn=$('#fcin'),back=$('#fcback');
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const flip=(dx,dy)=>{
  if(!FC.flipped){FC.axis=Math.abs(dx)>=Math.abs(dy)?'Y':'X';back.style.transform=`rotate${FC.axis}(180deg)`;
   FC.angle=FC.axis==='Y'?(dx>=0?180:-180):(dy>=0?-180:180)}
  else{const s=FC.axis==='Y'?(dx>=0?1:-1):(dy>=0?-1:1);FC.angle+=s*180}
  FC.flipped=!FC.flipped;inn.style.transition=still?'none':'';inn.style.transform=`rotate${FC.axis}(${FC.angle}deg)`;
  fc.classList.toggle('flipped',FC.flipped);
 };
 inn.addEventListener('transitionend',()=>{if(Math.abs(FC.angle)===360){FC.angle=0;inn.style.transition='none';inn.style.transform=`rotate${FC.axis}(0deg)`;void inn.offsetWidth;inn.style.transition=''}});
 fc.onclick=e=>{if(e.target.closest('.say'))return;const r=fc.getBoundingClientRect();flip((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)};
 fc.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip(.5,0)}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();flip(0,e.key==='ArrowUp'?-.5:.5)}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();flip(e.key==='ArrowLeft'?-.5:.5,0)}};
 $('#fcok').onclick=()=>{FC.known++;FC.i++;fcShow()};
 $('#fcagain').onclick=()=>{FC.again++;FC.deck.push(c);FC.i++;fcShow()};
 $('#fcquit').onclick=()=>{FC=null;cardsView()};
 fc.focus({preventScroll:true});
}
function fcEnd(){
 const k=FC.known,a=FC.again;
 app.innerHTML=`<section class="card rescard" style="text-align:center">
 <h2 class="bil" style="justify-content:center;gap:14px"><span>Paquet terminé</span><span class="ar" lang="ar">انْتَهَتِ الْبِطاقاتُ</span></h2>
 <p>✓ ${k} carte${k>1?'s':''} sue${k>1?'s':''} du premier coup${a?` · ↺ ${a} revue${a>1?'s':''} plus tard`:''}.</p>
 <div class="actions"><button class="btn ghost" id="fcset" type="button">Changer les réglages</button><button class="btn" id="fcre" type="button">Nouveau paquet</button></div></section>`;
 $('#fcset').onclick=()=>{FC=null;cardsView()};
 $('#fcre').onclick=()=>{FC={deck:fcDeck(),i:0,known:0,again:0,flipped:false,axis:'Y',angle:0};fcShow()};
}
