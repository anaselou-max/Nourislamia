# BIBLIO 01B.3 — correctif A mis en ligne

31 décembre 2026. Site : https://nimax-eight.vercel.app

## Les dix-huit réponses

1. **En production ?** Oui.
2. **Commit exact ?** Correctif `10f535a6a74f890b3226f57ab950025ce348694d`, fusionné par `7677a7d1e18f13e00d7272bd30c99804adb2f42e` ; les deux ont le même contenu. Publication `dpl_DzftLSd7gPZDt4TFkFUfN6dcTY6j`.
3. **Avant ?** Commit `117494489b6b146522afb604babf9ec91a0c5755`, publication `dpl_FaAixMeaa1PJKzC5FR6cxyuijoHR`. Rien n'avait changé depuis.
4. **Fichiers changés ?** 117, dont **111 servis** par le site (100 sont des textes en 20 langues) et 6 internes. L'annonce était de 51 : voir « Écart ».
5. **Degrés affichés ?** 37 986 sur 65 482.
6. **Masqués ?** 27 496.
7. **Probables ?** 14 629, dits « (attribution probable) ».
8. **Les 628 réserves ?** Oui : 498 affichées avec leur mention, 130 retirées. Seules 186 montrent le texte arabe.
9. **Les 15 hadiths ?** Écartés de ce que lit l'IA dans tous les parcours essayés (IA simulée). En production, le serveur les marque bien comme écartés (deux contrôlés : nasai 3242, tirmidhi 356).
10. **Ibn Majah 1852 ?** Plus rien n'est écrit sous le nom d'al-Albani. Reste « Zubair Ali Zai (attribution probable) : Daif ». Son texte n'a pas changé.
11. **Comptes ?** Service actif ; sans compte, questions, prêches et PDF sont refusés comme prévu, et l'inscription s'ouvre. **Une vraie connexion n'a pas été faite.** Aucun fichier des comptes n'a changé.
12. **Moteur de Nour ?** Le même : modèle, consignes et quotas inchangés. Il reçoit 91 hadiths de moins (5 330 au lieu de 5 421).
13. **Espace Imam ?** Oui, avec une protection en plus à la réécriture. Vérifié avec une IA simulée.
14. **Régressions ?** Aucune vue.
15. **Version B isolée ?** Oui : branche `claude/biblio-01b1-correction`, non publiée.
16. **Reste à vérifier par une personne ?** Un vrai téléphone, une vraie connexion, une vraie question. Par une personne qualifiée : 428 dossiers, et les textes en 20 langues écrits par IA.
17. **Risques encore publics ?** Voir plus bas.
18. **Coût réel ?** 0 $ d'IA, aucun achat.

## Écart avec la version A présentée

Deux de tes contrôles échouaient sur la version montrée. Corrigés avant publication, puis essais et version d'essai refaits (`dpl_Afm3YrWcdMmipTL9EmCPAcPk3NZj`, identique au commit par empreinte, non ouverte dans un navigateur).

- **Ibn Majah 1852** : l'édition dit « ضعيف لكن الشطر الأول منه صحيح » ; Dorar (dorar.net) rapporte « صحيح » pour la première moitié seule. Les deux s'accordent sans doute, mais « Daif » pouvait tromper : retiré.
- **Faux accords** : trois phrases restaient (« Sources validées par le consensus… », « Consensus quasi unanime », « accepté par le consensus »). Remplacées ou coupées dans 20 langues : 60 fichiers de plus, une seule phrase dans chacun.

## Contrôles

| | Avec quoi | Résultat |
|---|---|---|
| Suite complète de A | local | 223 sur 223 |
| Accueil, Coran, bibliothèque, recherche, Qibla, sources, retour | local, ancienne et nouvelle côte à côte | bons |
| Nour (français, arabe), traduction, PDF | local, **IA simulée** | bons ; nasai 3242 n'est plus cité |
| Imam : écrire, réécrire, chercher, PDF | local, **IA simulée** | bons ; l'ancienne version renvoyait nasai 3242 à l'IA, la nouvelle non |
| Comptes | essais automatiques, Supabase simulé | bons |
| Ancienne app gardée, puis mise à jour | local | remplacée à la première ouverture |
| Fichiers publiés | **production** | 7 263 sur 7 263 identiques |
| Fichiers publics changés, relus sur le site | **production** | 108 sur 108 |
| Pages de hadiths, 20 langues, 320 à 1280 px | **production** | 33 sur 33, aucun faux nom, aucun débordement |
| Coran, Imam, Qibla, bibliothèque, Mémoriser, Apprendre, rites, sources | **production** | s'ouvrent, aucune erreur |
| Ancienne réponse, hors connexion | **production** | corrigée ; s'ouvre |
| Nour, Imam, PDF sans compte | **production** | refus normal (401), donc aucun appel à l'IA |
| Documents internes, moteur expérimental | **production** | absents (404) |

Les réglages de la version d'essai n'ont pas été copiés : la clé de l'IA et les comptes de production sont les mêmes.

## Risques encore publics

- 14 629 attributions probables, dites comme telles.
- Tout repose sur des copies numériques : aucun livre imprimé ouvert, aucune validation humaine.
- 315 réserves d'al-Albani sans leur texte arabe.
- Les fichiers bruts des Sunan contiennent encore les anciens noms : l'app ne les montre pas, mais ils sont téléchargeables.
- « Sources authentiques », « Texte intégral » du Muwatta' et d'al-Umm, Bidayat al-Mujtahid dit malikite, éloges sans source : corrigés dans B seulement.
- Anciens PDF et captures ; appareil resté sans réseau depuis la correction.
- L'IA peut toujours se tromper en écrivant.

[Retour en arrière](01_RETOUR_EN_ARRIERE.md) · [Version B](02_VERSION_B.md) · [Note de correction, non publiée](03_NOTE_DE_CORRECTION.md) · capture : `captures/production.webp`
