# Préparer CHARTE 01 (document seul, aucune règle du moteur changée)

**Vision demandée.** Le Coran est la référence suprême ; la Sunna authentiquement établie a sa place fondamentale, dans un cadre sunnite ; une interprétation humaine est dite comme telle ; aucun savant n'est infaillible ; les quatre écoles sont traitées avec rigueur et respect ; l'IA n'a aucune autorité religieuse.

« Ligne » : ce qui sert en ligne. « Essai » : moteur expérimental, éteint.

| Sujet | Où c'est défini | Ce qui est dit aujourd'hui | Écart |
|---|---|---|---|
| Place du Coran | `api/_consignes.js`, `VERSETS` et étape 4 | versets par repère, texte jamais écrit par l'IA | aucune phrase ne dit qu'il est la référence suprême : il est cité comme l'une des preuves |
| Sunna | `_consignes.js`, `HADITHS` ; `_preuves.js` | hadiths contrôlés seulement | son rang n'est pas écrit ; l'authenticité repose sur un seul savant, al-Albani |
| Tafsirs | `_consignes.js`, `PASSAGES DE TAFSIR` ; `_livres.js` | cités par repère, auteur nommé | pas de règle entre tafsirs qui se contredisent |
| Commentaires de hadith | nulle part | | aucun livre, aucune règle |
| Divergences | `_consignes.js` : « présente chaque avis sans trancher » ; Essai : `_moteur.js`, `REGLES` | | en ligne, rien ne vérifie que tous les avis utiles sont là |
| Équilibre des quatre écoles | `_consignes.js`, étape 5 ; Essai : `_moteur.js`, `_corpus.js` | une école est citée si un passage la rapporte | sources inégales ; école malikite la moins documentée ; aucun livre d'avis retenu |
| Consensus | `_consignes.js` ; Essai : `_verifier.js`, `CONSENSUS` | dit seulement si un passage le dit | en ligne, une consigne à l’IA, sans contrôle par programme ; « accord des quatre écoles » et « consensus » ne sont pas définis à part |
| Avis individuels | Essai : `_positions.js` (relié à rien), `_moteur.js` | « Ibn Rushd rapporte que » | en ligne, l'avis d'un auteur n'est pas nommé comme individuel |
| Savants non infaillibles | nulle part | | à écrire |
| Traductions | `_consignes.js`, `VERSETS` ; `_traduire.js` | édition publiée et nommée ; sinon traduction par IA, dite comme telle | aucune phrase ne dit au lecteur qu'une traduction du Coran est une interprétation humaine |
| Questions contemporaines | nulle part ; Essai : `_situations.js` | | aucune règle : ni académies de fiqh, ni obligation de dire « question récente » |
| Orientation vers un savant | `_consignes.js`, étape 6 ; « ni savant ni mufti » | présent | pas de liste des cas où elle est obligatoire (divorce, héritage, santé) |
| Autorité de l'IA | `_consignes.js`, première phrase ; étiquette « Réponse d'une IA — à vérifier » | présent | conforme |
| Cadre sunnite | implicite, par le choix des livres | | jamais dit au lecteur |

À décider avec des personnes qualifiées : l'ordre des preuves, ce que l'app fait quand al-Albani est seul ou contredit, la définition du consensus, le traitement des questions récentes.
