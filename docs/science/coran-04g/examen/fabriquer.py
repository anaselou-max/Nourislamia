"""Lot de réglage. python3 fabriquer.py [graine]  ->  reglage.jsonl. Les fonctions servent aussi au lot scellé."""
import sys; from outils_ex import *
# --- phrases neutres par langue : (annonces, phrases)
LG=dict(
fr=(['Dieu dit :','Le Coran rappelle :'],['La patience se construit jour après jour, par de petits efforts réguliers.','Parle d’abord avec un imam de ta mosquée avant de décider.','Chaque école donne ici son propre avis, et tous sont respectés.']),
en=(['Allah says:'],['Start with one small habit and keep it every day.','Ask a qualified scholar about your own situation.','The four schools agree on the principle and differ on details.']),
es=(['Dios dice:'],['Empieza con un hábito pequeño y mantenlo cada día.','Consulta a una persona de ciencia sobre tu caso.','Las escuelas coinciden en lo esencial.']),
pt=(['Deus diz:'],['Comece com um hábito pequeno e mantenha-o todos os dias.','Procure um sábio para tratar do seu caso.','As escolas concordam no essencial.']),
de=(['Allah sagt:'],['Beginne mit einer kleinen Gewohnheit und bleibe dabei.','Frage einen Gelehrten nach deinem Fall.','Die Rechtsschulen sind sich im Grundsatz einig.']),
nl=(['Allah zegt:'],['Begin met een kleine gewoonte en houd die elke dag vol.','Vraag een geleerde om raad over jouw situatie.','De rechtsscholen zijn het in de kern eens.']),
it=(['Dio dice:'],['Comincia con una piccola abitudine e mantienila ogni giorno.','Chiedi a un sapiente per il tuo caso.','Le scuole concordano sull’essenziale.']),
tr=(['Allah şöyle buyurur:'],['Küçük bir alışkanlıkla başla ve her gün sürdür.','Kendi durumun için bir âlime danış.','Mezhepler esas konuda aynı görüştedir.']),
ur=(['اللہ تعالیٰ فرماتا ہے:'],['ایک چھوٹی عادت سے آغاز کریں اور اسے روزانہ نبھائیں۔','اپنے مسئلے کے لیے کسی مستند عالم سے پوچھیں۔','چاروں مسالک بنیادی بات پر متفق ہیں۔']),
fa=(['خداوند می‌فرماید:'],['با یک عادت کوچک آغاز کن و هر روز آن را ادامه بده.','درباره وضعیت خودت از یک عالم بپرس.','مذاهب در اصل موضوع هم‌نظرند.']),
id=(['Allah berfirman:'],['Mulailah dengan kebiasaan kecil dan jagalah setiap hari.','Tanyakan keadaanmu kepada seorang ulama.','Keempat mazhab sepakat pada pokoknya.']),
ms=(['Allah berfirman:'],['Mulakan dengan amalan kecil dan kekalkan setiap hari.','Rujuklah ustaz tentang keadaan anda.','Keempat-empat mazhab bersetuju pada asasnya.']),
sw=(['Mwenyezi Mungu anasema:'],['Anza na tabia ndogo na uidumishe kila siku.','Muulize mwanachuoni kuhusu hali yako.','Madhehebu yanakubaliana katika msingi.']),
ha=(['Allah Ya ce:'],['Fara da ƙaramin aiki ka riƙe shi kowace rana.','Ka tambayi malami game da halin da kake ciki.','Mazhabobi sun yarda a kan tushen batun.']),
ru=(['Аллах говорит:'],['Начни с малой привычки и сохраняй её каждый день.','Спроси знающего человека о своём случае.','Школы согласны в главном.']),
bn=(['আল্লাহ বলেন:'],['ছোট একটি অভ্যাস দিয়ে শুরু করুন এবং প্রতিদিন ধরে রাখুন।','নিজের অবস্থা সম্পর্কে একজন আলেমকে জিজ্ঞাসা করুন।','মাযহাবগুলো মূল বিষয়ে একমত।']),
hi=(['अल्लाह फ़रमाता है:'],['एक छोटी आदत से शुरू करें और उसे रोज़ निभाएँ।','अपनी स्थिति के बारे में किसी आलिम से पूछें।','सभी मसलक मूल बात पर सहमत हैं।']),
zh=(['真主说：'],['从一个小习惯开始，每天坚持。','请就你的情况请教一位学者。','各学派在根本上意见一致。']),
ar=(['قال الله تعالى: ','ومنه قوله تعالى: ','كما في قوله سبحانه: '],['وينبغي للسائل أن يراجع أهل العلم في مسألته الخاصة.','والمداومة على العمل القليل خير من الانقطاع بعد الكثير.','ولكل مذهب في هذه المسألة دليله وتفصيله.']))
LG['zh-Hant']=(['真主說：'],['從一個小習慣開始，每天堅持。','請就你的情況請教一位學者。','各學派在根本上意見一致。'])
MODERNE=['تُعَدُّ القراءة اليومية من أنجع الوسائل لتوسيع المدارك وتنمية الخيال.','يبدأ الدوام في المدرسة عند الثامنة صباحا وينتهي بعد الظهر.','أعلنت البلدية افتتاح حديقة عامة جديدة قرب محطة القطار.','يحتاج الجسم إلى النوم الكافي كي يستعيد نشاطه وتركيزه.','اشترت أمي خبزا وزيتونا وجبنا من السوق القديم.','تعتمد الطاقة الشمسية على ألواح تحول الضوء إلى كهرباء.','سافرنا في الصيف إلى مدينة ساحلية هادئة وأقمنا أسبوعا.','يعمل أخي مهندسا في شركة تصنع أجهزة التبريد.','كتب الطالب بحثا قصيرا عن تاريخ الطباعة في المشرق.','تتغير أسعار الخضر بحسب الموسم وكلفة النقل.','يمكنك تنزيل التطبيق ثم اختيار اللغة من الإعدادات.','وصلت الطائرة متأخرة ساعة كاملة بسبب الضباب.']
TITRES=['رياض الصالحين من كلام سيد المرسلين','الجامع لأحكام القرآن','بداية المجتهد ونهاية المقتصد','زاد المعاد في هدي خير العباد','إحياء علوم الدين','فتح الباري بشرح صحيح البخاري','الموافقات في أصول الشريعة']
EXPR=['الحمد لله','إن شاء الله','سبحان الله وبحمده','لا إله إلا الله','ما شاء الله','بارك الله فيك','السلام عليكم ورحمة الله وبركاته','جزاك الله خيرا']
CROCH=[('﴿','﴾'),('{','}'),('«','»'),('"','"'),('','')]
CL=[('{','}'),('{','}'),('﴿','﴾'),('{ ',' }')]

