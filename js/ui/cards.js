/* Onglet « Cartes » (flash cards) : on choisit les leçons, le côté visible (arabe ou français) et le type de cartes
   (phrases à traduire, règles de grammaire à reconnaître — les mots ont été retirés à la demande de l'utilisateur).
   On retourne la carte comme une vraie : en la faisant glisser du doigt (elle suit le doigt), ou d'un simple toucher
   (elle tourne dans le sens de l'endroit touché : haut, bas, gauche, droite). Puis « Je savais » / « À revoir ».
   Les cartes « À revoir » reviennent à la fin du paquet. Rien n'est noté dans « Mes erreurs ».
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
let FC=null;/* paquet en cours : {deck, i, known, again, flipped, axis, angle} */

/* Paquet de cartes pour les leçons S.from…S.to. Chaque carte : {L, kind:'w'|'p'|'g', front, back, frontAr, backAr, extra} */
/* Niveaux des cartes (S.fcLvl) :
   facile    = phrases courtes (≤ 5 mots) + exemples des règles, AVEC voyelles ;
   moyen     = SANS voyelles côté arabe (voyelles au dos) : toutes les phrases, règles, grammaire générée (français en petit) ;
   difficile = sans voyelles + contenu compliqué : phrases longues (≥ 6 mots), MOTS DIFFICILES (longs, hamza, shadda,
               leçons avancées), pluriels brisés / duels / féminins, pluriels/duels/féminins. (Questions de grammaire générées retirées.) */
const wc=t=>t.trim().split(/\s+/).length;
/* « Difficulté » d'un mot : longueur, hamza, shadda, leçon avancée */
const wordScore=w=>{const l=stripH(w.ar).replace(/[^\u0621-\u064A]/g,'').length;return (l>=6?2:l>=5?1:0)+(/[ءأإؤئآ]/.test(w.ar)?1:0)+(/\u0651/.test(w.ar)?1:0)+(w.L>=13?1:0)};
function fcDeck(){
 const side=S.fcSide||'ar',what=S.fcWhat||'all',lv=S.fcLvl||'easy',hard=lv==='hard',bare=lv!=='easy',out=[];
 const AR=t=>bare?stripH(t):t;/* Moyen / Difficile : arabe sans voyelles sur le devant (voyelles au dos) */
 const card=(it,kind)=>{const fr=it.fr.split('/').join(' / ');
  return side==='ar'?{L:it.L,kind,front:AR(it.ar),frontAr:true,back:fr,backAr:false,full:bare?it.ar:''}:{L:it.L,kind,front:fr,frontAr:false,back:it.ar,backAr:true}};
 if(what==='all'||what==='p'){let P=ITEMS.filter(it=>inRange(it)&&it.type==='p');
  if(lv==='easy'){const sh=P.filter(it=>wc(it.ar)<=5);if(sh.length>=5)P=sh}
  if(hard){const lg=P.filter(it=>wc(it.ar)>=6);P=lg.length>=8?lg:P.filter(it=>wc(it.ar)>=4)}
  for(const it of P)out.push(card(it,'p'))}
 if(what==='all'||what==='g'){
  for(const L of D){if(L.n<S.from||L.n>S.to)continue;
   (L.g||[]).forEach(([t,d,ex],gi)=>{for(const [a,f] of ex||[])if(isArOnly(a))out.push({L:L.n,kind:'g',front:a,frontAr:true,back:t,backAr:false,rule:d,ruleAr:RULE_AR[L.n+'-'+gi]||'',tr:f,full:''})})/* règles : voyelles TOUJOURS visibles (beaucoup de règles portent sur les terminaisons, ex. tanwīn) */}
  /* (les cartes « questions de grammaire » générées ont été retirées à la demande de l'utilisateur : « ça sert à rien ») */
 }
 if(hard&&what==='all'){
  for(const w of ITEMS.filter(i=>i.type==='w'&&inRange(i)&&!/\s/.test(i.ar.trim())&&wordScore(i)>=2))out.push(card(w,'w'));
  for(const f of ITEMS.filter(i=>i.type==='f'&&inRange(i)&&!(i.kind==='pl'&&/(ونَ|اتٌ)$/.test(i.form))))
   out.push({L:f.L,kind:'f',fk:f.kind,front:AR(f.base),frontAr:true,back:f.form,backAr:true,tr:f.fr});
 }
 return shuf(out);
}
const FC_KIND={p:['جُمْلَةٌ','Phrase à traduire'],g:['أَيُّ قاعِدَةٍ ؟','Trouve la règle'],q:['اُكْتُبْ صَحِيحًا','Forme correcte'],f:['الصِّيغَةُ ؟','Forme ?'],w:['كَلِمَةٌ صَعْبَةٌ','Mot difficile']};
/* Consigne claire sur le devant de chaque carte : [arabe, français] (le français reste, même en Difficile : c'est la consigne) */
const FC_ASK={
 g:['ما الْقاعِدَةُ فِي هٰذا الْمِثالِ ؟','Quelle règle de grammaire voit-on ici ? Trouve-la, puis retourne la carte.'],
 q:['اُكْتُبْهُ صَحِيحًا فِي ذِهْنِكَ','Mets ces mots ensemble correctement (bonnes voyelles de fin), puis retourne.'],
 pAr:['تَرْجِمْ إِلَى الْفَرَنْسِيَّةِ','Traduis cette phrase en français, dans ta tête.'],
 pFr:['تَرْجِمْ إِلَى الْعَرَبِيَّةِ','Dis cette phrase en arabe, dans ta tête.'],
 wAr:['ما مَعْنَى هٰذِهِ الْكَلِمَةِ ؟','Que veut dire ce mot ?'],
 wFr:['كَيْفَ نَقُولُ بِالْعَرَبِيَّةِ ؟','Comment dit-on ce mot en arabe ?']};
