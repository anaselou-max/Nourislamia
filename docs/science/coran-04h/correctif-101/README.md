# Le correctif 101, seul

**Ce qu'il fait** : les 101 citations à copie fautive connues ne partent plus à l'IA, dans toutes les demandes (question, recherche, traduction, prêche, explication). À la place, l'IA reçoit le numéro du verset officiel quand il est certain. Dans une traduction, le lecteur voit « … » et le lien du verset. Une ancienne traduction touchée n'est plus relue ; elle n'est pas effacée.

**Ce qu'il ne fait pas** : il ne change aucun livre, aucun verset, aucune réponse ordinaire. Il ne contient rien de l'hybride ni de 04G.

**Taille** : deux fichiers ajoutés (`api/_copies.js`, `api/_copies-liste.js`), neuf lignes ajoutées et cinq retirées dans trois fichiers. À poser sur la version en ligne `acbadc6` : `git apply correctif-101.patch`, puis `sha256sum -c empreintes.sha256`.

| Essai | Résultat |
|---|---|
| Les 101 dans leur livre, puis dans la demande envoyée | 101 arrêtées |
| 6 236 versets, recueil de hadiths | passent à la lettre près |
| « Traduire ce passage », tous les lots de tous les livres | tous les lots touchés (97 au plus) comparés ; 10 420 lots sains comparés (sur environ 71 000) : **aucune différence** |
| Tous les tests | 311 sur 311 |
| Examen 04G | 466, comme en ligne : il ne corrige que ces 101, par choix |

**Empreinte** : `b5fe0385…` (celle de `empreintes.sha256`). Les protections déjà scellées ne changent pas.

**Limites** : une faute coupée entre deux messages n'est pas vue ; une traduction gardée par le téléphone peut rester un jour ; les 155 autres ne sont pas protégées ; le livre en arabe ne montre pas d'avis (04E le faisait). **Non publié : il attend ton accord.**
