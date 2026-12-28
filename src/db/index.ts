import { openDB } from 'idb'
import type { DBSchema, IDBPDatabase } from 'idb'
import type { Konto, Position, Sparplan, Sparziel, Vertrag, WertSnapshot, Kauf, Ausgabe, Einnahme, WiederkehrendeEinnahme, Schuld } from '../types'
import { encryptBackup, decryptBackup } from '../utils/crypto'

interface PortfolioDB extends DBSchema {
  konten: { key: string; value: Konto }
  positionen: { key: string; value: Position }
  sparplaene: { key: string; value: Sparplan; indexes: { 'by-position': string } }
  sparziele: { key: string; value: Sparziel }
  vertraege: { key: string; value: Vertrag }
  snapshots: { key: string; value: WertSnapshot; indexes: { 'by-datum': string } }
  kaeufe: { key: string; value: Kauf; indexes: { 'by-position': string } }
  ausgaben: { key: string; value: Ausgabe; indexes: { 'by-datum': string } }
  einnahmen: { key: string; value: Einnahme; indexes: { 'by-datum': string } }
  wiederkehrendeEinnahmen: { key: string; value: WiederkehrendeEinnahme }
  schulden: { key: string; value: Schuld }
}

let dbInstance: IDBPDatabase<PortfolioDB> | null = null

export async function getDB(): Promise<IDBPDatabase<PortfolioDB>> {
  if (dbInstance) return dbInstance
  dbInstance = await openDB<PortfolioDB>('portfolio', 3, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore('konten', { keyPath: 'id' })
        db.createObjectStore('positionen', { keyPath: 'id' })
        const sparplaeneStore = db.createObjectStore('sparplaene', { keyPath: 'id' })
        sparplaeneStore.createIndex('by-position', 'positionId')
        db.createObjectStore('sparziele', { keyPath: 'id' })
        db.createObjectStore('vertraege', { keyPath: 'id' })
        const snapshotStore = db.createObjectStore('snapshots', { keyPath: 'id' })
        snapshotStore.createIndex('by-datum', 'datum')
        const kaufStore = db.createObjectStore('kaeufe', { keyPath: 'id' })
        kaufStore.createIndex('by-position', 'positionId')
      }
      if (oldVersion < 2) {
        const ausgabenStore = db.createObjectStore('ausgaben', { keyPath: 'id' })
        ausgabenStore.createIndex('by-datum', 'datum')
      }
      if (oldVersion < 3) {
        const einnahmenStore = db.createObjectStore('einnahmen', { keyPath: 'id' })
        einnahmenStore.createIndex('by-datum', 'datum')
        db.createObjectStore('wiederkehrendeEinnahmen', { keyPath: 'id' })
        db.createObjectStore('schulden', { keyPath: 'id' })
      }
    },
  })
  return dbInstance
}

// ─── Konten ───────────────────────────────────────────────────────────────────

export async function getAllKonten(): Promise<Konto[]> {
  return (await getDB()).getAll('konten')
}
export async function putKonto(k: Konto): Promise<void> {
  await (await getDB()).put('konten', k)
}
export async function deleteKonto(id: string): Promise<void> {
  await (await getDB()).delete('konten', id)
}

// ─── Positionen ───────────────────────────────────────────────────────────────

export async function getAllPositionen(): Promise<Position[]> {
  return (await getDB()).getAll('positionen')
}
export async function putPosition(p: Position): Promise<void> {
  await (await getDB()).put('positionen', p)
}
export async function deletePosition(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('positionen', id)
  const sparplaene = await db.getAllFromIndex('sparplaene', 'by-position', id)
  await Promise.all(sparplaene.map(s => db.delete('sparplaene', s.id)))
  const kaeufe = await db.getAllFromIndex('kaeufe', 'by-position', id)
  await Promise.all(kaeufe.map(k => db.delete('kaeufe', k.id)))
}

// ─── Sparplaene ───────────────────────────────────────────────────────────────

export async function getAllSparplaene(): Promise<Sparplan[]> {
  return (await getDB()).getAll('sparplaene')
}
export async function getSparplaeneForPosition(positionId: string): Promise<Sparplan[]> {
  return (await getDB()).getAllFromIndex('sparplaene', 'by-position', positionId)
}
export async function putSparplan(s: Sparplan): Promise<void> {
  await (await getDB()).put('sparplaene', s)
}
export async function deleteSparplan(id: string): Promise<void> {
  await (await getDB()).delete('sparplaene', id)
}

