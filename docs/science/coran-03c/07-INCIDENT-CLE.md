# L'incident de la clé temporaire (03B)

- **Ce qui s'était passé** : une clé d'accès à l'aperçu apparaissait dans un message d'erreur d'un programme d'essai.
- **Révoquée** : revérifié le 01/01/2027 chez Vercel, aucune clé ne restait avant mes essais. Celle de 03C, jamais affichée, a été révoquée le même jour : zéro clé restante, les deux essais refusent l'entrée.
- **Cause corrigée** : `masque.py` et `masque.cjs` effacent toute clé connue, et toute suite qui y ressemble, dans les sorties et les erreurs de la publication et des essais. L'incident a été rejoué avec une clé **fictive** : elle sort masquée (`tests/masque.test.mjs`). La clé n'est plus écrite dans une adresse.
- **Historique public** : toutes les modifications de texte de toutes les branches fouillées (formes connues de clés Vercel, Supabase, GitHub, OpenAI, Anthropic, jetons) : **rien**.
- **Rapports et captures** : rien. Les captures montrent l'app, jamais l'adresse.
- **Fichiers distribués** : seuls les fichiers de la liste de publication partent ; aucun fichier de clé n'y est.
- **Limites** : le masque ne protège que nos programmes. Le journal privé de la conversation de 03B garde l'ancienne clé, sans valeur depuis sa révocation.
