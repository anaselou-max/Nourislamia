// situations.mjs — compétence 01, v1. À quoi sert chaque ligne ? Prototype CORAN 04C, branché à rien, sans IA.
// Ne devine aucun fait : un rôle que le texte ne montre pas reste « inconnu ». Une digression est une ligne qui parle de la réponse elle-même, ou une politesse.
import { net } from '../coran-04b/negations.mjs'; import { titre, vide, item, table, cite } from '../coran-04b/graphe.mjs';
// Écrit par une IA, sans relecture humaine. Dans le doute, une ligne n'est PAS une digression : on préfère un avis de trop.
const POLITESSE = /(?<![\p{L}\p{M}])(?:merci|bonne question|d’ailleurs|au passage|à ce propos|soit dit en passant|anecdote|proverbe|thanks?|good question|by the way|incidentally|funnily|شكرا\p{M}*|بالمناسبة|على فكرة|gracias|por cierto|obrigad[oa]|aliás|grazie|tra l’altro|übrigens|danke|trouwens|bedankt|кстати|спасибо|bu arada|teşekkür\p{L}*|omong-omong|terima kasih|ngomong-ngomong|ویسے|شکریہ|راستی|ممنون|سپاس|वैसे|धन्यवाद|প্রসঙ্গত|ধন্যবাদ|asante|na gode)(?![\p{L}\p{M}])|^(?:顺便|順便|谢谢|謝謝|多谢|对了)/u;
const SUR_LA_REPONSE = /(?<!\p{L})(?:mon exemple|mes exemples|cet exemple est|ma réponse|cette réponse|une autre fois|je (?:reviendrai|transpose|simplifie|résume|m’arrête)|j’espère|n’hésite|dis-moi|my examples?|this answer|another time|i hope|let me know|feel free|i (?:am )?(?:keep|simplif|summari)\p{L}*|mi ejemplo|meu exemplo|mio esempio|mein beispiel|mijn voorbeeld|моего примера|в этом ответе|örneğim\p{L}*|contoh saya|contoh ini|مناسبة أخرى|مثالي|لا نطيل|هذا الجواب|میری مثال|مثال من|मेरे उदाहरण|আমার উদাহরণ|উদাহরণের|mfano wangu|misalina)(?!\p{L})|我的例子|答案写得|答案寫得/u;
export const digression = t => t.length < 190 && !titre(t) && !table(t) && (POLITESSE.test(net(t).trim()) || SUR_LA_REPONSE.test(net(t)));
export const niveau = t => { const m = /^\s*(#{1,6})\s/.exec(t); return m ? m[1].length : 7; };
/** Une ligne par entrée : nature, rôle, section, et ce qui la précède ou la suit dans la même section. */
export function situer(lignes) {
  const I = [...lignes.keys()].filter(i => !vide(lignes[i])), R = lignes.map(() => null); let sec = -1;
  I.forEach((i, k) => { const t = lignes[i]; if (titre(t)) sec = i;
    R[i] = { i, rang: k, section: sec, titre: titre(t), liste: item(t), tableau: table(t), citation: cite(t) || /^\s*\[\[[^\]]+\]\]\s*$/.test(t), digression: digression(t) }; });
  I.forEach((i, k) => { R[i].avant = k && !R[i].titre && R[I[k - 1]].section === R[i].section && !R[I[k - 1]].titre ? I[k - 1] : null; R[i].apres = I[k + 1] !== undefined && !R[I[k + 1]].titre ? I[k + 1] : null; });
  return { ordre: I, R };
}
