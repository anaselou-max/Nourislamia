# sémantique seul + fusions. python sem.py dev|fin modeles
import sys,json,numpy as np
jeu=sys.argv[1];MO=sys.argv[2].split(',');L=json.load(open('r-lexical.json'))['R'];R={}
def rrf(ls,w=None,n=30):
  s={}
  for j,l in enumerate(ls):
    for i,k in enumerate(l[:50]):s[k]=s.get(k,0)+(w[j] if w else 1)/(60+i)
  return sorted(s,key=lambda k:-s[k])[:n]
sc={}
for m in MO:
  d=np.load(m+'-docs.npz');q=np.load(m+'-q.npz');V,I,K=d['v'],d['i'],d['k'];r={};
  for v,id in zip(q['v'],q['id']):
    if not id.startswith(jeu+':'):continue
    s=np.full(len(K),-9.);np.maximum.at(s,I,V@v);o=np.argsort(-s)[:50];r[str(id)]=[str(K[i]) for i in o];sc.setdefault(m,{})[str(id)]=[float(x) for x in s[o][:10]]
  R[m]=r
  for lex in [k for k in L if 'dico' in k or 'dictionnaire' in k]+[k for k in L if k=='moteur']:
    R[m+'+'+lex]={i:rrf([r[i],L[lex].get(i,[])]) for i in r}
    R[m+'+2x'+lex]={i:rrf([r[i],L[lex].get(i,[])],[1,2]) for i in r}
if len(MO)>1:R['+'.join(MO)]={i:rrf([R[m][i] for m in MO]) for i in R[MO[0]]}
json.dump({'R':R,'sc':sc},open(f'r-sem-{jeu}.json','w'))
