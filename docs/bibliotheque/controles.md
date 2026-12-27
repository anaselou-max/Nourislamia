# Contrôles de la bibliothèque, 27/12/2026

Tous ont été faits par programme, ici, avant toute mise en ligne. Refaire les tests : `node --test tests/livres.test.mjs tests/chat.test.mjs`.

Grands livres et quatre écoles : voir `bilan-2026-12-27.md`. Le tableau ci-dessous date d'avant leur ajout.

| Contrôle | Résultat observé |
|---|---|
| Import refait deux fois | Mêmes empreintes pour les 18 premières éditions |
| Empreinte et place de chaque passage | 80 070 passages, aucun écart |
| Comparaison avec une seconde base | Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasa'i, Ibn Majah, Malik et les 40 hadiths : même nombre et mêmes textes. Riyad, Adab, Shama'il et Bulugh : aucune seconde base, non recoupés |
| Tafsirs comparés à Quran.com, 20 sourates | As-Sa'di 1 034 passages sur 1 088, Ibn Kathir 1 115 sur 1 121, at-Tabari 851 sur 1 124, al-Baghawi 1 067 sur 1 070. Les écarts restants ne sont pas expliqués un par un |
| Tafsirs annoncés complets | Les 6 236 versets sont tous couverts |
| Hadiths cités par Nour, les fiches et les guides | Tous s'ouvrent dans la bibliothèque |
| Numéro inexistant (14:99) | Refusé avec un message, jamais deviné |
| Réponse de Nour, faux repère | Retiré avant l'affichage |
| Longue réponse sans aucune preuve | La phrase « Je n'ai pas trouvé de référence vérifiable… » est ajoutée |
| Nour → livre → ourdou → retour | Même passage (14:7), même place dans la conversation |
| Recherche sans voyelles | « الأعمال بالنيات » : 5 passages, texte exact surligné |
| Livre entier | Du sommaire au dernier hadith d'Abu Dawud ; la place est retrouvée après un rechargement |
| Réseau coupé | Message et « Réessayer » ; la lecture reprend |
| Sans 3D, animations réduites | Les 19 livres restent accessibles |
| Largeurs 320, 360, 390 et 1 280 px ; français, arabe, ourdou, allemand, russe, bengali, chinois | Aucun débordement, aucun bouton de moins de 44 px |
| Clavier | Pages aux flèches, Tab reste dans l'écran, Échap recule |
| Notes entre deux comptes | Invisibles de l'un à l'autre |
| Livres tirés de Wikisource | Versets cités comparés au mushaf : une faute dans les cinq livres retenus (37:181, al-Wasitiyya), corrigée d'après le mushaf ; al-Ibana et la préface de Riyad refusées |
| Ibn Majah, at-Tirmidhi | 4 338 textes sur 4 338, 3 924 sur 3 924 avec la seconde base ; at-Tirmidhi : le numéro 2089 manque |
| 3D immédiate, réseau lent (500 ko/s) | Avant la 3D, les images affichées sont tirées d'elle ; retour d'une fiche et passage Liste → Rayonnages : 3D dès la première image |
| Traduction à la demande, IA simulée | Repères perdus, verset recopié, arabe ajouté ou texte trop court : refusés. Al-Mukhtasar : refusé (droits) |
| Retrait d'un passage, d'un livre | Texte effacé dans toutes les langues ; fichiers refusés (451) |
| Migration 009, base locale | Appliquée deux fois sans erreur, annulée ; un compte ne lit ni les notes d'un autre, ni les signalements |

## Ce qui n'a pas été vérifié
- La traduction à la demande a été essayée avec la vraie IA sur le site en ligne : un extrait en français, un en ourdou, un en swahili. Leur sens n'a été relu par personne, et les autres langues n'ont pas été essayées.
- Les textes de Wikisource n'ont été comparés à aucune seconde copie.
- Les réponses de Nour ci-dessus viennent d'une IA simulée ; seuls la recherche, les passages et les contrôles étaient réels.
- La version d'essai est publiée, mais ce réseau ne permet pas de l'ouvrir d'ici : la lecture des tafsirs par le serveur de Vercel et le refus des livres retirés n'y ont pas été vus fonctionner.
- Aucun essai sur un vrai téléphone, ni avec un vrai lecteur d'écran.
- Aucune relecture humaine : ni texte, ni traduction, ni degré, ni droits.