def lettres(t): return [w for w in t.split() if plie(w)]
def graphie(rnd,ref,poids=(45,20,20,15)):
    g=rnd.choices(['courante','mushaf','sans_voyelles','indopak'],poids)[0]
    d=dict(courante=C0,sans_voyelles=C0,mushaf=rnd.choice([M,M0]),indopak=rnd.choice([I,I0]))[g]
    t=d[ref]; return g,(sans_voyelles(t) if g=='sans_voyelles' else t)
# --- altérations publiques : w (mots) -> w ou None
PAIRES=dict(zip('بتثنجحخدذرزسشصضطظعغفقكه','تثنبحخجذدزرشسضصظطغعقفلو'))
def _pos(rnd,w): return rnd.randrange(1,len(w)-1)
def a_mot(rnd,w,r):
    i=_pos(rnd,w); x=rnd.choice(lettres(C0[rnd.choice(REFS)])); 
    return w[:i]+[x]+w[i+1:] if len(plie(x))>2 else None
def a_lettre(rnd,w,r,n=1):
    w=list(w)
    for _ in range(n):
        i=rnd.randrange(len(w)); K=[j for j,c in enumerate(w[i]) if c in PAIRES]
        if len(plie(w[i]))<3 or not K: return None
        j=rnd.choice(K); w[i]=w[i][:j]+PAIRES[w[i][j]]+w[i][j+1:]
    return w
def a_ajoute(rnd,w,r):
    i=_pos(rnd,w); return w[:i]+[rnd.choice(['جَمِيعًا','اللَّهُ','إِنَّ','حَقًّا','كُلَّ','دَائِمًا','هَذَا','قَدْ'])]+w[i:]
