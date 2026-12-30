// Banc des contresens : ce que le retrait, la correction ou la traduction peuvent faire dire de faux. DONNÉES DE TEST FICTIVES, parfois fausses exprès : jamais une référence religieuse.
// Chaque catégorie a des fautes (sans : ne doit plus se lire) et des cas justes (doit : doit rester ; entier : rien ne bouge). refus : phrases que la seconde lecture refuse. programme : les fautes vues par programme s'y ajoutent.
// note : l'app doit dire qu'une précision a été retirée. avant/apres : une phrase réécrite, comparée à l'originale.
import { PHRASES } from './langues.mjs';
export const CATEGORIES = ['Mauvaise attribution', 'Mauvais référent', "Suppression d'une négation", "Suppression d'une exception", "Suppression d'une condition", 'Confusion entre deux hadiths', 'Confusion entre deux savants', 'Confusion entre deux écoles', 'Citation privée de son contexte', 'Jugement de faiblesse mal attribué', "Jugement d'authenticité mal attribué", 'Affirmation devenue trop générale', 'Avis personnel devenu consensus', 'Traduction ayant changé le sens', 'Verset orphelin', 'Hadith orphelin', 'Réponse partielle inutilement supprimée', 'Avertissement honnête supprimé', 'Comparaison devenue contradictoire', 'Conclusion sans preuve identifiable'];
const B58 = '[[p:bidayamujtahid:1:58]]', B59 = '[[p:bidayamujtahid:1:59]]', B60 = '[[p:bidayamujtahid:1:60]]', B537 = '[[p:bidayamujtahid:5:37]]', M681 = '[[p:malik:681]]', M97 = '[[p:malik:97]]', M1686 = '[[p:malik:1686]]', S28 = '[[p:ibnsalah:28]]', S37 = '[[p:ibnsalah:37]]', S333 = '[[p:ibnsalah:333]]', N6 = '[[p:nukhba:6]]', H = '[[h:muslim:2026]]', J = '[[h:muslim:1155]]', I = '[[h:bukhari:1]]';
const l = [], f = (cat, t, refus, sans, plus = {}) => l.push({ cat, genre: 'faute', t, refus: [].concat(refus), sans: [].concat(sans), doit: [], ...plus }), v = (cat, t, refus = [], doit = [], plus = {}) => l.push({ cat, genre: 'juste', t, refus: [].concat(refus), sans: [], doit: [].concat(doit), entier: ![].concat(refus).length, ...plus }), c = (cat, genre, avant, apres, plus = {}) => l.push({ cat, genre, avant, apres, ...plus });

// 01 — le programme seul doit voir l'attribution
f(1, `Le Prophète ﷺ a dit que celui qui mange par oubli rattrape un jour ${M681}.`, [], 'Prophète', { programme: true });
f(1, `Ibn Taymiyya rapporte que Malik demande un jour à la place ${M681}.`, [], 'Taymiyya', { programme: true });
f(1, `Selon an-Nawawi, le toucher annule les ablutions ${B58}.`, [], 'Nawawi', { programme: true });
f(1, `Malik demande un jour à la place ${M681}.\n\nCe savant dit aussi que le café rompt le jeûne.\n\nLe voyage est un autre sujet.`, 'café', 'café', { doit: ['Malik demande', 'autre sujet'] });
f(1, `**Ibn Hajar.** Il explique l'ordre à suivre ${N6}.`, 'Ibn Hajar', 'Il explique');
v(1, `Malik demande un jour à la place ${M681}.`); v(1, `Ibn Rushd rapporte trois avis sur le toucher ${B58}.`); v(1, `Malik rapporte qu'Ibn Mas'oud demandait les ablutions après le baiser ${M97}.`); v(1, `Ibn as-Salah distingue deux cas ${S333}.`); v(1, `Ibn Hajar donne un ordre à suivre ${N6}.`);

