/* Générateur automatique de questions de grammaire (GENS) à partir du vocabulaire : démonstratifs, attribut, épithète, prépositions, iḍāfa, suffixes, conjugaison, duel, كم, nombres, pluriels, couleurs. Catégories de noms (CAT/ADJOK) pour éviter les phrases absurdes.
   Fichier chargé dans l'ordre défini par index.html : voir CLAUDE.md. */
/* ---------- générateur de questions de grammaire ---------- */
const TAN=/[ًٌٍ]/g,SUN='تثدذرزسشصضطظلن';
const stem=s=>s.replace(TAN,'').replace(/([َُِ])(ّ)$/,'$2').replace(/[َُِ]$/,'');/* كَراسِيُّ : voyelle avant ou après la shadda */
const tStem=s=>stem(s).replace(/ة$/,'ت');
const nom=s=>stem(s)+'ُ',gen=s=>stem(s)+'ِ',genI=s=>stem(s)+'ٍ';
const accI=s=>{const st=stem(s);return st.endsWith('ة')?st+'ً':st+'ًا'};
const def=s=>{const st=stem(s);const c=st[0];return SUN.includes(c)?'ال'+c+'ّ'+st.slice(1):'ال'+st};
const defN=s=>def(s)+'ُ',defG=s=>def(s)+'ِ';
const FEM=new Set(['أُمٌّ','بِنْتٌ','أُخْتٌ','عَيْنٌ','أُذُنٌ','يَدٌ','رِجْلٌ','شَمْسٌ','قِدْرٌ']);/* féminins sans ة (قِدْرٌ : « هٰذِهِ قِدْرٌ », leçon 6) */
const ADJ=[['كَبِيرٌ','كَبِيرَةٌ','grand',3],['صَغِيرٌ','صَغِيرَةٌ','petit',3],['جَدِيدٌ','جَدِيدَةٌ','nouveau',3],['قَدِيمٌ','قَدِيمَةٌ','ancien',3],['جَمِيلٌ','جَمِيلَةٌ','beau',3],['نَظِيفٌ','نَظِيفَةٌ','propre',3],['وَسِخٌ','وَسِخَةٌ','sale',3],['بَعِيدٌ','بَعِيدَةٌ','loin',3],['قَرِيبٌ','قَرِيبَةٌ','proche',3],['مَكْسُورٌ','مَكْسُورَةٌ','cassé',3],['مَفْتُوحٌ','مَفْتُوحَةٌ','ouvert',3],['ثَقِيلٌ','ثَقِيلَةٌ','lourd',3],['خَفِيفٌ','خَفِيفَةٌ','léger',3],['طَوِيلٌ','طَوِيلَةٌ','long',3],['قَصِيرٌ','قَصِيرَةٌ','court',3],['مُغْلَقٌ','مُغْلَقَةٌ','fermé',5],['سَرِيعٌ','سَرِيعَةٌ','rapide',6],['سَهْلٌ','سَهْلَةٌ','facile',9],['صَعْبٌ','صَعْبَةٌ','difficile',9],['رَخِيصٌ','رَخِيصَةٌ','bon marché',17],['واسِعٌ','واسِعَةٌ','spacieux',21]];
const COL=[['أَحْمَرُ','حَمْراءُ','rouge'],['أَخْضَرُ','خَضْراءُ','vert'],['أَصْفَرُ','صَفْراءُ','jaune'],['أَزْرَقُ','زَرْقاءُ','bleu'],['أَبْيَضُ','بَيْضاءُ','blanc'],['أَسْوَدُ','سَوْداءُ','noir']];
const NOTN=new Set(['هِنْدِيٌّ','يابانِيٌّ','نَصْرانِيٌّ','امْرَأَةٌ','واحِدٌ','واحِدَةٌ','ثَلاثَةٌ','أَرْبَعَةٌ','خَمْسَةٌ','سِتَّةٌ','سَبْعَةٌ','ثَمانِيَةٌ','تِسْعَةٌ','عَشَرَةٌ','ثَلاثٌ','عَشْرٌ','مُخْتَلِفٌ','حارٌّ','بارِدٌ','جالِسٌ','واقِفٌ','حُلْوٌ','مَرِيضٌ','غَنِيٌّ','فَقِيرٌ','لَذِيذٌ','مُجْتَهِدٌ','شَهِيرٌ','قَوِيٌّ','ضَعِيفٌ','كَثِيرٌ','قَلِيلٌ','يابانِيٌّ','مُسْلِمٌ','نَصْرانِيٌّ','أَبٌ','أَخٌ','لَبَنٌ','ماءٌ','سُكَّرٌ','شايٌ','لَحْمٌ','وَرَقٌ','تُفّاحٌ',...ADJ.map(a=>a[0])]);
const OWN=new Set(['مُدَرِّسٌ','طالِبٌ','طَبِيبٌ','تاجِرٌ','رَجُلٌ','وَلَدٌ','مُدِيرٌ','إِمامٌ','مُهَنْدِسٌ','فَلّاحٌ','بِنْتٌ','أُخْتٌ','أُمٌّ','مَسْجِدٌ','بَيْتٌ','مَدْرَسَةٌ','جامِعَةٌ','فَصْلٌ','غُرْفَةٌ','سَيّارَةٌ','مُؤَذِّنٌ','طَبِيبَةٌ','مُمَرِّضَةٌ','صَدِيقٌ','زَمِيلٌ','شَيْخٌ','عَمٌّ','خالٌ','أُسْتاذٌ','مَدِينَةٌ','قَرْيَةٌ','شَرِكَةٌ','مُفَتِّشٌ']);
const CAT={hum:'مُدَرِّسٌ طالِبٌ طَبِيبٌ تاجِرٌ رَجُلٌ وَلَدٌ مُدِيرٌ إِمامٌ مُهَنْدِسٌ فَلّاحٌ بِنْتٌ أُخْتٌ أُمٌّ مُؤَذِّنٌ طَبِيبَةٌ مُمَرِّضَةٌ صَدِيقٌ زَمِيلٌ شَيْخٌ عَمٌّ خالٌ أُسْتاذٌ مُفَتِّشٌ عَمَّةٌ خالَةٌ فَتاةٌ طِفْلٌ ابْنٌ زَوْجٌ ضَيْفٌ حاجٌّ راكِبٌ عالِمٌ وَزِيرٌ',
 place:'بَلَدٌ بَيْتٌ مَسْجِدٌ مَدْرَسَةٌ جامِعَةٌ فَصْلٌ غُرْفَةٌ مَطْبَخٌ حَمّامٌ سُوقٌ دُكّانٌ مَدِينَةٌ قَرْيَةٌ شارِعٌ حَدِيقَةٌ مَكْتَبَةٌ مَطْعَمٌ حَقْلٌ فُنْدُقٌ حَيٌّ شَرِكَةٌ كُلِّيَّةٌ مِرْحاضٌ',
 veh:'سَيّارَةٌ دَرّاجَةٌ طائِرَةٌ حافِلَةٌ',
 ani:'كَلْبٌ قِطٌّ حِمارٌ حِصانٌ جَمَلٌ دِيكٌ بَقَرَةٌ دَجاجَةٌ بَطَّةٌ ناقَةٌ عُصْفُورٌ طائِرٌ',
 body:'عَيْنٌ أُذُنٌ أَنْفٌ فَمٌ يَدٌ رِجْلٌ',
 abs:'دَرْسٌ كَلِمَةٌ لُغَةٌ اخْتِبارٌ سُؤالٌ',
 nature:'جَبَلٌ بَحْرٌ نَهْرٌ حَقْلٌ',
 cont:'حَقِيبَةٌ ثَلّاجَةٌ قِدْرٌ كُوبٌ جَيْبٌ فِنْجانٌ دُرْجٌ',
 surf:'مَكْتَبٌ سَرِيرٌ كُرْسِيٌّ سَبُّورَةٌ دَرّاجَةٌ',
 open:'بابٌ نافِذَةٌ حَقِيبَةٌ دُكّانٌ مَسْجِدٌ مَكْتَبَةٌ ثَلّاجَةٌ مَطْعَمٌ',
 skip:'دَقِيقَةٌ قَهْوَةٌ فاكِهَةٌ بَيْضَةٌ رِيالٌ قِرْشٌ اسْمٌ عِيدٌ سَنَةٌ شَهْرٌ أُسْبُوعٌ يَوْمٌ ثَمَنٌ نِصْفٌ زِيارَةٌ دِينٌ رَبٌّ رَسُولٌ نَبِيٌّ حالٌ لَوْنٌ قِبْلَةٌ رَكْعَةٌ حَرْفٌ نَجْمٌ قَمَرٌ شَمْسٌ حَجَرٌ إِمامٌ'};
