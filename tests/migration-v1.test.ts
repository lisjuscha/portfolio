import 'fake-indexeddb/auto'
import { describe, it, expect } from 'vitest'
import { openDB } from 'idb'
import { getDB } from '../src/db'

// Recreate the schema exactly as version 1 shipped it, then let the app's
// getDB() (version 3) run its real upgrade and assert nothing is lost.
describe('DB migration v1 → v3 (real IndexedDB)', () => {
  it('preserves v1 data and adds the v2/v3 stores empty', async () => {
    const v1 = await openDB('portfolio', 1, {
      upgrade(db) {
        db.createObjectStore('konten', { keyPath: 'id' })
        db.createObjectStore('positionen', { keyPath: 'id' })
        db.createObjectStore('sparplaene', { keyPath: 'id' }).createIndex('by-position', 'positionId')
        db.createObjectStore('sparziele', { keyPath: 'id' })
        db.createObjectStore('vertraege', { keyPath: 'id' })
        db.createObjectStore('snapshots', { keyPath: 'id' }).createIndex('by-datum', 'datum')
        db.createObjectStore('kaeufe', { keyPath: 'id' }).createIndex('by-position', 'positionId')
      },
    })
    await v1.put('konten', { id: 'k1', name: 'Depot', typ: 'Depot' })
    await v1.put('positionen', { id: 'p1', kontoId: 'k1', name: 'ETF', anlageklasse: 'ETF', stueckzahl: 5, einstandskurs: 100, waehrung: 'EUR' })
    await v1.put('vertraege', { id: 'v1', name: 'Netflix', anbieter: 'Netflix', kategorie: 'Abo', betrag: 12.99, zahlungsintervall: 'monatlich', naechsteAbbuchung: '2026-01-15', vertragsbeginn: '2025-01-01', kuendigungsfrist: 1, kuendigungsfristEinheit: 'Monate', automatischeVerlaengerung: true, status: 'aktiv' })
    v1.close()

    const db = await getDB()
    expect(db.version).toBe(3)
    // v1 data survived
    expect(await db.getAll('konten')).toHaveLength(1)
    expect((await db.get('positionen', 'p1'))?.name).toBe('ETF')
    expect((await db.get('vertraege', 'v1'))?.betrag).toBe(12.99)
    // new stores exist and are empty
    expect(await db.getAll('ausgaben')).toEqual([])
    expect(await db.getAll('einnahmen')).toEqual([])
    expect(await db.getAll('wiederkehrendeEinnahmen')).toEqual([])
    expect(await db.getAll('schulden')).toEqual([])
  })
})
