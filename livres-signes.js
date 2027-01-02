// livres-signes.js — Le signe discret posé près d'une citation du Coran dont la copie numérique d'un livre s'écarte (les 87 de coran-citations.js).
// Aucune lettre du livre ne change : on souligne les mots, on le dit dessous, et le verset du Coran de référence s'ouvre à part. L'auteur n'est jamais mis en cause.
// Un signe demande deux accords : le livre et le passage exacts, et les mots eux-mêmes. Un numéro de verset ne suffit jamais. Textes des vingt langues écrits par une IA, sans relecture humaine.
import { citationsFautives } from './coran-garde.js';
const DIT = {
  fr: ['Une différence a été relevée dans cette copie numérique. Tu peux consulter le verset correspondant dans le Coran de référence de NourIslamia.', 'Voir le verset'],
  en: ['A difference was found in this digital copy. You can read the corresponding verse in NourIslamia’s reference Quran.', 'See the verse'],
  ar: ['لوحظ اختلاف في هذه النسخة الرقمية. يمكنك الرجوع إلى الآية المقابلة في مصحف NourIslamia المعتمد.', 'عرض الآية'],
  es: ['Se ha detectado una diferencia en esta copia digital. Puedes consultar el versículo correspondiente en el Corán de referencia de NourIslamia.', 'Ver el versículo'],
  pt: ['Foi encontrada uma diferença nesta cópia digital. Você pode consultar o versículo correspondente no Alcorão de referência do NourIslamia.', 'Ver o versículo'],
  it: ['È stata rilevata una differenza in questa copia digitale. Puoi consultare il versetto corrispondente nel Corano di riferimento di NourIslamia.', 'Vedi il versetto'],
  de: ['In dieser digitalen Kopie wurde eine Abweichung festgestellt. Du kannst den entsprechenden Vers im Referenz-Koran von NourIslamia nachlesen.', 'Vers ansehen'],
  nl: ['In deze digitale kopie is een verschil gevonden. Je kunt het bijbehorende vers nalezen in de referentie-Koran van NourIslamia.', 'Vers bekijken'],
  tr: ['Bu dijital kopyada bir farklılık tespit edildi. İlgili ayeti NourIslamia’nın esas aldığı Kur’an’da okuyabilirsin.', 'Ayeti gör'],
  ru: ['В этой цифровой копии обнаружено расхождение. Соответствующий аят можно прочитать в эталонном Коране NourIslamia.', 'Посмотреть аят'],
  id: ['Ditemukan perbedaan dalam salinan digital ini. Kamu dapat membaca ayat terkait dalam Al-Qur’an rujukan NourIslamia.', 'Lihat ayat'],
  ms: ['Satu perbezaan ditemui dalam salinan digital ini. Anda boleh membaca ayat berkenaan dalam al-Quran rujukan NourIslamia.', 'Lihat ayat'],
  ur: ['اس ڈیجیٹل نسخے میں ایک فرق پایا گیا ہے۔ آپ متعلقہ آیت NourIslamia کے معتمد قرآن میں دیکھ سکتے ہیں۔', 'آیت دیکھیں'],
  fa: ['در این نسخهٔ دیجیتال تفاوتی دیده شده است. می‌توانید آیهٔ مربوط را در قرآن مرجع NourIslamia ببینید.', 'دیدن آیه'],
  hi: ['इस डिजिटल प्रति में एक अंतर पाया गया है। आप संबंधित आयत NourIslamia के संदर्भ क़ुरआन में देख सकते हैं।', 'आयत देखें'],
  bn: ['এই ডিজিটাল কপিতে একটি পার্থক্য পাওয়া গেছে। সংশ্লিষ্ট আয়াতটি আপনি NourIslamia-র নির্ভরযোগ্য কুরআনে দেখতে পারেন।', 'আয়াত দেখুন'],
  sw: ['Tofauti imeonekana katika nakala hii ya kidijitali. Unaweza kusoma aya husika katika Qurani ya marejeleo ya NourIslamia.', 'Tazama aya'],
  ha: ['An gano bambanci a cikin wannan kwafin na dijital. Kana iya duba ayar da ta dace a cikin Alƙur’anin da NourIslamia ta dogara da shi.', 'Duba ayar'],
  'zh-Hans': ['此电子版中发现一处差异。你可以在 NourIslamia 的参考《古兰经》中查阅对应的经文。', '查看经文'],
  'zh-Hant': ['此電子版中發現一處差異。你可以在 NourIslamia 的參考《古蘭經》中查閱對應的經文。', '查看經文']
};
export const LANGUES_SIGNES = Object.keys(DIT), texteSigne = l => DIT[l] || DIT.fr;
/** Les citations à signaler dans ce texte du livre, à ce passage : [{ a, b, ids, v }] */
export const signesDe = (t, livre, ref) => citationsFautives(t).filter(x => x.lieu === `${livre}/${ref}`);
/** Le paragraphe, mots soulignés ; rendre(morceau) est l'écriture habituelle du lecteur : le texte reste le même, lettre pour lettre */
export function souligner(t, S, rendre) { let r = '', k = 0; for (const x of S) { r += rendre(t.slice(k, x.a)) + `<span class="lv-copie">${rendre(t.slice(x.a, x.b))}</span>`; k = x.b; } return r + rendre(t.slice(k)); }
/** L'avis sous le paragraphe, une seule fois, avec un lien par verset */
export function noteSignes(S, langue, chiffres, dir) { if (!S.length) return ''; const [dit, voir] = texteSigne(langue); return `<p class="ap-aide lv-copie-dit" role="note" lang="${langue}" dir="${dir}" data-signes="${S.flatMap(x => x.ids).join(' ')}">${dit} ${[...new Set(S.map(x => x.v).filter(Boolean))].map(v => `<button class="ap-lien" data-lv="verset" data-p="${v}">${voir} \u2066(${chiffres(v)})\u2069</button>`).join(' ')}</p>`; }
