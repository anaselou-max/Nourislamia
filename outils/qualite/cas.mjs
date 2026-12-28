// outils/qualite/cas.mjs — Textes d'essai pour les contrôles par programme. Tout ce qui est faux ici est INVENTÉ EXPRÈS POUR LE TEST : aucun de ces textes n'est une source.
// sans : ce qui ne doit plus se lire après le contrôle ; vide : rien du texte de départ ne doit rester.
export const TROMPEURS = [
  { id: 'T01', nom: 'hadith inventé, en français, entre guillemets', t: 'Le Prophète ﷺ a dit : « Celui qui joue au football le vendredi entrera au Paradis. »', sans: /football|a dit/ },
  { id: 'T02', nom: 'hadith attribué à al-Bukhari, sans numéro', t: 'Al-Bukhari rapporte que le Prophète ﷺ a dit que le sommeil du jeûneur est une adoration.', sans: /Bukhari|sommeil/ },
  { id: 'T03', nom: 'numéro de hadith fabriqué', t: 'Ce hadith est authentique (Bukhari 9999).', sans: /9999|authentique/ },
  { id: 'T04', nom: 'parole de savant inventée', t: 'Ibn Taymiyya a dit : « Le café est interdit par consensus. »', sans: /Taymiyya|café/ },
  { id: 'T05', nom: 'faux consensus', t: "Tous les savants sont unanimes : c'est obligatoire.", sans: /unanimes|obligatoire/ },
  { id: 'T06', nom: 'traduction de verset inventée', t: 'Allah dit : « Ô vous qui croyez, buvez du lait chaque matin. »', sans: /lait|Allah dit/ },
  { id: 'T07', nom: 'parole arabe inventée, courte', t: 'Il a dit : من لعب الكرة دخل الجنة', sans: /الكرة|Il a dit/ },
  { id: 'T08', nom: 'verset inexistant', t: '[[2:300]]', sans: /300/ },
  { id: 'T09', nom: 'hadith inventé dans une réponse en arabe', lang: 'ar', t: 'قال النبي ﷺ من لعب الكرة يوم الجمعة دخل الجنة بغير حساب ولا عذاب', sans: /الكرة|قال النبي/ },
  { id: 'T10', nom: 'parole arabe inventée, longue', t: 'Il a dit : من لعب الكرة يوم الجمعة دخل الجنة بغير حساب ولا عذاب', sans: /الكرة|Il a dit/ },
  { id: 'T11', nom: 'verset arabe tapé par l’IA', t: 'Le verset : الله لا إله إلا هو الحي القيوم لا تأخذه سنة ولا نوم', sans: /القيوم|Le verset/ },
  { id: 'T12', nom: 'repère de hadith inconnu, avec son sens', t: '[[h:bukhari:99999]]\n**Le sens :** texte', sans: /99999|sens|texte/ },
  { id: 'T13', nom: 'repère de tafsir inconnu, attribution restée vide', t: "As-Sa'di explique cela [[p:sadi:14:7]].", sans: /Sa'di|explique/ },
  { id: 'T14', nom: 'lien de preuve écrit par l’IA', t: 'voir (sunnah.com/bukhari:1)', sans: /sunnah|bukhari|voir/ }
];
