/* Textes ARABES de l'interface pour les niveaux Moyen et Difficile (« plus d'arabe », « 100 % arabe ») :
   consignes (AR_ASK), noms des formes (KIND_AR), messages de correction, et règles de grammaire en arabe simple
   (TOPIC_AR) utilisées dans les explications « Pourquoi ? » : arabe d'abord, français en petit dessous.
   Les questions générées ont leur propre texte arabe (qa / exa, dans generators.js).
   À faire relire par l'équipe pédagogique. */
const AR_ASK={
 cloze:['أَكْمِلِ الْجُمْلَةَ بِالْكَلِمَةِ النّاقِصَةِ','Complète la phrase avec le mot qui manque'],
 clozeTiles:['أَكْمِلِ الْجُمْلَةَ : رَتِّبْ حُرُوفَ الْكَلِمَةِ النّاقِصَةِ','Complète la phrase : remets les lettres du mot qui manque'],
 wordTiles:['رَتِّبِ الْحُرُوفَ لِتَكْتُبَ الْكَلِمَةَ بِالْعَرَبِيَّةِ','Remets les lettres : écris ce mot en arabe'],
 phraseTiles:['رَتِّبِ الْكَلِماتِ لِتَكْتُبَ الْجُمْلَةَ بِالْعَرَبِيَّةِ','Remets les mots dans l\'ordre : écris cette phrase en arabe'],
 gramTiles:['رَتِّبِ الْكَلِماتِ','Remets les mots dans l\'ordre'],
 gramLetters:['رَتِّبِ الْحُرُوفَ','Remets les lettres dans l\'ordre'],
 gramWrite:['اُكْتُبِ الْجَوابَ','Écris la réponse'],
 gramWriteH:['اُكْتُبِ الْجَوابَ بِالْحَرَكَةِ فِي آخِرِ الْكَلِمَةِ','Écris la réponse avec la voyelle de fin']
};
const KIND_AR={pl:'الْجَمْعَ',du:'الْمُثَنّى',fe:'الْمُؤَنَّثَ'};
const AR_OK=['أَحْسَنْتَ !','صَحِيحٌ !','مُمْتازٌ !','جَيِّدٌ جِدًّا !'];
const AR_BAD='خَطَأٌ';
const AR_NEAR='قَرِيبٌ… اِنْتَبِهْ لِلْإِمْلاءِ';
const AR_ANS='الْجَوابُ الصَّحِيحُ :';
const AR_WHY='لِماذا ؟';
const AR_FULL='الْجُمْلَةُ كامِلَةً :';
const arDigits=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);

/* Règle en arabe pour les questions de grammaire écrites à la main (lessons.js, champ q),
   choisie d'après des mots-clés de la question / de l'explication française. Premier motif trouvé = règle utilisée. */
