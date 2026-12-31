# Récits que l'IA ne reçoit pas

29/12/2026. Compté par programme (`outils/corpus/recits.mjs`), sans relecture humaine. Aucun hadith n'a été ajouté au recueil contrôlé.

## Les 377 entrées du recueil
Recueil contrôlé : 5 798 hadiths. L'IA en utilise 5 421. Les 377 autres sont marqués par `outils/imam/hadiths.py` : leur texte contient un mot d'une liste (peines, combats, autres communautés, ad-Dajjal…). C'est un filtre de prudence sur les mots, pas un jugement sur l'authenticité.

| Recueil | Bukhari | Muslim | Abu Dawud | Tirmidhi | Nasa'i | Ibn Majah |
|---|---|---|---|---|---|---|
| Entrées | 76 | 102 | 36 | 36 | 83 | 44 |

Un mot ne suffit pas à rendre un hadith sensible : la liste écarte sans doute des textes utiles. **À décider par une personne qualifiée**, entrée par entrée ; la V3 ne l'a pas changée.

## Les récits hors du recueil
Le recueil a été bâti pour des paroles du Prophète ﷺ. Les six livres contiennent aussi des récits d'actes, présents dans la bibliothèque mais hors du recueil.

| Nature estimée | Récits non transmis |
|---|---|
| parole du Prophète ﷺ | 15 730 |
| acte | 4 793 |
| mention, sans parole ni acte reconnus | 4 211 |
| Compagnon | 1 417 |
| indéterminé | 1 303 |
| successeur | 353 |
| approbation | 271 |
| description | 141 |

Conséquence relevée en V2 : pour « boire debout », l'IA recevait l'interdiction (Muslim 2026) sans les récits où il a bu debout.

## Ce que fait la V3
- Elle cherche dans 26 563 de ces récits et dit à l'IA qu'un récit proche **existe et n'est pas contrôlé**. Ni son texte ni son numéro ne sont transmis.
- La réponse peut donc dire que le sujet n'est pas complet, au lieu de conclure à tort.
- Quand le même récit est dans le Muwatta', celui-ci est transmis, avec sa nature.

## Pour les ouvrir un jour
Même contrôle que le recueil (degré, savant nommé, texte entier), nature confirmée par une personne, puis accord. Commencer par les 4 793 actes, en priorité ceux de Bukhari et de Muslim.
