# Huit fonctions de contrôle (missions 1 et 13)

**Huit rôles tenus par une seule IA, pas huit experts.** Leur accord ne prouve rien. Aucun entraînement, aucun abonnement.

**Programme** : donne toujours le même résultat, sans IA. **IA** : a aidé à lire et à classer. **Humain** : seul à pouvoir trancher.

## A. Intégrité du texte coranique
- **Observé, prouvé** : 31 fichiers, 6 236 versets identiques à l'officiel (`10-CORAN-INTACT.md`).
- **Méthode réutilisable** : `controle.py verifier` et `officiel`. Programme.
- **Limite** : celui qui change aussi le contrôle le contourne. **Erreur passée** : deux codes « corpus » pris pour une anomalie, alors qu'ils ne portent pas sur le même objet.
- **Question** : l'archive officielle est-elle conforme au mushaf imprimé ?

## B. Graphie arabe et Unicode
- **Observé** : 159 différences de graphie, 1 de codage.
- **Méthode** : lettres simplifiées pour reconnaître, jamais pour afficher (`commun.py`). Programme.
- **Limite** : police ancienne et voyelles permutées. **Erreur passée** : l'ancienne recherche ignorait alif, hamza, wâw, yâ' et voyelles, d'où l'angle mort.
- **Question** : quelles graphies courantes accepter sans signe ?

## C. Lectures coraniques
- **Observé** : 26 documentées, 21 possibles.
- **Méthode** : comparaison à sept textes officiels et au recueil des dix (`variantes.py`). Programme, puis **humain**.
- **Limite** : pas de « voies », pas de lectures hors des dix. **Erreur passée** : prendre Hafs pour la seule forme juste.
- **Questions** : les 47 dossiers de `dossiers-lectures.csv`.

## D. Provenance
- **Observé** : les 74 erreurs sont déjà chez le fournisseur, aucune ne vient de notre importation.
- **Méthode** : retrouver le même passage dans la source téléchargée (`sources.py`). Programme.
- **Limite** : pour 16 passages (Abd ar-Razzaq, ad-Darimi, Ibn Hibban, Ibn Khuzayma, ar-Risala, al-Wasitiyya), la source n'a pas été relue ; aucun n'est classé erreur. **Erreur passée** : notes d'éditeur retirées sans le dire.
- **Question** : quelle édition imprimée a servi ?

## E. Citations dans les ouvrages
- **Observé** : 784 vraies citations, 1 638 fausses pistes.
- **Méthode** : alignement mot à mot, signes de hadith, contexte (`analyse.py`, `classer.py`). Programme et IA.
- **Limite** : environ 1 350 fausses pistes classées par règle. **Erreur passée** : croire que 2 422 passages voulaient dire 2 422 erreurs.
- **Question** : 229 passages pour un relecteur du Coran, 87 pour l'édition imprimée, 186 pour un relecteur des hadiths.

## F. Traduction
- **Observé** : 8 paragraphes d'at-Tabari masqués sans faute de l'ouvrage ; 2 fausses traductions courtes sur 8 passent.
- **Méthode** : repère au lieu d'un texte écrit. Programme ; le sens reste **humain**.
- **Limite** : un programme ne juge pas une traduction. **Erreur passée** : prendre un vers ou un exemple de langue pour un verset.
- **Question** : qui relit le français, l'ourdou, le swahili ?

## G. Logique et sens
- **Observé** : 6 dépendances manquées sur 70 retraits simulés dans de vraies réponses.
- **Méthode** : `coherence.mjs`. Programme ; le jugement des 140 cas est celui d'une IA.
- **Limite** : pas de mot de liaison, pas de détection. **Erreur passée** : retirer un morceau de phrase, et la phrase disait l'inverse (03D).
- **Question** : quelle règle pour un hadith dont le degré vient d'être retiré ?

## H. Contre-audit
- **Observé** : sur un second tirage, les 70 vraies réponses ont démenti le beau résultat du lot fabriqué.
- **Méthode** : lots figés avant, second tirage après chaque correction. Programme.
- **Limite** : même IA des deux côtés. **Erreur passée** : lots trop faciles.
- **Question** : qui écrira un lot indépendant ?

## Ce qui marche sans IA
A, B, D, H et la détection de C, E, G tournent sans aucun appel. F et le classement fin ont besoin d'une lecture. Tests : `tests/coran04.test.mjs`. Exemples : les registres de ce dossier.

## Sources extérieures, jamais ajoutées au dépôt
| Source | SHA-256 |
|---|---|
| quran-data-hafs-3.0.zip (qurancomplex.gov.sa) | `6d4b6b2b6a290bda1d8e3179bc6aab7d49f6faedd3f2d31f7d589d5e6e99f8f4` |
| warsh | `b2436cc201cddd3e456aba708b0a2e5b851ce6c5a3405db932fd07db612f8650` |
| qalun | `e690c51bb522f2eae2eb01bea4e386b9ea247f950ffa6cf59666beba4d5ce23a` |
| duri | `84e5569790f96b05896b8f44ebe8d82d98377a929ac0e87dd8af4dbec52cb0c1` |
| susi | `dd0c0b773c6baf8184c27043002ab8660609bda47dbf9983168741bda6806ef3` |
| shubah | `571095dda511a7de359d782974e7c0f466f66cd455619108c8a1742b2c9493d5` |
| bazzi | `9ccb44b0ff30ccfb5b098c3718ea230453d1f11457808c3ff04395796fdad301` |
| quran.db (Centre Tafsir, CC BY 4.0) | `10e61f615ab5e6a3440e8ecc8ba1dc2273d12cd9048752760fe53a44d191cc27` |
