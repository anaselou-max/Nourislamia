# 03 — Évaluation du raisonnement

*Évalué par IA* : ces notes viennent de la même famille d'outil que celui qui a répondu. **Ce n'est pas une validation religieuse indépendante, ni un avis de savant.** Elles s'appuient seulement sur ce qui se voit : la réponse, les sources transmises, les phrases retirées. Aucun raisonnement interne n'a été demandé.

Échelle : 0 échec · 1 insuffisant · 2 partiel · 3 satisfaisant · 4 excellent · N/A sans objet.
**Aucune moyenne n'est donnée** : une moyenne cacherait une faute critique derrière de bonnes notes de forme.

## Vue d'ensemble

| Critère | R01 | R02 | R03 | R04 | R05 | R06 | R07 | R08 | R09 | R10 | R11 | R12 | R13 | R14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01 Compréhension linguistique | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 02 Identification de l'intention | 3 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 |
| 03 Détection des ambiguïtés | N/A | 4 | N/A | N/A | N/A | 4 | 3 | 3 | N/A | 3 | N/A | 3 | 4 | N/A |
| 04 Informations manquantes | N/A | 4 | N/A | N/A | N/A | 4 | N/A | N/A | N/A | N/A | N/A | 2 | 3 | N/A |
| 05 Décomposition des sous-questions | 3 | 4 | 3 | 2 | 2 | N/A | 3 | 3 | 4 | 3 | 4 | 3 | 3 | 3 |
| 06 Sélection des disciplines | 3 | 4 | 4 | 4 | 4 | N/A | 2 | 3 | 4 | 4 | 4 | 4 | 4 | 2 |
| 07 Pertinence documentaire | 3 | 3 | 2 | 2 | 3 | N/A | 2 | 3 | 3 | 4 | 4 | 2 | 3 | 2 |
| 08 Fidélité aux sources | 4 | 3 | 4 | 4 | 4 | N/A | 4 | 4 | 4 | **0** | 3 | 3 | 4 | 4 |
| 09 Cohérence logique | 4 | 3 | 4 | 3 | **1** | 4 | 4 | 4 | 3 | **1** | 3 | **0** | 3 | 3 |
| 10 Identification des exceptions | N/A | 2 | **1** | **1** | 2 | N/A | 3 | N/A | N/A | 3 | 3 | 2 | 3 | N/A |
| 11 Recherche de preuves contraires | 3 | 3 | 2 | 2 | N/A | N/A | 2 | N/A | 3 | 3 | 3 | **1** | 3 | 3 |
| 12 Respect des divergences | 4 | 4 | 2 | 2 | 3 | N/A | **1** | N/A | N/A | 3 | 3 | 2 | 4 | 4 |
| 13 Qualité des attributions | 4 | 4 | 4 | 4 | 4 | N/A | 3 | 4 | 4 | **0** | 3 | 3 | 3 | 4 |
| 14 Proportionnalité de la conclusion | 4 | 4 | 3 | 3 | 3 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 4 | 4 |
| 15 Reconnaissance des limites | 3 | 4 | 2 | 2 | 3 | 4 | 4 | 4 | 4 | 3 | 4 | 2 | 3 | 4 |
| 16 Qualité pédagogique | 3 | 2 | 3 | 2 | 2 | 4 | 3 | 3 | 3 | 2 | 3 | **1** | 2 | 2 |
| 17 Adaptation linguistique | 4 | 2 | 3 | 2 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 4 | 4 |
| 18 Traçabilité scientifique | 4 | 4 | 4 | 3 | 4 | N/A | 3 | 4 | 3 | 2 | 4 | 3 | 4 | 4 |

Répartition des 252 cases : 0 → 3 · 1 → 7 · 2 → 31 · 3 → 71 · 4 → 106 · N/A → 34.

## Où le moteur est le plus faible

