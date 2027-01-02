# Publier ou non

## La version minimale (sur cette branche)
Différence avec 04F (`711770af…`) : 14 citations de plus ; fautes coupées entre lignes, paragraphes, parties de prêche et messages ; treize empreintes resserrées ; clé des anciennes traductions ; question du PDF. Empreinte candidate : `c675de14cb16ba787f2cb5b80a0d19f364065833a1ac9284cc1019ea62487d94`. Corpus : inchangé, `25deb086…`.

Voir la différence : `git diff a561b66 -- '*.js' api`.

**Conseil : la publier**, car elle retire des envois fautifs qui ont lieu en ligne aujourd'hui, sans rien changer à 7 529 textes ordinaires. Elle ne rend pas « Traduire ce passage » sûr pour toutes les fautes.

**Son prix** : dans une réponse, deux lignes partent au lieu d'une quand une faute est à cheval. Trois réponses pièges sur 140 en deviennent trompeuses.

## La version expérimentale (`experimental/experimental.patch`, non appliquée)
Elle ne donne un numéro que s'il est certain et garde en arabe une citation altérée. **Ne pas la publier** :
- 93 lots de vraies traductions changés sur 200, 722 numéros ramenés à 530, dont des numéros justes ;
- des listes de noms de prophètes ou de noms d'Allah retirées à tort ;
- un mauvais numéro encore possible (un mot de 22:37 donné pour 2:124) ;
- cinq à six fois plus lente sur un très long texte.

Le fichier s'applique sur la version minimale.

## Ce qui reste après publication
1. 155 fautes démontrées non protégées (`passages-281.csv`), et les fautes inconnues.
2. Le sens après un retrait. Trois voies, à décider : une consigne à l'IA (gratuite, sans garantie) ; retirer jusqu'au titre suivant (environ deux fois plus de lignes perdues) ; refaire la réponse (un appel payant de plus).
3. Des invocations et des hadiths retirés à tort, comme aujourd'hui.
4. Un numéro imposé à une phrase commune à plusieurs versets dans « Traduire ce passage », comme aujourd'hui.

## Décisions attendues
1. Accepter ou non l'empreinte candidate. La publication suit alors `docs/science/coran-04f/04-PUBLIER-ET-REVENIR.md`, avec le dossier `coran-04g/reference`.
2. Ajouter ou non les 155 au registre.
3. Autoriser ou non l'essai réel, plafonné à 3 $.
