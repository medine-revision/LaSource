/* Déroulement d'une série : tirage 100 % aléatoire sans question semblable aux 40 dernières (draw/markSeen), affichage (show), correction (done), résultat (finish), ajustement de la taille du texte (fitOpts).
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- session ---------- */
let Q=[],qi=0,score=0,errs=[],answered=false,nAns=0,streak=0;
/* tirage 100 % aléatoire + pas de question semblable aux 40 dernières */
const RECENT_N=40;
const recKey=()=>'m1recent:'+(ME?ME.key:'guest');
const simKey=it=>it.type==='g'?(it.gen?'G:'+nAr(it.ok):'g:'+it.id):it.type==='f'?'w:'+nAr(it.base).replace(/^ال/,''):it.type==='w'?'w:'+nAr(it.ar).replace(/^ال/,''):'p:'+nAr(it.ar);
function draw(pool,n){
 const recent=LS.get(recKey(),[]);const rset=new Set(recent);
 const out=[],keys=new Set();
 const fresh=shuf(pool).filter(it=>!rset.has(simKey(it)));
 for(const it of fresh){const k=simKey(it);if(keys.has(k))continue;keys.add(k);out.push(it);if(out.length>=n)break}
 if(out.length<n){const age=k=>{const i=recent.indexOf(k);return i<0?-1:i};
  const rest=shuf(pool).filter(it=>!keys.has(simKey(it))).sort((a,b)=>age(simKey(a))-age(simKey(b)));
  for(const it of rest){const k=simKey(it);if(keys.has(k))continue;keys.add(k);out.push(it);if(out.length>=n)break}}
 return out;
}
function markSeen(it){const k=simKey(it);let r=LS.get(recKey(),[]).filter(x=>x!==k);r.push(k);if(r.length>RECENT_N)r=r.slice(-RECENT_N);LS.set(recKey(),r)}
function start(P,list){
 let items=list;
 if(!items){let pp=P;if(withGram()){const sg=P.filter(i=>i.type==='g').length;pp=P.concat(genQ(Math.max(20,sg*2)))}items=draw(pp,S.count)}
 Q=items.map(build);qi=0;score=0;errs=[];nAns=0;streak=0;if(!Q.length){homeView();return}show();
}
function rec(it,ok){if(it.gen)return;const st=STATS();const s=st[it.id]||{r:0,w:0};ok?s.r++:s.w++;st[it.id]=s}
function fitOpts(){
 app.querySelectorAll('.opt .ot').forEach(el=>{el.style.fontSize='';el.style.whiteSpace='nowrap';
  let fs=parseFloat(getComputedStyle(el).fontSize);const min=el.closest('.opt').classList.contains('ar')?23:14;
  while(el.scrollWidth>el.clientWidth+1&&fs>min){fs-=1;el.style.fontSize=fs+'px'}
  if(el.scrollWidth>el.clientWidth+1)el.style.whiteSpace='normal'});
}
let fitT;window.addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(fitOpts,120)});
document.fonts&&document.fonts.ready.then(()=>fitOpts());
let AUTO=null;/* minuteur « question suivante dans 3 s » */
const stopAuto=()=>{if(AUTO){clearInterval(AUTO);AUTO=null}};
function show(){stopAuto();
 answered=false;window.scrollTo(0,0);markSeen(Q[qi].it);const q=Q[qi];const pct=qi/Q.length*100;
 const long=q.pAr&&q.prompt.length>24;
 let body='';
 if(q.kind==='qcm')body=`<div class="opts ${q.six?'six':''}">${q.opts.map((o,i)=>`<button class="opt ${q.oAr&&o!==NONE?'ar':''}${o===NONE?' none':''}" data-i="${i}"><span class="k">${'ABCDEF'[i]}</span><span class="ot">${esc(o===NONE?o:q.oAr?(q.keepHar?o:showAr(o)):o.split('/').join(' / '))}</span></button>`).join('')}</div>`;
 else if(q.kind==='write')body=`<form class="ans" id="f"><input type="text" id="inp" class="${q.oAr?'ar':''}" dir="${q.oAr?'rtl':'ltr'}" lang="${q.oAr?'ar':'fr'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${q.oAr&&S.kb&&isTouch?'inputmode="none"':''} placeholder="${q.oAr?'اُكْتُبْ هُنا':'Ta réponse…'}"><button class="btn">${q.lvl==='hard'?'<span class="ar">تَحَقَّقْ</span>':'OK'}</button></form>
  ${q.oAr?`<div class="kbbar"><label><input type="checkbox" id="kbon" ${S.kb?'checked':''}> ${q.lvl==='hard'?'<span class="ar">لَوْحَةُ الْمَفاتِيحِ الْعَرَبِيَّةُ</span>':'Clavier arabe à l\'écran'}</label>${isTouch?'':`<label><input type="checkbox" id="pckb" ${S.pckb?'checked':''}> ${q.lvl==='hard'?'<span class="ar">لَوْحَةُ الْحاسُوبِ ← عَرَبِيٌّ</span>':'Clavier du PC → arabe'}</label>`}</div>${kbHTML()}`:''}`;
 else body=`<div class="tiles ${q.oAr?'rtl':''}" id="dst"></div><div class="tiles pool ${q.oAr?'rtl':''}" id="src"></div><div class="actions"><button class="btn ghost" id="clr" type="button">Effacer</button><button class="btn" id="val" type="button">Valider</button></div>`;
 const tagName={w:'Mot',p:'Phrase',g:'Grammaire',f:'Forme'}[q.it.type];const lvl={qcm:'Facile · 6 choix',build:'Moyen',letters:'Moyen',write:'Difficile'}[q.kind];
 app.innerHTML=`<div class="bar"><i style="width:${pct}%"></i></div>
 <div class="qhead"><span>${q.lvl==='hard'?`<span class="ar" dir="rtl">السُّؤالُ ${arDigits(qi+1)} / ${arDigits(Q.length)} · الدَّرْسُ ${arDigits(q.it.L)}</span>`:`Question ${qi+1} / ${Q.length} · Leçon ${q.it.L}`}${streak>=2?` · <span class="streak"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z"/></svg>${streak}</span>`:''}</span><span class="tag">${q.lvl==='hard'?`<span class="ar">${{w:'كَلِمَةٌ',p:'جُمْلَةٌ',g:'قَواعِدُ',f:'صِيغَةٌ'}[q.it.type]} · صَعْبٌ</span>`:`${tagName} · ${q.it.type==='g'?(q.lv||lvl).replace(' · 6 choix',''):(q.lv||lvl)}`}</span></div>
 <section class="qcard">${q.askAr?`<div class="ask askar" dir="rtl" lang="ar">${esc(q.askAr)}</div>${q.askFr?`<div class="askfr">${esc(q.askFr)}</div>`:''}`:`<div class="ask">${esc(q.ask)}</div>`}
 <div class="prompt ${q.pAr?'ar':''} ${long?'long':''}" ${q.pAr?'dir="rtl"':''}>${q.pAr?esc(q.keepHar?q.prompt:showAr(q.prompt)):fmtPrompt(q.prompt)}</div>
 ${q.hint?`<div class="hintar ar" dir="rtl">${esc(q.hint)}</div>`:''}${q.hintAr?`<div class="hintar2 ar" dir="rtl" lang="ar">${esc(q.hintAr)}</div>`:''}${q.hintFr?`<div class="hintfr">${esc(q.hintFr)}</div>`:''}${q.kind==='write'&&q.oAr?harBadge(q):''}${q.sub?`<div class="askfr">${fmtPrompt(q.sub)}</div>`:''}
 ${q.pAr&&!q.cloze&&!q.it.gen?sayBtn(stripH(q.prompt)):''}
 ${body}<div id="out"></div></section>
 <div class="actions"><button class="btn ghost" id="quit">${q.lvl==='hard'?'<span class="ar">تَوَقَّفْ</span>':'Arrêter'}</button></div>`;
 $('#quit').onclick=finish;
 requestAnimationFrame(fitOpts);
 if(q.kind==='qcm')app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(answered)return;const o=q.opts[+b.dataset.i];const ok=o===q.ans;app.querySelectorAll('.opt').forEach(x=>{if(q.opts[+x.dataset.i]===q.ans)x.classList.add('ok')});if(!ok)b.classList.add('bad');done(q,ok?1:0,o)});
 if(q.kind==='write'){const inp=$('#inp');
  const submit=()=>{if(answered){next();return}if(!inp.value.trim())return;done(q,q.exact?gCheck(q,inp.value):check(q,inp.value),inp.value)};
  $('#f').onsubmit=e=>{e.preventDefault();submit()};
  if(q.oAr){wireKb(inp,submit);
   $('#kbon').onchange=e=>{S.kb=e.target.checked;save();$('#kb').style.display=S.kb?'grid':'none';if(isTouch){if(S.kb)inp.setAttribute('inputmode','none');else inp.removeAttribute('inputmode');inp.blur();setTimeout(()=>inp.focus(),30)}};
   const pk=$('#pckb');if(pk)pk.onchange=e=>{S.pckb=e.target.checked;save();inp.focus()};
   inp.addEventListener('keydown',e=>{if(!S.pckb||isTouch||e.ctrlKey||e.metaKey||e.altKey)return;const m=e.shiftKey?SCODE[e.code]:CODE[e.code];if(m!==undefined){e.preventDefault();insert(inp,m)}});
  }
  if(q.strict&&Object.keys(q.strict).length){const h=$('#hk');if(h)h.style.display='grid'}
  setTimeout(()=>inp.focus({preventScroll:true}),60);
 }
 if(q.kind==='build'||q.kind==='letters'){
  const D_=dnd(q);$('#clr').onclick=()=>{if(!answered)D_.clear()};
  $('#val').onclick=()=>{if(answered){next();return}const ch=D_.get();if(!ch.length)return;
   const u=q.kind==='letters'?ch.map(t=>t.t==='␣'?' ':t.t).join(''):ch.map(t=>t.t).join(' ');const k=q.exact?gNorm:q.oAr?nAr:nFr;done(q,k(u)===k(q.ans)?1:0,u)};
 }
}
function fmtPrompt(p){return esc(p).replace(/([؀-ۿ][؀-ۿً-ْٰ\s،؟]*[؀-ۿً-ْٰ؟])/g,m=>`<span class="ar">${m}</span>`)}
function done(q,res,user){
 answered=true;nAns++;const ok=res===1;streak=ok?streak+1:0;
 const qc=app.querySelector('.qcard');if(qc){qc.classList.remove('win','shake');void qc.offsetWidth;qc.classList.add(ok?'win':'shake');
  if(ok&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const b=document.createElement('div');b.className='burst';const C=['#4fa6ee','#f3d98b','#ffffff','#1b5296'];
   b.innerHTML=Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2,r=70+Math.random()*60;return `<i style="background:${C[i%4]};--x:${Math.cos(a)*r|0}px;--y:${Math.sin(a)*r|0}px;--r:${Math.random()*360|0}deg"></i>`}).join('');qc.appendChild(b);setTimeout(()=>b.remove(),1000)}}
 const A=q.real||q.ans;/* bonne réponse « réelle » (même quand « Aucune » était juste) */
 const sol=(q.real?`<div class="ex" style="margin:2px 0 4px">Aucune des réponses proposées n'était juste. La bonne réponse est :</div>`:'')+(q.oAr?`<div class="sol ar">${esc(q.keepHar?A:showAr(A))}</div>`:`<div class="sol">${esc(A.split('/').join(' / '))}</div>`);
 const AR=q.lvl==='medium'||q.lvl==='hard';/* Moyen / Difficile : correction en arabe */
 const vowelOnly=!ok&&q.exact&&q.strict&&Object.keys(q.strict).length&&nAr(String(user||''))===nAr(q.ans);/* lettres justes, voyelle de fin fausse */
 const msg=AR?(ok?pick(AR_OK):res===.5?AR_NEAR:AR_BAD):ok?pick(['Correct !','Bravo !','Parfait !','Excellent !','Bien joué !']):res===.5?'Presque… vérifie l\'orthographe':'Pas tout à fait';
 const showSol=!ok||q.kind!=='qcm'||q.it.type==='p';
 $('#out').innerHTML=`<div class="fb ${ok?'ok':'bad'}"><b ${AR?'class="ar" dir="rtl"':''}>${esc(msg)}</b>${vowelOnly?`<div class="ex exar ar" dir="rtl">الْحُرُوفُ صَحِيحَةٌ ، وَلٰكِنَّ الْحَرَكَةَ فِي آخِرِ الْكَلِمَةِ خَطَأٌ.</div>${q.lvl==='hard'?'':'<div class="ex exfr">Les lettres sont justes, mais la voyelle de fin est fausse.</div>'}`:''}${showSol||q.real?`${q.real?'':AR?`<span class="muted ar" dir="rtl">${AR_ANS}</span>`:'<span class="muted">Réponse attendue :</span>'}${sol}${q.cloze?`<div class="ex ar" dir="rtl">${esc(q.cloze.full)}</div>`:''}`:''}${q.oAr?sayBtn(stripH(A)):''}${ok?exHTML(q):''}</div>${ok?'':whyHTML(q)}
 <div class="actions">${!ok&&q.kind==='write'?`<button class="btn ghost" id="ovr">${q.lvl==='hard'?'<span class="ar">كانَ جَوابِي صَحِيحًا</span>':'J\'avais juste'}</button>`:''}<button class="btn" id="nx">${q.lvl==='hard'?`<span class="ar">${qi+1<Q.length?'السُّؤالُ التّالِي':'النَّتِيجَةُ'}</span>`:qi+1<Q.length?'Suivant':'Voir le résultat'}</button></div>`;
 if(ok)score++;else errs.push({q,user});
 logMistake(q,user,ok);
 rec(q.it,ok);
 $('#nx').onclick=next;
 /* Bonne réponse : on passe tout seul à la suite après 3 secondes (bouton « Rester ici » pour annuler).
    Mauvaise réponse : pas de minuteur, pour avoir le temps de lire la correction. */
 if(ok){const nx=$('#nx'),H=q.lvl==='hard',lab=nx.innerHTML;let n=3;
  nx.insertAdjacentHTML('beforebegin',`<button class="btn ghost" id="pause" type="button">${H?'<span class="ar">اِنْتَظِرْ</span>':'Rester ici'}</button>`);
  const tick=()=>{nx.innerHTML=`${lab} <span class="cd">${H?arDigits(n):n}</span>`;nx.style.setProperty('--cd',(3-n)/3)};tick();nx.classList.add('auto');
  AUTO=setInterval(()=>{if(!document.body.contains(nx)){stopAuto();return}n--;if(n<=0){stopAuto();next()}else tick()},1000);
  $('#pause').onclick=e=>{stopAuto();nx.innerHTML=lab;nx.classList.remove('auto');e.currentTarget.remove()}}
 const ov=$('#ovr');if(ov)ov.onclick=()=>{score++;errs.pop();logMistake(q,user,true);const s=STATS()[q.it.id];if(s){s.w--;s.r++}next()};
 const kb=$('#kb');if(kb)kb.style.display='none';
 $('#out').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function next(){stopAuto();qi++;qi<Q.length?show():finish()}
function finish(){stopAuto();window.scrollTo(0,0);
 const n=Math.max(1,nAns);const pct=Math.round(score/n*100);
 if(nAns){const P=CUR();P.hist.push({t:Date.now(),s:score,n:nAns,f:S.from,to:S.to,m:S.mode,d:S.diff});if(P.hist.length>150)P.hist=P.hist.slice(-150);persist()}
 const items=errs.map(e=>e.q.it);
 Q=[];
 const head=pct>=90?'Excellent, ma shā\' Allāh !':pct>=70?'Très bien !':pct>=50?'Pas mal, continue !':'Courage, ça va venir !';
 app.innerHTML=`<section class="card rescard"><svg class="ring" viewBox="0 0 120 120"><circle class="tr" cx="60" cy="60" r="52"/><circle class="pr" cx="60" cy="60" r="52" stroke-dasharray="326.7" stroke-dashoffset="326.7"/><text x="60" y="70" text-anchor="middle" id="pc">0%</text></svg><h2>${head}</h2><p>${score} bonne${score>1?'s':''} réponse${score>1?'s':''} sur ${nAns}. ${errs.length?'Tes erreurs sont gardées dans l\'onglet « Mes erreurs ».':''}</p>
 <div class="actions"><button class="btn ghost" id="set">Changer les réglages</button><button class="btn" id="again">Nouvelle série</button>${errs.length?'<button class="btn ghost" id="redo">Refaire mes erreurs</button>':''}</div></section>
 ${errs.length?`<section class="card"><h2>À revoir</h2>${errs.map(({q,user})=>`<div class="err"><span class="muted">${q.it.type==='g'?fmtPrompt(q.prompt):esc(q.ask)}</span>${q.it.type!=='g'?`<span class="${q.pAr?'ar':''}">${esc(q.pAr?showAr(q.prompt):q.prompt)}</span>`:''}<span class="${q.oAr?'ar':''}" style="color:var(--ok)">${esc(q.oAr?showAr(q.real||q.ans):(q.real||q.ans))}</span>${user?`<span class="muted">Ta réponse : ${esc(user)}</span>`:''}</div>`).join('')}</section>`:''}`;
 $('#again').onclick=()=>{window.scrollTo(0,0);start(pool())};/* relance tout de suite une série avec les mêmes réglages */
 $('#set').onclick=()=>{window.scrollTo(0,0);homeView()};
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const pr=app.querySelector('.ring .pr');if(pr)pr.style.strokeDashoffset=326.7*(1-pct/100)}));
 {const el=$('#pc'),t0=performance.now();const red=matchMedia('(prefers-reduced-motion: reduce)').matches;const f=t=>{const k=red?1:Math.min(1,(t-t0)/1100);el.textContent=Math.round(pct*(1-Math.pow(1-k,3)))+'%';if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
 const r=$('#redo');if(r)r.onclick=()=>start(null,shuf(items));
}

/* Réponse écrite en arabe : badge clair « voyelles obligatoires ou non ».
   Grammaire stricte (q.strict) : voyelle de fin obligatoire sur les mots indiqués ; sinon les voyelles sont facultatives. */
function harBadge(q){
 const P=q.strict?Object.keys(q.strict).map(Number):[];
 const H=q.lvl==='hard';
 if(!P.length)return `<div class="harb off"><span class="ar" dir="rtl" lang="ar">الْحَرَكاتُ غَيْرُ مَطْلُوبَةٍ</span>${H?'':'<span>Voyelles pas obligatoires : écris juste les lettres.</span>'}</div>`;
 const n=gWords(q.ans).length,ord=i=>i===0?'1er':(i+1)+'e';
 const where=n===1?'':P.length===n?' sur chaque mot':' sur le '+P.sort((x,y)=>x-y).map(ord).join(' et le ')+' mot (en lisant de droite à gauche)';
 const ORD=['الْأُولَى','الثّانِيَةِ','الثّالِثَةِ','الرّابِعَةِ','الْخامِسَةِ'];const whereAr=n===1?'':P.length===n?' فِي كُلِّ كَلِمَةٍ':' فِي الْكَلِمَةِ '+P.sort((x,y)=>x-y).map(i=>ORD[i]||arDigits(i+1)).join(' وَ');
 return `<div class="harb on"><span class="ar" dir="rtl" lang="ar">الْحَرَكَةُ فِي آخِرِ الْكَلِمَةِ مَطْلُوبَةٌ${H?whereAr:''}</span>${H?'':`<span>Voyelle de fin <b>obligatoire</b>${where}. Les autres voyelles ne sont pas obligatoires.</span>`}</div>`;
}