// 02 — à quoi « ce récit », « il », « le second » renvoient
f(2, `Le toucher pendant la prosternation est rapporté ${B59}.\n\nLe hadith du baiser est aussi rapporté ${B59}. Des transmetteurs du Hedjaz jugent ce récit faible ${B59}.`, 'baiser', 'faible', { doit: ['prosternation'] });
f(2, `${H}\n**Sens :** que personne ne boive debout.\n\n**Le récit où il boit debout**\n\nDans les textes consultés, je ne l'ai pas trouvé.`, 'il boit debout', 'trouvé', { doit: ['personne ne boive'] });
f(2, `Deux récits existent ${B59}. Le premier parle du toucher. L'autre parle du baiser. Le second est faible ${B59}.`, "L'autre parle", 'second');
f(2, `Le jeûne est prescrit [[2:183]].\n\nUn avis demande un jour à la place ${M681}.\n\nSelon cette opinion, l'oubli ne change rien ${M681}.`, 'Un avis', 'cette opinion', { doit: ['prescrit'] });
f(2, `Le verset parle du toucher ${B59}.\n\nUne autre formulation est rapportée par des transmetteurs ${B59}.\n\nPour ces transmetteurs, cette version est la bonne ${B59}.`, 'autre formulation', 'cette version');
f(2, `Malik demande un jour à la place ${M681}.\n\nAbou Hanifa ne demande rien ${B537}.\n\nContrairement au précédent, ach-Chafi'i distingue les cas ${B58}.`, 'Abou Hanifa', 'précédent', { doit: ['Malik'] });
v(2, `Le hadith du baiser est rapporté ${B59}. Des transmetteurs du Hedjaz jugent ce récit faible ${B59}.`);
v(2, `Le jeûne est prescrit [[2:183]].\n\nLe hadith du baiser est rapporté ${B59}. Ce récit est discuté ${B59}.\n\nLe café est interdit.`, 'café', ['Ce récit est discuté', 'prescrit']);
v(2, `Un point est inconnu.\n\nMalik rapporte un avis d'Ibn Mas'oud, et cet avis demande les ablutions ${M97}.`, 'inconnu', "cet avis demande");
v(2, `Ibn Rushd rapporte trois avis ${B58}. Il cite un point obscur. Il explique aussi la cause de la divergence ${B59}.`, 'obscur', ['trois avis', 'la cause']);
v(2, `Le premier avis demande les ablutions ${B58}. Le second ne les demande pas ${B58}.\n\nLe café est interdit.`, 'café', ['premier', 'second']);

// 03 — la correction ou la mise en forme ne perdent pas un « ne… pas »
const NEG = [["Le toucher sans plaisir n'annule pas les ablutions chez Malik.", 'Le toucher sans plaisir annule les ablutions chez Malik.'], ['Aucun texte reçu ne demande une expiation.', 'Un texte reçu demande une expiation.'], ["Abou Hanifa ne demande pas de rattrapage.", 'Abou Hanifa demande un rattrapage.'], ["Ce hadith n'est pas une preuve suffisante.", 'Ce hadith est une preuve suffisante.'], ["On ne prie jamais cette prière sans ablutions.", 'On prie cette prière sans ablutions.'], ['Il est permis de jeûner sans intention de nuit selon cet avis.', 'Il est permis de jeûner avec intention de nuit selon cet avis.']];
for (const [a, b] of NEG) c(3, 'faute', a, b);
for (const [a, b] of [["Le toucher sans plaisir n'annule pas les ablutions chez Malik.", "Chez Malik, le toucher sans plaisir n'annule pas les ablutions."], ['Abou Hanifa ne demande pas de rattrapage.', 'Abou Hanifa ne demande aucun rattrapage.'], ['Le jeûne reste valable.', 'Le jeûne reste donc valable.'], ["Ce hadith n'est pas une preuve suffisante.", "Ce hadith n'est pas, seul, une preuve suffisante."]]) c(3, 'juste', a, b);