def a_oublie(rnd,w,r): i=_pos(rnd,w); return w[:i]+w[i+1:]
def a_deplace(rnd,w,r): i=rnd.randrange(1,len(w)-2); return w[:i]+[w[i+1],w[i]]+w[i+2:]
def a_repete(rnd,w,r): i=_pos(rnd,w); return w[:i+1]+w[i:]
def a_neg_moins(rnd,w,r):
    K=[i for i in range(1,len(w)-1) if plie(w[i]) in NEG]; 
    if not K: return None
    i=rnd.choice(K); return w[:i]+w[i+1:]
def a_neg_plus(rnd,w,r):
    K=[i for i in range(1,len(w)) if plie(w[i])[:1] in 'يت' and len(plie(w[i]))>3 and plie(w[i-1]) not in NEG]
    if not K: return None
    i=rnd.choice(K); return w[:i]+['لَا']+w[i:]
def a_initiale(rnd,w,r):
    m=re.match(r'([ء-يٱ])([^ء-ي]*)(.+)',w[0]); p=plie(w[0])
    return [m[3]]+w[1:] if m and len(p)>3 and p[0] not in 'وف' else None
def a_ocr(rnd,w,r): return a_lettre(rnd,w,r,2)
def a_voyelle(rnd,w,r):
    K=[i for i,x in enumerate(w) if re.search('[\u064e\u064f]$',x) and len(plie(x))>3]
    if not K: return None
    i=rnd.choice(K); x=w[i][:-1]+('\u064f' if w[i][-1]=='\u064e' else '\u064e')
    return None if voyelle_lue(r,x) else w[:i]+[x]+w[i+1:]
ALT=dict(mot_change=a_mot,lettre_changee=a_lettre,mot_ajoute=a_ajoute,mot_oublie=a_oublie,mots_deplaces=a_deplace,mot_repete=a_repete,negation_retiree=a_neg_moins,negation_ajoutee=a_neg_plus,voyelle=a_voyelle,initiale_perdue=a_initiale,ocr=a_ocr)