const fcAsk=c=>{const k=FC_ASK[c.kind]||FC_ASK[c.kind+(c.frontAr?'Ar':'Fr')];return k?`<div class="fc-ask ar" dir="rtl" lang="ar">${k[0]}</div><div class="fc-tr">${k[1]}</div>`:''};

function cardsView(){
 if(FC&&FC.deck.length)return fcShow();
 const n=fcDeck().length;
 app.innerHTML=`<section class="card">
 <h2 class="bil"><span>Cartes mémoire</span><span class="ar" lang="ar">بِطاقاتُ الْمُراجَعَةِ</span></h2>
 <p class="hint" style="margin-top:0">Une carte, une question. Touche ou glisse la carte pour la retourner. Après avoir vu la réponse : glisse <b>à droite</b> si tu savais, <b>à gauche</b> pour la revoir plus tard.</p>
 <div class="row"><div>${lbl('De la leçon','مِنَ الدَّرْسِ')}${lessonBtn('from',S.from)}</div><div>${lbl('Jusqu\'à la leçon','إِلَى الدَّرْسِ')}${lessonBtn('to',S.to)}</div></div>
 ${lbl('Côté visible','وَجْهُ الْبِطاقَةِ')}${seg('fcSide',[['ar',bi('الْعَرَبِيَّةُ','Arabe d\'abord')],['fr',bi('الْفَرَنْسِيَّةُ','Français d\'abord')]],'bis')}
 ${lbl('Difficulté','الْمُسْتَوَى')}${seg('fcLvl',[['easy',bi('سَهْلٌ','Facile · phrases courtes')],['medium',bi('مُتَوَسِّطٌ','Moyen · sans voyelles')],['hard',bi('صَعْبٌ','Difficile · mots compliqués')]],'diff bis')}
 <p class="hint">${{easy:'Phrases courtes et exemples des règles, avec les voyelles.',medium:'Sans voyelles (elles sont au dos) : toutes les phrases et les règles.',hard:'Sans voyelles + mots compliqués : longues phrases, mots difficiles, pluriels / duels / féminins à trouver.'}[S.fcLvl||'easy']}</p>
 ${lbl('Quelles cartes ?','أَيُّ بِطاقاتٍ ؟')}${seg('fcWhat',[['all',bi('الْكُلُّ','Tout')],['p',bi('الْجُمَلُ','Phrases à traduire')],['g',bi('الْقَواعِدُ','Règles de grammaire')]],'bis what')}
 <p class="hint">${S.fcWhat==='g'?'Règles : une phrase en arabe, retrouve la règle de grammaire qu\'elle montre.':S.fcWhat==='p'?'Phrases : traduis la phrase dans ta tête, puis retourne la carte.':'Phrases à traduire et règles de grammaire mélangées.'}</p>
 <div class="counts"><span class="pill">${n} carte${n>1?'s':''}</span></div>
 <button class="go" id="fcgo" ${n?'':'disabled'}><span class="ar" lang="ar">اِبْدَأْ</span> · Commencer</button>
 </section>`;
 $('#from').onclick=()=>pickLesson('from');$('#to').onclick=()=>pickLesson('to');
 app.querySelectorAll('.seg').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;S[g.dataset.key]=b.dataset.v;save();cardsView()});
 $('#fcgo').onclick=()=>{FC={deck:fcDeck(),i:0,known:0,again:0,flipped:false,axis:'Y',angle:0};fcShow()};
}