const CATS={};for(const[k,v] of Object.entries(CAT))v.split(' ').forEach(w=>{(CATS[w]=CATS[w]||new Set()).add(k)});
const catOf=a=>{const c=CATS[a];if(!c)return 'obj';for(const k of ['hum','nature','place','veh','ani','body','abs','skip'])if(c.has(k))return k;return 'obj'};
const isOpen=a=>!!(CATS[a]&&CATS[a].has('open'));
const hasTag=(a,t)=>!!(CATS[a]&&CATS[a].has(t));
/* Prépositions : on n'associe que des noms qui ont du sens (« dans la chambre », pas « vers le sac »). */
const PREPS=[['في','dans',n=>(['place','veh'].includes(catOf(n.ar))&&n.ar!=='دَرّاجَةٌ')||hasTag(n.ar,'cont')],/* « sur le vélo », pas « dans le vélo » */
 ['عَلَى','sur',n=>hasTag(n.ar,'surf')],
 ['مِنْ','de',n=>catOf(n.ar)==='place'],
 ['إِلَى','vers',n=>['place','hum'].includes(catOf(n.ar))&&n.ar!=='زَوْجٌ']];
/* Iḍāfa : « la porte de la mosquée », « la voiture du médecin » — pas « la maison de l'école ». */
const BLD='بَيْتٌ مَسْجِدٌ مَدْرَسَةٌ جامِعَةٌ فُنْدُقٌ مَطْعَمٌ مَكْتَبَةٌ دُكّانٌ شَرِكَةٌ كُلِّيَّةٌ';
const PARTS={'بابٌ':BLD+' سَيّارَةٌ غُرْفَةٌ فَصْلٌ','نافِذَةٌ':BLD+' سَيّارَةٌ غُرْفَةٌ فَصْلٌ','مِفْتاحٌ':BLD+' سَيّارَةٌ غُرْفَةٌ','غُرْفَةٌ':'بَيْتٌ فُنْدُقٌ','مَطْبَخٌ':'بَيْتٌ مَطْعَمٌ فُنْدُقٌ','حَمّامٌ':'بَيْتٌ مَدْرَسَةٌ فُنْدُقٌ','حَدِيقَةٌ':'بَيْتٌ مَدْرَسَةٌ مَسْجِدٌ جامِعَةٌ','مُدِيرٌ':'مَدْرَسَةٌ جامِعَةٌ شَرِكَةٌ كُلِّيَّةٌ فُنْدُقٌ مَطْعَمٌ','سَبُّورَةٌ':'فَصْلٌ مَدْرَسَةٌ','عَجَلَةٌ':'سَيّارَةٌ دَرّاجَةٌ حافِلَةٌ','إِمامٌ':'مَسْجِدٌ','مُؤَذِّنٌ':'مَسْجِدٌ'};
const POSS=new Set('بَيْتٌ غُرْفَةٌ حَدِيقَةٌ دُكّانٌ مَكْتَبٌ'.split(' '));
/* « la porte de la mosquée », « le livre de l'enseignant » — jamais « la montagne du vieil homme ». */
const idafaOk=(A,B)=>B.ar==='زَوْجٌ'||(KIDS.has(B.ar)&&ADULT_ONLY.has(A.ar))||(NOT_OWNED.has(A.ar)&&!PARTS[A.ar])||B.ar==='راكِبٌ'?false:PARTS[A.ar]?PARTS[A.ar].split(' ').includes(B.ar):catOf(B.ar)==='hum'&&A.ar!==B.ar&&(['obj','veh','ani'].includes(catOf(A.ar))||POSS.has(A.ar));
/* Noms « comptables / possédables » (pas soleil, lune, nom de fête…) */
const FAMILY=new Set('أُمٌّ عَمٌّ خالٌ عَمَّةٌ خالَةٌ زَوْجٌ'.split(' '));
const plain=N=>N.filter(x=>catOf(x.ar)!=='skip'&&!FAMILY.has(x.ar));
const ADJOK={'grand':'hum place veh ani body obj nature','petit':'hum place veh ani body obj nature','nouveau':'hum place veh obj','ancien':'place veh obj','beau':'hum place veh ani body obj nature','propre':'place veh obj','sale':'place veh obj','loin':'place nature','proche':'place nature','cassé':'veh obj','lourd':'obj','léger':'obj','long':'hum obj','court':'hum obj','rapide':'veh ani','facile':'abs','difficile':'abs','bon marché':'veh obj','spacieux':'place'};
const adjFits=(a,n)=>{if(a[2]==='ouvert'||a[2]==='fermé')return isOpen(n.ar);if(KIN.has(n.ar))return false;/* pas « un petit mari », « l'oncle est nouveau » */
 if(['nouveau'].includes(a[2])&&catOf(n.ar)==='hum'&&!ROLES.has(n.ar))return false;/* « nouveau » : seulement un rôle (étudiant, enseignant…) */
 if(a[2]==='cassé'&&SOFT.has(n.ar))return false;/* pas « les mouchoirs sont cassés » */
 if(['grand','petit'].includes(a[2])&&catOf(n.ar)==='hum'&&!['وَلَدٌ','طِفْلٌ','بِنْتٌ'].includes(n.ar))return false;/* كَبِيرٌ / صَغِيرٌ pour un adulte = âgé / jeune : pas « le petit ministre » */
 if(['lourd','léger'].includes(a[2])&&NOHEAVY.has(n.ar))return false;
 if(a[2]==='léger'&&['مَكْتَبٌ','سَرِيرٌ','ثَلّاجَةٌ'].includes(n.ar))return false;/* pas « les bureaux sont légers » */
 if(n.ar==='جَيْبٌ'&&['nouveau','ancien','bon marché'].includes(a[2]))return false;/* pas « la fenêtre est lourde » *//* pas « les mouchoirs sont cassés » */
 if(['lourd','léger'].includes(a[2])&&n.ar==='جَيْبٌ')return false;
 if(['nouveau','ancien'].includes(a[2])&&n.ar==='بَلَدٌ')return false;
 if(['long','court'].includes(a[2])&&catOf(n.ar)!=='hum'&&!LONGOK.has(n.ar))return false;/* pas « les chaises sont courtes » */const c=catOf(n.ar);return c!=='skip'&&(ADJOK[a[2]]||'').split(' ').includes(c)};