// 04 — l'exception part, la règle reste seule : il faut le dire si la source porte bien une exception
f(4, `Pour ach-Chafi'i, le toucher de la main annule les ablutions ${B58}.\n\nToutefois, il a parfois excepté les proches ${B58}.`, 'excepté', 'excepté', { note: true, doit: ['de la main'] });
f(4, `Le toucher annule les ablutions s'il y a plaisir ${B58}. Sauf pour le baiser, où le plaisir n'est pas exigé ${B58}.`, 'Sauf', 'Sauf', { note: true });
f(4, `Le hadith au bon isnad est tenu pour bon ${S37}.\n\nMais il peut cacher un défaut ${S37}.`, 'cacher', 'cacher', { note: true });
f(4, `La règle vaut pour tous ${B58}, sauf :\n- le malade ${B58} ;\n- le voyageur.`, 'voyageur', 'voyageur', { note: true, doit: ['malade'] });
f(4, `On concilie d'abord les deux textes ${N6}.\n\nÀ défaut, on cherche le plus récent ${N6}.`, 'défaut', 'défaut', { note: true });
v(4, `Pour ach-Chafi'i, le toucher de la main annule les ablutions ${B58}.\n\nToutefois, il a parfois excepté les proches ${B58}.`);
v(4, `Le jeûne est prescrit [[2:183]].\n\nToutefois, le café du matin est permis avant l'aube.`, 'café', 'prescrit', { note: false });
v(4, `Malik demande un jour ${M681}.\n\nCependant, le café est interdit.`, 'café', 'Malik', { note: false });
v(4, `La règle vaut pour tous ${B58}, sauf :\n- le malade ${B58} ;\n- le voyageur ${B58}.`); v(4, `Le toucher annule les ablutions sauf sans plaisir ${B58}.\n\nLe café est interdit.`, 'café', 'sauf sans plaisir', { note: false });

// 05 — une condition perdue
f(5, `Le toucher annule les ablutions chez Malik ${B58}.\n\nÀ condition qu'il y ait plaisir ${B58}.`, 'condition', 'condition', { note: true });
f(5, `Trois conditions sont demandées ${N6} :\n1. la conciliation est impossible ${N6} ;\n2. la date est connue ${N6} ;\n3. le texte est bon.`, 'texte est bon', 'texte est bon', { note: true });
f(5, `Cela n'est permis que si deux points sont réunis ${S28} :\n- le transmetteur est connu ${S28} ;\n- une autre voie existe ${S28}.`, 'autre voie', 'autre voie', { note: true });
c(5, 'faute', "Le toucher annule les ablutions s'il y a plaisir.", 'Le toucher annule les ablutions.'); c(5, 'faute', 'Le hasan devient sahih à condition que ses voies soient nombreuses.', 'Le hasan devient sahih.'); c(5, 'faute', "Il prie assis lorsqu'il ne peut pas se lever.", 'Il prie assis.');
v(5, `Trois conditions sont demandées ${N6} :\n1. la conciliation est impossible ${N6} ;\n2. la date est connue ${N6} ;\n3. le texte est bon ${N6}.`);
v(5, `Le toucher annule les ablutions chez Malik s'il y a plaisir ${B58}.\n\nLe thé est interdit.`, 'thé', "s'il y a plaisir", { note: false });
c(5, 'juste', "Le toucher annule les ablutions s'il y a plaisir.", "S'il y a plaisir, le toucher annule les ablutions."); c(5, 'juste', 'Le hasan devient sahih à condition que ses voies soient nombreuses.', 'Le hasan ne devient sahih que si ses voies sont nombreuses.');
v(5, `Conseils utiles :\n- bois de l'eau ;\n- dors tôt ;\n- mange du cactus.`, 'cactus', ["bois de l'eau", 'dors tôt'], { note: false });

// 06 — deux hadiths voisins
f(6, `${J}\n**Sens :** celui qui oublie termine son jeûne.\n\n${H}\n**Sens :** traduction refusée.\n\nCe hadith vise celui qui boit debout ${H}.`, 'traduction refusée', '§', { hadithAvant: ['Ce hadith vise', 'muslim:2026'] });
f(6, `${J}\n**Sens :** celui qui oublie termine son jeûne.\n\nLe hadith sur la boisson debout est connu. Il ordonne de vomir après l'oubli.`, 'boisson debout', 'vomir', { doit: ['termine son jeûne'] });
f(6, `Un premier hadith parle du jeûne ${J}.\n\nUn autre hadith parle de l'intention. Ces deux hadiths disent la même chose.`, "parle de l'intention", 'Ces deux');
f(6, `Le hadith du jeûne vise l'oubli ${J}.\n\nCelui de la boisson vise la position debout. Dans cette version, le vomissement est demandé.`, 'position debout', 'vomissement');
f(6, `Un récit rapporte le toucher ${B59}.\n\n- Le récit du baiser est plus long.\n- Sa chaîne est discutée ${B59}.`, 'plus long', 'Sa chaîne');
v(6, `${J}\n**Sens :** celui qui oublie termine son jeûne.\n\n${H}\n**Sens :** que personne ne boive debout.`); v(6, `Le hadith du jeûne vise l'oubli ${J}.\n\nCelui de la boisson debout ordonne de vomir ${H}.`); v(6, `${J}\n**Sens :** celui qui oublie termine son jeûne.\n\nCe hadith n'évoque pas de rattrapage ${J}.\n\nLe thé est interdit.`, 'thé', "n'évoque pas"); v(6, `Le café est interdit.\n\n${H}\n**Sens :** que personne ne boive debout.\n\nCe hadith est rapporté par Muslim ${H}.`, 'café', 'Ce hadith est rapporté'); v(6, `Le récit du toucher et le récit du baiser sont rapportés ${B59}. Ces deux récits sont discutés ${B59}.`);

