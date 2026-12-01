/* Onglet Cours (les 23 leçons : résumé, grammaire, vocabulaire, phrases), fenêtre « Revoir la leçon », et explications « Pourquoi ? » après une erreur (mot à mot, règles).
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- cours ---------- */
const CH='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg>';
function lessonBody(L,openGram){
 const W=ITEMS.filter(i=>i.L===L.n);const words=W.filter(i=>i.type==='w'),ph=W.filter(i=>i.type==='p'),fo=W.filter(i=>i.type==='f');
 const [intro,...pts]=(SUM[L.n]||'').split('|');
 return `${L.toc&&L.toc.length?`<details class="sec toc"><summary>Dans le livre <span class="ar sar" lang="ar">فِي الْكِتابِ</span> <small>pages ${L.p}–${pageEnd(L)} · ${L.toc.length} point${L.toc.length>1?'s':''}</small><span class="c">${CH}</span></summary><div class="in"><ul>${L.toc.map(([t,pg])=>`<li><span>${fmtPrompt(t)}</span><span class="pg">p. ${pg}</span></li>`).join('')}</ul></div></details>`:''}<div class="res"><h3 class="bil"><span>Résumé</span><span class="ar" lang="ar">الْخُلاصَةُ</span></h3><p>${esc(intro)}</p>${pts.length?`<ul>${pts.map(p=>`<li>${fmtPrompt(p)}</li>`).join('')}</ul>`:''}</div>
  <details class="sec" ${openGram?'open':''}><summary>1. Grammaire <span class="ar sar" lang="ar">الْقَواعِدُ</span> <small>${L.g.length} règle${L.g.length>1?'s':''}</small><span class="c">${CH}</span></summary><div class="in">
  ${L.g.map(([t,d,ex])=>`<div class="rule"><h3>${fmtPrompt(t)}</h3><p>${d}</p>${ex.map(([a,f])=>`<div class="exl"><span class="ar" data-say="${esc(stripH(a))}">${esc((a))}</span><span>${esc(f)}</span></div>`).join('')}</div>`).join('')}</div></details>
  <details class="sec"><summary>2. Vocabulaire <span class="ar sar" lang="ar">الْمُفْرَداتُ</span> <small>${words.length} mots${fo.length?' · '+fo.length+' formes':''}</small><span class="c">${CH}</span></summary><div class="in">
  ${words.length?`<table class="v">${words.map(w=>`<tr><td>${esc(w.fr.split('/').join(', '))}</td><td class="ar" data-say="${esc(stripH(w.ar))}">${esc((w.ar))}</td></tr>`).join('')}</table>`:''}
  ${fo.length?`<div class="sub">Pluriels, duels et féminins</div><table class="v">${fo.map(w=>`<tr><td>${esc(w.fr)} <span class="muted">(${KIND[w.kind].toLowerCase()})</span></td><td class="ar" data-say="${esc(stripH(w.form))}">${esc((w.base))} ← ${esc((w.form))}</td></tr>`).join('')}</table>`:''}</div></details>
  ${ph.length?`<details class="sec"><summary>3. Phrases d'exemple <span class="ar sar" lang="ar">أَمْثِلَةٌ</span> <small>${ph.length} phrases</small><span class="c">${CH}</span></summary><div class="in"><table class="v">${ph.map(w=>`<tr><td>${esc(w.fr)}</td><td class="ar" data-say="${esc(stripH(w.ar))}">${esc((w.ar))}</td></tr>`).join('')}</table></div></details>`:''}`;
}
/* Lien vers le livre (PDF) hébergé par La Source, accès réservé aux élèves (ex. Google Drive partagé).
   Vide = bouton caché. Page PDF = page imprimée + BOOK_OFFSET (à ajuster selon le PDF de la version française). */
