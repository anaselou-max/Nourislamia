import sys,json,time,re,resource,os
import numpy as np, onnxruntime as ort
from tokenizers import Tokenizer
S=__import__('os').environ['NOUR_ML']+'/../';nom=sys.argv[1];mode=sys.argv[2]
M={'e5s':('model_quantized.onnx','mean','query: ','passage: '),'e5b':('model_quantized.onnx','mean','query: ','passage: '),'bgem3':('sentence_transformers_int8.onnx','out','',''),'gte':('model_int8.onnx','cls','',''),
'qwen':('model_int8.onnx','last','Instruct: Given a question in any language, retrieve the Arabic passage from classical Islamic books that answers it\nQuery:','')}
f,pool,pq,pp=M[nom];d=S+f'modeles/{nom}/';tok=Tokenizer.from_file(d+'tokenizer.json');tok.no_padding();tok.enable_truncation(384)
o=ort.SessionOptions();o.intra_op_num_threads=int(os.environ.get('T','4'));s=ort.InferenceSession(d+f,o,providers=['CPUExecutionProvider']);noms={i.name:i for i in s.get_inputs()}
def lot(T):
  E=[tok.encode(t).ids for t in T]
  if nom=='qwen': E=[e+[151643] if e[-1]!=151643 else e for e in E]
  n=max(map(len,E));ids=np.zeros((len(E),n),np.int64)+(1 if nom!='qwen' else 151643);m=np.zeros((len(E),n),np.int64)
  for i,e in enumerate(E):ids[i,:len(e)]=e;m[i,:len(e)]=1
  x={'input_ids':ids,'attention_mask':m}
  if 'token_type_ids' in noms:x['token_type_ids']=np.zeros_like(ids)
  if 'position_ids' in noms:x['position_ids']=np.maximum(np.cumsum(m,1)-1,0)
  for k,i in noms.items():
    if k.startswith('past_'):x[k]=np.zeros((len(E),i.shape[1],0,i.shape[3]),np.float32)
  out=['sentence_embedding'] if pool=='out' else [s.get_outputs()[0].name];y=s.run(out,x)[0]
  if pool=='mean':y=(y*m[...,None]).sum(1)/m.sum(1)[:,None]
  elif pool=='cls':y=y[:,0]
  elif pool=='last':y=y[np.arange(len(E)),m.sum(1)-1]
  return (y/np.linalg.norm(y,axis=1,keepdims=True)).astype(np.float32)
HAR=re.compile('[\u064b-\u065f\u0670\u0640]')
def morceaux(u,L=900):
  t=HAR.sub('',u['t']);r=[];
  while len(t)>L*1.3:
    k=t.rfind(' ',0,L);k=k if k>0 else L;r.append(t[:k]);t=t[k-100 if k>200 else k:]
  return r+[t]
if mode=='docs':
  livres=sys.argv[3].split(',');U=[json.loads(l) for l in open(S+'ml/unites.jsonl')];U=[u for u in U if u['l'] in livres];T=[];I=[]
  for j,u in enumerate(U):
    tt=HAR.sub('',u['titre'].split(' ← ')[-1])[:90]
    for c in morceaux(u):T.append(pp+(tt+' : ' if tt else '')+c);I.append(j)
  ordre=sorted(range(len(T)),key=lambda i:len(T[i]));V=None;t=time.time();b=8
  for a in range(0,len(T),b):
    ix=ordre[a:a+b];v=lot([T[i] for i in ix]);V=np.zeros((len(T),v.shape[1]),np.float32) if V is None else V;V[ix]=v
    if a%800==0:print(nom,a,len(T),round(time.time()-t),flush=True)
  np.savez(S+f'ml/{nom}-docs.npz',v=V,i=np.array(I),k=np.array([u['k'] for u in U]));print(json.dumps({'modele':nom,'morceaux':len(T),'secondes':round(time.time()-t),'memoire_mo':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'dim':V.shape[1],'index_mo':round(V.nbytes/1e6,1)}))
else:
  Q=json.load(open(sys.argv[3]));t=time.time();v=np.concatenate([lot([pq+q['q']]) for q in Q]);print(json.dumps({'modele':nom,'ms_par_question':round((time.time()-t)*1000/len(Q)),'memoire_mo':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024}));np.savez(S+f'ml/{nom}-{sys.argv[4]}.npz',v=v,id=np.array([q['id'] for q in Q]))
