# 04 — Contrôle des dépendances

**Écrit pendant la phase 2D, après la version figée des essais.**

## Les liens suivis

| Lien | Exemple | Si l'appui part |
|---|---|---|
| renvoi | « ce récit », « cet avis », « il a été jugé faible » | la phrase part |
| rang | « le second » | la phrase part |
| personne | « il ajoute » après un savant nommé | la phrase part |
| comparaison | « contrairement au précédent » | la phrase part |
| exception | « toutefois, l'enfant est excepté » | elle part avec sa règle ; si elle part seule, la règle porte une note |
| conclusion | « donc », « ainsi » | la phrase part sans sa preuve |
| contraste | « toutefois » | le mot part, la phrase reste si elle a sa propre preuve |
| sujet | titre ou annonce | le titre part si rien ne reste dessous |
| lecture | lien donné par la seconde lecture | la phrase part |

## Pourquoi pas seulement des mots

Deux lots de phrases nouvelles l'ont montré : une liste de mots seule arrêtait 31 fautes sur 54, puis 17 sur 38. Deux mesures ont été ajoutées :

- **Liens numérotés.** La seconde lecture reçoit les phrases numérotées et peut dire « la phrase 12 dépend de la 11 ». Aucun appel de plus. **À essayer avec la vraie IA.**
- **Prudence.** Dans un même paragraphe, une phrase qui ne se tient pas seule part avec celle qui la précède.

## Les vingt langues

Les renvois et liaisons ont une table par langue, pour qu'un mot d'une langue ne soit pas pris pour celui d'une autre. Tables écrites par IA, **non validées humainement**.

## Quand la correction par l'IA s'ouvre

Réglage `NOUR_CORRECTION=1`, avec la V3 et au niveau 2 seulement. **Éteint partout**, et sans effet en production.

- Déclenchement : attribution fausse, conclusion sans appui, contradiction, référence ambiguë, écart entre versions, exception manquante, réponse incohérente, comparaison incomplète.
- Une seule correction, cinq appels au plus en tout.
- Elle reçoit les preuves déjà fournies, les phrases visées et les défauts nommés. Toute autre référence est interdite, et le contrôle la refuserait.
- Une vérification complète suit. Nouvel échec : la phrase part.

Essayée avec des réponses simulées. **Aucun essai avec la vraie IA.**