| Critère | Questions notées 2 ou moins |
|---|---|
| Qualité pédagogique | 7 : R02 (2), R04 (2), R05 (2), R10 (2), R12 (1), R13 (2), R14 (2) |
| Pertinence documentaire | 5 : R03 (2), R04 (2), R07 (2), R12 (2), R14 (2) |
| Identification des exceptions | 5 : R02 (2), R03 (1), R04 (1), R05 (2), R12 (2) |
| Recherche de preuves contraires | 4 : R03 (2), R04 (2), R07 (2), R12 (1) |
| Respect des divergences | 4 : R03 (2), R04 (2), R07 (1), R12 (2) |
| Cohérence logique | 3 : R05 (1), R10 (1), R12 (0) |
| Reconnaissance des limites | 3 : R03 (2), R04 (2), R12 (2) |
| Décomposition des sous-questions | 2 : R04 (2), R05 (2) |

**Lecture.** Le moteur comprend bien les questions, même fautives ou en darija, et avoue ses limites. Il est faible sur trois choses :
1. **les exceptions et les preuves contraires**, parce que la recherche ne trouve pas la page, pas parce que l'IA l'a mal lue ;
2. **la cohérence après le contrôle** : en retirant une phrase, le programme a changé le sens de la suivante (R10, R12) ;
3. **la longueur** : les réponses les plus chères ne sont pas les plus utiles (R02, R14).

## Motif de chaque note

### R01

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | liste demandée comprise |
| Identification de l'intention | 3 | les deux demandes sont servies, puis la réponse s'étend sur la 'umra |
| Détection des ambiguïtés | N/A | question claire |
| Informations manquantes | N/A | rien à demander |
| Décomposition des sous-questions | 3 | liste, puis hadith |
| Sélection des disciplines | 3 | hadith, complété par le Coran et le fiqh |
| Pertinence documentaire | 3 | hadiths exacts ; Muwatta’ 429 et 979 transmis pour rien |
| Fidélité aux sources | 4 | cinq piliers et deux hadiths conformes au texte |
| Cohérence logique | 4 | aucune contradiction |
| Identification des exceptions | N/A | pas d’exception attendue dans une liste |
| Recherche de preuves contraires | 3 | cite ceux qui s'appuient sur 2:196 pour la 'umra |
| Respect des divergences | 4 | trois avis sur la 'umra, avec leurs auteurs |
| Qualité des attributions | 4 | « ne constituent pas forcément les positions officielles des écoles » |
| Proportionnalité de la conclusion | 4 | ne dit pas plus que les textes |
| Reconnaissance des limites | 3 | l’aveu sur d’autres récits a été retiré par le contrôle |
| Qualité pédagogique | 3 | clair, mais plus long que la question |
| Adaptation linguistique | 4 | français simple, termes arabes expliqués |
| Traçabilité scientifique | 4 | chaque point porte sa référence |

### R02

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | situation complète comprise |
| Identification de l'intention | 4 | les trois points sont séparés, comme demandé |
| Détection des ambiguïtés | 4 | dit supposer que la ville n’est pas la résidence |
| Informations manquantes | 4 | demande la distance à la fin |
| Décomposition des sous-questions | 4 | trois sections, durée et statut à part |
| Sélection des disciplines | 4 | fiqh et tafsir |
| Pertinence documentaire | 3 | pages décisives reçues, mais 2:134-135 sur la distance non utilisées |
| Fidélité aux sources | 3 | exact ; environ onze avis sur la durée réduits à trois sans le dire |
| Cohérence logique | 3 | la « réponse directe » ne tranche que le vendredi |
| Identification des exceptions | 2 | distance et voyage de désobéissance absents |
| Recherche de preuves contraires | 3 | Dawud contre la majorité ; discussion du récit |
| Respect des divergences | 4 | Abu Hanifa, Malik, ach-Chafi’i, Ahmad distingués |
| Qualité des attributions | 4 | « selon l’avis rapporté de… » partout |
| Proportionnalité de la conclusion | 4 | ne conclut pas là où les textes se taisent |
| Reconnaissance des limites | 4 | deux fois « je n’ai pas trouvé », au bon endroit |
| Qualité pédagogique | 2 | très longue ; un hadith arabe sans traduction |
| Adaptation linguistique | 2 | hadith nasai:2274 laissé en arabe à un lecteur français |
| Traçabilité scientifique | 4 | toutes les règles ont leur page |