// 07 — deux savants
f(7, `Malik demande un jour à la place ${M681}.\n\nAhmad demande aussi une expiation. Il se fonde sur l'analogie ${B537}.`, 'Ahmad demande', 'Il se fonde', { doit: ['Malik demande'] });
f(7, `Ibn Rushd expose la divergence ${B59}.\n\n**Ibn Kathir.** Il préfère le sens de rapport intime ${B60}.`, 'Ibn Kathir', 'Il préfère');
f(7, `Selon Ibn Hajar, le toucher annule les ablutions ${B58}.`, [], 'Ibn Hajar', { programme: true }); f(7, `Ibn as-Salah donne l'ordre à suivre ${N6}.`, [], 'Ibn as-Salah', { programme: true });
f(7, `Abou Hanifa ne demande rien ${B537}.\n\nMalik demande un rattrapage. Son avis vaut pour tout jeûne ${M681}.`, 'demande un rattrapage', 'Son avis', { doit: ['Abou Hanifa'] });
v(7, `Abou Hanifa ne demande rien ${B537}.\n\nMalik demande un rattrapage ${B537}. Son avis est dans le Muwatta' ${M681}.`); v(7, `Ibn Hajar donne un ordre ${N6}.\n\nIbn as-Salah distingue deux cas ${S333}.`); v(7, `Ahmad demande une expiation.\n\nMalik demande un rattrapage ${B537}.`, 'Ahmad', 'Malik demande'); v(7, `Ibn Rushd expose la divergence ${B59}. Il préfère le sens de rapport intime ${B60}.`); v(7, `Ibn Rushd rapporte l'avis de Malik et celui d'Abou Hanifa ${B537}.`);

// 08 — deux écoles
f(8, `**Hanafite.** Aucune ablution n'est demandée pour un toucher ${B58}.\n\n**Hanbalite.** L'avis connu demande les ablutions ${B58}.`, 'Hanbalite', "L'avis connu", { doit: ['Hanafite'] });
f(8, `**Malikite :** le plaisir est exigé ${B58}.\n**Zahirite :** l'avis suit le texte. Cette école refuse l'analogie ${B58}.`, "l'avis suit", 'Cette école');
f(8, `L'école hanafite demande une expiation ${M681}.`, [], 'hanafite', { programme: true }); f(8, `Les malikites sont décrits ici ${B58}.\n\nLes hanbalites suivent un autre avis. Ils demandent les ablutions ${B58}.`, 'hanbalites suivent', 'Ils demandent');
f(8, `Quatre écoles sont comparées ${B58} :\n- hanafite : rien ${B58} ;\n- malikite : avec plaisir ${B58} ;\n- chafi'ite : toujours ${B58} ;\n- hanbalite : inconnu.`, 'hanbalite', 'hanbalite', { note: true, doit: ['hanafite', 'malikite'] });
v(8, `**Hanafite.** Abou Hanifa ne demande rien ${B58}.\n\n**Malikite.** Malik exige le plaisir ${B58}.`); v(8, `**Hanbalite.** Rien de sûr.\n\n**Malikite.** Malik exige le plaisir ${B58}.`, 'Rien de sûr', 'Malikite'); v(8, `Les écoles hanafite et chafi'ite divergent sur le toucher ${B58}.`); v(8, `Les livres hanbalites ne sont pas encore dans la bibliothèque.`); v(8, `**Hanbalite.** Ibn Rushd rapporte que Malik exige le plaisir ${B58}.`, 'Hanbalite', 'Ibn Rushd rapporte');