// ─── Sparziele ────────────────────────────────────────────────────────────────

export async function getAllSparziele(): Promise<Sparziel[]> {
  return (await getDB()).getAll('sparziele')
}
export async function putSparziel(z: Sparziel): Promise<void> {
  await (await getDB()).put('sparziele', z)
}
export async function deleteSparziel(id: string): Promise<void> {
  await (await getDB()).delete('sparziele', id)
}

// ─── Vertraege ────────────────────────────────────────────────────────────────

export async function getAllVertraege(): Promise<Vertrag[]> {
  return (await getDB()).getAll('vertraege')
}
export async function putVertrag(v: Vertrag): Promise<void> {
  await (await getDB()).put('vertraege', v)
}
export async function deleteVertrag(id: string): Promise<void> {
  await (await getDB()).delete('vertraege', id)
}

// ─── Snapshots ────────────────────────────────────────────────────────────────

export async function getAllSnapshots(): Promise<WertSnapshot[]> {
  return (await getDB()).getAll('snapshots')
}
export async function putSnapshot(s: WertSnapshot): Promise<void> {
  await (await getDB()).put('snapshots', s)
}
export async function getSnapshotForDate(datum: string): Promise<WertSnapshot | undefined> {
  return (await getDB()).getFromIndex('snapshots', 'by-datum', datum)
}

// ─── Käufe ────────────────────────────────────────────────────────────────────

export async function getAllKaeufe(): Promise<Kauf[]> {
  return (await getDB()).getAll('kaeufe')
}
export async function getKaeufeForPosition(positionId: string): Promise<Kauf[]> {
  return (await getDB()).getAllFromIndex('kaeufe', 'by-position', positionId)
}
export async function putKauf(k: Kauf): Promise<void> {
  await (await getDB()).put('kaeufe', k)
}
export async function deleteKauf(id: string): Promise<void> {
  await (await getDB()).delete('kaeufe', id)
}

// ─── Ausgaben ─────────────────────────────────────────────────────────────────

export async function getAllAusgaben(): Promise<Ausgabe[]> {
  return (await getDB()).getAll('ausgaben')
}
export async function putAusgabe(a: Ausgabe): Promise<void> {
  await (await getDB()).put('ausgaben', a)
}
export async function deleteAusgabe(id: string): Promise<void> {
  await (await getDB()).delete('ausgaben', id)
}

// ─── Einnahmen ────────────────────────────────────────────────────────────────

export async function getAllEinnahmen(): Promise<Einnahme[]> {
  return (await getDB()).getAll('einnahmen')
}
export async function putEinnahme(e: Einnahme): Promise<void> {
  await (await getDB()).put('einnahmen', e)
}
export async function deleteEinnahme(id: string): Promise<void> {
  await (await getDB()).delete('einnahmen', id)
}

// ─── WiederkehrendeEinnahmen ──────────────────────────────────────────────────

export async function getAllWiederkehrendeEinnahmen(): Promise<WiederkehrendeEinnahme[]> {
  return (await getDB()).getAll('wiederkehrendeEinnahmen')
}
export async function putWiederkehrendeEinnahme(w: WiederkehrendeEinnahme): Promise<void> {
  await (await getDB()).put('wiederkehrendeEinnahmen', w)
}
export async function deleteWiederkehrendeEinnahme(id: string): Promise<void> {
  await (await getDB()).delete('wiederkehrendeEinnahmen', id)
}

// ─── Schulden ─────────────────────────────────────────────────────────────────

export async function getAllSchulden(): Promise<Schuld[]> {
  return (await getDB()).getAll('schulden')
}
export async function putSchuld(s: Schuld): Promise<void> {
  await (await getDB()).put('schulden', s)
}
export async function deleteSchuld(id: string): Promise<void> {
  await (await getDB()).delete('schulden', id)
}

// ─── Backup ───────────────────────────────────────────────────────────────────

export const BACKUP_STORES = [
  'konten', 'positionen', 'sparplaene', 'sparziele', 'vertraege',
  'snapshots', 'kaeufe', 'ausgaben', 'einnahmen', 'wiederkehrendeEinnahmen', 'schulden',
] as const

