// texte-degres.mjs — L'empreinte d'un récit : ses mots, sans les voyelles. Un degré suit un texte, pas un numéro.
import { createHash } from 'node:crypto';
export const nue = s => String(s || '').normalize('NFC').replace(/[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed\u200b-\u200f]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[^\u0621-\u064a ]/g, ' ').split(/\s+/).filter(Boolean);
export const texte = s => createHash('sha256').update(nue(s.slice(2, 5).filter(x => typeof x === 'string').join(' ')).join(' ')).digest('hex').slice(0, 10);