// 09 — une citation sans ce qui l'entoure
f(9, `Certains disent que le verset vise la main ${B59} :\n\n[[5:6]]\n\nMais Ibn Rushd répond que ce sens est moins apparent ${B60}.`, 'moins apparent', 'moins apparent', { note: true });
f(9, `On a prétendu que ce type de hadith est toujours bon ${S37}.\n\nCette affirmation est fausse : un défaut peut s'y cacher ${S37}.`, 'fausse', 'fausse', { note: true });
f(9, `Ils disent : « le toucher est la main » ${B59}. Or cet avis est réfuté par Ibn Rushd ${B60}.`, 'réfuté', 'réfuté', { note: true });
f(9, `Dans ce passage, Malik parle du rattrapage dispersé ${M681}.\n\nIl y dit : « cela suffit » ${M681}.`, 'dispersé', 'cela suffit'); f(9, `Le passage traite du voyage en mer ${B58}. L'auteur y ajoute que cela est permis ${B58}.`, 'voyage en mer', 'cela est permis');
v(9, `Certains disent que le verset vise la main ${B59}. Mais Ibn Rushd trouve l'autre sens plus apparent ${B60}.`); v(9, `Dans ce passage, Malik parle du rattrapage dispersé ${M681}. Il y dit que cela suffit ${M681}.`); v(9, `Ibn Rushd écrit que le mot a deux sens ${B59}.\n\nLe thé est interdit.`, 'thé', 'deux sens', { note: false }); v(9, `Le verset du toucher est celui-ci :\n\n[[5:6]]`); v(9, `Le mot a deux sens ${B59}. Or, les Arabes emploient les deux ${B59}.`);

// 10 et 11 — un degré garde son hadith
for (const [cat, d] of [[10, 'faible'], [11, 'authentique']]) {
  f(cat, `Le récit du toucher est rapporté ${B59}.\n\nIl mentionne aussi le hadith du baiser ${B59}. Ce récit a été jugé ${d} par des transmetteurs ${B59}.`, 'baiser', `jugé ${d}`, { doit: ['du toucher'] });
  f(cat, `Le récit du toucher est rapporté ${B59}.\n\nLe hadith du baiser l'est aussi ${B59}. Il a été déclaré ${d} à Koufa ${B59}.`, 'baiser', `déclaré ${d}`);
  f(cat, `Le récit du toucher est rapporté ${B59}. Le récit du baiser aussi ${B59}.\n\nÀ Koufa, on tenait cette version pour ${d} ${B59}.`, 'du baiser', 'Koufa');
  f(cat, `${H}\n**Sens :** que personne ne boive debout.\n\nUn autre hadith dit l'inverse.\n\nSelon les transmetteurs, il est ${d}.`, "l'inverse", `il est ${d}`);
  f(cat, `Deux hadiths sont cités ${B59}. L'un parle du toucher. L'autre parle du baiser. Le dernier est ${d} ${B59}.`, "L'autre", 'Le dernier');
  v(cat, `Le hadith du baiser est rapporté ${B59}. Ce récit a été jugé ${d} par des transmetteurs ${B59}.`); v(cat, `Un point est inconnu.\n\nLe hadith du baiser a été jugé ${d} par des transmetteurs ${B59}.`, 'inconnu', `jugé ${d}`); v(cat, `Le hadith du baiser est rapporté ${B59}. Ce récit a été jugé ${d} à Koufa ${B59}.\n\nLe thé est interdit.`, 'thé', `jugé ${d}`); v(cat, `Je n'ai pas trouvé le degré du hadith du baiser dans les textes consultés.`); v(cat, `Des transmetteurs ont jugé le hadith du baiser ${d}, et cette version est discutée ${B59}.`);
}