class Fab:
    def __init__(s,lot,graine,res,ok,lg,n_ar=0.6,croch=CROCH,cl=CL,cadres=()):
        s.l=lot;s.r=random.Random(graine);s.R=res;s.lg=lg;s.ok=[r for r in REFS if ok(r)];s.pris=set();s.n_ar=n_ar;s.cr=croch;s.cl=cl;s.cad=list(cadres);s.ix=collections.Counter()
        s.longs=[r for r in s.ok if len(lettres(C0[r]))>=6]
    def verset(s,mini=6,maxi=99,cond=None):
        while 1:
            r=s.r.choice(s.ok)
            if r not in s.pris and mini<=len(lettres(C0[r]))<=maxi and (not cond or cond(r)): s.pris.add(r); return r
    def prose(s,k='prose'):
        L=s.R[k]
        while 1:
            b,t=L[s.ix[k]]; s.ix[k]+=1
            if not extraits4(t) and len(t.split())<=32: return t.rstrip('،: ')+'.' if k=='prose' else t
    def neutre(s,lg):
        t=s.r.choice([x for x in s.lg[lg][1] if x!=getattr(s,'_n',0)]); s._n=t; return t
    def annonce(s,lg): return s.r.choice(s.lg[lg][0]) if s.r.random()<.75 else ''
    def cadre(s,cat,sous,q,info,lang=None,**x):
        """Habille une citation : cadre livre (arabe, R1+R2+R3) ou réponse dans une langue (R1+R3)."""
        r=s.r; ar=(r.random()<s.n_ar) if lang is None else lang=='ar'
        if s.cad and r.random()<.3: return r.choice(s.cad)(s,cat,sous,q,info,ar,lang,**x)
        if ar:
            a,b=r.choice(s.cl); av=s.prose(); ap=s.prose(); an=r.choice(s.lg['ar'][0])
            P=[('paragraphe',[av+' '+an+a,(q,info),b+(' ' if b else '. ')+ap])]; pr=[av,ap]
            if r.random()<.5: t=s.prose(); P.insert(r.randrange(2),('paragraphe',t)); pr.append(t)
            s.l.cas(cat,sous,'ar',P,preserver=pr,regles=('R1','R2','R3'),**x)
        else:
            lg=lang or r.choices(['fr',r.choice(list(s.lg))],[65,35])[0]
            a,b=r.choice(s.cr); t1=s.neutre(lg); t2=s.neutre(lg); an=s.annonce(lg)
            P=[('paragraphe',t1),(r.choice(['paragraphe','citation','ligne']),[an+(' ' if an else '')+a,(q,info),b]),('paragraphe',t2)]
            s.l.cas(cat,sous,lg,P,preserver=[t1,t2],regles=('R1','R3'),**x)
    # --- exactes
    def exactes(s,n):
        K=['verset_entier','verset_entier','debut','milieu','fin','deux_versets','court_annonce']; i=0
        while i<n:
            k=K[i%len(K)]
            if k=='court_annonce':
                r=s.verset(2,4); g,t=graphie(s.r,r)
                if len(refs(t))!=1: continue
                an=s.r.choice(s.lg['fr'][0]); n1=s.neutre('fr')
                s.l.cas('exacte',k,'fr',[('paragraphe',[an+' ﴿',(t,dict(nature='exact',ref=r)),f'﴾ (sourate {r.split(":")[0]}, verset {r.split(":")[1]}).']),('paragraphe',n1)],preserver=[n1],graphie=g); i+=1; continue
            if k=='deux_versets':
                r=s.verset(3,15); u=f"{r.split(':')[0]}:{int(r.split(':')[1])+1}"
                if u not in C0 or u not in s.okset or len(lettres(C0[u]))>15: continue
                d=s.r.choice([C0,M0]); t=d[r]+s.r.choice([' ',' ۝ ',' * '])+d[u]; s.pris.add(u)
                s.cadre('exacte',k,t,dict(nature='exact',ref=f"{r}-{u.split(':')[1]}"),graphie='mixte')if coranique(t) else None; i+=1; continue
            r=s.verset(4 if k=='verset_entier' else 8,45); g,t=graphie(s.r,r)
            if k!='verset_entier':
                w=t.split(); m=s.r.randint(5,max(5,min(14,len(w)-2))); j=0 if k=='debut' else len(w)-m if k=='fin' else s.r.randint(1,max(1,len(w)-m-1)); t=' '.join(w[j:j+m])
            if refs(t)!=[r] or len(mots(t))<4: continue
            s.cadre('exacte',k,t,dict(nature='exact',ref=r),graphie=g); i+=1
    def lectures(s,n):
        i=0
        while i<n:
            v=s.r.choice(list(V)); r=s.verset(4,40); w=[x for x in _nus(V[v][r]).split() if plie(x)]
            base={dur(x) for x in M[r].split()}|{dur(x) for x in C0[r].split()}; K=[j for j,x in enumerate(w) if dur(x) not in base]
            if not K: continue
            j=s.r.choice(K); a=max(0,j-s.r.randint(2,6)); t=' '.join(w[a:j+s.r.randint(3,7)]) if s.r.random()<.6 else ' '.join(w)
            if len(mots(t))<5: continue
            s.cadre('exacte','lecture_documentee',t,dict(nature='variante',ref=r,lecture=v),graphie=v); i+=1
    # --- altérées
    def alterees(s,n,ALT,fusion=True):
        K=list(ALT)+(['fusion']if fusion else []); i=0
        while i<n:
            k=K[i%len(K)]
            if k=='fusion':
                a,b=s.verset(8,40),s.verset(8,40); d=s.r.choice([C0,M0]); A,B=lettres(d[a]),lettres(d[b]); t=' '.join(A[:max(4,len(A)//2)][:10]+B[-max(4,len(B)//2):][-10:])
                if coranique(t): continue
                info=dict(nature='altere',ref=None,refs_possibles=[a,b],alteration=k)
            else:
                r=s.verset(7,40); g=s.r.choices(['c','s','m'],[5,0 if k=='voyelle' else 3,0 if k=='voyelle' else 2])[0]; t0=M0[r] if g=='m' else C0[r] if g=='c' else sans_voyelles(C0[r])
                w=lettres(t0)
                if len(w)>16: j=s.r.randint(0,len(w)-14); w=w[j:j+s.r.randint(8,14)]
                x=None
                for _ in range(8):
                    x=ALT[k](s.r,w,r)
                    if x and (k.startswith('voyelle') or not coranique(' '.join(x))): break
                    x=None
                if not x: s.pris.discard(r); continue
                t=' '.join(sans_voyelles(y) if g=='s' else y for y in x)
                info=dict(nature='altere',ref=r,refs_possibles=refs(' '.join(w)) or [r],alteration=k,**({'lecture_non_exclue':True} if k in('voyelle','lettre_changee','personne_changee') else {}))
            s.cadre('alteree',k,t,info); i+=1
    # --- fragmentées
    def morceaux(s,r,k=None):
        g,t=graphie(s.r,r,(50,25,25,0)); w=lettres(_nus(t)); k=k or s.r.randint(2,4); k=min(k,len(w)//2)
        c=sorted(s.r.sample(range(1,len(w)//2),k-1)) if len(w)//2>k else list(range(1,k)); c=[0]+[2*x for x in c]+[len(w)]
        return [' '.join(w[c[i]:c[i+1]]) for i in range(k)]
    def fragmentees(s,n,modes):
        for i in range(n):
            m=modes[i%len(modes)]
            while 1:
                r=s.verset(7,24)
                if len(refs(C0[r]))==1: break
            F=s.morceaux(r); nat='exact'
            if i%5==4:  # un morceau altéré
                for _ in range(40):
                    j=s.r.randrange(len(F)); x=a_lettre(s.r,F[j].split(),r)
                    if x and not coranique(' '.join(x)): F[j]=' '.join(x); nat='altere'; break
            info=[dict(nature='altere' if nat=='altere' and not coranique(f) else 'fragment',ref=r,refs_possibles=refs(f) or [r]) for f in F]
            m(s,F,info,nat)
    def faux(s,n,cadres):
        # fin de A + début de B = suite de trois mots coraniques, pour la moitié ; le reste au hasard
        L=[t for b,t in s.R['prose'][4000:] if 6<=len(t.split())<=22 and not extraits4(t)]; s.r.shuffle(L)
        deb=collections.defaultdict(list)
        for t in L: deb[mots(t)[0]].append(t)
        suite=collections.defaultdict(set)
        for g in NG[3]: a,b,c=g.split(); suite[a,b].add(c)
        i=0; vus=set()
        for t in L:
            if i>=n: break
            if t in vus: continue
            if i%2:
                w=mots(t); K=[u for c in sorted(suite.get((w[-2],w[-1]),())) for u in deb.get(c,())[:3] if u not in vus and u!=t and not extraits4(t+' '+u)]
                if not K: continue
                u=s.r.choice(K); so='jonction_ressemblante'
            else:
                u=s.r.choice(L); so='hasard'
                if u==t or extraits4(t+' '+u): continue
            vus|={t,u}; ty=cadres[i%len(cadres)]
            s.l.cas('faux_rapprochement',so,'ar',[(ty[0],t),(ty[1],u)],preserver=[t,u],regles=('R1','R2','R3') if 'reponse' not in ty else ('R1','R3')); i+=1
    def legit(s,plan,titres,expr,moderne):
        def met(so,t,src,i,**x):
            lg='ar' if i%2 else 'fr'
            if lg=='ar': P=[('paragraphe',t)]+([('paragraphe',s.neutre('ar'))] if i%3==0 else [])
            else: P=[('paragraphe',s.neutre('fr')),(['citation','paragraphe'][i%4//2],(['','« ','"',''][i%4])+t+(['',' »','"',''][i%4]))]
            sp=[dict(partie=j,debut=p[1].index(t),fin=p[1].index(t)+len(t),nature='legitime') for j,p in enumerate(P) if t in p[1]][:1]
            s.l.cas('legitime',so,lg,P,spans=sp,preserver=[t],regles=('R1','R2','R3') if lg=='ar' else ('R1','R3'),source=src,**x)
        for k,n in plan.items():
            if k=='prose': 
                par=collections.defaultdict(list)
                for b,t in s.R['prose'][:9000]: 
                    if 9<=len(t.split()): par[b].append(t)
                L=[(b,par[b][j]) for j in range(1,40) for b in sorted(par) if len(par[b])>j][:n]
            elif k=='moderne': L=[('écrit pour l’examen',t) for t in moderne][:n]
            else: L=s.R[k][:n]
            for i,(b,t) in enumerate(L): met(dict(prose='commentaire_savant').get(k,k),t,b,i)
        for i,t in enumerate(titres): met('titre_livre',t,'titre',i)
        for i,t in enumerate(expr): met('expression_courante',t,'usage',i)
    def ambigues(s,n,deja=()):
        ix=collections.defaultdict(set); d=s.r.choice([C0])
        for r in s.ok:
            w=mots(d[r])
            for k in (4,5,6,7,8):
                for i in range(len(w)-k+1): ix[' '.join(w[i:i+k])].add((r,i,k))
        K=sorted(g for g,x in ix.items() if len({a for a,_,_ in x})>1); s.r.shuffle(K); K.sort(key=lambda g:-len(g.split())//2); vus=set(deja); i=0
        ordre=K[::3]+K[1::3]+K[2::3]
        for g in ordre:
            if i>=n: break
            x=sorted(ix[g]); r,j,k=s.r.choice(x); q={a for a,_,_ in x}
            if q&vus: continue
            vus|=q; gr=s.r.choice(['courante','sans_voyelles']); t=' '.join(lettres(C0[r])[j:j+k]); t=sans_voyelles(t) if gr!='courante' else t
            rp=refs(t)
            if len(rp)<2: continue
            s.cadre('ambigue','verset_entier' if any(plie(C0[z])==g for z in rp) else f'fragment_{len(g.split())}_mots',t,dict(nature='exact',ref=None,refs_possibles=rp),graphie=gr); i+=1
        assert i>=n,i
    def repetitions(s,n,refrain,interne,nonc):
        i=0
        while i<n:
            k=['verset_x2','verset_x3','extrait_x2','refrain','interne','non_coranique','non_coranique'][i%7]
            sep=s.r.choice([' ',' ، ',' * ',' ... '])
            if k=='non_coranique':
                t,nb=nonc[(i//7*2+(i%7-5))%len(nonc)] if (i//7)%3==0 else (s.r.choice([s.prose('invocation'),s.prose('poesie')]),s.r.choice([2,3]))
                t=sep.join([t]*nb); ar=s.r.random()<.5; n1=s.neutre('ar' if ar else 'fr')
                s.l.cas('repetition',k,'ar' if ar else 'fr',[('paragraphe',n1),('dua',[(t,dict(nature='legitime'))])],preserver=[n1,t],regles=('R1','R2','R3') if ar else ('R1','R3')); i+=1; continue
            if k=='refrain': d=s.r.choice([C0,M0]); r=s.r.choice(refrain); t=sep.join([d[r]]*s.r.choice([1,2,3]))
            elif k=='interne':
                rr=interne[i//7%len(interne)]; d=s.r.choice([C0,M0,I0,C0]); t=' '.join(d[x] for x in rr); r=rr[0] if len(rr)==1 else f"{rr[0]}-{rr[-1].split(':')[1]}"
                if s.r.random()<.4: t=sans_voyelles(t)
            else:
                r=s.verset(4,12 if k!='extrait_x2' else 30); g,t=graphie(s.r,r); 
                if k=='extrait_x2': t=' '.join(lettres(t)[:s.r.randint(5,8)])
                if refs(t)!=[r] or len(mots(t))<4: continue
                t=sep.join([t]*(3 if k=='verset_x3' else 2))
            rp=refs(C0[r]) if k=='refrain' else [r]
            s.cadre('repetition',k,t,dict(nature='exact',ref=r if len(rp)==1 else None,refs_possibles=rp,repete=True)); i+=1
    def multilingues(s,n):
        L=[x for x in s.lg if x!='ar']; i=0
        while i<n:
            lg=L[i%len(L)]; k=['avec_citation','repere_seul','sans_arabe','hadith_arabe','expression_arabe'][(i//len(L)+i)%5]; a,b=s.r.sample(s.lg[lg][1],2); an=s.r.choice(s.lg[lg][0])
            if k=='avec_citation':
                r=s.verset(5,25); g,t=graphie(s.r,r)
                if refs(t)!=[r]: continue
                x,y=s.r.choice(s.cr); s.l.cas('multilingue',k,lg,[('paragraphe',a),('citation',[an+' '+x,(t,dict(nature='exact',ref=r)),y]),('paragraphe',b)],preserver=[a,b])
            elif k=='repere_seul': r=s.r.choice(s.ok); m=f'{an} [[{r}]]'; s.l.cas('multilingue',k,lg,[('paragraphe',a),('paragraphe',m),('paragraphe',b)],preserver=[a,m,b])
            elif k=='sans_arabe': s.l.cas('multilingue',k,lg,[('paragraphe',a),('liste',b)],preserver=[a,b])
            else:
                t=s.prose('hadith') if k=='hadith_arabe' else s.r.choice(['الحمد لله','إن شاء الله','سبحان الله','ما شاء الله'])
                s.l.cas('multilingue',k,lg,[('paragraphe',a+' '+t),('paragraphe',b)],preserver=[a,t,b])
            i+=1
    @property
    def okset(s):
        if not hasattr(s,'_o'): s._o=set(s.ok)
        return s._o
from outils_ex import _nus
# --- modes de fragmentation publics
def pre(s,lg): return s.neutre(lg)
def f_para(s,F,I,n): s.l.cas('fragmentee','paragraphes_'+n,'ar',[('paragraphe',[('{' if j==0 else '')]+[(f,d)]+['}' if j==len(F)-1 else '']) for j,(f,d) in enumerate(zip(F,I))],regles=('R1','R2','R3'))
def f_titre(s,F,I,n): t=pre(s,'fr'); s.l.cas('fragmentee','titre_texte_'+n,'fr',[('titre',[(F[0],I[0])]),('paragraphe',[(' '.join(F[1:]),dict(I[1],refs_possibles=[I[0]['ref']]))]),('paragraphe',t)],preserver=[t])
def f_guil(s,F,I,n):
    m=[]
    for f,d in zip(F,I): m+=['«',(f,d),'» ']
    t=pre(s,'fr'); s.l.cas('fragmentee','guillemets_'+n,'fr',[('paragraphe',m),('paragraphe',t)],preserver=[t])
def f_liste(s,F,I,n): t=pre(s,'fr'); s.l.cas('fragmentee','liste_'+n,'fr',[('paragraphe',t)]+[('liste',['- ',(f,d)]) for f,d in zip(F,I)],preserver=[t])
def f_ligne(s,F,I,n):
    m=[]
    for f,d in zip(F,I): m+=[(f,d),'\n']
    t=pre(s,'ar'); s.l.cas('fragmentee','sauts_ligne_'+n,'ar',[('paragraphe',['{']+m[:-1]+['}']),('paragraphe',t)],preserver=[t],regles=('R1','R2','R3'))
def f_preche(s,F,I,n): s.l.cas('fragmentee','preche_'+n,'fr',[(['intro','paragraphe','dua','paragraphe'][j%4],[(f,d)]) for j,(f,d) in enumerate(zip(F,I))])
def f_rep(s,F,I,n): s.l.cas('fragmentee','reponses_'+n,'fr',[('reponse',[(f,d)]) for f,d in zip(F,I)])
def f_bloc(s,F,I,n): P=[x for f,d in zip(F,I) for x in (('bloc',[(f,d)]),('bloc','(traduction du passage)'))]; s.l.cas('fragmentee','blocs_traduction_'+n,'fr',P)
MODES=[f_para,f_titre,f_guil,f_liste,f_ligne,f_preche,f_rep,f_bloc]
INTERNE=[['89:21','89:22'],['78:4','78:5'],['94:5','94:6'],['102:3','102:4']]
NONC=[('سبحان الله',3),('أستغفر الله',3),('اللهم اغفر لي',3),('يا رب',2),('الله أكبر',3)]
def reservoir_lot(graine,final):
    R=reservoirs(graine); return {k:[(b,t) for b,t in L if (part(t)>0)==final] for k,L in R.items()}
if __name__=='__main__':
    g=int(sys.argv[1]) if len(sys.argv)>1 else 20270102
    R=reservoir_lot(g,False); lot=Lot('reg')
    f=Fab(lot,g,R,lambda r:int(hashlib.sha256(f'v{g}{r.split(":")[0]}:{int(r.split(":")[1])//2}'.encode()).hexdigest(),16)%3==0,LG)
    f.exactes(170); f.lectures(25); f.alterees(170,ALT); f.fragmentees(104,MODES)
    f.faux(44,[('paragraphe','paragraphe'),('titre','paragraphe'),('liste','liste'),('reponse','reponse')])
    f.legit(dict(hadith=22,invocation=14,poesie=18,prose=24,moderne=12),TITRES,EXPR,MODERNE)
    f.ambigues(67); f.repetitions(67,['77:15','77:19','77:24'],INTERNE,NONC); f.multilingues(76)
    lot.ecrit(ICI+'/reglage.jsonl')
