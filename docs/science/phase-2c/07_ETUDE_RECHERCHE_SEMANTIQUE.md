# 07 — Étude : chercher par le sens

Question : une recherche par le sens, au lieu des mots, trouverait-elle les pages manquées ?
**Aucune dépense, aucun fournisseur activé, aucun service installé, aucun livre envoyé dehors.** Deux petits modèles ouverts ont tourné sur cette machine temporaire, puis ont été laissés de côté.

## Mesuré ici

4 905 passages (Muwatta', Nukhba, Ibn as-Salah, Bidaya). Questions de contrôle : 89 pages attendues, 12 questions hors sujet. Même jeu qu'au document 05.

| Méthode | Rappel@10 | Précision@5 | MRR | Pages gardées | Hors sujet avec résultat | Sans résultat à tort |
|---|---|---|---|---|---|---|
| **V3, par mots (référence)** | 0,665 | 0,408 | 0,705 | 61/89 | 1/12 | 1/32 |
| **Par mots, particules collées séparées (moteur actuel, à peu près)** | 0,704 | 0,420 | 0,737 | 65/89 | 1/12 | 0/32 |
| Sens seul, e5-small, sans seuil | 0,316 | 0,188 | 0,392 | 54/89 | 12/12 | 0/32 |
| Sens seul, e5-small, avec seuil | 0,129 | 0,198 | 0,230 | 16/89 | 1/12 | 11/32 |
| Sens seul, e5-base, sans seuil | 0,376 | 0,169 | 0,430 | 52/89 | 12/12 | 0/32 |
| Sens seul, e5-base, avec seuil | 0,090 | 0,119 | 0,180 | 13/89 | 1/12 | 17/32 |
| Mots + sens (RRF filtré), e5-small | 0,585 | 0,394 | 0,643 | 63/89 | 2/12 | 0/32 |
| Mots + sens (RRF filtré), e5-base | 0,634 | 0,344 | 0,649 | 62/89 | 2/12 | 1/32 |
| Mots + sens (RRF sans filtre), e5-base | 0,671 | 0,300 | 0,663 | 89/89 | 12/12 | 0/32 |
| Particules collées + e5-base (RRF filtré) | 0,673 | 0,380 | 0,672 | 66/89 | 2/12 | 0/32 |

**Lecture.** Aucun mélange filtré ne fait mieux que les mots : moins de pages justes parmi les dix premières, bonne page placée moins haut, plus de hors sujet. Sans filtre, tout passe, même le hors sujet. Ajouté aux particules collées, le sens fait baisser le rappel (0,673 au lieu de 0,704).

Le défaut principal : le score d'une question hors sujet (jusqu'à 0,86) dépasse souvent celui d'une vraie question (à partir de 0,80). **On ne peut donc pas savoir quand se taire**, ce qui est essentiel ici.

Sur les 45 questions du document 06 : 8 par mots, 4 et 5 par le sens, 11 en réunissant les deux. Darija et lettres latines : 0 ou 1 sur 6. Fautes, questions longues, questions doubles : 0.

Temps : 4,5 et 10,2 millièmes de seconde par question. Fichiers : 118 et 279 Mo, trop lourds pour la fonction actuelle sans travail d'hébergement *(estimé)*.

**Conclusion : ne pas adopter ces petits modèles.** Cela ne dit rien des plus grands, non essayés.

## Les pistes, une par une