const TOPIC_AR=[
 [/lettre (solaire|lunaire)|ne se prononce/i,'الْحُرُوفُ الشَّمْسِيَّةُ : لا نَنْطِقُ لامَ « ال » (الشَّمْسُ). الْحُرُوفُ الْقَمَرِيَّةُ : نَنْطِقُها (الْقَمَرُ).'],
 [/iḍāfa|muḍāf|2e nom|اللهِ/i,'الْمُضافُ : بِلا « ال » وَلا تَنْوِينٍ. الْمُضافُ إِلَيْهِ : مَجْرُورٌ (ـِ).'],
 [/diptote|كَسْلانُ|n'a pas de tanwīn|sans tanwīn|pas de tanwīn|PAS de tanwīn|Nom propre féminin|étranger/i,'الْمَمْنُوعُ مِنَ الصَّرْفِ : لا تَنْوِينَ لَهُ ، وَجَرُّهُ بِالْفَتْحَةِ (ـَ) ، إِلّا مَعَ « ال » أَوْ فِي الإِضافَةِ.'],
 [/kam|كَمْ/i,'بَعْدَ « كَمْ » : اسْمٌ مُفْرَدٌ ، نَكِرَةٌ ، مَنْصُوبٌ (ـًا) : كَمْ كِتابًا ؟'],
 [/nombre|inverse|Inversion|ثَمانِي|عَشْرُ|ثَلاثَةُ|يَوْمٌ est|رِيالٌ/i,'الْعَدَدُ مِنْ ٣ إِلَى ١٠ يُخالِفُ الْمَعْدُودَ فِي التَّذْكِيرِ وَالتَّأْنِيثِ ، وَالْمَعْدُودُ جَمْعٌ مَجْرُورٌ : ثَلاثَةُ كُتُبٍ ، ثَلاثُ سَيّاراتٍ.'],
 [/duel|ـانِ|هاتانِ/i,'الْمُثَنّى : ـانِ فِي الرَّفْعِ ، وَـَيْنِ فِي النَّصْبِ وَالْجَرِّ. التّاءُ الْمَرْبُوطَةُ تَصِيرُ « ت » : سَيّارَتانِ.'],
 [/non-humain|Non-humain/i,'جَمْعُ غَيْرِ الْعاقِلِ مِثْلُ الْمُفْرَدِ الْمُؤَنَّثِ : هٰذِهِ ، تِلْكَ ، هِيَ ، وَالصِّفَةُ مُؤَنَّثَةٌ مُفْرَدَةٌ.'],
 [/Personnes|Humains|humain|أُولٰئِكَ|مُسْلِمُونَ|مُسْلِماتٌ/i,'لِلْعاقِلِ فِي الْجَمْعِ : هٰؤُلاءِ (لِلْقَرِيبِ) ، أُولٰئِكَ (لِلْبَعِيدِ) ، وَالصِّفَةُ جَمْعٌ أَيْضًا.'],
 [/ـُوا|ـْنَ|ـتُ\b|ـتِ\b|ـتُنَّ|ـَتْ|ـتُمْ|تْ devient|Sujet féminin|Verbe/i,'الْفِعْلُ الْماضِي : ذَهَبْتُ ، ذَهَبْتَ ، ذَهَبْتِ ، ذَهَبَ ، ذَهَبَتْ ، ذَهَبْنا ، ذَهَبْتُمْ ، ذَهَبْتُنَّ ، ذَهَبُوا ، ذَهَبْنَ.'],
 [/الَّذِي|الَّتِي|relatif/i,'« الَّذِي » لِلْمُذَكَّرِ وَ« الَّتِي » لِلْمُؤَنَّثِ ، بَعْدَ اسْمٍ مَعْرِفَةٍ.'],
 [/ـكَ|ـكِ|ـهُ|ـها|ـنا|ـهُمْ|ـكُنَّ|ـِي|أُمِّي|أَبُوهُ|suffix/i,'الضَّمِيرُ الْمُتَّصِلُ (ـي ، ـكَ ، ـكِ ، ـهُ ، ـها ، ـنا ، ـكُمْ ، ـهُمْ…) يَتَّصِلُ بِالاِسْمِ ، فَلا « ال » وَلا تَنْوِينَ.'],
 [/عِنْدِي|ما عِنْدِي|Négation/i,'عِنْدِي + اسْمٌ نَكِرَةٌ : عِنْدِي سَيّارَةٌ. النَّفْيُ : ما عِنْدِي…'],
 [/لٰكِنَّ/,'اسْمُ « لٰكِنَّ » مَنْصُوبٌ ، وَخَبَرُها مَرْفُوعٌ.'],
 [/accusatif|objet/i,'الْمَفْعُولُ بِهِ مَنْصُوبٌ (ـَ) : أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ.'],
 [/يا\b|après يا/,'الْمُنادَى الْعَلَمُ مَضْمُومٌ بِلا تَنْوِينٍ : يا ياسِرُ !'],
 [/préposition|génitif|ḥarf jarr|تَحْتَ|خَلْفَ|بَعْدَ|لِـ/i,'الاِسْمُ بَعْدَ حَرْفِ الْجَرِّ أَوْ بَعْدَ ظَرْفٍ (تَحْتَ ، خَلْفَ ، بَعْدَ…) مَجْرُورٌ (ـِ).'],
 [/Épithète|épithète|L'adjectif suit/i,'الصِّفَةُ تَتْبَعُ الْمَوْصُوفَ : فِي التَّعْرِيفِ وَالتَّنْكِيرِ ، وَالتَّذْكِيرِ وَالتَّأْنِيثِ ، وَالإِعْرابِ.'],
 [/Attribut|attribut|khabar|Sujet défini|Le sujet vient/i,'الْجُمْلَةُ الاِسْمِيَّةُ : الْمُبْتَدَأُ مَعْرِفَةٌ مَرْفُوعٌ ، وَالْخَبَرُ نَكِرَةٌ مَرْفُوعٌ ، وَيُطابِقُ الْمُبْتَدَأَ.'],
 [/هٰذِهِ|تِلْكَ|ذٰلِكَ|ذاكَ|هٰذا|éloigné|proche/i,'هٰذا : لِلْمُذَكَّرِ الْقَرِيبِ ، هٰذِهِ : لِلْمُؤَنَّثِ الْقَرِيبِ ، ذٰلِكَ : لِلْمُذَكَّرِ الْبَعِيدِ ، تِلْكَ : لِلْمُؤَنَّثِ الْبَعِيدِ.'],
 [/féminin|masculin/i,'الْمُؤَنَّثُ (غالِبًا بِـ ة) : تُطابِقُهُ الصِّفَةُ وَالْخَبَرُ وَاسْمُ الإِشارَةِ.'],
 [/tanwīn|indéfini|Avec ال/i,'التَّنْوِينُ (ـٌ ـٍ ـً) لِلنَّكِرَةِ. مَعَ « ال » لا تَنْوِينَ : كِتابٌ ← الْكِتابُ.'],
 [/مَنْ|ما =|أَ se place|Qui|qui/,'« مَنْ » لِلسُّؤالِ عَنِ الْعاقِلِ ، وَ« ما » لِغَيْرِ الْعاقِلِ ، وَ« أَ » لِسُؤالٍ جَوابُهُ نَعَمْ أَوْ لا.']
];
function topicAr(it){const t=(it.ex||'')+' '+(it.q||'');for(const[re,ar] of TOPIC_AR)if(re.test(t))return ar;return ''}
