# Surveillance

`outils/coran-protection/surveiller.py`, un seul fichier, aucune installation. Il lit, ne corrige rien, n'envoie rien.
`python3 -I surveiller.py https://adresse --protections code.json`

Il contrôle 31 fichiers, 114 sourates, 6 236 versets, 3 polices, les protections servies par le site et sa propre liste d'empreintes. Les fonctions du serveur ne se voient pas de dehors.

| État | Quand | Conduite |
|---|---|---|
| Altération démontrée | trois lectures séparées rendent les mêmes octets différents | alerte immédiate, suspendre les publications |
| Protection absente ou changée | texte intact, programme différent | vérifier si c'était voulu |
| Fichier inaccessible | 404, 503 qui dure | relancer |
| Réseau | pas de réponse | relancer, ne rien conclure |
| Configuration | accès demandé, détour, page à la place du fichier | revoir les réglages |
| Référence invalide | les empreintes du programme ont changé | reprendre l'original |
| Vérification impossible | lectures qui se contredisent | relancer |

Un contrôle indisponible n'est jamais annoncé « conforme », ni « altéré ».

**Simulation** : `tests/coran-hostile/alerte.py`, 16 cas sur 16, sur un site local. Aucun message envoyé.
**Vrai site, lu le 01/01/2027** : texte et polices intacts ; protections absentes, puisqu'elles ne sont pas publiées.

## Solutions gratuites
| | Indépendance | Limite |
|---|---|---|
| **Second compte GitHub, tâche programmée** (conseillé) | bonne | prévient par email en cas d'échec ; s'arrête après 60 jours sans activité ; peut avoir du retard |
| Ordinateur Windows du propriétaire | très bonne | seulement quand il est allumé |
| Tâche programmée dans Claude | faible | mêmes accès que les agents |
| Service qui surveille une adresse | moyenne | dit si le site répond, pas si le texte est juste |

Modèle **non activé**, pour le second compte (deux fois par jour) :
```
name: coran
on: { schedule: [{ cron: '23 5,17 * * *' }], workflow_dispatch: {} }
permissions: {}
jobs: { coran: { runs-on: ubuntu-latest, permissions: { contents: read }, steps: [{ uses: actions/checkout@v4 }, { run: python3 -I surveiller.py https://nimax-eight.vercel.app --protections code.json }] } }
```
Après chaque publication, le même programme se lance à la main. Sources : [tâches programmées](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), [notifications](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs). La gratuité des tâches pour un dépôt public n'a pas pu être relue aujourd'hui.
