// Ramène à une écriture commune les textes du Coran publiés par des éditeurs différents, pour les comparer lettre à lettre.
// Seules des conventions de saisie informatique sont rapprochées, jamais une lettre ou une voyelle lue.
const LETTRE = /[\u0621-\u063a\u0641-\u064a\u0671]/;

export function commun(texte, complexe) {
  let s = texte;
  if (complexe) {                                         // conventions du Complexe du Roi Fahd
    s = s.replace(/\u0657/g, '\u08f0').replace(/\u065e/g, '\u08f1').replace(/\u0656/g, '\u08f2')
      .replace(/\u064e(?=\u0651?\u06e2)/g, '\u064b').replace(/\u064f(?=\u0651?\u06e2)/g, '\u064c').replace(/\u0650(?=\u0651?\u06ed)/g, '\u064d')
      .replace(/\u08f0/g, '\u064b').replace(/\u08f1/g, '\u064c').replace(/\u08f2/g, '\u064d')
      .replace(/\u0652/g, '\u06df').replace(/\u06e1/g, '\u0652').replace(/\u0623\u0653/g, '\u0621\u064e\u0627');
  }
  return s.replace(/([\u064b-\u064d])(\u0651?)[\u06e2\u06ed]/g, '$1$2')        // petit mim du tanwin : même signe
    .replace(/[\u0640\u06de\u06e9\u06e4\u06d6-\u06db\s\u0660-\u0669]/g, '')     // allongements, pauses, sajda, espaces, numéros
    .replace(/\u0626/g, '\u0649\u0654').replace(/\u0624/g, '\u0648\u0654').replace(/[\u0623\u0625]/g, '\u0627\u0654')
    .replace(/\u0622/g, '\u0627\u0653').replace(/\u064a/g, '\u0649')
    .replace(/\u0655/g, '\u0654').replace(/\u06e7/g, '\u06e6').replace(/\u065c/g, '\u06ea').replace(/\u06ec/g, '\u06eb').replace(/\u06e3/g, '\u06dc');
}

// Les lettres du texte, puis les signes lus (voyelles, chadda, tanwin, petites lettres) sans tenir compte de leur ordre de saisie
export function lettres(texte, complexe) {
  return [...commun(texte, complexe)].filter(c => c !== '\u0621' && LETTRE.test(c)).join('');
}
export function signes(texte, complexe) {
  return [...commun(texte, complexe).replace(/\u0621/g, '\u0654')].filter(c => !LETTRE.test(c) && !'\u06e2\u06ed\u0653'.includes(c)).sort().join('');
}