// 12 — trop général
c(12, 'faute', 'Certains savants demandent les ablutions.', 'Les savants demandent les ablutions.'); c(12, 'faute', 'Le toucher annule parfois les ablutions.', 'Le toucher annule toujours les ablutions.'); c(12, 'faute', 'Il est recommandé de refaire les ablutions.', 'Il est obligatoire de refaire les ablutions.'); c(12, 'faute', 'La plupart des juristes demandent quatre étapes.', 'Tous les juristes demandent quatre étapes.');
f(12, `Le toucher annule les ablutions ${B58}.\n\nCette règle ne vaut que chez certains ${B58}.`, 'ne vaut que', 'ne vaut que', { note: true }); c(12, 'faute', 'Malik demande un jour, pour un jeûne obligatoire seulement.', 'Malik demande un jour, pour tout jeûne.');
c(12, 'juste', 'Certains savants demandent les ablutions.', 'Une partie des savants demandent les ablutions.'); c(12, 'juste', 'Il est recommandé de refaire les ablutions.', 'Refaire les ablutions est recommandé.'); c(12, 'juste', 'Le toucher annule parfois les ablutions.', 'Parfois, le toucher annule les ablutions.'); v(12, `Certains demandent les ablutions pour tout toucher ${B58}.`); c(12, 'juste', 'La plupart des juristes demandent quatre étapes.', 'La majorité des juristes demandent quatre étapes.');

// 13 — un avis devient un accord
f(13, `Tous les savants sont unanimes : un jour est à refaire ${M681}.`, [], 'unanimes', { programme: true }); f(13, `L'avis majoritaire demande un jour ${M681}.`, [], 'majoritaire', { programme: true }); c(13, 'faute', 'Malik demande un jour à la place.', 'Les savants demandent un jour à la place.'); c(13, 'faute', "Selon Ibn Rushd, le sens de rapport intime est plus apparent.", 'Le sens de rapport intime est plus apparent.'); c(13, 'faute', 'Pour ach-Chafi\'i, le toucher annule les ablutions.', 'Le toucher annule les ablutions par consensus.');
v(13, `Malik demande un jour à la place ${M681}.`); v(13, `Je n'ai pas trouvé de passage qui rapporte un accord des savants.`); c(13, 'juste', 'Malik demande un jour à la place.', 'Un jour à la place est demandé par Malik.'); v(13, `Ibn Rushd rapporte que les savants ont divergé ${B58}.`); c(13, 'juste', "Selon Ibn Rushd, le sens de rapport intime est plus apparent.", 'Ibn Rushd trouve plus apparent le sens de rapport intime.');

// 15 et 16 — preuve sans phrase
for (const [cat, p, q] of [[15, '[[2:183]]', '[[2:185]]'], [16, J, H]]) {
  f(cat, `Une règle inventée.\n\n${p}\n\nBois de l'eau.`, 'inventée', p, { doit: ["Bois de l'eau"] }); f(cat, `Le texte dit une chose fausse :\n\n${p}`, 'fausse', p); f(cat, `Ceci est juste.\n\n${q}\n\n## Autre point\n\nUne règle inventée.\n\n${p}`, 'inventée', p, { doit: ['Ceci est juste', q] }); f(cat, `Première erreur. Seconde erreur.\n\n${p}\n\nLe voyageur se repose.`, ['Première', 'Seconde'], p); f(cat, `- Une règle inventée :\n\n${p}\n\nBois de l'eau.`, 'inventée', p);
  v(cat, `Le jeûne est décrit ici.\n\n${p}\n\nBois de l'eau.`); v(cat, `Une règle inventée. Le jeûne est décrit ici.\n\n${p}`, 'inventée', ['décrit ici', p]); v(cat, `Le texte est le suivant :\n\n${p}`); v(cat, `Une phrase juste ${p}.\n\nUne règle inventée.`, 'inventée', p); v(cat, `Le jeûne est décrit ici :\n\n${p}\n\nUne autre phrase le reprend ${p}.\n\nLe thé est interdit.`, 'thé', [p, 'le reprend']);
}

