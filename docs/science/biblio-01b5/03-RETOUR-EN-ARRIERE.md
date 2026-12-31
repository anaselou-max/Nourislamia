# Retour en arrière : vers la version A

| Repère | Valeur |
|---|---|
| Version A, commit de `main` | `7677a7d1e18f13e00d7272bd30c99804adb2f42e` |
| Version A, publication Vercel | `dpl_DzftLSd7gPZDt4TFkFUfN6dcTY6j`, à garder |
| Fichiers de A | 7 263, identiques au commit par empreinte (01B.3) |
| Protections de A | noms douteux masqués à l'affichage, 91 hadiths retirés de l'IA, réserves collées au degré |
| Base, clés, quotas | jamais touchés : rien à défaire |

1. Dans Vercel, projet `nimax`, remettre la publication `dpl_Dzft…` en production. Rien à reconstruire.
2. Vérifier `#livre=ibnmajah/1852` : aucun nom d'al-Albani.
3. Annuler la fusion dans `main` par un nouveau commit (`git revert -m 1 <fusion>`), jamais en réécrivant l'historique.

Ne **pas** revenir à `1174944` : cette version affichait les fausses attributions. Le retour n'a pas été essayé sur le site, car il l'aurait modifié. Avec A, les fichiers bruts contiennent de nouveau les anciens noms, que l'app ne montre pas.