function fcFace(c,back){
 const txt=back?c.back:c.front,ar=back?c.backAr:c.frontAr;const [ka,kf]=FC_KIND[c.kind];
 const lvl={easy:'Facile',medium:'Moyen',hard:'Difficile'}[S.fcLvl||'easy'];
 const top=`<div class="fc-top"><span>${back?'Réponse':kf} · L.${c.L} · ${lvl}</span><span class="ar" lang="ar">${back?'الْجَوابُ':ka}</span></div>`;
 const main=`<div class="fc-main ${ar?'ar':''}" ${ar?'dir="rtl" lang="ar"':''}>${esc(txt)}</div>`;
 const FK={pl:['الْجَمْعُ ؟','le pluriel'],du:['الْمُثَنّى ؟','le duel'],fe:['الْمُؤَنَّثُ ؟','le féminin']};
 if(!back&&c.kind==='f'){const k=FK[c.fk]||FK.pl;return top+main+`<div class="fc-ask ar" dir="rtl" lang="ar">${k[0]}</div><div class="fc-tr">Trouve ${k[1]}</div>`}
 const full=back&&c.full?`<div class="fc-full ar" dir="rtl" lang="ar">${esc(c.full)}</div>`:'';
 if(back&&c.kind==='g')return top+`<div class="fc-tr">La règle · <span class="ar" lang="ar">الْقاعِدَةُ</span></div>${c.ruleAr?`<div class="fc-exar fc-rulear ar" dir="rtl" lang="ar">${esc(c.ruleAr)}</div>`:''}<div class="fc-main fc-rule">${fmtPrompt(txt)}</div>${full}<div class="fc-ex">${c.rule}</div><div class="fc-tr">« ${esc(c.tr)} »</div>`;
 if(back&&c.kind==='q')return top+main+(c.exa?`<div class="fc-exar ar" dir="rtl" lang="ar">${esc(c.exa)}</div>`:'')+(c.exfr?`<div class="fc-tr">${fmtPrompt(c.exfr)}</div>`:'');
 if(back&&c.kind==='f')return top+main+`<div class="fc-tr">${esc(c.tr)}</div>`;
 if(!back)return top+main+(c.sub?`<div class="fc-tr">${fmtPrompt(c.sub)}</div>`:'')+fcAsk(c);
 return top+main+full;
}
const FC_H0='Réfléchis, puis <b>touche</b> la carte ou <b>glisse-la</b> pour la retourner.';
const FC_H1='Glisse <b>← à gauche</b> : à revoir · <b>à droite →</b> : je savais<br>Glisse <b>↑ en haut / en bas ↓</b> : retourner la carte';
function fcShow(){
 if(FC.i>=FC.deck.length)return fcEnd();
 const c=FC.deck[FC.i];FC.flipped=false;FC.angle=0;FC.seen=false;FC.axis='Y';
 app.innerHTML=`<div class="bar"><i style="width:${FC.i/FC.deck.length*100}%"></i></div>
 <div class="qhead"><span>Carte ${FC.i+1} / ${FC.deck.length}</span><span class="tag">✓ ${FC.known} · ↺ ${FC.again}</span></div>
 <div class="fc-wrap"><div class="fc" id="fc" tabindex="0" role="button" aria-label="Retourner la carte"><div class="fc-mark fc-no">↺ À revoir</div><div class="fc-mark fc-yes">✓ Je savais</div>
  <div class="fc-in" id="fcin"><div class="fc-face fc-front fc-k${c.kind}">${fcFace(c,false)}</div><div class="fc-face fc-back" id="fcback">${fcFace(c,true)}</div></div>
 </div></div>
 <p class="hint fc-hint" id="fchint">${FC_H0}</p>
 <div class="actions fc-act"><button class="btn ghost" id="fcagain" type="button">↺ À revoir</button><button class="btn" id="fcok" type="button">✓ Je savais</button></div>
 <div class="actions"><button class="btn ghost" id="fcquit" type="button">Arrêter</button></div>`;
 const fc=$('#fc'),inn=$('#fcin'),back=$('#fcback');
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setRot=(deg,anim)=>{inn.classList.toggle('drag',!anim);inn.style.transition=still?'none':'';inn.style.transform=`rotate${FC.axis}(${deg}deg)`;
  /* reflet de lumière : plus fort quand la carte est de biais */
  const t=Math.abs(Math.sin(deg*Math.PI/180));inn.style.setProperty('--shine',(t*.45).toFixed(2));inn.style.setProperty('--shine-a',(FC.axis==='Y'?(deg%360>0?90:270):(deg%360>0?180:0))+'deg')};
 const setAxis=ax=>{FC.axis=ax;back.style.transform=`rotate${ax}(180deg)`};
 const lift=()=>{if(still)return;fc.classList.remove('lift');void fc.offsetWidth;fc.classList.add('lift')};
 const hint=$('#fchint');
 const settle=target=>{FC.angle=target;FC.flipped=Math.abs(Math.round(target/180))%2===1;fc.classList.toggle('flipped',FC.flipped);setRot(target,true);lift();
  if(FC.flipped&&!FC.seen){FC.seen=true;hint.innerHTML=FC_H1}};
 /* changer d'axe (gauche-droite ↔ haut-bas) sans que la carte bouge : on repart de 0° ou 180° */
 const toAxis=ax=>{if(FC.axis===ax)return;FC.angle=FC.flipped?180:0;setAxis(ax);setRot(FC.angle,false);void inn.offsetWidth};
 /* toucher simple : tourne dans le sens de l'endroit touché */
 const tapFlip=(dx,dy)=>{toAxis(Math.abs(dx)>=Math.abs(dy)?'Y':'X');const s=FC.axis==='Y'?(dx>=0?1:-1):(dy>=0?-1:1);settle(FC.angle+s*180)};
 inn.addEventListener('transitionend',()=>{if(Math.abs(FC.angle)>=360){FC.angle=FC.angle%360;inn.classList.add('drag');inn.style.transform=`rotate${FC.axis}(${FC.angle}deg)`;void inn.offsetWidth;inn.classList.remove('drag')}inn.style.setProperty('--shine',0)});
 /* jugement : une fois la réponse vue, glisser à gauche = à revoir, à droite = je savais */
 const marks=dx=>{fc.style.setProperty('--yes',Math.max(0,Math.min(1,dx/90)).toFixed(2));fc.style.setProperty('--no',Math.max(0,Math.min(1,-dx/90)).toFixed(2))};
 const judge=ok=>{if(still){(ok?$('#fcok'):$('#fcagain')).click();return}
  fc.classList.remove('lift');fc.style.transition='transform .28s ease-in,opacity .28s';fc.style.transform=`translateX(${ok?130:-130}vw) rotate(${ok?18:-18}deg)`;fc.style.opacity='0';marks(ok?90:-90);
  setTimeout(()=>(ok?$('#fcok'):$('#fcagain')).click(),260)};
 const spring=()=>{fc.style.transition='transform .25s';fc.style.transform='';marks(0);setTimeout(()=>{fc.style.transition=''},260)};
 /* glisser : haut / bas = retourner (autant de fois qu'on veut) ; gauche / droite = retourner tant que la réponse n'a pas été vue, puis juger */
 let drag=null;
 fc.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,y:e.clientY,t:performance.now(),ax:null,mode:null,base:FC.angle,moved:false};try{fc.setPointerCapture(e.pointerId)}catch(_){}});
 fc.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.mode){if(Math.hypot(dx,dy)<10)return;drag.moved=true;const hz=Math.abs(dx)>=Math.abs(dy);
   if(hz&&FC.seen){drag.mode='judge';fc.classList.remove('lift');fc.style.transition='none'}
   else{drag.mode='flip';toAxis(hz?'Y':'X');drag.base=FC.angle}}
  if(drag.mode==='judge'){drag.dx=dx;fc.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;marks(dx);e.preventDefault();return}
  const r=fc.getBoundingClientRect();const d=FC.axis==='Y'?dx/r.width*300:-dy/r.height*300;
  drag.cur=drag.base+Math.max(-200,Math.min(200,d));setRot(drag.cur,false);e.preventDefault()});
 const end=e=>{if(!drag)return;const D_=drag;drag=null;
  if(!D_.moved){const r=fc.getBoundingClientRect();tapFlip((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);return}
  const dt=Math.max(1,performance.now()-D_.t);
  if(D_.mode==='judge'){const dx=D_.dx||0;if(Math.abs(dx)>90||(Math.abs(dx)/dt>.5&&Math.abs(dx)>30))judge(dx>0);else spring();return}
  const delta=(D_.cur??D_.base)-D_.base,fast=Math.abs(delta)/dt>.25;/* petit coup rapide (swipe) = retourne aussi */
  settle(Math.abs(delta)>45||(fast&&Math.abs(delta)>12)?D_.base+Math.sign(delta)*180:D_.base)};
 fc.addEventListener('pointerup',end);fc.addEventListener('pointercancel',()=>{if(!drag)return;const D_=drag;drag=null;if(D_.mode==='judge')spring();else settle(D_.base)});
 fc.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tapFlip(0,.5)}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();tapFlip(0,e.key==='ArrowUp'?-.5:.5)}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(FC.seen)judge(e.key==='ArrowRight');else tapFlip(e.key==='ArrowLeft'?-.5:.5,0)}};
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
