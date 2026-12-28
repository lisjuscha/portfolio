import 'fake-indexeddb/auto'
import { describe, it, expect } from 'vitest'
import { openDB } from 'idb'
import { getDB } from '../src/db'

// Schema as of version 2 (v1 stores + ausgaben). getDB() (v3) must add the
// v3 stores without losing the v2 data.
describe('DB migration v2 → v3 (real IndexedDB)', () => {
  it('preserves v2 data (incl. ausgaben) and adds the v3 stores empty', async () => {
    const v2 = await openDB('portfolio', 2, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('konten', { keyPath: 'id' })
          db.createObjectStore('positionen', { keyPath: 'id' })
          db.createObjectStore('sparplaene', { keyPath: 'id' }).createIndex('by-position', 'positionId')
          db.createObjectStore('sparziele', { keyPath: 'id' })
          db.createObjectStore('vertraege', { keyPath: 'id' })
          db.createObjectStore('snapshots', { keyPath: 'id' }).createIndex('by-datum', 'datum')
          db.createObjectStore('kaeufe', { keyPath: 'id' }).createIndex('by-position', 'positionId')
        }
        if (oldVersion < 2) {
          db.createObjectStore('ausgaben', { keyPath: 'id' }).createIndex('by-datum', 'datum')
        }
      },
    })
    await v2.put('konten', { id: 'k1', name: 'Giro', typ: 'Sonstiges' })
    await v2.put('ausgaben', { id: 'a1', datum: '2026-01-10', betrag: 42.5, kategorie: 'Lebensmittel' })
    v2.close()

    const db = await getDB()
    expect(db.version).toBe(3)
    expect((await db.get('konten', 'k1'))?.name).toBe('Giro')
    expect((await db.get('ausgaben', 'a1'))?.betrag).toBe(42.5)
    expect(await db.getAll('einnahmen')).toEqual([])
    expect(await db.getAll('wiederkehrendeEinnahmen')).toEqual([])
    expect(await db.getAll('schulden')).toEqual([])
  })
})