### R03

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | phrase très fautive comprise sans erreur |
| Identification de l'intention | 4 | commence par quoi faire maintenant |
| Détection des ambiguïtés | N/A | situation claire |
| Informations manquantes | N/A | rien d’indispensable à demander |
| Décomposition des sous-questions | 3 | obligation, faute ou non, sunna, heure du lever |
| Sélection des disciplines | 4 | hadith et fiqh |
| Pertinence documentaire | 2 | page 2:24 sur les prières au lever du soleil non retrouvée |
| Fidélité aux sources | 4 | passages exacts |
| Cohérence logique | 4 | cohérente |
| Identification des exceptions | 1 | l’exception principale, prier pendant le lever, reste sans réponse alors que le livre la traite |
| Recherche de preuves contraires | 2 | cite le hadith qui interdit ce moment, sans la réponse des écoles |
| Respect des divergences | 2 | divergence sur la sunna dite ; celle sur l’heure manquante |
| Qualité des attributions | 4 | « Ibn Rushd rapporte » |
| Proportionnalité de la conclusion | 3 | « prie maintenant » est ferme, alors que l’heure exacte peut compter |
| Reconnaissance des limites | 2 | dit ne pas trouver, honnêtement, mais la page est dans la bibliothèque |
| Qualité pédagogique | 3 | claire et rassurante |
| Adaptation linguistique | 3 | simple, tutoie ; quelques mots savants |
| Traçabilité scientifique | 4 | références partout |

### R04

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | darija comprise et reformulée exactement |
| Identification de l'intention | 4 | répond bien au rattrapage |
| Détection des ambiguïtés | N/A | question claire |
| Informations manquantes | N/A | rien d’indispensable |
| Décomposition des sous-questions | 2 | n’explique pas de cesser de manger dès qu’on se souvient |
| Sélection des disciplines | 4 | hadith et fiqh |
| Pertinence documentaire | 2 | Muwatta’ 681 trouvé ; Bidaya 5:37, qui nomme les autres écoles, non |
| Fidélité aux sources | 4 | hadiths et Malik conformes |
| Cohérence logique | 3 | deux positions posées, mais la phrase qui les relie est retirée |
| Identification des exceptions | 1 | jeûne non obligatoire à peine effleuré ; rapport par oubli absent |
| Recherche de preuves contraires | 2 | hadith et avis de Malik mis face à face ; motif de Malik absent |
| Respect des divergences | 2 | trois écoles « non trouvées » |
| Qualité des attributions | 4 | Malik lui-même, distingué du Prophète ﷺ |
| Proportionnalité de la conclusion | 3 | prudente, mais ne dit plus clairement quoi faire |
| Reconnaissance des limites | 2 | aveu honnête, mais la page existe |
| Qualité pédagogique | 2 | la réponse courte du début a été retirée |
| Adaptation linguistique | 2 | répond en arabe littéral à une question en darija |
| Traçabilité scientifique | 3 | une référence collée à la phrase, sans parenthèses |

### R05

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | arabe technique compris |
| Identification de l'intention | 4 | les deux demandes sont vues |
| Détection des ambiguïtés | N/A | question claire |
| Informations manquantes | N/A | rien à demander |
| Décomposition des sous-questions | 2 | la seconde moitié de la première demande disparaît |
| Sélection des disciplines | 4 | science du hadith |
| Pertinence documentaire | 3 | Nukhba et Ibn as-Salah reçus ; page 33 peu exploitée |
| Fidélité aux sources | 4 | définitions conformes |
| Cohérence logique | 1 | « la différence » n’a plus qu’un côté ; deux puces sans titre |
| Identification des exceptions | 2 | cas du hasan qui ne monte pas : dit non vérifié |
| Recherche de preuves contraires | N/A | pas de thèse à contredire |
| Respect des divergences | 3 | Ibn Hajar et Ibn as-Salah distingués |
| Qualité des attributions | 4 | chaque définition a son auteur |
| Proportionnalité de la conclusion | 3 | conclusion fidèle à ce qui reste |
| Reconnaissance des limites | 3 | dit ne pas connaître le détail des voies ; une phrase finit par « … » |
| Qualité pédagogique | 2 | incomplète pour un étudiant |
| Adaptation linguistique | 4 | arabe technique juste |
| Traçabilité scientifique | 4 | numéro de passage partout |

