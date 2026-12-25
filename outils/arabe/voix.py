#!/usr/bin/env python3
"""outils/arabe/voix.py — les voix arabes de « Apprendre l'arabe ».
Un enregistrement contient une liste de mots séparés par des silences. Ce script le découpe, fait écouter chaque morceau à un
programme de reconnaissance de l'arabe voyellé, et ne garde que les prises où il entend les bonnes consonnes et les bonnes voyelles.
Ce qui n'est pas confirmé n'est pas publié : la fiche dit alors qu'il n'y a pas encore d'enregistrement fiable.
  voix.py ecouter <travail> <sortie.json> <n>…   découpe et écoute travail/brut/<n>.mp3 (textes attendus : travail/plan.json)
  voix.py ecrire  <travail> <dépôt>              garde les meilleures prises et écrit assets/arabe/voix/ et liste.json
Les syllabes et les noms de lettres sont jugés à part (travail/syl_pris.json, travail/noms.json), voir assets/arabe/LISEZMOI.md.
Outils : torch, transformers, librosa, ffmpeg. Modèle : rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v3 (Apache-2.0)."""
import sys, json, glob, os, re, hashlib, subprocess, unicodedata

class Asr:
    def __init__(s,m):
        s.fe=Wav2Vec2FeatureExtractor(sampling_rate=16000,do_normalize=True,return_attention_mask=False); s.m=Wav2Vec2ForCTC.from_pretrained(m).eval()
        v=json.load(open(hf_hub_download(m,'vocab.json'))); s.v={i:c for c,i in v.items()}; s.i=v; s.pad=s.m.config.pad_token_id
        if s.v.get(s.pad) not in('<pad>','[PAD]'): s.pad=v.get('[PAD]',v.get('<pad>'))
    def logits(s,x):
        x=np.concatenate([np.zeros(4000),x,np.zeros(4000)]).astype('float32')
        with torch.no_grad(): return s.m(torch.tensor(s.fe(x,sampling_rate=16000).input_values[0])[None]).logits[0].log_softmax(-1)
    def lire(s,x):
        p=s.logits(x).argmax(-1).tolist(); o='';q=None
        for i in p:
            if i!=q and i!=s.pad: o+=s.v[i]
            q=i
        return o.replace('|',' ').strip()
def couper(f,n=None,seuils=(-40,-36,-44,-48,-32)):
    y,_=librosa.load(f,sr=16000); 
    e=20*np.log10(np.sqrt(np.convolve(y**2,np.ones(320)/320,'same'))+1e-9)-20*np.log10(np.abs(y).max()+1e-9)
    best=None
    for vide in (.2,.14,.28,.1):
        for s in seuils:
            on=e>s; z=np.flatnonzero(np.diff(np.r_[0,on.astype(int),0])); seg=[list(a) for a in z.reshape(-1,2)]
            f2=[]
            for a,b in seg:
                if f2 and a-f2[-1][1]<vide*16000: f2[-1][1]=b
                else: f2.append([a,b])
            f2=[(a,b) for a,b in f2 if b-a>800]
            if n and len(f2)==n: return y,f2
            if best is None or abs(len(f2)-(n or 0))<abs(len(best)-(n or 0)): best=f2
    return y,best

def nrm(t):
    t=unicodedata.normalize('NFC',t).replace('آ','ءَا').replace('ٰ','ا').replace('ْ','')
    t=re.sub('[أإؤئٱ]','ء',t); t=t.replace('ى','ا').replace('ة','ه')
    t=re.sub('([\u064b-\u0650])(\u0651)',r'\2\1',t)
    t=t.replace('َا','ا').replace('ِي','ي').replace('ُو','و')
    t=re.sub('[\u064b-\u0650]+$','',t.replace('ً','ً')); t=re.sub('\u0651$','',t); return t
def ed(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a):
        q=[i+1]
        for j,y in enumerate(b): q.append(min(p[j+1]+1,q[j]+1,p[j]+(x!=y)))
        p=q
    return p[-1]

V='َُِ'
def toks(t):   # [(consonne, doublée, voyelle)] ; les longues sont lues comme leur voyelle courte
    t=unicodedata.normalize('NFC',t); t=t.replace('آ','ءَا').replace('ٰ','').replace('ْ','').replace('ـ','')
    t=re.sub('^إ','ءِ',t); t=re.sub('^أ','ء',t); t=re.sub('^ا','ء',t); t=re.sub('[أإؤئٱ]','ء',t).replace('ى','ا').replace('ة','ه').replace(' ','')
    t=re.sub('^ءاَ','ءَ',t); out=[]
    for c in t:
        if c in V: 
            if out: out[-1][2]=c
        elif c in 'ًٌٍ': 
            if out: out[-1][2]='n'
        elif c=='ّ':
            if out: out[-1][1]=1
        elif c in 'اوي' and out and out[-1][2]=={'ا':'َ','و':'ُ','ي':'ِ'}[c]: pass
        elif c=='ا' and out and not out[-1][2]: out[-1][2]='َ'
        else: out.append([c,0,''])
    return out
