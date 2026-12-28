import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchJson } from '../src/providers/quotes'

afterEach(() => vi.unstubAllGlobals())

describe('fetchJson — resilient quote fetch', () => {
  it('fails fast and clearly when offline', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    await expect(fetchJson('https://api.twelvedata.com/price')).rejects.toThrow('Keine Internetverbindung')
  })

  it('returns parsed JSON on success', async () => {
    vi.stubGlobal('navigator', { onLine: true })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ price: '42.5' }), { status: 200 })))
    await expect(fetchJson('https://api.twelvedata.com/price')).resolves.toEqual({ price: '42.5' })
  })

  it('maps a non-ok response to a clear German error', async () => {
    vi.stubGlobal('navigator', { onLine: true })
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })))
    await expect(fetchJson('https://api.twelvedata.com/price')).rejects.toThrow(/Kursabruf fehlgeschlagen \(HTTP 404\)/)
  })
})
