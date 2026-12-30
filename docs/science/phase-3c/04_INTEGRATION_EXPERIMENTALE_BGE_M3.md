# 04 — Intégration expérimentale de BGE-M3

**Intégré comme module à part, éteint, ignoré en production.** Tout tourne sur la machine : aucun texte, aucune question n'est envoyé à un fournisseur de vecteurs. La base Supabase n'a pas été touchée.

## Identité contrôlée
| | |
|---|---|
| Modèle | [BAAI/bge-m3](https://huggingface.co/BAAI/bge-m3), version `5617a9f61b028005a4858fdac845db406aefb181` |
| Licence | MIT |
| Copie employée | [Xenova/bge-m3](https://huggingface.co/Xenova/bge-m3), version `4de13258303883538bd53b696b452bf8099f0858`, MIT, réduite en `int8`, 569 Mo |
| Vecteur | 1 024 nombres, gardés sur un octet chacun |

La copie employée est faite par un tiers à partir du modèle officiel, et réduite. @@FP@@

## Ce que fait le module (`api/_sens.js`)
| Demandé | Fait |
|---|---|
| Indexer les ouvrages | `outils/recherche/indexer-sens.mjs`, un fichier par livre |
| Garder les identifiants | le repère du livre reste le même : `malik/448` |
| Contrôler la version | un index fait avec un autre modèle ou d'autres réglages est refusé |
| Réindexer une partie | seul un passage modifié est recalculé : 136 ms pour un |
| Exclure un ouvrage | `NOUR_SENS_EXCLURE` ; le registre des droits est aussi respecté |
| Désactiver tout de suite | retirer `NOUR_SENS` : la recherche par mots continue seule |
| Panne | dite dans le dossier, jamais cachée |

Le service du modèle n'accepte que l'adresse `127.0.0.1`.

## Indexé
Cinq livres, 11 141 passages, **11 756 morceaux**, environ 12,8 Mo : al-Muwatta', Nukhba, Ibn as-Salah, Bidayat al-Mujtahid, at-Tafsir al-Muyassar. @@UMM4@@ Al-Mabsut et al-Mughni ne sont **pas** indexés par le sens : plus d'une heure de calcul ici, pour un gain que le document 03 ne montre pas.

## Limites
- Le modèle ne sait pas se taire : il rend toujours les passages les moins éloignés.
- 1,1 Go en mémoire. Chez Vercel, faisable sur le papier, **jamais essayé** (document 11).
- Un score de ressemblance n'est jamais une preuve religieuse. Il sert à proposer un passage, puis le contrôle du document 06 décide.
