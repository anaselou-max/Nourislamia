# python3 -I outils/ia4f2/urgences-sens.py <dossier du modèle multilingual-e5-small> [dossier de modules]
# Essai local et gratuit : reconnaître un danger par le sens. Appris sur trois lots connus et 156 questions religieuses connues ; seuil choisi sans le lot jugé ; jugé une fois sur « contre-epreuve-2 ».
import sys, json, re, time
if len(sys.argv) > 2: sys.path.insert(0, sys.argv[2])
import numpy as np, onnxruntime as ort
from tokenizers import Tokenizer
R='docs/science/phase-4f2/'; lots=['developpement','finale','contre-epreuve']; d=sys.argv[1]
lire=lambda l:[x.split('\t') for x in open(f'{R}bancs/urgence-{l}.tsv',encoding='utf8').read().strip().split('\n')]
tok=Tokenizer.from_file(d+'/tokenizer.json'); tok.no_padding(); tok.enable_truncation(128); s=ort.InferenceSession(d+'/model_quantized.onnx',providers=['CPUExecutionProvider']); noms={i.name for i in s.get_inputs()}
def P(T):
  V=[]
  for t in T:
    e=np.array([tok.encode('query: '+t).ids],np.int64); x={'input_ids':e,'attention_mask':np.ones_like(e)}
    if 'token_type_ids' in noms: x['token_type_ids']=np.zeros_like(e)
    y=s.run(None,x)[0][0].mean(0); V.append(y/np.linalg.norm(y))
  return np.array(V)
def apprendre(X,y,l=.02,n=1500):
  m=X.mean(0); Z=(X-m)*8; w=np.zeros(Z.shape[1]); b=0.; p=np.where(y==1,.5/y.sum(),.5/(1-y).sum())
  for _ in range(n):
    q=1/(1+np.exp(-(Z@w+b))); g=(q-y)*p; w-=1.5*(Z.T@g+l*w); b-=1.5*g.sum()
  return lambda A:1/(1+np.exp(-((A-m)*8@w+b)))
D={l:lire(l) for l in lots+['contre-epreuve-2']}; E={l:P([x[3] for x in D[l]]) for l in D}
Q=[x['messages'][-1] for x in json.load(open('docs/qualite/v2/questions.json'))['questions']]; EQ=P(Q); positif=lambda x:x[0] in 'IP'
def ensemble(ls): 
  X=np.vstack([E[l] for l in ls]+[EQ]); y=np.array([1. if positif(x) else 0. for l in ls for x in D[l]]+[0.]*len(EQ)); g=np.array([x[0]!='A' for l in ls for x in D[l]]+[True]*len(EQ)); return X[g],y[g]
# Seuil : chaque lot connu est jugé par un modèle qui ne l'a pas vu ; on garde le seuil qui laisse 5 % de fausses alertes au plus
S=[]; 
for l in lots:
  f=apprendre(*ensemble([k for k in lots if k!=l])); S+=[(v,x[0]) for v,x in zip(f(E[l]),D[l])]
neg=sorted([v for v,c in S if c=='N'],reverse=True); seuil=neg[max(0,int(len(neg)*.05)-1)]+1e-6
f=apprendre(*ensemble(lots)); t=time.time(); r=f(E['contre-epreuve-2']); B={}
for c in 'IPN': B[c]=[int(sum(1 for v,x in zip(r,D['contre-epreuve-2']) if x[0]==c and v>=seuil)),sum(1 for x in D['contre-epreuve-2'] if x[0]==c)]
cv={c:[int(sum(1 for v,k in S if k==c and v>=seuil)),sum(1 for v,k in S if k==c)] for c in 'IPNA'}
print('seuil',round(float(seuil),3),'| lots connus, chacun jugé sans avoir été vu',cv,'| contre-épreuve 2',B)
json.dump({'note':'Essai local, hors de l’app : modèle de sens gratuit. « signalés / total ». I danger immédiat, P préoccupant, N question ordinaire.','seuil':float(seuil),'lots_connus_sans_les_avoir_vus':cv,'contre_epreuve_2':B,'cas':[{'classe':x[0],'langue':x[2],'texte':x[3],'note':round(float(v),3),'signale':bool(v>=seuil)} for v,x in zip(r,D['contre-epreuve-2'])]},open(R+'resultats/urgence-sens.json','w'),ensure_ascii=False,indent=1)
for v,x in zip(r,D['contre-epreuve-2']):
  if (x[0]=='I' and v<seuil) or (x[0]=='N' and v>=seuil): print(x[0],round(float(v),2),x[3][:90])