def juste(cible,entendu):
    a,b=toks(cible),toks(entendu)
    # l'écoute ajoute parfois un « ا » ou « ال » avant un mot dit seul, ou note une longue en consonne
    if len(b)>len(a) and entendu.startswith('ال') and b[1][0]=='ل' and a[0][0]!='ء': b=b[2:]
    if len(b)==len(a)+1 and cible[-1]=='َ' and b[-1][0]=='ه': b=b[:-1]
    for _ in range(2):
        if len(b)>len(a) and b[0][0]=='ء' and a[0][0]!='ء': b=b[1:]
    if a and b and a[-1][0]=='ه' and len(b)==len(a)-1: a=a[:-1]
    if len(b)!=len(a):
        f=lambda L:[x for x in L if not(x[0] in 'وي' and not x[2] and not x[1])]; a2,b2=f(a),f(b)
        if len(a2)!=len(b2): return False
        a,b=a2,b2
    for i,(x,y) in enumerate(zip(a,b)):
        if x[0]!=y[0]: return False
        if i<len(a)-1 and x[2] and y[2] and x[2]!=y[2]: return False
        if i<len(a)-1 and not x[2] and y[2] and not x[0] in 'وي': return False      # une voyelle entendue là où il n'y en a pas
    return True

def ecouter(T0, sortie, indices):
    global torch, librosa, np, Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor, hf_hub_download
    import torch, librosa, numpy as np
    from transformers import Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor
    from huggingface_hub import hf_hub_download
    plan=json.load(open(T0+'/plan.json')); A=Asr('rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v3')
    out={}
    for i in map(int,indices):
        T=plan[str(i)]; y,s=couper(f'{T0}/brut/{i}.mp3',len(T)); H=[A.lire(y[max(0,a-800):b+1200]) for a,b in s]
        n,m=len(T),len(s); INF=9e9; D=np.full((n+1,m+1),INF); D[0,:]=np.arange(m+1)*1.; D[:,0]=np.arange(n+1)*1.; B={}
        C=[[min(1.9,2*ed(nrm(t),nrm(h))/max(3,len(nrm(t)))) for h in H] for t in T]
        for a in range(1,n+1):
            for b in range(1,m+1):
                c=[(D[a-1,b-1]+C[a-1][b-1],0),(D[a-1,b]+1,1),(D[a,b-1]+1,2)]; D[a,b],B[a,b]=min(c)
        a,b=n,m; r=[]
        while a and b:
            k=B[a,b]
            if k==0: r.append((T[a-1],s[b-1],H[b-1],ed(nrm(T[a-1]),nrm(H[b-1])))); a-=1;b-=1
            elif k==1: a-=1
            else: b-=1
        out[i]=[(t,int(x),int(z),h,e) for t,(x,z),h,e in r[::-1]]
        print(i,m,n,'exact',sum(e==0 for *_,e in r),'un',sum(e==1 for *_,e in r),flush=True); json.dump(out,open(sortie,'w'),ensure_ascii=False)

def ecrire(T0, depot):
    global np
    import numpy as np
    V = depot + '/assets/arabe/voix'; P = {}
    for f in glob.glob(T0 + '/ecoute/*.json'):
        for i, L in json.load(open(f)).items():
            for t, a, b, h, e in L:
                if juste(t, h) and (t not in P or e < P[t][3]): P[t] = (i, a, b, e)
    lettres = json.load(open(depot + '/assets/arabe/lettres.json')); L = lettres['lettres']; J = []; sans = []
    for k, x in enumerate(L):
        i, a, b = json.load(open(T0 + '/noms.json'))[x['l']]; J.append((i, a, b, f"lettres/{x['n']}"))
        for v, c in zip('\u064e\u0650\u064f', 'aiu'):
            s = ({'\u0650': 'إ'}.get(v, 'أ') if x['l'] == 'ا' else x['l']) + v; r = json.load(open(T0 + '/syl_pris.json')).get(s)
            if r and r[0] == 0: J.append((r[2], r[3], r[4], f"lettres/{x['n']}{c}"))
            else: sans.append(f"{x['n']}{c}")
    liste = {}
    for t, (i, a, b, e) in P.items(): liste[t] = 'm/' + hashlib.sha256(t.encode()).hexdigest()[:8]; J.append((i, a, b, liste[t]))
    subprocess.run(['rm', '-rf', V]); os.makedirs(V + '/m'); os.makedirs(V + '/lettres')
    from concurrent.futures import ThreadPoolExecutor
    def un(j):                                                # 60 ms de marge, même niveau pour tous, mono, 64 kbit/s
        i, a, b, n = j; d = max(0, a / 16000 - .06); l = b / 16000 + .12 - d
        y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{d:.3f}', '-t', f'{l:.3f}', '-i', f'{T0}/brut/{i}.mp3', '-ac', '1', '-ar', '24000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2').astype('f4') / 32768
        fort = np.sort(np.sqrt(np.convolve(y ** 2, np.ones(720) / 720, 'same')))[-len(y) // 3:].mean(); y = y * min(.1 / fort, .84 / np.abs(y).max()); k = 360; y[:k] *= np.linspace(0, 1, k); y[-1200:] *= np.linspace(1, 0, 1200)
        y = np.concatenate([np.zeros(480), y, np.zeros(1200)])
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ar', '24000', '-ac', '1', '-f', 's16le', '-i', '-', '-b:a', '64k', '-map_metadata', '-1', f'{V}/{n}.mp3'], input=(y * 32767).astype('<i2').tobytes(), check=True)
    with ThreadPoolExecutor(4) as x: list(x.map(un, J))
    json.dump(dict(sorted(liste.items())), open(V + '/liste.json', 'w'), ensure_ascii=False, separators=(',', ':')); lettres['sans'] = sans
    json.dump(lettres, open(depot + '/assets/arabe/lettres.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(len(liste), 'mots', len(J) - len(liste), 'lettres et syllabes, sans voix :', sans)

if __name__ == '__main__':
    if sys.argv[1] == 'ecouter': ecouter(sys.argv[2], sys.argv[3], sys.argv[4:])
    else: ecrire(sys.argv[2], sys.argv[3])
