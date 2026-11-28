/* Construit une question affichable à partir d'un item (choix multiple à 6, glisser-déposer, lettres, écriture) selon la difficulté ; pièges (distract, mutations, fillOpts) ; vérification des réponses écrites (check).
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- construction des questions ---------- */
const dirPick=()=>S.dir==='both'?(Math.random()<.5?'ar-fr':'fr-ar'):S.dir;
const frSet=x=>new Set(x.split('/').map(nFr).filter(Boolean));
function distract(it,field,n=5){
 const mf=frSet(it.fr),ma=nAr(it.ar);
 const same=ITEMS.filter(o=>o.type===it.type&&o.id!==it.id&&inRange(o)&&nAr(o.ar)!==ma&&![...frSet(o.fr)].some(x=>mf.has(x)));
 const key=field==='ar'?nAr:nFr;const mine=key(it[field]);const seen=new Set([mine]);
 const scored=same.map(o=>{let s=sim(key(o[field]),mine)+(Math.abs(o.L-it.L)<=2?.25:0)+Math.random()*.25;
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
function levelFor(){if(S.diff!=='mix')return S.diff;const r=Math.random();return r<.3?'easy':r<.65?'medium':'hard'}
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
function build(it){const q=buildQ(it);return q.kind==='qcm'&&q.lv==='Facile · 6 choix'?addNone(q):q}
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
 const isA=x=>/[\u0600-\u06FF]/.test(x)&&!/[a-zé]/i.test(x);
 if(lv==='easy'||!isA(it.ok))return null;
 const base={it,ask:it.gen?'Grammaire (générée)':'Grammaire',prompt:it.q,pAr:false,ans:gNorm(it.ok),target:'ar',oAr:true,keepHar:true,ex:it.ex,exact:true};
 const ok=gWords(it.ok);
 if(lv==='medium'){
  if(ok.length>1){const own=new Set(ok),extra=[];for(const b of shuf(it.bad.filter(isA)))for(const w of gWords(b))if(!own.has(w)){own.add(w);extra.push(w)}
   return {...base,kind:'build',lv:'Moyen',ask:base.ask+' · remets les mots dans l\'ordre',toks:shuf(ok.concat(extra.slice(0,4)).map((t,i)=>({t,i})))}}
  const cl=clusters(ok[0]);const own=new Set(cl),extra=[];
  for(const b of it.bad.filter(isA))for(const c of clusters(gWords(b)[0]||''))if(!own.has(c)){own.add(c);extra.push(c)}
  return {...base,kind:'letters',lv:'Moyen',ask:base.ask+' · forme le mot',toks:shuf(cl.concat(shuf(extra).slice(0,4)).map((t,i)=>({t,i})))};
 }
 const strict=gStrictPos(it);const need=Object.keys(strict).length;
 return {...base,kind:'write',lv:'Difficile',strict,ask:base.ask+(need?' · écris-la avec les voyelles de fin':' · écris la réponse')};
}
function buildQ(it){
 if(it.type==='g'){const lvG=levelFor();const gq=gramQ(it,lvG);if(gq)return gq;const oAr=/[؀-ۿ]/.test(it.ok)&&!/[a-zé]/i.test(it.ok);
  const near=ITEMS.filter(o=>o.type==='g'&&!o.gen&&o.id!==it.id&&o.L<=Math.max(S.to,it.L)).sort((a,b)=>Math.abs(a.L-it.L)-Math.abs(b.L-it.L));
  const isA=x=>/[\u0600-\u06FF]/.test(x)&&!/[a-zé]/i.test(x);
  const pool=near.flatMap(o=>[o.ok,...o.bad]).filter(x=>oAr?isA(x)&&x.split(' ').length===it.ok.split(' ').length:!isA(x)).slice(0,30);
  const opts=shuf([it.ok,...fillOpts(it.ok,it.bad,5,pool)]);
  return{it,kind:'qcm',ask:it.gen?'Grammaire (générée)':'Grammaire',prompt:it.q,pAr:false,ans:it.ok,opts,six:opts.every(o=>o.length<26),oAr,keepHar:true,ex:it.ex,lv:lvG==='easy'?'Facile · 6 choix':'Choix multiple'}}
 const lv=levelFor();
 if(it.type==='f'){
  const fmt=lv==='easy'?'qcm':lv==='medium'?'letters':'write';
  const q={it,kind:fmt,ask:`${KIND[it.kind]} de ce mot (${it.fr}) ?`,prompt:it.base,pAr:true,ans:it.form,target:'ar',oAr:true,lv:{easy:'Facile · 6 choix',medium:'Moyen',hard:'Difficile'}[lv]};
  if(fmt==='qcm'){q.opts=shuf([it.form,...fillOpts(it.form,fakeForms(it),5,[])]);q.six=true;q.keepHar=true}if(fmt==='letters')q.toks=letterToks(it.form);return q;
 }
 const d=dirPick();const src=d==='ar-fr'?'ar':'fr',tgt=d==='ar-fr'?'fr':'ar';
 let fmt=lv==='easy'?'qcm':lv==='hard'?'write':(it.type==='p'?'build':tgt==='ar'?'letters':'qcm6');
 const ask=(it.type==='w'?'Traduis ce mot':'Traduis cette phrase')+(tgt==='ar'?' en arabe':' en français');
 const q={it,kind:fmt,ask,prompt:it[src],pAr:src==='ar',ans:it[tgt],target:tgt,oAr:tgt==='ar',lv:{easy:'Facile · 6 choix',medium:'Moyen',hard:'Difficile'}[lv]};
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
function check(q,user){
 if(q.target==='fr'){
  const u=nFr(user);if(!u)return 0;const alts=q.ans.split('/').map(nFr).filter(Boolean);
  if(q.it.type==='p'){const s=sim(u,nFr(q.ans));return s>=.86?1:s>=.7?.5:0}
  const homo=S.har?[]:ITEMS.filter(o=>o.type==='w'&&nAr(o.ar)===nAr(q.it.ar)).flatMap(o=>o.fr.split('/').map(nFr));
  if(alts.includes(u)||homo.includes(u))return 1;return alts.some(a=>a.length>4&&sim(a,u)>=.85)?.5:0;
 }
 const u=nAr(user);if(!u)return 0;const a=nAr(q.ans);
 const strip=x=>x.split(' ').map(w=>w.replace(/^(و?)ال/,'$1')).join(' ');
 if(u===a||strip(u)===strip(a))return 1;
 if(q.it.type==='p'){const s=sim(u,a);return s>=.92?1:s>=.75?.5:0}
 return sim(strip(u),strip(a))>=.8&&a.length>3?.5:0;
}