| Piste | Arabe classique | Français → arabe | Darija → arabe | Mauvais rapprochements | Confidentialité | Coût | Place et vitesse | Avis |
|---|---|---|---|---|---|---|---|---|
| BM25 mieux réglé | bon si le mot est le même | dépend du lexique ou de l'IA | idem | rares | tout reste chez nous | 0 | déjà en place | **continuer** |
| Analyse des mots arabes (racines, particules) | mesuré : utile | non | non | une racine peut réunir des sens éloignés | chez nous | 0 | léger | **continuer, liste relue** |
| Hybride mots + sens | mesuré : moins bon que les mots seuls | faible | nul | plus nombreux | selon le modèle | selon le modèle | — | plus tard |
| Sens, petits modèles multilingues | mesuré : insuffisant | faible | nul | seuil impossible | chez nous | 0 | 118 à 279 Mo | **non** |
| Grands modèles ouverts : bge-m3, Qwen3-Embedding-0.6B, arctic-embed-l-v2.0 | non vérifié ; annoncés meilleurs en arabe [1] | non vérifié | non vérifié | non vérifié | chez nous si hébergés | un serveur | environ 600 M de paramètres | à essayer sur machine de test |
| Modèles spécialisés arabe : GATE-AraBert-v1 (Apache), Swan (inaccessible) | annoncés bons [2] | GATE : non vérifié | Swan : dialectes annoncés | non vérifié | chez nous | un serveur | 135 M pour GATE | à essayer |
| pgvector (Supabase) | c'est un rangement, pas un modèle | — | — | — | chez Supabase, déjà utilisé | compris dans l'offre, à vérifier | index HNSW, fusion RRF décrite [3] | utile seulement si un modèle est retenu |
| Voyage AI | non vérifié ici | non vérifié | non vérifié | non vérifié | **les questions et les livres partent chez un nouveau fournisseur** | 0,02 à 0,12 $ par million de jetons, 200 M offerts [4] | rien à héberger | **pas sans ton accord** |
| jina-embeddings-v3 | non vérifié | — | — | — | — | licence non commerciale | — | **exclu** |
| Reclasser les résultats : bge-reranker-v2-m3 (Apache), Voyage rerank-3 | non vérifié | non vérifié | non vérifié | c'est son but : les réduire | ouvert : chez nous ; Voyage : dehors | ouvert : un serveur ; Voyage : 0,05 $ par million [4] | 568 M de paramètres | **meilleure piste après les mots** |
| Fusion par rang (RRF) | mesurée | — | — | sans seuil, laisse tout entrer | chez nous | 0 | immédiat | seulement avec un filtre |

Aucun test public propre au fiqh ou au hadith classique n'a été trouvé. Les tests cités portent surtout sur l'arabe moderne. Un article traite le Coran et le hadith [5], un autre l'écart entre darija et arabe standard [6]. *(Résumés lus, articles non lus en entier.)*

## Protocole pour décider sans se tromper

1. **Questions** : 60 au moins, écrites par quelqu'un qui n'a pas vu le moteur : 20 en français, 15 en arabe classique, 10 en darija, 5 avec fautes, 10 hors sujet. Deux personnes désignent les pages justes ; leurs désaccords sont gardés.
2. **Séparation** : la moitié pour régler, l'autre fermée jusqu'à la fin.
3. **Candidats** : V3 actuelle, bge-m3, GATE-AraBert, chacun avec et sans bge-reranker. Rien d'autre.
4. **Où** : machine de test, livres « oui » seulement. Aucun envoi à un fournisseur.
5. **Règle d'adoption, fixée d'avance** : au moins +0,10 en rappel@10 ; précision@5 pas plus basse ; au plus 1 hors sujet sur 10 avec un résultat ; moins de 0,5 seconde ; aucune baisse en arabe classique. Un seul critère manqué : on n'adopte pas.
6. **Ensuite seulement** : un petit essai avec la vraie IA, avec ton accord, pour voir si les réponses s'améliorent.

*Estimé :* 0 $ pour les étapes 1 à 5 sur une machine comme celle-ci.

## Sources

[1] https://www.arxiv.org/pdf/2506.06339 · [2] https://arxiv.org/html/2411.01192v3 · [3] https://supabase.com/docs/guides/ai/hybrid-search · [4] https://docs.voyageai.com/docs/pricing · [5] https://arxiv.org/pdf/2603.23972 · [6] https://www.preprints.org/manuscript/202610.2180 · aussi : https://aclanthology.org/2025.abjadnlp-1.16.pdf
Tailles et licences des modèles : fiches Hugging Face, lues le 30/12/2026.
