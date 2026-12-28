import { describe, it, expect } from 'vitest'
import { validateBackupPayload } from '../src/db'

describe('validateBackupPayload', () => {
  const valid = {
    version: 3,
    exportedAt: '2026-12-28T00:00:00.000Z',
    apiKey: null,
    konten: [{ id: 'k1', name: 'Depot', typ: 'Depot' }],
    positionen: [],
    sparplaene: [],
    sparziele: [],
    vertraege: [],
    snapshots: [],
    kaeufe: [],
    ausgaben: [],
    einnahmen: [],
    wiederkehrendeEinnahmen: [],
    schulden: [],
  }

  it('accepts a well-formed v3 backup', () => {
    expect(() => validateBackupPayload(valid)).not.toThrow()
  })

  it('accepts older versions 1 and 2 (upgrade path on import)', () => {
    expect(() => validateBackupPayload({ ...valid, version: 1 })).not.toThrow()
    expect(() => validateBackupPayload({ ...valid, version: 2 })).not.toThrow()
  })

  it('rejects null / non-object without touching data', () => {
    expect(() => validateBackupPayload(null)).toThrow()
    expect(() => validateBackupPayload('backup')).toThrow()
    expect(() => validateBackupPayload(42)).toThrow()
  })

  it('rejects an unknown/missing version', () => {
    expect(() => validateBackupPayload({ ...valid, version: 99 })).toThrow(/Format/)
    const { version: _v, ...noVersion } = valid
    void _v
    expect(() => validateBackupPayload(noVersion)).toThrow(/Format/)
  })

  it('rejects a foreign file that has a version but no known stores', () => {
    expect(() => validateBackupPayload({ version: 3, something: 'else' })).toThrow(/keine bekannten Daten/)
  })

  it('rejects a corrupt file where a store field is not an array', () => {
    expect(() => validateBackupPayload({ ...valid, positionen: { bad: true } })).toThrow(/beschädigt/)
    expect(() => validateBackupPayload({ ...valid, konten: 'oops' })).toThrow(/beschädigt/)
  })
})
