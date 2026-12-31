import json,numpy as np
A=json.load(open('a-plans.json'))
def rangs(s,att):return {a:(s.index(a)+1 if a in s[:200] else None) for a in att}
for m in ['e5b','gte']:
  d=np.load(m+'-docs.npz');q=np.load(m+'-plans.npz');V,I,K=d['v'],d['i'],d['k']
  for b,att in A.items():
    for G in [('texte',),('plan',),('texte','plan','sous')]:
      n={}
      for v,id in zip(q['v'],q['id']):
        _,bb,g,_2=str(id).split(':')
        if bb!=b or g not in G:continue
        s=np.full(len(K),-9.);np.maximum.at(s,I,V@v)
        for r,i in enumerate(np.argsort(-s)[:50]):n[str(K[i])]=n.get(str(K[i]),0)+1/(60+r)
      print(m,b,'+'.join(G),rangs(sorted(n,key=lambda k:-n[k]),att))
