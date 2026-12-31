# plonger.py (tokenizers 0.21) — Essai local et gratuit : ressemblance de sens entre une question et chaque verset (traduction française et anglaise publiées, commentaire al-Muyassar). Aucun appel extérieur.
#   python3 -I outils/coran4f1/plonger.py <dossier du modèle multilingual-e5-small> <textes.json> <sortie.json>
# textes.json est écrit par textes-sens.mjs. Le lot final n'y entre que pour la mesure unique.
import sys,json,time,numpy as np,onnxruntime as ort
from tokenizers import Tokenizer
d,entree,sortie=sys.argv[1:4];tok=Tokenizer.from_file(d+'/tokenizer.json');tok.no_padding();tok.enable_truncation(256)
o=ort.SessionOptions();s=ort.InferenceSession(d+'/model_quantized.onnx',o,providers=['CPUExecutionProvider']);noms={i.name for i in s.get_inputs()}
def plonger(T,b=32):
  E=[tok.encode(t).ids for t in T];ordre=sorted(range(len(E)),key=lambda i:len(E[i]));V=None
  for a in range(0,len(E),b):
    ix=ordre[a:a+b];n=max(len(E[i]) for i in ix);ids=np.ones((len(ix),n),np.int64);m=np.zeros((len(ix),n),np.int64)
    for k,i in enumerate(ix):ids[k,:len(E[i])]=E[i];m[k,:len(E[i])]=1
    x={'input_ids':ids,'attention_mask':m}
    if 'token_type_ids' in noms:x['token_type_ids']=np.zeros_like(ids)
    y=s.run(None,x)[0];y=(y*m[...,None]).sum(1)/m.sum(1)[:,None];y/=np.linalg.norm(y,axis=1,keepdims=True)
    if V is None:V=np.zeros((len(E),y.shape[1]),np.float32)
    V[ix]=y
  return V
J=json.load(open(entree));t=time.time();import os
c=sortie+'.npz'
if os.path.exists(c):D={k:v for k,v in np.load(c).items()}
else:
  D={k:plonger(['passage: '+x for x in l]) for k,l in J['versets'].items()};np.savez(c,**D)
print('versets',round(time.time()-t));t=time.time();R={}
for q in J['questions']:
  v=plonger(['query: '+q['q']])[0];n=np.max([x@v for x in D.values()],0);o=np.argsort(-n)[:20];bas=float(np.median(n));haut=float(n[o[0]])
  R[q['id']]=[[J['refs'][i],round(float((n[i]-bas)/(haut-bas+1e-9)),3)] for i in o];R[q['id']+'~brut']=round(haut-bas,4)
json.dump(R,open(sortie,'w'));print('questions',len(J['questions']),round((time.time()-t)*1000/len(J['questions'])),'ms')
