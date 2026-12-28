import 'fake-indexeddb/auto'
import { describe, it, expect, beforeAll } from 'vitest'

// Minimal localStorage shim for the node test env (db reads/writes the API key there).
beforeAll(() => {
  if (typeof globalThis.localStorage === 'undefined') {
    const store = new Map<string, string>()
    globalThis.localStorage = {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => { store.set(k, String(v)) },
      removeItem: (k: string) => { store.delete(k) },
      clear: () => store.clear(),
      key: (i: number) => [...store.keys()][i] ?? null,
      get length() { return store.size },
    } as Storage
  }
})

import { exportAllData, importAllData, type BackupPayload } from '../src/db'

function seed(): BackupPayload {
  return {
    version: 3,
    exportedAt: '2026-12-28T00:00:00.000Z',
    apiKey: null,
    konten: [{ id: 'k1', name: 'Depot', typ: 'Depot' }],
    positionen: [{ id: 'p1', kontoId: 'k1', name: 'MSCI World', anlageklasse: 'ETF', stueckzahl: 10, einstandskurs: 80, waehrung: 'EUR' }],
    sparplaene: [],
    sparziele: [],
    vertraege: [],
    snapshots: [],
    kaeufe: [],
    ausgaben: [],
    einnahmen: [],
    wiederkehrendeEinnahmen: [],
    schulden: [{ id: 's1', name: 'Kredit', glaeubiger: 'Bank', restbetrag: 5000, zinssatz: 3, monatlicheRate: 200, startDatum: '2026-01-01', kategorie: 'Ratenkredit' }],
  } as BackupPayload
}

describe('backup import/export roundtrip (real IndexedDB)', () => {
  it('imports then exports identical data', async () => {
    const data = seed()
    await importAllData(data)
    const out = await exportAllData()
    expect(out.konten).toEqual(data.konten)
    expect(out.positionen).toEqual(data.positionen)
    expect(out.schulden).toEqual(data.schulden)
  })

  it('a second import fully replaces the previous data', async () => {
    await importAllData(seed())
    const replacement = { ...seed(), konten: [{ id: 'k2', name: 'Tagesgeld', typ: 'Tagesgeld' }], positionen: [], schulden: [] }
    await importAllData(replacement as BackupPayload)
    const out = await exportAllData()
    expect(out.konten).toEqual(replacement.konten)
    expect(out.positionen).toEqual([])
    expect(out.schulden).toEqual([])
  })

  it('rejects a corrupt payload WITHOUT destroying existing data', async () => {
    await importAllData(seed())
    const corrupt = { version: 3, konten: 'not-an-array' } as unknown as BackupPayload
    await expect(importAllData(corrupt)).rejects.toThrow()
    // Existing data must still be intact (atomic + pre-validation).
    const out = await exportAllData()
    expect(out.konten).toEqual(seed().konten)
    expect(out.positionen).toEqual(seed().positionen)
  })
})
