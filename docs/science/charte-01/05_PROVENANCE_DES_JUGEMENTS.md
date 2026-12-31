# 05. Indépendance et provenance des jugements

Comptes faits le 31/12/2026 sur les fichiers en ligne, pour les quatre Sunan (19 160 hadiths). « Établi » veut dire : l'attribution au savant est documentée dans nos données, **pas** que son livre a été ouvert.

## Les chiffres

| | Al-Albani | Al-Arna'ut | Zubair Ali Zai | Total |
|---|---:|---:|---:|---:|
| Établis | 17 984 | 5 373 | 0 | **23 357** |
| Probables | 638 | 739 | 13 228 | **14 605** |
| Affichés | 18 622 | 6 112 | 13 228 | **37 962** |

Al-Albani : **77 % des jugements établis**. (Shu‘ayb al-Arna'ut figure pour Abu Dawud et Ibn Majah seulement.)

| Hadiths où al-Albani est établi : 17 984 | |
|---|---:|
| seul | 2 578 |
| avec un autre jugement établi | 5 132 |
| avec un autre, seulement probable | 10 274 |
| **désaccord établi entre deux savants** | **199** |

- Avec réserve : 549 hadiths (561 jugements).
- Sans aucun jugement affiché : 95. Avec des jugements tous probables : 840.
- Avis différents, probables compris : 1 339.

**Repris par plusieurs fournisseurs : zéro mesurable.** Tout vient d'une seule base. **Réellement indépendants : inconnu.** Deux savants d'accord dans nos données peuvent avoir puisé l'un chez l'autre, ou la base peut avoir mal copié. Aucun livre n'a été ouvert.

## Nour dépend-il trop d'al-Albani ? Oui

L'IA peut lire 5 329 hadiths :

- 2 332 d'al-Bukhari et Muslim (44 %), sans jugement ajouté ;
- 2 997 des quatre Sunan (56 %). **Tous, sans exception, sont entrés parce qu'al-Albani les a acceptés.** Pour 1 400 d'entre eux, il est le seul avis affiché. 794 ont aussi un autre avis établi, 803 un autre seulement probable.

Aucun jugement différent n'arrive jusqu'à l'IA. **Elle ne peut donc pas savoir qu'un désaccord existe.**

Ce n'est pas une critique du savant. C'est un défaut de construction : quel que soit le nom, un seul juge ne doit pas ouvrir la porte.

**Effet caché** : les Malikites et Hanafites acceptent des récits que ce critère écarte, comme le mursal (IBS-56). Un seul critère d'entrée pèse donc aussi sur l'équité entre écoles.

## Ce que d'autres savants pourraient apporter

| Savants | Apport possible | Où | Difficulté |
|---|---|---|---|
| al-Bukhari, Muslim | choix dans leur Sahih | nos recueils | hors du Sahih, avis épars |
| at-Tirmidhi | jugement écrit dans son propre livre | son recueil | son vocabulaire a ses sens propres ; éditions différentes |
| Abu Dawud, an-Nasa'i | remarques, silences, défauts signalés | leurs recueils | **un silence n'est pas un « authentique »** |
| Ahmad | défauts, rapporteurs | recueils de ses élèves | transmissions différentes |
| ad-Daraqutni | défauts cachés | ses ouvrages | savoir technique, difficile à résumer |
| Ibn ‘Abd al-Barr | jugements, et point de vue malikite | Tamhid, Istidhkar | droits et volume |
| an-Nawawi, Ibn Hajar, adh-Dhahabi | synthèse, vérification | leurs ouvrages | jugement parfois sur la chaîne seule |
| az-Zayla‘i, al-‘Iraqi | takhrij des hadiths de livres hanafites ; de l'Ihya' | leurs takhrij | rattacher au bon texte |
| as-Sakhawi | formules répandues (manque R07) | al-Maqasid | rattacher à la formule |
| Ahmad Shakir | Tirmidhi en partie, Musnad | éditions modernes | droits ; attributions anciennes chez nous fausses |
| al-Arna'ut et son équipe | éditions récentes | éditions modernes | droits ; travail d'équipe |

*Cette table indique où chercher, d'après des connaissances générales. **Les livres n'ont pas été ouverts** ; chaque ligne est à confirmer. L'encyclopédie hdith.com enregistre des jugements de 444 savants (HDT-2026) : un point de départ pour vérifier à la main, pas une source à copier.*

## Ne pas remplacer un juge par un autre

- Mettre al-Arna'ut à la place d'al-Albani garderait le défaut.
- Un vote le cacherait : deux savants liés compteraient double.
- Exiger deux avis établis ferait chuter les Sunan de 2 997 à 794 hadiths. Trop brutal.

## Architecture de provenance proposée

Une fiche par jugement :

`hadith (texte, pas numéro) → savant → mots exacts → porte sur : chaîne / formulation / hadith → livre, édition, page → fournisseur → vu à l'imprimé : oui / non → réserve → dépend de : autre jugement ou inconnu → version`

Et quatre affichages : **un seul avis documenté · avis concordants, indépendance non prouvée · avis différents · aucun avis établi**.

### Chemin sans créer d'erreurs

1. **Tout de suite, par programme** : dire à l'IA et au lecteur « un seul avis documenté ». Aucun hadith ajouté ni retiré.
2. Donner aussi à l'IA l'existence d'un désaccord, au lieu de cacher le hadith.
3. Lire dans at-Tirmidhi **ses propres jugements**, déjà dans notre texte arabe. Gratuit, mais à faire contrôler sur un échantillon.
4. Faire vérifier un échantillon tiré au hasard à l'imprimé, puis publier le taux d'erreur.
5. Ajouter un savant ancien à la fois, après accord sur les droits.

**Ne pas faire** : importer une grande base de jugements « pour équilibrer ». Nous venons de retirer 20 339 faux noms nés ainsi.
