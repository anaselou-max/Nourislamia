# 09 — Contrôle des attributions

`api/_attributions.js`, relié seulement au prototype du Conseil, où il sert d'indice à contrôler. Il n'est pas relié aux réponses.

## Ce qu'il distingue
| Rôle | Exemple de confusion évitée |
|---|---|
| Auteur réel d'un avis | Ibn Rushd rapporte Malik : l'avis est de Malik |
| Rapporteur | celui qui transmet n'est pas celui qui juge |
| Auteur du livre, auteur du commentaire | le commentaire n'est pas le texte commenté |
| Spécialiste qui juge un hadith | son jugement n'est pas celui du recueil |
| Imam et école | « Ahmad a dit » n'est pas « l'école hanbalite dit » |
| Texte original et traduction | une traduction n'est pas une citation de l'auteur |
| Parole et acte | « il a fait » n'est pas « il a ordonné » |

Deux règles fermes :
- **citer n'est pas approuver** : une citation ne donne jamais son avis au rapporteur ;
- **une ressemblance trouvée par BGE-M3 n'est jamais une relation validée** : `relier` la garde comme piste, sans plus.

## Essayé sur de vrais passages
Lecture par l'IA qui a écrit le programme, pas par une personne qualifiée.

| | Avis relevés | Lus | Attributions fausses |
|---|---|---|---|
| Première version | 448 | 40 | environ 5 |
| Après correction, **autre échantillon** | 433 (sur 222 passages) | 40 | environ 2 |

Fautes corrigées : Anas ibn Malik pris pour l'imam Malik, « rapporté par Malik » lu comme un avis, chaînes de transmission lues comme des avis, avis d'une école donné à l'école voisine dans la même phrase.

**Fautes restantes** : Ibn Wahb, « un des compagnons de Malik », lu comme l'avis de l'école malikite ; un rapporteur nommé Ibn Abi Malik, douteux.

## Limites
- Environ une attribution fausse sur vingt : **trop pour afficher un avis au lecteur sans relecture.** L'échantillon est petit ; la vraie part peut être nettement différente.
- Il ne connaît que les grandes écoles et la tournure habituelle des livres de droit comparé.
- Un avis qu'il ne voit pas n'est pas signalé : 433 est ce qu'il a trouvé, pas ce qui existe.
