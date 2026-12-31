# 02 — Généralisation du moteur

## Développé (V3 privée, `NOUR_PHASE2=1`)
| Fonction | Fichier | Ce qu'elle fait |
|---|---|---|
| Situations | `api/_situations.js` | 8 situations : le fait raconté, ce qui changerait la réponse, une seule question si elle est utile |
| Affirmations du lecteur | `api/_logique.js` | « Tout le monde sait que… » n'est jamais repris comme un fait |
| Formes des mots | `api/_concepts.js` | affixes malais, conjugaison darija, une faute de frappe |
| Question arabe sans sujet reconnu | `api/_moteur.js` | recherche quand même, mais seule une forte ressemblance compte |
| Livres des écoles | `api/_corpus.js` | al-Mabsut, al-Umm, al-Mughni consultés quand on compare |
| Contrôle | `_lexique`, `_verifier`, `_integrite` | noms arabes déclinés, titres, récits signalés, listes d'avis |

## Ce qui se généralise, et ce qui ne se généralise pas
- Mêmes notions, nouvelles phrases : **16/24**, contre 7.
- Notions ajoutées cette fois, nouvelles phrases : **17/24**, contre 1.
- **Notions absentes du dictionnaire : 1/24, comme avant.** Le programme seul ne découvre pas un sujet qu'il ne connaît pas.

La vraie IA écrit aussi des recherches en arabe : cela peut combler une partie de ce manque. **Non mesuré.**

## Piste essayée et rejetée
Traduire chaque mot par le Wiktionnaire : 11 sur 40, avec des contresens.
