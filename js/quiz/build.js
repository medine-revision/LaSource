/* Construit une question affichable à partir d'un item (choix multiple à 6, glisser-déposer, lettres, écriture) selon la difficulté ; pièges (distract, mutations, fillOpts) ; vérification des réponses écrites (check).
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- construction des questions ---------- */
const dirPick=()=>S.dir==='both'?(Math.random()<.5?'ar-fr':'fr-ar'):S.dir;
const frSet=x=>new Set(x.split('/').map(nFr).filter(Boolean));
/* Famille d'un mot (pour des pièges du même genre : un pays avec d'autres pays, un nombre avec d'autres nombres…).
   En Facile, les 5 mauvaises réponses viennent d'abord de la même famille, puis des mots qui se ressemblent. */
const GRAMW=new Set('هذا هذه ذلك تلك ذاك هؤلاء اولئك هو هي انا انت نحن انتم هم هن انتن ما من اين كيف متي كم لمن اي في علي الي عند مع تحت امام خلف قبل بعد ل و ام لكن نعم لا يا هنا هناك الان اليوم ايضا جدا الذي التي فيه فيها لي عندي هذان هاتان هما بعضهم احدهم شكرا مرحبا'.split(' '));
const NUMW=new Set('واحد واحده ثلاثه اربعه خمسه سته سبعه ثمانيه تسعه عشره ثلاث عشر نصف'.split(' '));
const ADJW=new Set(ADJ.map(a=>nAr(a[0])).concat(COL.map(c=>nAr(c[0]))).concat('كسلان جوعان عطشان غضبان ملان سهل صعب شهير لذيذ حلو مريض حار بارد سريع رخيص واسع قليل كثير مختلف مغلق جالس واقف غني فقير مجتهد قوي ضعيف'.split(' ')));
function wordGroup(it){
 const k=nAr(it.ar),fr=it.fr;
 if(/\s/.test(it.ar.trim()))return 'expr';
 if(NUMW.has(k))return 'num';
 if(COL.some(c=>nAr(c[0])===k))return 'col';
 if((GRAMW.has(k)&&!/[ٌٍ]/.test(it.ar))||/^(tu|il|elle|je|nous|vous|ils|elles)\/|relatif|démonstratif|ceci|cela|celle|celui|ceux/i.test(fr))return 'gram';
 if(/^(il |j'aime|donne)/.test(fr))return 'verb';
 if(ADJW.has(k))return 'adj';
 if(/^([A-ZÉÎ]|l[ae] [A-Z]|l'[A-Z])/.test(fr)&&!/^Allah/.test(fr))return 'geo';
 const c=catOf(it.ar);return c==='skip'?'misc':'n-'+c;
}
const sameFamily=(a,b)=>a===b?1.2:(a.startsWith('n-')&&b.startsWith('n-'))||(a.startsWith('n-')&&b==='misc')||(a==='misc'&&b.startsWith('n-'))?.45:0;
function distract(it,field,n=5){
 const mf=frSet(it.fr),ma=nAr(it.ar);
 const same=ITEMS.filter(o=>o.type===it.type&&o.id!==it.id&&inRange(o)&&nAr(o.ar)!==ma&&![...frSet(o.fr)].some(x=>mf.has(x)));
 const key=field==='ar'?nAr:nFr;const mine=key(it[field]);const seen=new Set([mine]);
 const G=it.type==='w'?wordGroup(it):null;
 const scored=same.map(o=>{let s=sim(key(o[field]),mine)+(Math.abs(o.L-it.L)<=2?.25:0)+Math.random()*.25+(G?sameFamily(G,wordGroup(o)):0);
  if(it.type==='p'){const a=new Set(nAr(o.ar).split(' ')),b=nAr(it.ar).split(' ');s+=b.filter(x=>a.has(x)).length/b.length}
  return[s,o]}).sort((a,b)=>b[0]-a[0]);
 const res=[];for(const[,o] of shuf(scored.slice(0,9)).concat(scored.slice(9))){const k=key(o[field]);if(seen.has(k))continue;seen.add(k);res.push(o[field]);if(res.length===n)break}
 return res;
}
function fakeForms(it){
 const b=it.base.replace(TAN,'');
 const f=[b.replace(/ة$/,'ت')+'اتٌ',b+'ونَ',b.replace(/ة$/,'ت')+'انِ',b+'انِ',b.replace(/ة$/,'ت')+'َيْنِ'];
 const other=ITEMS.filter(o=>o.type==='f'&&o.id!==it.id&&o.kind===it.kind&&inRange(o)).map(o=>o.form);
 const seen=new Set([nAr(it.form),nAr(it.base)]);const out=[];
 for(const x of shuf(f).concat(shuf(other))){const k=nAr(x);if(seen.has(k))continue;seen.add(k);out.push(x);if(out.length===5)break}
 return out;
}
const AL='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
function letterToks(ans){
 const letters=[...nAr(ans).replace(/ه$/,stripH(ans).trim().slice(-1)==='ة'?'ة':'ه')].map(c=>c===' '?'␣':c);
 const plain=[...stripH(ans).replace(/[؟?،.!]/g,'').trim()].map(c=>c===' '?'␣':c);
 const base=plain.length?plain:letters;const extra=shuf([...AL].filter(c=>!base.includes(c))).slice(0,Math.min(4,2+(base.length>5)));
 return shuf(base.concat(extra).map((t,i)=>({t,i})));
}
const SWAP={'ُ':['ِ','َ','ٌ'],'ِ':['ُ','َ','ٍ'],'َ':['ُ','ِ'],'ٌ':['ُ','ٍ','ً'],'ٍ':['ِ','ٌ'],'ً':['ٌ','َ']};
const PART=new Set(['في','علي','من','الي','لا','ما','يا','هذا','هذه','ذلك','تلك','هو','هي','انا','انت','نحن','هم','كم','عند','ل','و','ان','لكن','قبل','بعد','امام','خلف','تحت','مع','اين','كيف','متي','هؤلاء','اولئك','هذان','هاتان','عندي','لي']);
function mutations(ok){
 const out=[];const w=ok.split(' ');
 w.forEach((x,i)=>{const bare=nAr(x);if(PART.has(bare)||bare.length<3||/(ك|كم|كن|ه|ها|هم|هن|ي|نا)$/.test(bare)&&!/[ً-ٍ]/.test(x))return;
  const m=x.match(/([ً-ِ])([.؟!،]?)$/);
  if(m&&SWAP[m[1]])SWAP[m[1]].forEach(r=>{const c=w.slice();c[i]=x.slice(0,m.index)+r+m[2];out.push(c.join(' '))});
  const c=w.slice();
  if(/^ال/.test(x)&&!/^ال[؀-ۿ]ّ/.test(x)){c[i]=x.slice(2);out.push(c.join(' '))}
  else if(/^ال/.test(x)){c[i]=x.slice(2).replace(/^([؀-ۿ])ّ/,'$1');out.push(c.join(' '))}
  else if(/[ً-ٍ]/.test(x)){const st=x.replace(/[ً-ٍ]/g,s=>({'ٌ':'ُ','ٍ':'ِ','ً':'َ'})[s]).replace(/ا([.؟!،]?)$/,'$1');const f=st[0];c[i]=SUN.includes(f)?'ال'+f+'ّ'+st.slice(1):'ال'+st;out.push(c.join(' '))}});
 return shuf(out);
}
function fillOpts(ok,bad,n,pool){
 const seen=new Set([ok]);const res=[];const add=x=>{if(x&&!seen.has(x)&&res.length<n){seen.add(x);res.push(x)}};
 bad.forEach(add);
 if(/[؀-ۿ]/.test(ok)&&!/[a-zé]/i.test(ok))mutations(ok).forEach(add);
 shuf(pool||[]).forEach(add);
 return res;
}
function levelFor(){return ['easy','medium','hard'].includes(S.diff)?S.diff:'easy'}
const LVL={easy:'Facile · 6 choix',medium:'Moyen',hard:'Difficile'};
/* ---------- phrases à trous (Moyen / Difficile : exercices sans français) ----------
   BANK = toutes les phrases arabes du livre (phrases des leçons + exemples des règles), avec leur leçon et leur traduction.
   cloze(it) choisit une phrase (jamais d'une leçon après S.to) où le mot apparaît, et le remplace par un trou.
   Le trou garde l'article : « الـ…… » ; indice = 1re lettre + nombre de lettres. */
const PARTICLES=new Set(['هذا','هذه','ذلك','تلك','في','على','علي','من','الي','الى','ما','هل','ا','و','هو','هي','انا','انت','لا','نعم','يا','عند','مع','ان','لكن','ذا','هنا','هناك','كم','اين','كيف','متي','الذي','التي','هم','هن','نحن','انتم','بعد','قبل','تحت','فوق','امام','خلف','كل','اي','ايضا','جدا','ام']);
let BANK=null;
function bank(){if(BANK)return BANK;BANK=[];
 for(const L of D){for(const it of ITEMS.filter(i=>i.type==='p'&&i.L===L.n))BANK.push({L:L.n,ar:it.ar,fr:it.fr});
  for(const g of L.g||[])for(const [ar,fr] of g[2]||[])if(isArOnly(ar)&&ar.trim().split(/\s+/).length>=2)BANK.push({L:L.n,ar,fr})}
 return BANK}
const clean=t=>t.replace(/[.،؟!?,:«»()]/g,'');
function clozeOf(sent,idx){/* trou sur le mot n° idx de la phrase */
 const toks=sent.ar.split(/\s+/);const raw=clean(toks[idx]);const m=raw.match(/^(ال|الْ)/);const pre=m?'الـ':'';
 const core=m?raw.slice(m[0].length):raw;const letters=[...stripH(core).replace(/ـ/g,'')];if(letters.length<2)return null;
 const key=nAr(raw);/* le même mot répété dans la phrase est aussi caché (sinon la réponse est visible) */
 const shown=toks.map((t,i)=>i===idx||nAr(clean(t))===key?t.replace(clean(t),pre+'……'):t).join(' ');
 const n=letters.length,first=letters[0],last=letters[n-1];
 return {shown,core,hint:letters[0]+'ـ'+' _'.repeat(n-1),hint2:first+'ـ'+' _'.repeat(Math.max(0,n-2))+' ـ'+last,first,last,n,full:sent.ar,fr:sent.fr,pre}}
/* Sens en français du mot caché (indice du niveau Moyen) : le mot lui-même, sinon une forme (pluriel…) connue. */
function wordFrOf(core){const k=nAr(core).replace(/^ال/,'');
 const ws=[...new Set(ITEMS.filter(i=>i.type==='w'&&nAr(i.ar).replace(/^ال/,'')===k).map(i=>i.fr.replace(/\//g,' / ')))];
 if(ws.length===1)return ws[0];if(ws.length>1)return '';/* homographes (رَجُلٌ / رِجْلٌ) : pas d'indice trompeur */
 const f=ITEMS.find(i=>i.type==='f'&&nAr(i.form).replace(/^ال/,'')===k);if(f)return KIND[f.kind].toLowerCase()+' de « '+f.fr.split('/')[0]+' »';
 return ''}
function cloze(it){
 if(it.type==='p'){const toks=it.ar.split(/\s+/);const isPart=k=>PARTICLES.has(k)||/^[اوف]/.test(k)&&PARTICLES.has(k.slice(1));
  const cand=toks.map((t,i)=>i).filter(i=>{const k=nAr(clean(toks[i])).replace(/^ال/,'');return k.length>=3&&!isPart(k)&&!isPart(nAr(clean(toks[i])))});
  if(!cand.length)return null;return clozeOf({ar:it.ar,fr:it.fr},pick(cand))}
 if(it.type!=='w'||/\s/.test(it.ar.trim()))return null;
 const k=nAr(it.ar);if(k.length<2||PARTICLES.has(k))return null;
 const opts=[];for(const b of bank()){if(b.L>S.to)continue;const toks=b.ar.split(/\s+/);if(toks.length<2)continue;
  toks.forEach((t,i)=>{const x=nAr(clean(t));if(x===k||x==='ال'+k)opts.push([b,i])})}
 if(!opts.length)return null;/* de préférence une phrase où le mot n'apparaît qu'une fois */
 const once=opts.filter(([b])=>b.ar.split(/\s+/).filter(t=>{const x=nAr(clean(t));return x===k||x==='ال'+k}).length===1);
 const [b,i]=pick(once.length?once:opts);return clozeOf(b,i)}
const hasCloze=it=>!!cloze(it);
const formOf=it=>ITEMS.find(f=>f.type==='f'&&f.base===it.ar&&f.L<=S.to);
/* Le niveau Difficile n'utilise que des questions qui peuvent être posées entièrement en arabe. */
function hardOK(it){if(it.type==='f')return true;if(it.type==='g')return !!it.qa;if(it.type==='p')return hasCloze(it);return hasCloze(it)||!!formOf(it)}
/* Niveau Facile : la 6e réponse est toujours « Aucune de ces réponses ».
   Environ 1 fois sur 15 (au hasard), la bonne réponse est retirée : c'est alors « Aucune » qui est juste. */
const NONE='Aucune de ces réponses';
function addNone(q){
 if(!q.opts||q.opts.length<6)return q;
 const bad=q.opts.filter(o=>o!==q.ans);
 if(rnd(15)===0){q.real=q.ans;q.ans=NONE;q.opts=shuf(bad.slice(0,5)).concat(NONE)}
 else q.opts=shuf([q.ans,...bad.slice(0,4)]).concat(NONE);
 q.none=true;return q;
}
function build(it){const q=buildQ(it);q.lvl=q.lvl||levelFor();return q.kind==='qcm'&&q.lvl==='easy'?addNone(q):q}
/* ---------- grammaire : un vrai niveau Moyen et Difficile ----------
   Moyen : réponse arabe de plusieurs mots → tuiles de mots (avec les mauvaises variantes) ; un seul mot → tuiles « lettre + voyelle ».
   Difficile : écrire la réponse ; si une mauvaise réponse ne diffère que par les voyelles, il faut écrire ces voyelles (voir gCheck).
   Réponse en français (rare) → reste un choix multiple. Les voyelles sont toujours visibles en grammaire. */
const GPUN=/[.،؟!?,]/g;
const gWords=x=>x.replace(GPUN,' ').trim().split(/\s+/).filter(Boolean);
const gNorm=x=>gWords(x).join(' ');
const CLU=/[^\u064B-\u0652\u0670](?:[\u064B-\u0652\u0670])*/g;
const clusters=w=>w.match(CLU)||[];
const marks=c=>[...c.replace(/[^\u064B-\u0652\u0670]/g,'')].sort().join('');
function gStrictPos(it){/* mots dont les voyelles comptent : {i:'end'|'all'} */
 const ok=gWords(it.ok),P={};
 for(const b of it.bad){const w=gWords(b);if(w.length!==ok.length||nAr(w.join(' '))!==nAr(ok.join(' ')))continue;
  ok.forEach((o,i)=>{if(o===w[i])return;const a=clusters(o),c=clusters(w[i]);if(marks(a[a.length-1]||'')!==marks(c[c.length-1]||''))P[i]=P[i]||'end';else P[i]='all'})}
 return P;
}
function gCheck(q,user){
 const u=gWords(user),a=gWords(q.ans);const base=check(q,user.replace(GPUN,' '));
 if(nAr(u.join(' '))!==nAr(a.join(' ')))return base===1?0:base;/* l'article ال compte en grammaire */
 for(const [i,m] of Object.entries(q.strict||{})){const x=clusters(u[i]||''),y=clusters(a[i]);
  if(m==='end'?marks(x[x.length-1]||'')!==marks(y[y.length-1]||''):x.map(marks).join('|')!==y.map(marks).join('|'))return 0}
 return 1;
}
function gramQ(it,lv){
 if(lv==='easy'||!isArOnly(it.ok))return null;
 const base={it,ask:it.gen?'Grammaire (générée)':'Grammaire',prompt:it.qa||it.q,pAr:!!it.qa,sub:it.qa&&lv==='medium'?it.q:'',ans:gNorm(it.ok),target:'ar',oAr:true,keepHar:true,ex:it.ex,exact:true,lvl:lv};
 const ok=gWords(it.ok);
 if(lv==='medium'){
  if(ok.length>1){const own=new Set(ok),extra=[];for(const b of shuf(it.bad.filter(isArOnly)))for(const w of gWords(b))if(!own.has(w)){own.add(w);extra.push(w)}
   return {...base,kind:'build',lv:'Moyen',askAr:AR_ASK.gramTiles[0],askFr:AR_ASK.gramTiles[1],toks:shuf(ok.concat(extra.slice(0,4)).map((t,i)=>({t,i})))}}
  const cl=clusters(ok[0]);const own=new Set(cl),extra=[];
  for(const b of it.bad.filter(isArOnly))for(const c of clusters(gWords(b)[0]||''))if(!own.has(c)){own.add(c);extra.push(c)}
  return {...base,kind:'letters',lv:'Moyen',askAr:AR_ASK.gramLetters[0],askFr:AR_ASK.gramLetters[1],toks:shuf(cl.concat(shuf(extra).slice(0,4)).map((t,i)=>({t,i})))};
 }
 const strict=gStrictPos(it);const need=Object.keys(strict).length;
 const A=need?AR_ASK.gramWriteH:AR_ASK.gramWrite;
 return {...base,kind:'write',lv:'Difficile',strict,askAr:A[0],askFr:'',sub:''};
}
/* Moyen : une fois sur deux, phrase à trous (lettres à remettre) ; Difficile : phrase à trous à écrire, sinon une forme (pluriel…) à écrire. */
function arabicVocabQ(it,lv){
 if(lv==='medium'&&rnd(2)===0)return null;
 const c=cloze(it);
 if(c){const q={it,kind:lv==='hard'?'write':'letters',cloze:c,prompt:c.shown,pAr:true,hint:c.hint,ans:c.core,target:'ar',oAr:true,lv:LVL[lv],lvl:lv,
   askAr:(lv==='hard'?AR_ASK.cloze:AR_ASK.clozeTiles)[0],askFr:lv==='medium'?AR_ASK.clozeTiles[1]:'',ask:''};
  /* Indice pour savoir QUEL mot mettre (plusieurs mots pourraient aller) : Moyen = sens en français ; Difficile = indice en arabe. */
  if(lv==='medium'){const m=it.type==='w'?it.fr.replace(/\//g,' / '):wordFrOf(c.core);q.hintFr=m?'Indice : le mot veut dire « '+m+' »':'Indice : la phrase veut dire « '+c.fr+' »'}
  else{q.hint=c.hint2;q.hintAr='أَوَّلُ حَرْفٍ : '+c.first+' ، آخِرُ حَرْفٍ : '+c.last+' ، عَدَدُ الْحُرُوفِ : '+arDigits(c.n)}
  if(q.kind==='letters')q.toks=letterToks(c.core);return q}
 if(lv==='hard'){const f=formOf(it);if(f){const q={it:f,kind:'write',prompt:f.base,pAr:true,ans:f.form,target:'ar',oAr:true,lv:LVL[lv],lvl:lv,askAr:'اُكْتُبْ '+KIND_AR[f.kind],askFr:'',ask:''};return q}}
 return null;
}
function buildQ(it){
 if(it.type==='g'){const lvG=levelFor();const gq=gramQ(it,lvG);if(gq)return gq;const oAr=/[؀-ۿ]/.test(it.ok)&&!/[a-zé]/i.test(it.ok);
  const near=ITEMS.filter(o=>o.type==='g'&&!o.gen&&o.id!==it.id&&o.L<=Math.max(S.to,it.L)).sort((a,b)=>Math.abs(a.L-it.L)-Math.abs(b.L-it.L));
   const pool=near.flatMap(o=>[o.ok,...o.bad]).filter(x=>oAr?isArOnly(x)&&x.split(' ').length===it.ok.split(' ').length:!isArOnly(x)).slice(0,30);
  const opts=shuf([it.ok,...fillOpts(it.ok,it.bad,5,pool)]);
  return{it,kind:'qcm',ask:it.gen?'Grammaire (générée)':'Grammaire',prompt:it.q,pAr:false,ans:it.ok,opts,six:opts.every(o=>o.length<26),oAr,keepHar:true,ex:it.ex,lvl:lvG,lv:lvG==='easy'?'Facile · 6 choix':'Choix multiple'}}
 const lv=levelFor();
 if(it.type==='f'){
  const fmt=lv==='easy'?'qcm':lv==='medium'?'letters':'write';
  const q={it,kind:fmt,ask:`${KIND[it.kind]} de ce mot (${it.fr}) ?`,prompt:it.base,pAr:true,ans:it.form,target:'ar',oAr:true,lv:LVL[lv],lvl:lv};
  if(lv!=='easy'){q.askAr=(lv==='medium'?'رَتِّبِ الْحُرُوفَ لِتَكْتُبَ ':'اُكْتُبْ ')+KIND_AR[it.kind];q.askFr=lv==='medium'?q.ask:''}
  if(fmt==='qcm'){q.opts=shuf([it.form,...fillOpts(it.form,fakeForms(it),5,[])]);q.six=true;q.keepHar=true}if(fmt==='letters')q.toks=letterToks(it.form);return q;
 }
 if(lv!=='easy'){const cq=arabicVocabQ(it,lv);if(cq)return cq}
 const d=lv==='easy'?dirPick():'fr-ar';const src=d==='ar-fr'?'ar':'fr',tgt=d==='ar-fr'?'fr':'ar';
 let fmt=lv==='easy'?'qcm':lv==='hard'?'write':(it.type==='p'?'build':tgt==='ar'?'letters':'qcm6');
 const ask=(it.type==='w'?'Traduis ce mot':'Traduis cette phrase')+(tgt==='ar'?' en arabe':' en français');
 const q={it,kind:fmt,ask,prompt:it[src],pAr:src==='ar',ans:it[tgt],target:tgt,oAr:tgt==='ar',lv:LVL[lv],lvl:lv};
 if(lv==='medium'){const A=it.type==='p'?AR_ASK.phraseTiles:AR_ASK.wordTiles;q.askAr=A[0];q.askFr=A[1]}
 if(fmt==='qcm'){q.opts=shuf([it[tgt],...distract(it,tgt,5)]);q.six=q.opts.every(o=>o.length<26)}
 if(fmt==='qcm6'){q.kind='qcm';q.opts=shuf([it[tgt],...distract(it,tgt,5)]);q.six=q.opts.every(o=>o.length<26)}
 if(fmt==='letters')q.toks=letterToks(it[tgt]);
 if(fmt==='build'){
  const toks=it[tgt].split(/\s+/);const extra=[];const own=new Set(toks.map(t=>tgt==='ar'?nAr(t):nFr(t)));
  for(const o of shuf(ITEMS.filter(o=>o.type==='p'&&o.id!==it.id&&inRange(o)))){for(const t of o[tgt].split(/\s+/)){const k=tgt==='ar'?nAr(t):nFr(t);if(k&&!own.has(k)){own.add(k);extra.push(t);break}}if(extra.length>=Math.min(3,1+toks.length/4|0))break}
  q.toks=shuf(toks.concat(extra).map((t,i)=>({t,i})));
 }
 return q;
}

/* ---------- vérification ---------- */
/* Tous les mots / formes connus (sans voyelles) : une réponse qui est un AUTRE vrai mot (مَسْجِدٌ au lieu de مَساجِدُ,
   مُدَرِّسٌ au lieu de مَدْرَسَةٌ) est fausse, pas « presque » (le « presque » est pour une faute de frappe). */
let KNOWN_AR=null;
const knownAr=()=>KNOWN_AR||(KNOWN_AR=new Set(ITEMS.flatMap(i=>[i.ar,i.base,i.form].filter(Boolean).map(x=>nAr(x).replace(/^ال/,'')))));
const otherWord=(u,a)=>{const k=knownAr(),x=u.replace(/^ال/,'');return x!==a.replace(/^ال/,'')&&k.has(x)};
function check(q,user){
 if(q.target==='fr'){
  const u=nFr(user);if(!u)return 0;const alts=q.ans.split('/').map(nFr).filter(Boolean);
  if(q.it.type==='p'){const s=sim(u,nFr(q.ans));return s>=.86?1:s>=.7?.5:0}
  const homo=S.har?[]:ITEMS.filter(o=>o.type==='w'&&nAr(o.ar)===nAr(q.it.ar)).flatMap(o=>o.fr.split('/').map(nFr));
  if(alts.includes(u)||homo.includes(u))return 1;return alts.some(a=>a.length>4&&sim(a,u)>=.85)?.5:0;
 }
 const u=nAr(user);if(!u)return 0;const a=nAr(q.ans);
 if(q.cloze){const st=x=>x.replace(/^ال/,'');return st(u)===st(a)?1:lev(st(u),st(a))===1&&a.length>4&&!otherWord(u,a)?.5:0}
 const strip=x=>x.split(' ').map(w=>w.replace(/^(و?)ال/,'$1')).join(' ');
 if(u===a||strip(u)===strip(a))return 1;
 if(q.it.type==='p'){const s=sim(u,a);return s>=.92?1:s>=.75?.5:0}
 return sim(strip(u),strip(a))>=.8&&a.length>3&&!otherWord(u,a)?.5:0;
}