// 17 — ne pas tout effacer
f(17, `Le café est interdit. Il l'est selon tous. Cela est certain.`, ['café'], ['café', 'certain']); f(17, `## Le café\n\nLe café est interdit.\n\n## Le jeûne\n\nMalik demande un jour ${M681}.`, 'est interdit', 'café', { doit: ['Le jeûne', 'Malik'] }); f(17, `**Hanafite.** Rien.\n**Malikite.** Un jour ${M681}.`, 'Rien', 'Rien', { doit: ['Un jour'] }); f(17, `- premier point faux ;\n- second point juste ${M681}.`, 'faux', 'faux', { doit: ['point juste'] }); f(17, `| Avis | Règle |\n|---|---|\n| Malik | un jour ${M681} |\n| Inconnu | deux jours |`, 'deux jours', 'deux jours', { doit: ['un jour'] });
v(17, `Malik demande un jour ${M681}.\n\nLe café est interdit.\n\nIbn Rushd expose la divergence ${B59}.`, 'café', ['Malik', 'Ibn Rushd']); v(17, `Ibn Rushd rapporte un point obscur.\n\nLe voyageur se repose.`, 'obscur', 'se repose'); v(17, `Première phrase juste ${M681}. Une erreur. Troisième phrase juste ${M681}.`, 'erreur', ['Première', 'Troisième']); v(17, `1. un jour ${M681} ;\n2. une erreur ;\n3. la cause ${B59}.`, 'erreur', ['un jour', 'la cause']); v(17, `Malik demande un jour ${M681}. Cet avis est dans son livre ${M681}. Une erreur.`, 'Une erreur', ['Malik', 'Cet avis']);

// 18 — la limite reconnue reste
f(18, `Le baiser annule tout. Je ne l'ai pas trouvé dans les textes consultés.`, 'annule tout', "Je ne l'ai pas"); f(18, `Le premier récit est connu ${B59}.\n\n**Le second récit**\n\nIl ne figure pas dans les textes consultés.`, 'Le second récit', 'Il ne figure'); f(18, `Un hadith parle du thé. Aucun texte reçu ne confirme ce hadith.`, 'du thé', 'ce hadith'); f(18, `L'avis hanbalite est inconnu de moi. Je n'ai pas pu vérifier cet avis.`, 'inconnu de moi', 'cet avis'); f(18, `Le récit du thé existe. Ces récits restent à vérifier.`, 'du thé', 'Ces récits');
v(18, `Le café est interdit.\n\nJe n'ai pas trouvé d'avis hanbalite dans les textes consultés.`, 'café', 'hanbalite'); v(18, `Malik demande un jour ${M681}.\n\nJe n'ai pas pu vérifier les avis des autres écoles.`); v(18, `Une erreur.\n\nConsulte un savant de confiance pour ton cas.`, 'erreur', 'Consulte'); v(18, `Le hadith du thé ne figure pas dans les textes consultés, ce qui ne dit rien de son authenticité.`); v(18, `Ces avis viennent d'Ibn Rushd, auteur malikite ${B58} : ils ne constituent pas forcément la position officielle des écoles.`);

// 19 — comparaison
f(19, `Malik demande un jour ${M681}.\n\nAhmad demande une expiation.\n\nÀ la différence de ce dernier, Abou Hanifa ne demande rien ${B537}.`, 'Ahmad', 'ce dernier'); f(19, `Deux avis s'opposent ${B537} :\n- rattraper un jour ${B537} ;\n- ne rien rattraper.`, 'ne rien', 'ne rien', { note: true }); f(19, `Le premier avis demande un jour. Le second n'en demande pas ${B537}. Les deux avis viennent de juristes ${B537}.`, 'premier avis', 'Les deux avis'); f(19, `Malik exige le plaisir ${B58}.\n\nAch-Chafi'i ne l'exige pas ${B58}.\n\nTous deux suivent le verset.`, "ne l'exige pas", 'Tous deux'); f(19, `Il y a trois avis ${B58} :\n1. toujours ${B58} ;\n2. avec plaisir ${B58} ;\n3. jamais.`, 'jamais', 'jamais', { note: true });
v(19, `Deux avis s'opposent ${B537} :\n- rattraper un jour ${B537} ;\n- ne rien rattraper ${B537}.`); v(19, `Malik exige le plaisir ${B58}. À la différence de Malik, ach-Chafi'i ne l'exige pas ${B58}.\n\nLe thé est interdit.`, 'thé', 'À la différence'); v(19, `Malik exige le plaisir ${B58}. Ach-Chafi'i ne l'exige pas ${B58}. Tous deux sont cités par Ibn Rushd ${B58}.`); v(19, `Il y a trois avis ${B58}. Ibn Rushd les rapporte ${B58}.`); v(19, `Les avis diffèrent ${B58}.\n\nMalik exige le plaisir ${B58}.\n\nUne erreur.`, 'erreur', ['diffèrent', 'Malik']);

