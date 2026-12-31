import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const lire = n => JSON.parse(readFileSync(new URL(`../docs/qualite/v10/${n}.json`, import.meta.url), 'utf8'))

test('4D.1 : les tableaux correspondent aux registres', () => {
  const sortie = execFileSync('python3', ['outils/qualite/impact-4d1.py', '--verifier'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' })
  assert.match(sortie, /à jour/)
})

test('4D.1 : chaque erreur a une seule cause principale et les totaux tombent juste', () => {
  const { erreurs, causes } = lire('erreurs'), { erreurs: m } = lire('mesures')
  for (const e of erreurs) {
    assert.ok(causes[e.cause_principale], e.id)
    assert.ok(!e.causes_secondaires.includes(e.cause_principale), e.id)
  }
  const somme = o => Object.values(o).reduce((a, x) => a + (x.principale ?? x.n), 0)
  assert.equal(somme(m.causes), erreurs.length)
  assert.equal(somme(m.familles), erreurs.length)
})

test('4D.1 : toute référence dite possédée existe dans la bibliothèque', async () => {
  const { gunzipSync } = await import('node:zlib'), { readdirSync } = await import('node:fs'), cache = {}
  const refs = b => cache[b] ??= new Set(readdirSync(new URL(`../assets/livres/${b}/ar/`, import.meta.url)).flatMap(f =>
    JSON.parse(gunzipSync(readFileSync(new URL(`../assets/livres/${b}/ar/${f}`, import.meta.url)))).map(e => String(e[0]))))
  const { references } = lire('references-b'), { questions } = lire('meilleures-sources')
  const textes = [...references.filter(r => r.statut_acces !== 'externe').map(r => r.reference), ...Object.values(questions).flatMap(q => q.non_relie)]
  for (const t of textes) {
    const [, livre, suite] = t.match(/^(\w+) (.+)$/)
    for (const n of suite.match(/\d+:\d+|\d+[a-z]?/g)) assert.ok(refs(livre).has(n), `${livre} ${n}`)
  }
})
