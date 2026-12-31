import json
R='./docs/qualite/v4.5/essais/';E=json.load(open(R+'essai-3b.json'))['questions'];A={q['id']:q['passages_attendus'] for q in json.load(open(R+'questions.json'))['questions']};Q=[]
for q in E:
  p=q['plan'];l=[(q['question'],'texte')]+[(r,'plan') for r in p['recherches']]+[(s['texte'],'sous') for s in p['sous_questions']]+[(r,'plan') for s in p['sous_questions'] for r in s['recherches']]
  if p.get('citation_ar'):l.append((p['citation_ar'],'plan'))
  for i,(t,g) in enumerate(l):Q.append({'id':f"plan:{q['id']}:{g}:{i}",'q':t})
json.dump(Q,open('q-plans.json','w'),ensure_ascii=False);json.dump(A,open('a-plans.json','w'));print(len(Q),A)
