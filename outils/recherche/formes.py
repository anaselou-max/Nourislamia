import json,sys
S=(__import__('os').environ['NOUR_ML']+'/');M=json.load(open(S+'mots.json'))
from nltk.stem.isri import ISRIStemmer
i=ISRIStemmer();json.dump({m:[i.stem(m)] for m in M},open(S+'formes-isri.json','w'),ensure_ascii=False)
from camel_tools.morphology.database import MorphologyDB
from camel_tools.morphology.analyzer import Analyzer
import glob,time;t=time.time();db=MorphologyDB(glob.glob(S+'ct/db/**/*.db',recursive=True)[0],'a');a=Analyzer(db,backoff='NONE',norm_map=None)
import re;HAR=re.compile('[\u064b-\u0652\u0670\u0640]');F={};n=0
# la forme repliée a perdu ses hamzas : on essaie aussi l'alif avec hamza
for m in M:
  L={}
  for v in {m,re.sub('^ا','أ',m),re.sub('^ا','إ',m),re.sub('ه$','ة',m),re.sub('ي$','ى',m)}:
    for x in a.analyze(v):
      l=HAR.sub('',x['lex']).split('-')[0].split('_')[0];L[l]=max(L.get(l,-99),x.get('pos_lex_logprob',-99) if isinstance(x.get('pos_lex_logprob'),float) else -99)
  if L: F[m]=[k for k,_ in sorted(L.items(),key=lambda y:-y[1])[:2]];n+=1
json.dump(F,open(S+'formes-camel.json','w'),ensure_ascii=False);print('lemmes',n,'sur',len(M),round(time.time()-t),'s',{m:F.get(m) for m in ['الوضو','المتبايعان','رعف','المريض','الصلاه']})