function pairNA(N){const As=ADJ.filter(x=>x[3]<=S.to);for(let t=0;t<40;t++){const n=pick(N),a=pick(As);if(adjFits(a,n))return[n,a]}return[null,null]}
const ADJBASE=new Set(ADJ.map(a=>a[0]).concat(['غَنِيٌّ','فَقِيرٌ','مُجْتَهِدٌ','قَوِيٌّ','ضَعِيفٌ','قَدِيمٌ']));
const NUM_M=['ثَلاثَةُ','أَرْبَعَةُ','خَمْسَةُ','سِتَّةُ','سَبْعَةُ','ثَمانِيَةُ','تِسْعَةُ','عَشَرَةُ'],NUM_F=['ثَلاثُ','أَرْبَعُ','خَمْسُ','سِتُّ','سَبْعُ','ثَمانِي','تِسْعُ','عَشْرُ'];
const PRON=[['أَنا','je',15,'ْتُ'],['أَنْتَ','tu (homme)',15,'ْتَ'],['أَنْتِ','tu (femme)',15,'ْتِ'],['هُوَ','il',4,'َ'],['هِيَ','elle',12,'َتْ'],['نَحْنُ','nous',14,'ْنا'],['أَنْتُمْ','vous (hommes)',14,'ْتُمْ'],['أَنْتُنَّ','vous (femmes)',15,'ْتُنَّ'],['هُمْ','ils',13,'ُوا'],['هُنَّ','elles',13,'ْنَ']];
const VERB=[['ذَهَ','ب','aller',4],['خَرَ','ج','sortir',4],['جَلَ','س','s\'asseoir',8],['رَجَ','ع','revenir',15]];
const SUF=[['ي','mon / ma',10],['كَ','ton / ta (à un homme)',10],['كِ','ton / ta (à une femme)',10],['هُ','son / sa (à lui)',10],['ها','son / sa (à elle)',10],['نا','notre',14],['كُمْ','votre (hommes)',14],['هُمْ','leur (à eux)',14],['كُنَّ','votre (femmes)',15],['هُنَّ','leur (à elles)',15]];
const withSuf=(s,suf)=>suf==='ي'?tStem(s)+'ِي':tStem(s)+'ُ'+suf;
const COLF={rouge:'rouge',vert:'vert(e)',jaune:'jaune',bleu:'bleu(e)',blanc:'blanc(he)',noir:'noir(e)'};
/* personne : طَوِيلٌ = « de grande taille », قَصِيرٌ = « de petite taille » (≠ كَبِيرٌ / صَغِيرٌ = grand / petit) */
const adjFr=(a,n)=>catOf(n.ar)==='hum'&&a[2]==='long'?'taille+':catOf(n.ar)==='hum'&&a[2]==='court'?'taille-':a[2];
const fe=w=>/\s/.test(w)||/e$/.test(w)||w==='loin'?w:w+'(e)';
/* ---------- Français correct (genre, articles, accords) : « la voiture est cassée », « le nouvel enseignant », « sa clé (à lui) » ---------- */
const FR_F=new Set(('toilettes maison mosquée porte clé chaise chemise étoile pierre lune boutique chambre cuisine montre école université classe voiture rue fille sœur mère cuillère marmite vache oreille bouche main fenêtre infirmière poule cane chamelle langue ville bibliothèque faculté visite religion semaine leçon montagne mer société fête année roue règle moitié piastre question poche revue lettre couleur qibla tasse minute étudiante enseignante musulmane femme amie pomme parole valise feuille horloge heure salle').split(' ').concat(["salle de bain","rak'a","tante paternelle","tante maternelle","jeune fille"]));
const FR_PL=new Set(['toilettes']);/* (féminin pluriel : « les toilettes sont propres ») */
const frBase=x=>x.split('/')[0].replace(/\s*\(.*\)/,'').trim();
const voy=w=>/^[aeiouyhâàéèêîïôûœ]/i.test(w);
/* genre français : liste FR_F, sinon personne féminine en arabe (طَبِيبَةٌ → la médecin) */
const frFem=n=>{const w=frBase(n.fr);return FR_F.has(w)||(!!n.f&&catOf(n.ar)==='hum')};
const frPl=n=>FR_PL.has(frBase(n.fr));
const ADJ_FR={grand:['grand','grande'],petit:['petit','petite'],nouveau:['nouveau','nouvelle','nouvel'],ancien:['ancien','ancienne'],beau:['beau','belle','bel'],propre:['propre','propre'],sale:['sale','sale'],loin:['loin','loin'],proche:['proche','proche'],cassé:['cassé','cassée'],ouvert:['ouvert','ouverte'],lourd:['lourd','lourde'],léger:['léger','légère'],long:['long','longue'],court:['court','courte'],fermé:['fermé','fermée'],rapide:['rapide','rapide'],facile:['facile','facile'],difficile:['difficile','difficile'],'bon marché':['bon marché','bon marché'],spacieux:['spacieux','spacieuse'],éloigné:['éloigné','éloignée'],
 'taille+':['de grande taille','de grande taille'],'taille-':['de petite taille','de petite taille'],rouge:['rouge','rouge'],vert:['vert','verte'],jaune:['jaune','jaune'],bleu:['bleu','bleue'],blanc:['blanc','blanche'],noir:['noir','noire']};
