# Réserves perdues et hadiths donnés à l'IA

**628 jugements** avaient perdu une précision (`donnees/reserves.csv`, un par un).

| Porte sur | Nombre |
|---|---|
| une partie du texte | 348 |
| un ajout ou une expression | 146 |
| la parole du Prophète ﷺ ou d'un Compagnon | 46 |
| silence du savant | 35 |
| contradiction interne | 14 |
| la chaîne | 14 |
| type illisible par programme | 13 |
| jugement conditionnel | 12 |

Tri fait par programme, sans relecture. **499** s'affichent avec « Ce jugement porte une réserve que notre source n'a pas gardée ». **129** ne s'affichent plus : l'écran disait le contraire (94), ou le savant s'était tu (35 ; sept affichaient quand même un degré sous son nom).

## Les quinze hadiths (priorité critique)

Le serveur ajoute le degré à la réponse : le lecteur voyait « authentique selon al-Albani », sans la réserve.

| Hadith | Jugement arabe complet | Affiché en ligne |
|---|---|---|
| ibnmajah:790 | صحيح دون قوله أربعا وعشرين | Sahih |
| ibnmajah:1581 | صحيح م بلفظ ودرع من جرب | Sahih |
| ibnmajah:1640 | صحيح ق دون جملة الظمأ | Sahih |
| ibnmajah:3906 | صحيح دون قوله فإذا رأى | Sahih |
| nasai:4281 | صحيح ق دون قوله ولا جنب | Sahih |
| tirmidhi:356 | صحيح دون قصة مالك | Sahih |
| tirmidhi:765 | صحيح ق دون جملة الظمأ | Sahih |
| tirmidhi:782 | صحيح ق دون ذكر رمضان | Sahih |
| tirmidhi:2326 | صحيح بلفظ يموت عاجل أو غني عاجل | Sahih |
| tirmidhi:2331 | حسن صحيح بلفظ أعمار أمتي ما بين | Hasan Sahih |
| tirmidhi:2849 | صحيح بلفظ أصدق | Sahih |
| nasai:2626 (nouveau) | حسن وفقرة المرأة صحيحة من حديث عائشة | Hasan |
| nasai:3242 (nouveau) | سكت عنه الشيخ | Sahih |
| nasai:3261 (nouveau) | صحيح م وهو أصح من اللفظ الأول تستأذن | Sahih |
| tirmidhi:966 (nouveau) | حسن صحيح م خ مختصرا وقالا من سيئاته وهو المحفوظ | Hasan Sahih |

- **Risque** : prendre pour authentique la phrase exclue par le savant. Pour nasai:3242, lui prêter un jugement qu'il n'a pas donné.
- **Correction** : l'IA ne les reçoit plus, même si elle les demande par leur numéro (essayé avec une IA simulée, 0 $). Le recueil proposé passe de 5 421 à 5 406 hadiths ; aucun n'est ajouté.
- **Anciens essais** : aucun de ces quinze numéros n'apparaît dans les essais conservés (`docs/qualite`, `docs/science`). Les réponses données aux lecteurs ne sont pas gardées : **l'usage réel est inconnu**, et le fait qu'ils étaient accessibles ne le prouve pas.