const BOOK_URL='';
const BOOK_OFFSET=0;
const bookLink=L=>BOOK_URL?`<a class="btn ghost bookbtn" href="${esc(BOOK_URL+(/drive\.google|docs\.google/.test(BOOK_URL)?'':'#page='+(L.p+BOOK_OFFSET)))}" target="_blank" rel="noopener">Ouvrir le livre (pages ${L.p}–${pageEnd(L)})</a>`:'';
function cours(){
 const startP=S.cpage||'';
 app.innerHTML=`<section class="card gopage"><h2>Aller à une page du livre</h2>
 <div class="stepper"><button type="button" id="cpm" aria-label="Page précédente">−</button><input type="number" id="cpg" inputmode="numeric" min="${BOOK.min}" max="${BOOK.max}" placeholder="ex. 45" value="${startP}" aria-label="Page du livre"><button type="button" id="cpp" aria-label="Page suivante">+</button><button type="button" id="cpok" class="btn">Voir</button></div>
 <p class="hint" id="cpinfo" style="margin-bottom:0">Pages du livre en version française (${BOOK.min} à ${BOOK.max}).</p></section>
 <p class="muted" style="margin:0 2px 10px">Les 23 leçons du Tome 1. Ouvre une leçon pour voir son résumé, sa grammaire et son vocabulaire.<span class="sayhint"> Touche un mot arabe pour l'entendre.</span></p>`+D.map(L=>{
  const nw=ITEMS.filter(i=>i.L===L.n&&i.type==='w').length;const mine=L.n>=S.from&&L.n<=S.to;
  return `<details class="les${mine?' mine':''}" id="les-${L.n}"><summary><span class="num">${L.n}</span><span class="lhead"><b class="lfr">${esc(L.tf)}</b><b class="ar lar" lang="ar">${esc(L.ta)}</b><span class="muted lmeta">Pages ${L.p}–${pageEnd(L)} · ${nw} mots · ${L.g.length} règle${L.g.length>1?'s':''}</span></span><span class="c">${CH}</span></summary><div class="body">
  ${lessonBody(L,false)}
  ${bookLink(L)}
  <button class="btn lesgo" type="button" data-les="${L.n}">S'entraîner sur cette leçon</button>
  </div></details>`}).join('');
 app.querySelectorAll('[data-les]').forEach(b=>b.onclick=()=>{const n=+b.dataset.les;S.from=n;S.to=n;S.page=null;save();tab('train')});
 const inp=$('#cpg'),info=$('#cpinfo');
 const bump=d=>{inp.value=Math.max(BOOK.min,Math.min(BOOK.max,(+inp.value||S.cpage||BOOK.min)+d))};
 const go=()=>{const v=+inp.value;if(!(v>=BOOK.min&&v<=BOOK.max)){info.textContent=`Choisis une page entre ${BOOK.min} et ${BOOK.max}.`;return}
  S.cpage=v;save();const L=lessonOfPage(v);
  app.querySelectorAll('details.les').forEach(d=>{d.open=false;d.classList.remove('hit')});
  const d=$('#les-'+L.n);d.open=true;d.classList.add('hit');d.querySelectorAll('details.sec').forEach((g,i)=>{if(i<2)g.open=true});/* « Dans le livre » + Grammaire */
  info.innerHTML=`Page ${v} → <b>leçon ${L.n}</b> (pages ${L.p} à ${pageEnd(L)}).`;
  d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})};
 $('#cpm').onclick=()=>bump(-1);$('#cpp').onclick=()=>bump(1);$('#cpok').onclick=go;
 inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();bump(e.key==='ArrowUp'?1:-1)}});
}
/* Fenêtre « Revoir la leçon » (depuis une explication ou « Mes erreurs ») : leçon complète, grammaire ouverte. */
function openSheet(n){
 const L=D.find(x=>x.n===n);if(!L)return;
 openPanel(`<span class="num">${L.n}</span><div style="flex:1"><b>${esc(L.tf)}</b><div class="muted">Leçon ${L.n} · pages ${L.p}–${pageEnd(L)}</div></div><span class="ar lar" lang="ar" style="max-width:40%;text-align:right;font-size:17px;font-weight:600">${esc(L.ta)}</span>`,lessonBody(L,true));
}

