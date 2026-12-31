# 11 — Hébergement et coûts

**Aucun service n'a été souscrit.** Tarifs relevés le 30/12/2026 dans les résultats de recherche de pages officielles, sans ouvrir de compte : à revérifier avant tout achat. En dollars, hors taxes, sauf mention.

## Mesuré ici
| | |
|---|---|
| Modèle réduit (`int8`) | 569 Mo sur le disque, 1,1 Go en mémoire |
| Une question transformée en vecteur | 89 ms, un seul cœur |
| Recherche dans l'index de cinq livres | 38 ms ; 130 ms la première fois |
| Index des cinq livres | 11 756 morceaux, environ 12,8 Mo |
| Un passage modifié, recalculé seul | 136 ms |

Avec un plan, une question demande en moyenne **13,5 transformations** (la question, puis 12,5 recherches), donc environ **1,2 s de calcul** ; compter 1,5 s avec le reste.

## Les solutions
| Solution | Mémoire minimale | Démarrage | Simultanéité (estimée) | Coût par mois | Confidentialité | Pour | Contre |
|---|---|---|---|---|---|---|---|
| **Machine locale** | 2 Go | quelques secondes | 2 à 3 questions par seconde sur 4 cœurs | 0 $ | rien ne sort | idéale pour les essais | pas un service en ligne |
| **VPS sans carte graphique** | 2 Go, 4 conseillés | aucun, toujours allumé | 2 à 3 par seconde sur 4 cœurs | 9,99 € ([OVHcloud](https://blog.ovhcloud.com/en/posts/pricing-evolution-of-public-cloud-bare-metal-and-vps-at-ovhcloud/), 4 cœurs, 8 Go) ; 48 $ ([DigitalOcean](https://www.digitalocean.com/pricing/droplets), 4 cœurs, 8 Go) | la question va sur ta machine | prix fixe, simple | à entretenir et à sécuriser ; une panne arrête tout |
| **Serveur à cœurs dédiés** | 4 Go | aucun | comme ci-dessus, plus régulier | 84 $ ([DigitalOcean](https://www.digitalocean.com/pricing/droplets), 4 cœurs, 8 Go) | la question va sur ta machine | temps stable | plus cher |
| **Carte graphique** | 2 Go sur la carte | minutes si éteinte | dizaines par seconde | environ 365 $ allumée sans arrêt (0,50 $/h, [Hugging Face](https://huggingface.co/docs/inference-endpoints/en/pricing)) | un hébergeur de plus | très rapide | inutile avant de très gros volumes |
| **Service d'inférence** (ton modèle, chez eux) | gérée | lente après une pause | se règle | dès 0,032 $ par cœur et par heure, soit 93 $ pour 4 cœurs ([Hugging Face](https://huggingface.co/docs/inference-endpoints/en/pricing)) | la question part chez un tiers | peu d'entretien | **demande ton accord** : nouveau fournisseur |
| **Conteneur à la demande** | 2 Go | lent au premier appel, non mesuré | s'ajoute seul | voir plus bas ([Cloud Run](https://cloud.google.com/run/pricing)) | un hébergeur de plus | on paie l'usage | **demande ton accord** ; premier appel lent |
| **Vercel, l'hébergeur actuel** | 2 Go gratuit, 4 Go payant ([limites](https://vercel.com/docs/functions/limitations)) | lent au premier appel, non mesuré | s'ajoute seul | voir plus bas | aucun acteur nouveau | rien à gérer | 569 Mo dépassent les 250 Mo habituels ; il faut les [grandes fonctions](https://vercel.com/kb/guide/troubleshooting-function-250mb-limit). **Jamais essayé.** |

Stockage de l'index :
- **un fichier à côté du programme** : 12,8 Mo pour cinq livres, gratuit, c'est ce qui est fait ici ;
- **PostgreSQL chez Supabase** : possible, mais [compter 15 $ par mois et plus](https://supabase.com/pricing) pour une base à l'aise ; inutile à cette taille ;
- **calcul préalable** : déjà fait pour les livres. Les questions, elles, changent toujours.

Pour Hetzner, aucune source officielle à jour n'a été trouvée : non comparé.

## Selon le nombre d'utilisateurs
**Hypothèses, pas des mesures** : 4 questions par personne et par mois, 1,5 s de calcul par question, heures chargées dix fois au-dessus de la moyenne, 2 cœurs et 4 Go à la demande.

| Utilisateurs par mois | Questions | Cœurs occupés aux heures chargées | Recherche, Vercel | Recherche, Cloud Run | Plan de l'IA | Réponse entière |
|---|---|---|---|---|---|---|
| 1 000 | 4 000 | 0,02 | 0,28 $ | 0 $ | 41 $ | 880 $ |
| 10 000 | 40 000 | 0,2 | 2,84 $ | 0 $ | 412 $ | 8 800 $ |
| 100 000 | 400 000 | 2,3 | 28 $ | 30 $ | 4 120 $ | 88 000 $ |
| 1 000 000 | 4 000 000 | 23 | 284 $ | 344 $ | 41 200 $ | 880 000 $ |

- Plan : **0,0103 $ mesuré** sur 100 questions. Réponse entière : **0,22 $**, moyenne de quatre essais seulement (phase 3B), plan compris.
- Le prix chez Vercel suppose l'offre Pro, dont l'abonnement n'est pas compté, au [tarif](https://vercel.com/docs/functions/usage-and-pricing) de 0,128 $ par heure de cœur et 0,0106 $ par Go et par heure. L'attente du premier démarrage n'est pas comptée.

**Ce que cela veut dire** : la recherche par le sens coûte presque rien. C'est la réponse de l'IA qui coûte. Au-delà de quelques milliers d'utilisateurs, c'est elle qu'il faut réduire ou financer, pas l'hébergement de BGE-M3.