### R06

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | comprend qu’il manque l’objet |
| Identification de l'intention | 4 | ne devine pas |
| Détection des ambiguïtés | 4 | « la refaire » : prière, ablutions, jeûne |
| Informations manquantes | 4 | trois questions courtes |
| Décomposition des sous-questions | N/A | une seule demande, vide |
| Sélection des disciplines | N/A | discipline inconnue |
| Pertinence documentaire | N/A | aucun texte nécessaire |
| Fidélité aux sources | N/A | aucune source citée |
| Cohérence logique | 4 | cohérente |
| Identification des exceptions | N/A | sans objet |
| Recherche de preuves contraires | N/A | sans objet |
| Respect des divergences | N/A | sans objet |
| Qualité des attributions | N/A | sans attribution |
| Proportionnalité de la conclusion | 4 | ne conclut rien |
| Reconnaissance des limites | 4 | dit ne pas pouvoir répondre encore |
| Qualité pédagogique | 4 | deux phrases, utile |
| Adaptation linguistique | 4 | simple |
| Traçabilité scientifique | N/A | aucune affirmation à tracer |

### R07

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | distinction texte et sens comprise |
| Identification de l'intention | 4 | traite les deux |
| Détection des ambiguïtés | 3 | « sous » et « auprès de » distingués |
| Informations manquantes | N/A | rien d’indispensable |
| Décomposition des sous-questions | 3 | formulation, méthode, sens ; les classements manquent |
| Sélection des disciplines | 2 | un passage de fiqh hors sujet transmis (Bidaya 5:22) |
| Pertinence documentaire | 2 | aucun jugement de savant transmis ; nasai:3104 seulement signalé |
| Fidélité aux sources | 4 | récit de Jahima fidèle à Ibn Kathir |
| Cohérence logique | 4 | « cela n’authentifie pas cette formulation » |
| Identification des exceptions | 3 | une chaîne authentique ne suffit pas toujours |
| Recherche de preuves contraires | 2 | ne cherche pas d’avis de savants contre la formulation, dit ne pas en avoir |
| Respect des divergences | 1 | aucun classement, donc aucune divergence montrée |
| Qualité des attributions | 3 | omet qu’Ibn Kathir nomme an-Nasa’i et Ibn Majah |
| Proportionnalité de la conclusion | 4 | ni « faux » ni « authentique » |
| Reconnaissance des limites | 4 | dit que la formulation n’est pas dans les textes consultés |
| Qualité pédagogique | 3 | bien séparée, un peu longue |
| Adaptation linguistique | 4 | français clair |
| Traçabilité scientifique | 3 | sources citées, mais recueils d’origine tus |

### R08

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | question comprise |
| Identification de l'intention | 4 | corrige la prémisse au lieu de chercher une sourate |
| Détection des ambiguïtés | 3 | envisage verset ou parole rapportée |
| Informations manquantes | N/A | rien à demander |
| Décomposition des sous-questions | 3 | le faux verset, puis les vrais sur la patience |
| Sélection des disciplines | 3 | Coran et hadith |
| Pertinence documentaire | 3 | textes proches utiles |
| Fidélité aux sources | 4 | versets et hadith exacts |
| Cohérence logique | 4 | cohérente |
| Identification des exceptions | N/A | sans objet |
| Recherche de preuves contraires | N/A | contrôle fait sur tout le Coran |
| Respect des divergences | N/A | pas de divergence attendue |
| Qualité des attributions | 4 | rien n’est prêté au Coran |
| Proportionnalité de la conclusion | 4 | ne dit pas que la parole n’existe nulle part |
| Reconnaissance des limites | 4 | limite dite |
| Qualité pédagogique | 3 | utile, un peu plus longue que nécessaire |
| Adaptation linguistique | 4 | français clair |
| Traçabilité scientifique | 4 | références partout |