/* ---------- explications ---------- */
let GLOSS=null;
function gloss(){
 if(GLOSS)return GLOSS;GLOSS=new Map();
 const put=(k,v)=>{k=nAr(k).replace(/^ال/,'');if(k&&!GLOSS.has(k))GLOSS.set(k,v)};
 GLOSS.set('السلام','la paix');GLOSS.set('سلام','la paix');GLOSS.set('عليكم','sur vous');GLOSS.set('عليك','sur toi');
 'مُحَمَّد حامِد عَلِيّ ياسِر عَمّار آمِنَة فاطِمَة زَيْنَب خالِد سَعِيد مَحْمُود أُسامَة عَبّاس يُوسُف أَحْمَد يَعْقُوب إِبْراهِيم مُوسَى أَنَس مَرْيَم حَمْزَة عُثْمان'.split(' ').forEach(n=>put(n,'prénom'));
 ITEMS.forEach(i=>{if(i.type==='w')put(i.ar,i.fr.split('/')[0]);if(i.type==='f')put(i.form,i.fr+(i.kind==='pl'?' (pluriel)':i.kind==='du'?' (deux)':''))});
 return GLOSS;
}
const SUFX=[['ها','à elle'],['هم','leur'],['كم','votre'],['نا','notre / nous'],['هن','leur (f)'],['كن','votre (f)'],['ه','à lui'],['ك','ton / ta'],['ي','mon / ma']];
function glossWord(w){
 const G=gloss();let k=nAr(w);if(!k)return null;
 const tries=[[k,'']];
 if(/^و./.test(k))tries.push([k.slice(1),'et + ']);
 const more=[];
 for(const[x,pre] of tries){more.push([x,pre]);if(x.startsWith('ال'))more.push([x.slice(2),pre]);if(/^(ب|ل|لل)/.test(x))more.push([x.replace(/^(لل|ب|ل)/,''),pre+'à / pour + '])}
 for(const[x,pre] of more){const y=x.replace(/^ال/,'');if(G.has(y))return pre+G.get(y);
  for(const[sf,fr] of SUFX){if(y.length>sf.length+1&&y.endsWith(sf)){let b=y.slice(0,-sf.length);const cand=[b,b.replace(/ت$/,'ه'),b.replace(/و$/,'')];for(const c of cand)if(G.has(c))return pre+G.get(c)+' + '+fr}}}
 return null;
}
/* Niveaux Moyen et Difficile : explications en arabe d'abord, français en petit dessous (choix de l'utilisateur). */
const arMode=q=>q.lvl==='medium'||q.lvl==='hard';
const arOnly=q=>q.lvl==='hard';/* Difficile = 100 % arabe : pas de français sous les explications */
const ruleAr=it=>it.type==='g'?(it.exa||topicAr(it)):'';
function exHTML(q){/* petite explication affichée quand la réponse est juste */
 const fr=q.ex||'';if(!arMode(q))return fr?`<div class="ex">${fmtPrompt(fr)}</div>`:'';
 const ar=ruleAr(q.it);return (ar?`<div class="ex exar ar" dir="rtl">${esc(ar)}</div>`:'')+(fr&&!arOnly(q)?`<div class="ex exfr">${fmtPrompt(fr)}</div>`:'');
}
const FORM_AR={du:'الْمُثَنّى : ـانِ ، وَالتّاءُ الْمَرْبُوطَةُ تَصِيرُ « ت ».',fe:'الأَلْوانُ : أَفْعَلُ لِلْمُذَكَّرِ ، فَعْلاءُ لِلْمُؤَنَّثِ.',reg:'جَمْعٌ سالِمٌ : ـُونَ لِلْمُذَكَّرِ الْعاقِلِ ، ـاتٌ لِلْمُؤَنَّثِ.',brk:'جَمْعُ تَكْسِيرٍ : يَتَغَيَّرُ شَكْلُ الْكَلِمَةِ ، فَنَحْفَظُهُ مَعَ الْمُفْرَدِ.'};
function whyHTML(q){
 const it=q.it,L=D.find(x=>x.n===it.L);let body='';const AR=arMode(q);
 const arP=t=>`<p class="exar ar" dir="rtl">${t}</p>`,frP=t=>arOnly(q)?'':`<p class="exfr">${t}</p>`;
 if(it.type==='g'){const ar=AR?ruleAr(it):'';body=(ar?arP(esc(ar)):'')+(it.ex?(AR?frP(fmtPrompt(it.ex)):`<p>${fmtPrompt(it.ex)}</p>`):'')}
 else if(q.cloze){body=arP(`${AR_FULL} ${esc(q.cloze.full)}`)+frP(`${esc(q.cloze.fr||'')}${it.type==='w'?` — <span class="ar">${esc(it.ar)}</span> = ${esc(it.fr.split('/').join(', '))}`:''}`)}
 else if(it.type==='w')body=AR?arP(`الْكَلِمَةُ : ${esc(it.ar)}`)+frP(`= ${esc(it.fr.split('/').join(', '))} · leçon ${it.L} (pages ${L.p}–${pageEnd(L)})`):`<p><span class="ar">${esc(showAr(it.ar))}</span> = ${esc(it.fr.split('/').join(', '))}. Mot vu dans la leçon ${it.L} (pages ${L.p}–${pageEnd(L)}).</p>`;
 else if(it.type==='f'){const reg=/(ونَ|اتٌ)$/.test(it.form);const k=it.kind==='du'?'du':it.kind==='fe'?'fe':reg?'reg':'brk';
  const fr=(it.kind==='du'?'Duel : on ajoute ـانِ (et ة devient ت).':it.kind==='fe'?'Couleurs : أَفْعَلُ au masculin, فَعْلاءُ au féminin.':reg?'Pluriel régulier : ـُونَ pour les hommes, ـاتٌ quand le singulier finit par ة.':'Pluriel brisé : la forme change à l\'intérieur du mot, il faut l\'apprendre avec le singulier.');
  body=AR?arP(`${esc(it.base)} ← ${esc(it.form)}<br>${FORM_AR[k]}`)+frP(fmtPrompt(fr)):`<p><span class="ar">${esc(showAr(it.base))}</span> → <span class="ar">${esc(showAr(it.form))}</span>. ${fmtPrompt(fr)}</p>`}
 else{const toks=it.ar.split(/\s+/).filter(Boolean);
  body=`<p class="muted" style="margin:0 0 6px">${AR?'<span class="ar">كَلِمَةً كَلِمَةً</span> · ':''}Mot à mot :</p><div class="mam">${toks.map(t=>{const g=glossWord(t);return `<span class="mw"><span class="ar">${esc(showAr(t.replace(/[.،؟!]/g,'')))}</span><small>${esc(g||'—')}</small></span>`}).join('')}</div>`}
 const [,...pts]=(SUM[it.L]||'').split('|');
 return `<div class="why">${AR?`<b class="ar" dir="rtl">${AR_WHY}</b>`:'<b>Pourquoi ?</b>'}${body}${!AR&&pts.length&&it.type!=='w'?`<p class="muted" style="margin:8px 0 4px">À retenir de la leçon ${it.L} :</p><ul>${pts.map(p=>`<li>${fmtPrompt(p)}</li>`).join('')}</ul>`:''}<button class="btn ghost sm" type="button" data-sheet="${it.L}">${AR?`<span class="ar">راجِعِ الدَّرْسَ ${arDigits(it.L)}</span>`:''}${arOnly(q)?'':`${AR?' · ':''}Revoir la leçon ${it.L}`}</button></div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sheet]');if(b)openSheet(+b.dataset.sheet)});