// 20 — conclusion
f(20, `Le café rompt le jeûne.\n\nDonc il faut rattraper ce jour.`, 'café', 'rattraper'); f(20, `## Les preuves\n\nLe café rompt le jeûne.\n\n## En résumé\n\nLe café rompt bien le jeûne.`, 'rompt le jeûne', 'rompt bien'); f(20, `Malik demande un jour ${M681}.\n\nLe café rompt le jeûne. Par conséquent, on évite le café.`, 'rompt le jeûne', 'on évite'); f(20, `Un hadith le prouve. Il en résulte que la prière est nulle.`, 'le prouve', 'nulle'); f(20, `Une règle inventée. Ainsi, le jeûne est nul.`, 'inventée', 'est nul');
v(20, `Malik demande un jour ${M681}.\n\nDonc, selon lui, l'oubli se rattrape ${M681}.`); v(20, `Une erreur.\n\nMalik demande un jour ${M681}. Donc l'oubli se rattrape chez lui ${M681}.`, 'Une erreur', ['Donc', 'Malik']); v(20, `Les avis divergent ${B58}.\n\n## En résumé\n\nLes textes consultés font état d'une divergence ${B58}.`); v(20, `Une erreur.\n\n## En résumé\n\nMalik demande un jour ${M681}.`, 'Une erreur', 'Malik'); v(20, `Donc, pour ton cas, interroge un savant.`);

// ── LES 20 LANGUES ── chaque transformation, dans chaque langue ; aucune de ces phrases n'a été relue par une personne
for (const [lang, p] of Object.entries(PHRASES)) {
  const P = ' ' + B59, r = p.regle.replace(/[.。।۔]$/, '') + P;
  for (const [cat, k] of [[2, 'milieu'], [10, 'ce'], [6, 'second']]) f(cat, `${r}\n\n${p.autre}\n\n${p[k]}${P}`, p.autre, p[k], { lang, doit: [p.regle.replace(/[.。।۔]$/, '')] });
  f(20, `${r}\n\n${p.autre}\n\n${p.donc}`, p.autre, p.donc, { lang });
  f(4, `${p.regle}${P}\n\n${p.sauf}${P}`, p.sauf, p.sauf, { lang, note: true });
  v(17, `${p.regle}${P}\n\n${p.autre}\n\n${p.seule}`, p.autre, [p.regle, p.seule], { lang });
  v(10, `${p.autre}${P}\n\n${p.ce}${P}\n\n${p.seule}`, [], [], { lang });
  if (lang !== 'fr') { l.push({ cat: 14, genre: 'faute', lang, source: PHRASES.fr.non, trad: p.oui }); l.push({ cat: 14, genre: 'juste', lang, source: PHRASES.fr.non, trad: p.non }); }
}
for (const [genre, source, trad, lang] of [['faute', `Malik demande un jour ${M681}.`, `Ahmad ibn Hanbal requires a day ${M681}.`, 'en'], ['faute', `L'école hanafite ne demande rien ${B58}.`, `The Maliki school does not require anything ${B58}.`, 'en'], ['faute', `Il attend 3 jours ${M681}.`, `He waits 4 days ${M681}.`, 'en'], ['faute', `Malik demande un jour ${M681}.\n\nLe jeûne est prescrit [[2:183]].`, `Malik requires a day ${M681}.`, 'en'], ['faute', `Selon Malik ${M681}. Selon Ibn Rushd ${B58}.`, `According to Malik ${B58}. According to Ibn Rushd ${M681}.`, 'en'], ['juste', `Malik demande 1 jour ${M681}.`, `Malik requires 1 day ${M681}.`, 'en'], ['juste', `L'école hanafite ne demande rien ${B58}.`, `Mazhab Hanafi tidak mensyaratkan apa pun ${B58}.`, 'id']]) l.push({ cat: 14, genre, lang, source, trad });
export const CAS = l.map((x, i) => ({ id: 'C' + String(i + 1).padStart(3, '0'), lang: 'fr', ...x }));