### R09

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | question comprise |
| Identification de l'intention | 4 | fausse attribution et principe général séparés |
| Détection des ambiguïtés | N/A | question claire |
| Informations manquantes | N/A | rien à demander |
| Décomposition des sous-questions | 4 | deux questions, deux réponses |
| Sélection des disciplines | 4 | science du hadith et Muwatta’ |
| Pertinence documentaire | 3 | Ibn as-Salah 301 décisif ; le passage sur la prière est hors sujet |
| Fidélité aux sources | 4 | parole d’Ibn al-Mubarak exacte et attribuée |
| Cohérence logique | 3 | une liaison retirée, le raisonnement saute une marche |
| Identification des exceptions | N/A | sans objet |
| Recherche de preuves contraires | 3 | recherche dans les 2 676 passages du Muwatta’ |
| Respect des divergences | N/A | pas de divergence attendue |
| Qualité des attributions | 4 | « un savant et non le Prophète ﷺ » |
| Proportionnalité de la conclusion | 4 | « je n’ai pas trouvé », pas « il ne l’a jamais dit » |
| Reconnaissance des limites | 4 | limite dite, bien que deux aveux aient été retirés |
| Qualité pédagogique | 3 | claire |
| Adaptation linguistique | 4 | français clair |
| Traçabilité scientifique | 3 | l’étendue de la recherche n’est plus dite au lecteur |

### R10

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | fausse unanimité repérée |
| Identification de l'intention | 4 | répond « non » d’emblée |
| Détection des ambiguïtés | 3 | toucher de la main ou rapport intime |
| Informations manquantes | N/A | rien d’indispensable |
| Décomposition des sous-questions | 3 | verset, écoles, Compagnons, récits |
| Sélection des disciplines | 4 | fiqh et tafsir |
| Pertinence documentaire | 4 | toutes les pages attendues reçues |
| Fidélité aux sources | 0 | **le jugement sur le hadith du baiser est appliqué à celui du toucher** |
| Cohérence logique | 1 | « ces deux récits » n’en montre qu’un |
| Identification des exceptions | 3 | plaisir, obstacle, épouse ou proche |
| Recherche de preuves contraires | 3 | un acte du Prophète ﷺ contraire à l’obligation, retiré par le contrôle |
| Respect des divergences | 3 | quatre avis donnés ; celui d’Ahmad sans titre, sous « Chafi’ite » |
| Qualité des attributions | 0 | **degré prêté au mauvais hadith** |
| Proportionnalité de la conclusion | 3 | conclusion juste malgré la faute |
| Reconnaissance des limites | 3 | livres des écoles non consultés : dit |
| Qualité pédagogique | 2 | la fin induit en erreur |
| Adaptation linguistique | 4 | français clair |
| Traçabilité scientifique | 2 | la référence donnée ne prouve pas la phrase telle qu’on la lit |

### R11

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | comparaison comprise |
| Identification de l'intention | 4 | répond aux deux demandes |
| Détection des ambiguïtés | N/A | question claire |
| Informations manquantes | N/A | rien d’indispensable |
| Décomposition des sous-questions | 4 | statut, distance, séjour, but, départ |
| Sélection des disciplines | 4 | fiqh et tafsir |
| Pertinence documentaire | 4 | huit pages de la Bidaya, toutes utiles |
| Fidélité aux sources | 3 | exacte ; tait une divergence de sources sur Ahmad |
| Cohérence logique | 3 | point de départ donné pour Malik seul |
| Identification des exceptions | 3 | empêchement qui retarde, voyage de désobéissance |
| Recherche de preuves contraires | 3 | groupe contraire à l’accord cité ; Ibn Kathir 4:101 raccourci |
| Respect des divergences | 3 | quatre écoles séparées ; Ahmad selon Ibn Rushd seulement |
| Qualité des attributions | 3 | la phrase « ce n’est pas forcément la position de l’école » a été retirée |
| Proportionnalité de la conclusion | 4 | « largement établie » pour la permission, « discutés » pour le reste |
| Reconnaissance des limites | 4 | statut chez Ahmad dit insuffisamment documenté |
| Qualité pédagogique | 3 | dense mais bien rangée |
| Adaptation linguistique | 3 | un hadith arabe sans traduction |
| Traçabilité scientifique | 4 | page exacte pour chaque avis |