export interface BackupPayload {
  version: 3
  exportedAt: string
  apiKey: string | null
  konten: Konto[]
  positionen: Position[]
  sparplaene: Sparplan[]
  sparziele: Sparziel[]
  vertraege: Vertrag[]
  snapshots: WertSnapshot[]
  kaeufe: Kauf[]
  ausgaben: Ausgabe[]
  einnahmen: Einnahme[]
  wiederkehrendeEinnahmen: WiederkehrendeEinnahme[]
  schulden: Schuld[]
}

export async function exportAllData(): Promise<BackupPayload> {
  const db = await getDB()
  const [
    konten, positionen, sparplaene, sparziele, vertraege,
    snapshots, kaeufe, ausgaben, einnahmen, wiederkehrendeEinnahmen, schulden,
  ] = await Promise.all([
    db.getAll('konten'),
    db.getAll('positionen'),
    db.getAll('sparplaene'),
    db.getAll('sparziele'),
    db.getAll('vertraege'),
    db.getAll('snapshots'),
    db.getAll('kaeufe'),
    db.getAll('ausgaben'),
    db.getAll('einnahmen'),
    db.getAll('wiederkehrendeEinnahmen'),
    db.getAll('schulden'),
  ])
  return {
    version: 3,
    exportedAt: new Date().toISOString(),
    apiKey: localStorage.getItem('portfolioApiKey'),
    konten, positionen, sparplaene, sparziele, vertraege,
    snapshots, kaeufe, ausgaben, einnahmen, wiederkehrendeEinnahmen, schulden,
  }
}

/**
 * Validates an untrusted backup payload BEFORE any data is touched, so a
 * foreign or corrupt file is rejected with a clear message instead of
 * wiping the user's data. Throws (German message) on anything unexpected.
 */
export function validateBackupPayload(payload: unknown): asserts payload is BackupPayload {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Backup-Datei ist leer oder beschädigt.')
  }
  const p = payload as Record<string, unknown>
  if (p.version !== 1 && p.version !== 2 && p.version !== 3) {
    throw new Error('Unbekanntes oder nicht unterstütztes Backup-Format.')
  }
  let present = 0
  for (const s of BACKUP_STORES) {
    const v = p[s]
    if (v === undefined || v === null) continue
    if (!Array.isArray(v)) {
      throw new Error(`Backup-Datei ist beschädigt (Feld „${s}" ist ungültig).`)
    }
    present++
  }
  if (present === 0) {
    throw new Error('Backup-Datei enthält keine bekannten Daten – vorhandene Daten bleiben unverändert.')
  }
}

export async function importAllData(payload: BackupPayload): Promise<void> {
  validateBackupPayload(payload)
  const db = await getDB()
  // Atomic: clear + rewrite happen in ONE transaction. If any write fails
  // (corrupt record, quota, interrupted), the whole transaction rolls back
  // and the user's existing data is left untouched — never a half-wiped DB.
  // All requests are issued synchronously (no await in between) so the idb
  // transaction stays active until tx.done.
  const tx = db.transaction(BACKUP_STORES, 'readwrite')
  const ops: Promise<unknown>[] = []
  for (const s of BACKUP_STORES) ops.push(tx.objectStore(s).clear())
  for (const s of BACKUP_STORES) {
    const rows = (payload as unknown as Record<string, unknown[]>)[s] ?? []
    // Heterogeneous stores in one generic loop: each row's concrete type is
    // guaranteed by validateBackupPayload + the export shape, so narrow via never.
    for (const r of rows) ops.push(tx.objectStore(s).put(r as never))
  }
  await Promise.all(ops)
  await tx.done

  if (payload.apiKey) localStorage.setItem('portfolioApiKey', payload.apiKey)
}

export async function exportEncrypted(password: string): Promise<string> {
  const payload = await exportAllData()
  const json = JSON.stringify(payload)
  const encrypted = await encryptBackup(json, password)
  localStorage.setItem('lastBackup', new Date().toISOString())
  return encrypted
}

export async function importEncrypted(ciphertext: string, password: string): Promise<BackupPayload> {
  const json = await decryptBackup(ciphertext, password)
  const payload = JSON.parse(json) as BackupPayload
  const v = (payload as { version: number }).version
  if (v !== 3 && v !== 2 && v !== 1) {
    throw new Error('Unbekanntes Backup-Format')
  }
  return payload
}