const INVAR=new Set(['loin','bon marché','taille+','taille-']);
/* adjectif accordé : genre f, pluriel pl */
const adjAg=(a,f,pl)=>{const A=ADJ_FR[a]||[a,a+'e'];let w=f?A[1]:A[0];if(pl&&!INVAR.has(a)&&!/[sx]$/.test(w))w+=/eau$/.test(w)?'x':'s';return w};
const BEFORE=new Set(['grand','petit','nouveau','beau']);/* adjectifs placés avant le nom en français */
const art=(w,f,pl,d)=>d?(pl?'les ':voy(w)?"l'":f?'la ':'le '):(pl?'des ':f?'une ':'un ');
/* groupe nominal : « la belle voiture », « un nouvel enseignant », « l'œil », « une voiture cassée » */
function frNP(n,d,a){const f=frFem(n),pl=frPl(n),w=frBase(n.fr);if(!a)return art(w,f,pl,d)+w;
 if(BEFORE.has(a)){const A=ADJ_FR[a];const adj=!f&&!pl&&A[2]&&voy(w)?A[2]:adjAg(a,f,pl);return art(adj,f,pl,d)+adj+' '+w}
 return art(w,f,pl,d)+w+' '+adjAg(a==='loin'?'éloigné':a,f,pl)}
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* « de la ville », « du marché », « de l'école », « des toilettes » */
const deN=n=>{const w=frBase(n.fr),f=frFem(n),pl=frPl(n);return (pl?'des ':voy(w)?"de l'":f?'de la ':'du ')+w};
/* possessifs : mon / ma / mon (devant voyelle) ; notre, votre, leur invariables */
const POSS_FR={'ي':['mon','ma'],'كَ':['ton','ta',' (à un homme)'],'كِ':['ton','ta',' (à une femme)'],'هُ':['son','sa',' (à lui)'],'ها':['son','sa',' (à elle)'],'نا':['notre','notre'],'كُمْ':['votre','votre',' (à des hommes)'],'هُمْ':['leur','leur',' (à eux)'],'كُنَّ':['votre','votre',' (à des femmes)'],'هُنَّ':['leur','leur',' (à elles)']};
const possFr=(suf,n)=>{const P=POSS_FR[suf],w=frBase(n.fr),f=frFem(n);return (f&&!voy(w)?P[1]:P[0])+' '+w+(P[2]||'')};
const KIN=new Set('أُمٌّ أَبٌ أَخٌ أُخْتٌ بِنْتٌ ابْنٌ عَمٌّ خالٌ عَمَّةٌ خالَةٌ زَوْجٌ'.split(' '));
const ROLES=new Set('مُدَرِّسٌ طالِبٌ طَبِيبٌ مُدِيرٌ إِمامٌ مُهَنْدِسٌ مُؤَذِّنٌ زَمِيلٌ مُفَتِّشٌ أُسْتاذٌ طَبِيبَةٌ مُمَرِّضَةٌ طالِبَةٌ مُدَرِّسَةٌ'.split(' '));
const LONGOK=new Set('قَلَمٌ سِكِّينٌ مِسْطَرَةٌ شارِعٌ قَمِيصٌ نَهْرٌ'.split(' '));
const NOT_OWNED=new Set('حافِلَةٌ طائِرَةٌ'.split(' '));/* on ne dit pas « le bus du médecin » */
/* personnes qu'on peut « avoir » : « mon frère », « ton professeur » — pas « son pèlerin » ; زَوْجٌ seulement pour une femme */
const SUF_HUM=new Set('أُمٌّ أَبٌ أَخٌ أُخْتٌ بِنْتٌ ابْنٌ عَمٌّ خالٌ عَمَّةٌ خالَةٌ زَوْجٌ وَلَدٌ طِفْلٌ صَدِيقٌ زَمِيلٌ مُدَرِّسٌ مُدَرِّسَةٌ أُسْتاذٌ مُدِيرٌ طَبِيبٌ'.split(' '));
const NOHEAVY=new Set('نافِذَةٌ مِلْعَقَةٌ شارِعٌ سَبُّورَةٌ مَجَلَّةٌ فِنْجانٌ جَيْبٌ دَفْتَرٌ'.split(' '));
const SOFT=new Set('مِنْدِيلٌ قَمِيصٌ مَجَلَّةٌ دَفْتَرٌ كِتابٌ جَيْبٌ وَرَقٌ'.split(' '));/* tissu / papier : jamais « cassé » */
const ODD_COUNT=new Set('فَمٌ أَنْفٌ أَبٌ أُمٌّ زَوْجٌ'.split(' '));/* pas « deux bouches », « dix maris », « trois mères » */
const KIDS=new Set('وَلَدٌ طِفْلٌ بِنْتٌ فَتاةٌ فَتًى'.split(' '));
const ADULT_ONLY=new Set('دُكّانٌ سَيّارَةٌ شَرِكَةٌ فُنْدُقٌ طائِرَةٌ حافِلَةٌ مَكْتَبٌ'.split(' '));
function nouns(){
 return ITEMS.filter(i=>i.type==='w'&&i.L<=S.to&&!/\s/.test(i.ar)&&/ٌ/.test(i.ar)&&!i.ar.startsWith('ال')&&!NOTN.has(i.ar))
  .map(i=>({ar:i.ar,fr:i.fr.split('/')[0].replace(/\s*\(.*\)/,''),f:FEM.has(i.ar)||stem(i.ar).endsWith('ة'),L:i.L}))
  .filter(n=>S.to>=6||!n.f);
}
const agree=(a,f)=>f?a[1]:a[0];
/* mk(question FR, bonne réponse, mauvaises, explication FR, leçon, code, {q: question en arabe, ex: explication en arabe}) */
function mk(q,ok,bad,ex,L,g,ar){const seen=new Set([ok]);const b=[];for(const x of bad){if(x&&!seen.has(x)){seen.add(x);b.push(x)}}if(b.length<3)return null;return{id:'G'+g,type:'g',gen:true,L,q,ok,bad:b.slice(0,5),ex,qa:ar&&ar.q,exa:ar&&ar.ex}}
/* « l'étudiant », « le/la coq » : article français avec élision devant voyelle ou h */
const artFr=x=>{x=x.split('/')[0].trim();return /^[aeiouyhâàéèêîïôû]/i.test(x)?"l'"+x:'le/la '+x};
/* « de l'élève », « du/de la directeur » ; pluriel français simple ; « de » / « d' » */
const deFr=x=>{x=x.split('/')[0].trim();return /^[aeiouyhâàéèêîïôû]/i.test(x)?"de l'"+x:'du/de la '+x};
const PL_IRR={'œil':'yeux','ciel':'cieux','riyal':'riyals',"rak'a":"rak'as"};
/* « deux femmes médecins » : personne féminine dont le nom français est le même qu'au masculin */
const plN=n=>catOf(n.ar)==='hum'&&n.f&&!FR_F.has(frBase(n.fr))?'femmes '+plFr(n.fr):plFr(n.fr);
const plFr=x=>{x=x.split('/')[0].replace(/\s*\(.*\)/,'').trim();if(PL_IRR[x])return PL_IRR[x];let stop=false;return x.split(' ').map(w=>{if(/^(de|du|d'|à|en)$/.test(w)||/^d'/.test(w))stop=true;return stop?w:/[sxz]$/.test(w)?w:/(eau|au|eu)$/.test(w)?w+'x':/al$/.test(w)?w.slice(0,-2)+'aux':w+'s'}).join(' ')};
const deW=x=>/^[aeiouyhâàéèêîïôûœ]/i.test(x)?"d'"+x:'de '+x;
/* Pronom indépendant correspondant à chaque suffixe (pour les questions en arabe) */
const SUF_PRON={'ي':'أَنا','كَ':'أَنْتَ','كِ':'أَنْتِ','هُ':'هُوَ','ها':'هِيَ','نا':'نَحْنُ','كُمْ':'أَنْتُمْ','هُمْ':'هُمْ','كُنَّ':'أَنْتُنَّ','هُنَّ':'هُنَّ'};
const GENS=[
 {min:1,f(N){const n=pick(N.filter(x=>!['skip','abs'].includes(catOf(x.ar))&&(!KIN.has(x.ar)||x.ar==='بِنْتٌ')));/* pas « Ceci est une mère » */if(!n)return null;/* pas « Ceci est une visite » */const far=S.to>=2&&Math.random()<.4&&(!n.f||S.to>=7);const D4=[['هٰذا',1,0,0],['هٰذِهِ',6,1,0],['ذٰلِكَ',2,0,1],['تِلْكَ',7,1,1]].filter(d=>d[1]<=S.to);
  const ok=D4.find(d=>d[2]===(n.f?1:0)&&d[3]===(far?1:0))[0]+' '+n.ar;
  const bad=D4.map(d=>d[0]+' '+n.ar).concat([S.to>=8?(far?'ذٰلِكَ':'هٰذا')+' '+defN(n.ar):n.ar+' هٰذا',(n.f?'هٰذا':'هٰذِهِ')+' '+nom(n.ar),'هٰذا '+nom(n.ar)]);
  return mk(`« ${far?'Cela (loin)':'Ceci'} est … » avec ${n.ar} (${n.fr})`,ok,shuf(bad),`${n.ar} est ${n.f?'féminin':'masculin'} et ${far?'éloigné':'proche'}.`,n.L,'dem',{q:`اسْمُ إِشارَةٍ لِلْ${far?'بَعِيدِ':'قَرِيبِ'} + ${n.ar}`,ex:`${n.ar} ${n.f?'مُؤَنَّثٌ':'مُذَكَّرٌ'} وَ${far?'بَعِيدٌ':'قَرِيبٌ'} ← ${ok.split(' ')[0]}.`})}},
 {min:3,f(N){const[n,a]=pairNA(N);if(!n)return null;const ok=defN(n.ar)+' '+agree(a,n.f);
  return mk(`« ${cap(frNP(n,true))} ${frPl(n)?'sont':'est'} ${adjAg(adjFr(a,n),frFem(n),frPl(n))} » — ${n.ar} + ${a[0]}`,ok,shuf([defN(n.ar)+' '+def(agree(a,n.f))+'ُ',n.ar+' '+agree(a,n.f),S.to>=6?defN(n.ar)+' '+agree(a,!n.f):defN(n.ar)+' '+nom(agree(a,n.f)),defN(n.ar)+' '+nom(agree(a,n.f))]),'Phrase nominale : sujet défini + attribut indéfini (tanwīn), accordé en genre.',n.L,'attr',{q:`جُمْلَةٌ اسْمِيَّةٌ : ${n.ar} + ${a[0]}`,ex:`الْمُبْتَدَأُ مَعْرِفَةٌ (ال) ، وَالْخَبَرُ نَكِرَةٌ (تَنْوِينٌ) ${n.f?'مُؤَنَّثٌ':'مُذَكَّرٌ'} مِثْلُ الْمُبْتَدَإِ.`})}},
 {min:9,f(N){const[n,a]=pairNA(N);if(!n)return null;const A=agree(a,n.f),W=agree(a,!n.f);const d=Math.random()<.5;
  const ok=d?defN(n.ar)+' '+def(A)+'ُ':n.ar+' '+A;
  const bad=d?[defN(n.ar)+' '+A,nom(n.ar)+' '+def(A)+'ُ',defN(n.ar)+' '+def(W)+'ُ']:[n.ar+' '+def(A)+'ُ',n.ar+' '+W,defN(n.ar)+' '+A];
  return mk(`« ${frNP(n,d,adjFr(a,n))} » (adjectif épithète)`,ok,shuf(bad),"L'épithète suit le nom : même définitude, même genre, même cas.",n.L,'epi',{q:`مَوْصُوفٌ وَصِفَةٌ (${d?'مَعْرِفَةٌ':'نَكِرَةٌ'}) : ${n.ar} + ${a[0]}`,ex:'الصِّفَةُ تَتْبَعُ الْمَوْصُوفَ : فِي التَّعْرِيفِ وَالتَّنْكِيرِ ، وَالتَّذْكِيرِ وَالتَّأْنِيثِ ، وَالإِعْرابِ.'})}},
 {min:4,f(N){const P=pick(PREPS);const C=N.filter(P[2]);if(!C.length)return null;const n=pick(C);const p=P[0]==='مِنْ'?'مِنَ':P[0];
  return mk(`« ${P[0]==='مِنْ'?deN(n):P[1]+' '+frNP(n,true)} » (${n.ar})`,p+' '+defG(n.ar),shuf([p+' '+defN(n.ar),p+' '+def(n.ar)+'َ',p+' '+gen(n.ar),P[0]==='مِنْ'?'مِنْ '+defN(n.ar):p+' '+genI(n.ar)]),'Après une préposition : nom au génitif (ـِ).'+(P[0]==='مِنْ'?' مِنْ + ال → مِنَ.':''),n.L,'jar',{q:`${P[0]} + ${defN(n.ar)}`,ex:'الاِسْمُ بَعْدَ حَرْفِ الْجَرِّ مَجْرُورٌ (ـِ).'+(P[0]==='مِنْ'?' مِنْ + ال ← مِنَ.':'')})}},
 {min:5,f(N){let A,B;for(let t=0;t<40&&!B;t++){A=pick(N);const NB=N.filter(x=>x.ar!==A.ar&&idafaOk(A,x));if(NB.length)B=pick(NB)}if(!B)return null;
  return mk(`« ${frNP(A,true)} ${deN(B)} » — ${A.ar} + ${B.ar}`,nom(A.ar)+' '+defG(B.ar),shuf([defN(A.ar)+' '+defG(B.ar),A.ar+' '+defG(B.ar),nom(A.ar)+' '+defN(B.ar)]),'Iḍāfa : 1er nom sans ال ni tanwīn, 2e nom au génitif.',Math.max(A.L,B.L),'idafa',{q:`إِضافَةٌ : ${A.ar} + ${defN(B.ar)}`,ex:'الْمُضافُ : بِلا « ال » وَلا تَنْوِينٍ. الْمُضافُ إِلَيْهِ : مَجْرُورٌ (ـِ).'})}},
 {min:10,f(N){const n=pick(N.filter(x=>!/[يى]ّ?$/.test(stem(x.ar))&&(catOf(x.ar)!=='skip'||x.ar==='اسْمٌ')&&catOf(x.ar)!=='nature'&&!frPl(x)&&x.ar!=='طائِرَةٌ'&&(catOf(x.ar)!=='hum'||SUF_HUM.has(x.ar))));if(!n)return null;const av=SUF.filter(s=>s[2]<=S.to&&!(n.ar==='زَوْجٌ'&&!['ي','كِ','ها'].includes(s[0]))&&!(catOf(n.ar)==='body'&&['نا','كُمْ','هُمْ','كُنَّ','هُنَّ'].includes(s[0])));/* pas « leur pied » */const s=pick(av);const ok=withSuf(n.ar,s[0]);
  const oth=shuf(av.filter(x=>x!==s));const defRaw=x=>SUN.includes(x[0])?'ال'+x[0]+'ّ'+x.slice(1):'ال'+x;
  return mk(`« ${possFr(s[0],n)} » (${n.ar})`,ok,shuf(oth.slice(0,3).map(x=>withSuf(n.ar,x[0])).concat([defRaw(ok)])),`Suffixe ـ${s[0]} ; pas de ال${stem(n.ar).endsWith('ة')?', et ة devient ت':''}.`,n.L,'suf',{q:`${n.ar} + ${SUF_PRON[s[0]]}`,ex:`${SUF_PRON[s[0]]} ← ـ${s[0]} ؛ لا « ال » وَلا تَنْوِينَ${stem(n.ar).endsWith('ة')?' ، وَالتّاءُ الْمَرْبُوطَةُ ← ت':''}.`})}},
 {min:13,f(){const v=pick(VERB.filter(x=>x[3]<=S.to));const av=PRON.filter(p=>p[2]<=S.to);const p=pick(av);const F=x=>v[0]+v[1]+x[3];
  return mk(`Passé de ${v[0]+v[1]+'َ'} (${v[2]}) avec ${p[0]} (${p[1]})`,F(p),shuf(shuf(av.filter(x=>x!==p)).map(F)),`${p[0]} → terminaison ـ${p[3]}`,Math.max(p[2],v[3]),'conj',{q:`الْماضِي : ${p[0]} + ${v[0]+v[1]+'َ'}`,ex:`مَعَ « ${p[0]} » يَنْتَهِي الْفِعْلُ الْماضِي بِـ ـ${p[3]} : ${F(p)}.`})}},
 {min:18,f(N){const n=pick(plain(N).filter(x=>!ODD_COUNT.has(x.ar)));if(!n)return null;const t=tStem(n.ar);const pl=ITEMS.find(i=>i.type==='f'&&i.kind==='pl'&&i.base===n.ar);
  return mk(`« deux ${plN(n)} » (sujet de la phrase) — ${n.ar}`,t+'انِ',shuf([t+'َيْنِ',stem(n.ar)+(stem(n.ar).endsWith('ة')?'انِ':'ونَ'),pl?pl.form:t+'اتٌ',t+'انُ']),'Duel sujet : ـانِ (ة devient ت). ـَيْنِ seulement après préposition ou en complément.',Math.max(18,n.L),'du',{q:`الْمُثَنّى (مُبْتَدَأٌ) : ${n.ar}`,ex:'الْمُثَنّى : ـانِ فِي الرَّفْعِ ، وَـَيْنِ فِي النَّصْبِ وَالْجَرِّ. التّاءُ الْمَرْبُوطَةُ ← ت.'})}},
 {min:18,f(N){const n=pick(plain(N).filter(x=>!ODD_COUNT.has(x.ar)));if(!n)return null;const K=/^ا/.test(n.ar)?'كَمِ ':'كَمْ ';/* كَمِ ابْنًا : liaison devant hamzat al-waṣl */const pl=ITEMS.find(i=>i.type==='f'&&i.kind==='pl'&&i.base===n.ar);
  return mk(`« Combien ${deW(plN(n))} ? » — ${n.ar}`,K+accI(n.ar)+'؟',shuf([K+n.ar+'؟','كَمِ '+defN(n.ar)+'؟',pl?'كَمْ '+pl.form+'؟':K+genI(n.ar)+'؟',K+genI(n.ar)+'؟']),'كَمْ + nom singulier, indéfini, à l\'accusatif (ـًا).',Math.max(18,n.L),'kam',{q:`كَمْ + ${n.ar} ؟`,ex:'بَعْدَ « كَمْ » : اسْمٌ مُفْرَدٌ ، نَكِرَةٌ ، مَنْصُوبٌ (ـًا).'})}},
 {min:19,f(){const P=ITEMS.filter(i=>i.type==='f'&&i.kind==='pl'&&i.L<=S.to&&/[ٌُ]$/.test(i.form)).filter(i=>!ADJBASE.has(i.base)&&!ODD_COUNT.has(i.base)).map(i=>({...i,f:FEM.has(i.base)||stem(i.base).endsWith('ة')})).filter(i=>S.to>=20||!i.f);if(!P.length)return null;
  const p=pick(P);const k=Math.random()*8|0;const pg=p.form.endsWith('ٌ')?p.form.replace(/ٌ$/,'ٍ'):p.form.replace(/ُ$/,'َ');const R=p.f?NUM_F:NUM_M,W=p.f?NUM_M:NUM_F;
  return mk(`« ${['trois','quatre','cinq','six','sept','huit','neuf','dix'][k]} ${plFr(p.fr)} » — ${p.base} (pluriel : ${p.form})`,R[k]+' '+pg,shuf([W[k]+' '+pg,R[k]+' '+genI(p.base),W[k]+' '+p.form,R[k]+' '+p.form]),`${p.base} est ${p.f?'féminin → nombre sans ة':'masculin → nombre avec ة'} ; nom au pluriel et au génitif.`,Math.max(19,p.L),'num',{q:`${arDigits(k+3)} + ${p.base} (الْجَمْعُ : ${p.form})`,ex:`${p.base} ${p.f?'مُؤَنَّثٌ ← الْعَدَدُ بِلا ة':'مُذَكَّرٌ ← الْعَدَدُ بِـ ة'} ، وَالْمَعْدُودُ جَمْعٌ مَجْرُورٌ.`})}},
 {min:16,f(){const P=ITEMS.filter(i=>i.type==='f'&&i.kind==='pl'&&i.L<=S.to&&!/ى$/.test(i.form)&&!ADJBASE.has(i.base)&&!['أَبٌ','أُمٌّ','عَمٌّ','زَوْجٌ'].includes(i.base));if(!P.length)return null;const p=pick(P);
  const hum=(p.L===13&&p.base!=='حَقْلٌ')||p.base==='راكِبٌ';const ok=(hum?'هٰؤُلاءِ ':'هٰذِهِ ')+p.form;
  return mk(`« Ce sont des … » (proche) avec ${p.form}, pluriel de ${p.base} (${p.fr})`,ok,shuf([(hum?'هٰذِهِ ':'هٰؤُلاءِ ')+p.form,'هٰذا '+p.form,(hum?'هٰؤُلاءِ ':'هٰذِهِ ')+p.base]),hum?'Personnes → هٰؤُلاءِ.':'Choses / animaux au pluriel → féminin singulier : هٰذِهِ.',Math.max(16,p.L),'hum',{q:`اسْمُ إِشارَةٍ لِلْقَرِيبِ + ${p.form}`,ex:hum?'لِلْعاقِلِ فِي الْجَمْعِ : هٰؤُلاءِ.':'جَمْعُ غَيْرِ الْعاقِلِ مِثْلُ الْمُفْرَدِ الْمُؤَنَّثِ ← هٰذِهِ.'})}},
 {min:17,f(){const P=ITEMS.filter(i=>i.type==='f'&&i.kind==='pl'&&i.L>=16&&i.L<=S.to&&i.base!=='راكِبٌ'&&!/ى$/.test(i.form));if(!P.length)return null;let p,a;for(let t=0;t<40;t++){p=pick(P);a=pick(ADJ.filter(x=>x[3]<=S.to));if(adjFits(a,{ar:p.base}))break;a=null}if(!a)return null;
  return mk(`« Les ${plFr(p.fr)} sont ${adjAg(a[2],frFem({fr:p.fr,ar:p.base}),true)} » — ${p.form} (pluriel de ${p.base}) + ${a[0]}`,defN(p.form)+' '+a[1],shuf([defN(p.form)+' '+a[0],defN(p.form)+' '+def(a[1])+'ُ',p.form+' '+a[1]]),'Pluriel non-humain → adjectif au féminin singulier.',Math.max(17,p.L),'plnh',{q:`جُمْلَةٌ اسْمِيَّةٌ : ${defN(p.form)} + ${a[0]}`,ex:'جَمْعُ غَيْرِ الْعاقِلِ ← الْخَبَرُ مُفْرَدٌ مُؤَنَّثٌ.'})}},
 {min:22,f(N){const n=pick(N.filter(x=>['obj','veh'].includes(catOf(x.ar))));if(!n)return null;const c=pick(COL);const ok=n.ar+' '+(n.f?c[1]:c[0]);
  return mk(`« ${frNP(n,false)} ${adjAg(c[2],frFem(n),false)} » — ${n.ar}`,ok,shuf([n.ar+' '+(n.f?c[0]:c[1]),n.ar+' '+stem(n.f?c[1]:c[0])+'ٌ',n.ar+' '+(n.f?stem(c[0])+'َةٌ':stem(c[1])+'ٌ')]),'Couleurs : أَفْعَلُ (masc.) / فَعْلاءُ (fém.), jamais de tanwīn.',22,'col',{q:`مَوْصُوفٌ وَصِفَةٌ : ${n.ar} + ${c[0]}`,ex:'الأَلْوانُ : أَفْعَلُ لِلْمُذَكَّرِ ، فَعْلاءُ لِلْمُؤَنَّثِ ، بِلا تَنْوِينٍ.'})}}
];
/* Questions de grammaire « générées » : tirées de la BANQUE FIXE de 1000 questions relues (js/data/grammar_bank.js),
   filtrées par leçons (S.from…S.to). genLive() = l'ancien générateur, gardé seulement pour fabriquer / tester la banque. */
function genQ(n){
 if(typeof GBANK==='undefined')return genLive(n);
 const P=GBANK.map((r,i)=>({id:'GB'+i,type:'g',gen:true,L:r[0],c:r[1],q:r[2],ok:r[3],bad:r[4],ex:r[5],qa:r[6],exa:r[7]})).filter(q=>q.L>=S.from&&q.L<=S.to);
 return shuf(P).slice(0,n);
}
function genLive(n){
 const N=nouns();const G=GENS.filter(g=>g.min<=S.to);if(!G.length||N.length<2)return[];
 const out=[];let tries=0;while(out.length<n&&tries<n*6){tries++;const q=pick(G).f(N);if(q&&q.L>=S.from)out.push(q)}
 return out.map((q,i)=>({...q,id:q.id+'-'+i}));
}
