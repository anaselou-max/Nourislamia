# Après une publication

1. `controle.py heberge <adresse>` compare les fichiers servis à la référence. Essayé sans rien changer sur le site actuel le 31/12/2026 : corpus et police conformes ; seules les nouvelles protections y manquent, car elles ne sont pas publiées.
2. Ouvrir une page du Coran, puis la rouvrir hors connexion.

| Endroit | Contrôle |
|---|---|
| Sources et construction | `deployer.py`, avant l'envoi |
| Fichiers servis | `heberge` |
| Serveur | `api/_coran.js` compare les 31 empreintes au démarrage ; sinon aucun verset n'est tenu pour vérifié |
| Navigateur, cache, hors connexion | `coran.js` compare chaque fichier à chaque chargement |

**En cas d'écart** : l'élément exact est nommé ; la copie n'est pas affichée ; prévenir le propriétaire. Revenir à la dernière publication Vercel vérifiée, puis relancer `heberge`. Ne jamais faire reconstituer un texte par une IA.

**Limite** : l'alerte de l'appareil reste sur l'appareil. Aucun envoi automatique au propriétaire n'existe : il demanderait une table ou un service, donc son accord. Le contrôle régulier du site est à lancer à la main.
