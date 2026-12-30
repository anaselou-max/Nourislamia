# reclasser les n premiers : python rec.py modele jeu methode n
import sys,json,time,re,os,resource,numpy as np,onnxruntime as ort
from tokenizers import Tokenizer
S=__import__('os').environ['NOUR_ML']+'/../';m,jeu,meth,n=sys.argv[1:5];n=int(n);d=S+f'modeles/{m}/';f=[x for x in os.listdir(d) if x.endswith('.onnx')][0]
tok=Tokenizer.from_file(d+'tokenizer.json');tok.no_padding();tok.enable_truncation(420)
o=ort.SessionOptions();o.intra_op_num_threads=int(os.environ.get('T','4'));s=ort.InferenceSession(d+f,o,providers=['CPUExecutionProvider']);noms=[i.name for i in s.get_inputs()]
sys.argv=['x','rien','x'];src=open('plonger.py').read();a=src.index('HAR=');b=src.index("if mode=='docs'");exec(src[a:b])
U=[json.loads(l) for l in open('unites.jsonl')];U=[u for u in U if u['l'] in('malik','nukhba','ibnsalah','bidayamujtahid')]
D=np.load('gte-docs.npz');q=np.load('gte-q.npz');V,I,K=D['v'],D['i'],[str(k) for k in D['k']];C=[]
for u in U:
  tt=HAR.sub('',u['titre'].split(' ← ')[-1])[:90];C+=[(tt+' : ' if tt else '')+c for c in morceaux(u)]
assert len(C)==len(V);par={}
for j,i in enumerate(I):par.setdefault(K[i],[]).append(j)
QV={str(i):v for i,v in zip(q['id'],q['v'])};QT={x['id']:x['q'] for x in json.load(open('questions.json'))};R=json.load(open(f'r-sem-{jeu}.json'))['R'][meth];out={};sc={};t0=time.time();np_=0
for id,l in R.items():
  l=l[:n];paires=[]
  for k in l:
    j=max(par[k],key=lambda j:float(V[j]@QV[id]));paires.append(tok.encode(QT[id],C[j]))
  y=[0]*len(l);ordre=sorted(range(len(l)),key=lambda i:len(paires[i].ids))
  for a in range(0,len(l),5):
    ix=ordre[a:a+5];E=[paires[i] for i in ix];w=max(len(e.ids) for e in E);ids=np.ones((len(E),w),np.int64);ma=np.zeros_like(ids);ty=np.zeros_like(ids)
    for r,e in enumerate(E):ids[r,:len(e.ids)]=e.ids;ma[r,:len(e.ids)]=1;ty[r,:len(e.ids)]=e.type_ids
    x={'input_ids':ids,'attention_mask':ma}
    if 'token_type_ids' in noms:x['token_type_ids']=ty
    for i,v in zip(ix,s.run(None,x)[0].reshape(len(E),-1)[:,0]):y[i]=float(v)
  o=sorted(range(len(l)),key=lambda i:-y[i]);out[id]=[l[i] for i in o];sc[id]=[round(y[i],3) for i in o];np_+=len(l)
dt=time.time()-t0;print(m,jeu,n,'s/question',round(dt/len(R),2),'mo',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024)
json.dump({'R':{f'{m}<{meth}>{n}':out},'sc':sc,'s':dt/len(R),'mo':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024},open(f'r-rec-{m}-{jeu}.json','w'))
