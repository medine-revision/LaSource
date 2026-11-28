/* Onglet « Mes erreurs » : toutes les fautes gardées sur l'appareil (logMistake dans state.js),
   avec la question, la réponse donnée, la bonne réponse et l'explication (whyHTML, dans cours.js).
   « Réviser mes erreurs » relance une série avec ces questions ; une question réussie sort de la liste.
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
function errorsView(){
 const M=MISTAKES();const fmt=t=>new Date(t).toLocaleDateString('fr-BE',{day:'2-digit',month:'2-digit'});
 const its=M.map(e=>e.it||ITEMS.find(i=>i.id===e.id)).filter(Boolean);
 const arTxt=(x,keep)=>esc(keep?x:showAr(x));
 app.innerHTML=`<section class="card"><h2>Mes erreurs</h2>
 ${M.length?`<p class="muted" style="margin-top:0">${M.length} question${M.length>1?'s':''} à retravailler. Quand tu réussis une question, elle sort de la liste.</p>
 <div class="actions"><button class="btn" id="drill">Réviser mes erreurs</button></div>`:`<p class="muted" style="margin:0">Aucune erreur pour l'instant. Tes fautes apparaîtront ici, avec l'explication, pour que tu puisses les revoir.</p>`}
 </section>
 ${M.map((e,n)=>`<section class="card errc"><div class="errh"><span class="tag">${{w:'Mot',p:'Phrase',g:'Grammaire',f:'Forme'}[e.type]||''} · Leçon ${e.L}</span><span class="muted">${fmt(e.t)}</span></div>
  <div class="muted" dir="auto">${esc(e.ask)}</div>
  <div class="eq ${e.pAr?'ar':''}">${e.pAr?arTxt(e.prompt,e.keepHar):fmtPrompt(e.prompt)}</div>
  ${e.user?`<div class="eu"><span class="muted">Ta réponse :</span> <span class="${e.oAr&&/[\u0600-\u06FF]/.test(e.user)?'ar':''}">${e.oAr?arTxt(e.user,e.keepHar):esc(e.user)}</span></div>`:''}
  <div class="ea"><span class="muted">Bonne réponse :</span> <span class="${e.oAr?'ar':''}">${e.oAr?arTxt(e.ans,e.keepHar):esc(e.ans.split('/').join(' / '))}</span></div>
  <details class="ew"><summary>Voir l'explication</summary>${(()=>{const it=e.it||ITEMS.find(i=>i.id===e.id);return it?whyHTML({it,lvl:e.lvl,cloze:e.cz}):''})()}</details>
 </section>`).join('')}
 ${M.length?`<section class="card"><button class="btn ghost" id="wipe">Effacer la liste</button></section>`:''}`;
 const dr=$('#drill');if(dr)dr.onclick=()=>trainOn(shuf(its).slice(0,S.count));
 const wp=$('#wipe');if(wp)wp.onclick=()=>{if(wp.dataset.c){LS.set(errLS(),[]);errorsView()}else{wp.dataset.c=1;wp.textContent='Confirmer : tout effacer'}};
}