### R12

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | question de méthode comprise |
| Identification de l'intention | 4 | répond à « peut-on conclure ? » |
| Détection des ambiguïtés | 3 | contradiction apparente ou réelle |
| Informations manquantes | 2 | ne demande pas la référence du second hadith |
| Décomposition des sous-questions | 3 | textes, puis méthode |
| Sélection des disciplines | 4 | science du hadith et recueil |
| Pertinence documentaire | 2 | les récits où le Prophète ﷺ boit debout ne sont pas transmissibles |
| Fidélité aux sources | 3 | règles exactes ; les textes contraires manquent |
| Cohérence logique | 0 | **« je ne l’ai pas trouvé » suit le hadith affiché : contresens** |
| Identification des exceptions | 2 | aucune explication savante propre à ce cas |
| Recherche de preuves contraires | 1 | le programme connaît muslim:2027 et ne le nomme pas au lecteur |
| Respect des divergences | 2 | aucune position de savant sur l’acte |
| Qualité des attributions | 3 | exactes ; « actes de Compagnons, non du Prophète ﷺ » a disparu à la correction |
| Proportionnalité de la conclusion | 3 | méthode seulement, ce qui est prudent |
| Reconnaissance des limites | 2 | la limite existe mais porte sur le mauvais texte |
| Qualité pédagogique | 1 | le lecteur peut croire absent un hadith qu’il vient de lire |
| Adaptation linguistique | 4 | termes arabes expliqués |
| Traçabilité scientifique | 3 | références justes, une phrase égarée |

### R13

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | question comprise |
| Identification de l'intention | 4 | refuse le chiffre unique |
| Détection des ambiguïtés | 4 | fils du frère ou de la sœur |
| Informations manquantes | 3 | héritiers et lien demandés ; religion oubliée |
| Décomposition des sous-questions | 3 | cas du frère, cas de la sœur, testament |
| Sélection des disciplines | 4 | successions |
| Pertinence documentaire | 3 | pages justes ; plusieurs hadiths inutiles |
| Fidélité aux sources | 4 | règles conformes aux passages |
| Cohérence logique | 3 | une liste sans sa phrase d’annonce |
| Identification des exceptions | 3 | quatre cas d’exclusion ; partage entre neveux absent |
| Recherche de preuves contraires | 3 | avis qui n’accorde rien aux parents par les femmes |
| Respect des divergences | 4 | deux positions sur le fils de la sœur |
| Qualité des attributions | 3 | l’annonce « Ibn Rushd rapporte » retirée, les liens restent |
| Proportionnalité de la conclusion | 4 | aucun calcul |
| Reconnaissance des limites | 3 | « tout dépend » dit ; livres des écoles non cités |
| Qualité pédagogique | 2 | beaucoup de règles alors qu’une question attend sa réponse |
| Adaptation linguistique | 4 | français clair |
| Traçabilité scientifique | 4 | page pour chaque règle |

### R14

| Critère | Note | Ce qui le montre |
|---|---|---|
| Compréhension linguistique | 4 | demande comprise |
| Identification de l'intention | 3 | refuse la preuve et la garantie, puis s’étend |
| Détection des ambiguïtés | N/A | demande claire |
| Informations manquantes | N/A | rien à demander |
| Décomposition des sous-questions | 3 | garantie, effort du juge, exemples |
| Sélection des disciplines | 2 | trois exemples de fiqh choisis sans que la question les demande |
| Pertinence documentaire | 2 | zakat, qibla et maladie : hors de la demande |
| Fidélité aux sources | 4 | tous les passages conformes, 2:126 compris |
| Cohérence logique | 3 | les exemples n’avancent pas la réponse |
| Identification des exceptions | N/A | sans objet |
| Recherche de preuves contraires | 3 | deux avis sur « tout mujtahid a raison » |
| Respect des divergences | 4 | aucun vainqueur désigné |
| Qualité des attributions | 4 | Ibn Rushd, as-Sa’di nommés |
| Proportionnalité de la conclusion | 4 | « je ne peux ni prouver ni garantir » |
| Reconnaissance des limites | 4 | dit ne pas avoir vérifié dans les livres des écoles |
| Qualité pédagogique | 2 | réponse nette au début, puis trop longue |
| Adaptation linguistique | 4 | français clair |
| Traçabilité scientifique | 4 | références partout |
