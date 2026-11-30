"""Vérifie le générateur de questions de grammaire (js/core/generators.js) sur des milliers de tirages.

Usage : CHROME=/usr/bin/google-chrome python3 tools/check_generator.py
Contrôles :
  - orthographe arabe impossible (tanwīn au milieu d'un mot, deux voyelles collées, ال + lettre solaire sans shadda) ;
  - la bonne réponse n'apparaît pas aussi parmi les mauvaises ; pas de doublon ;
  - français mal formé (« le/la », « un(e) », « (e) », « mon / ma », « × ») ;
  - combinaisons absurdes connues (dans le vélo, mouchoirs cassés, deux bouches, leur mari…).
Affiche « Générateur OK ✔ » si tout va bien.
"""
import os, pathlib, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""()=>{const bad=[];let n=0;
 const AR=[[/[ًٌٍ][ء-ئب-وي]/,'tanwīn au milieu'],[/[َُِْ][َُِْ]/,'deux voyelles collées'],[/(^|\s)ال[تثدذرزسشصضطظلن][َُِْ]/,'ال solaire sans shadda']];
 const FR=[[/le\/la|un\(e\)|\(e\)|mon \/ ma|son \/ sa|ton \/ ta| × /,'français mal formé']];
 const ABS=[[/في الدَّرّاجَةِ/,'dans le vélo'],[/(مَنادِيلُ|المِنْدِيلُ|القَمِيصُ|الكِتابُ|قُمْصانُ|القُمْصانُ|الكُتُبُ|المَجَلّاتُ) .*مَكْسُور/,'tissu/papier cassé'],[/^(فَمانِ|أَنْفانِ)$/,'deux bouches/nez'],[/زَوْجُ(هُمْ|هُنَّ|كُمْ|كُنَّ|نا)/,'mari partagé'],[/(أَزْواجٍ|آباءٍ|أُمَّهاتٍ)$/,'nombre absurde'],[/^كَمْ ا/,'كَمْ devant hamzat al-waṣl']];
 for(let to=1;to<=23;to++){S.from=1;S.to=to;for(let r=0;r<60;r++)for(const g of genLive(20)){n++;const all=[g.ok,...g.bad];
  if(all.slice(1).some(x=>x.trim()===g.ok.trim()))bad.push('réponse aussi parmi les pièges : '+g.q+' → '+g.ok);
  if(new Set(all.map(x=>x.trim())).size!==all.length)bad.push('doublon : '+all.join(' / '));
  for(const x of all)for(const[re,m] of AR)if(re.test(x))bad.push(m+' : '+x+'   ('+g.q+')');
  for(const[re,m] of FR)if(re.test(g.q))bad.push(m+' : '+g.q);
  for(const[re,m] of ABS)if(re.test(g.ok))bad.push(m+' : '+g.ok);
  if(!g.qa||!g.exa)bad.push('pas de version arabe : '+g.q);}}
 /* banque fixe : mêmes contrôles sur les 1000 questions */
 for(const r of GBANK){n++;const g={q:r[2],ok:r[3],bad:r[4],qa:r[6],exa:r[7]};const all=[g.ok,...g.bad];
  if(all.slice(1).some(x=>x.trim()===g.ok.trim()))bad.push('BANQUE réponse parmi les pièges : '+g.q);
  if(new Set(all.map(x=>x.trim())).size!==all.length)bad.push('BANQUE doublon : '+all.join(' / '));
  for(const x of all)for(const[re,m] of AR)if(re.test(x))bad.push('BANQUE '+m+' : '+x);
  for(const[re,m] of FR)if(re.test(g.q))bad.push('BANQUE '+m+' : '+g.q);
  for(const[re,m] of ABS)if(re.test(g.ok))bad.push('BANQUE '+m+' : '+g.ok);
  if(!g.qa||!g.exa)bad.push('BANQUE pas de version arabe : '+g.q);
  if(all.length<4)bad.push('BANQUE moins de 3 pièges : '+g.q);}
 if(GBANK.length!==1000)bad.push('la banque doit contenir 1000 questions : '+GBANK.length);
 return {n,bad:[...new Set(bad)]}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((ROOT / 'index.html').as_uri()); pg.wait_for_timeout(500)
    r = pg.evaluate(JS); b.close()
print(f"{r['n']} questions générées vérifiées")
for x in r['bad'][:60]: print(' ✗', x)
if errs: print('Erreurs JS :', errs)
if r['bad'] or errs: sys.exit(1)
print('Générateur OK ✔')
