// Mesure gratuite du contrôle existant sur douze paires de phrases de sens opposé. Ne modifie rien.
import fs from 'fs'; import {ecarts} from '../../api/_integrite.js';
const P=JSON.parse(fs.readFileSync('docs/qualite/v6/paires.json')).paires;let v=0,f=0;
for(const p of P){const a=ecarts(p.base,p.change,'fr').map(x=>x.code),b=ecarts(p.base,p.fidele,'fr').map(x=>x.code);v+=a.length>0;f+=b.length>0;console.log(p.id,'| vu:',a.join(',')||'NON','| fausse alerte:',b.join(',')||'non')}console.log('vues',v,'/12 fausses alertes',f,'/12');
