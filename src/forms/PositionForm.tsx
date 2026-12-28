import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { InfoHint } from '../components/InfoHint'
import type {
  Position, Konto, Anlageklasse,
  AktieETFPosition, ZinsPosition, VLPosition, SonstigesPosition, SparbuchPosition,
  ZinsgutschriftArt, KuendigungsfristEinheit,
} from '../types'

const ANLAGEKLASSEN: Anlageklasse[] = ['Aktie', 'ETF', 'VL', 'Zinssparen', 'Sparbrief', 'Festgeld', 'Sparbuch', 'Sonstiges']
const ZINSGUTSCHRIFT: ZinsgutschriftArt[] = ['laufend', 'jährlich', 'Ende']
const WAEHRUNGEN = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD']

interface Props {
  initial?: Position
  konten: Konto[]
  onSave: (p: Position) => void
  onCancel: () => void
}

export function PositionForm({ initial, konten, onSave, onCancel }: Props) {
  const [anlageklasse, setAnlageklasse] = useState<Anlageklasse>(initial?.anlageklasse ?? 'ETF')
  const [kontoId, setKontoId] = useState(initial?.kontoId ?? konten[0]?.id ?? '')
  const [name, setName] = useState(initial?.name ?? '')
  const [notiz, setNotiz] = useState(initial?.notiz ?? '')

  // Aktie/ETF
  const ini = initial?.anlageklasse === 'Aktie' || initial?.anlageklasse === 'ETF' ? initial as AktieETFPosition : null
  const [isin, setIsin] = useState(ini?.isin ?? '')
  const [ticker, setTicker] = useState(ini?.ticker ?? '')
  const [stueckzahl, setStueckzahl] = useState(String(ini?.stueckzahl ?? ''))
  const [einstandskurs, setEinstandskurs] = useState(String(ini?.einstandskurs ?? ''))
  const [waehrung, setWaehrung] = useState(ini?.waehrung ?? 'EUR')
  const [kaufdatum, setKaufdatum] = useState(ini?.kaufdatum ?? '')
  const [manuellerKurs, setManuellerKurs] = useState(String(ini?.aktuellerKurs ?? ''))
  const [weitereOffen, setWeitereOffen] = useState(Boolean(ini?.isin || ini?.ticker || ini?.aktuellerKurs))
  const [preisModus, setPreisModus] = useState<'stueck' | 'gesamt'>('stueck')
  const [investText, setInvestText] = useState(
    ini && ini.stueckzahl && ini.einstandskurs ? String(+(ini.stueckzahl * ini.einstandskurs).toFixed(2)) : ''
  )

  // Zins
  const iniz = (initial?.anlageklasse === 'Zinssparen' || initial?.anlageklasse === 'Sparbrief' || initial?.anlageklasse === 'Festgeld') ? initial as ZinsPosition : null
  const [anlagebetrag, setAnlagebetrag] = useState(String(iniz?.anlagebetrag ?? ''))
  const [zinssatz, setZinssatz] = useState(String(iniz?.zinssatz ?? ''))
  const [startDatum, setStartDatum] = useState(iniz?.startDatum ?? '')
  const [laufzeitEnde, setLaufzeitEnde] = useState(iniz?.laufzeitEnde ?? '')
  const [zinsgutschrift, setZinsgutschrift] = useState<ZinsgutschriftArt>(iniz?.zinsgutschrift ?? 'jährlich')
  const [kuendModus, setKuendModus] = useState<'kein' | 'datum' | 'frist'>(
    iniz?.kuendigungsterminDatum ? 'datum' : (iniz?.kuendigungsfrist ? 'frist' : 'kein')
  )
  const [kuendDatum, setKuendDatum] = useState(iniz?.kuendigungsterminDatum ?? '')
  const [kuendFrist, setKuendFrist] = useState(String(iniz?.kuendigungsfrist ?? '3'))
  const [kuendEinheit, setKuendEinheit] = useState<KuendigungsfristEinheit>(iniz?.kuendigungsfristEinheit ?? 'Monate')

  // VL
  const inivl = initial?.anlageklasse === 'VL' ? initial as VLPosition : null
  const [anbieter, setAnbieter] = useState(inivl?.anbieter ?? '')
  const [monatsBetrag, setMonatsBetrag] = useState(String(inivl?.monatsBetrag ?? ''))
  const [laufzeit, setLaufzeit] = useState(String(inivl?.laufzeit ?? ''))
  const [sperrfristEnde, setSperrfristEnde] = useState(inivl?.sperrfristEnde ?? '')
  const [vlStand, setVlStand] = useState(String(inivl?.aktuellerStand ?? ''))

  // Sonstiges
  const inis = initial?.anlageklasse === 'Sonstiges' ? initial as SonstigesPosition : null
  const [sonstigesWert, setSonstigesWert] = useState(String(inis?.aktuellWert ?? ''))

  // Sparbuch
  const inisb = initial?.anlageklasse === 'Sparbuch' ? initial as SparbuchPosition : null
  const [sbBank, setSbBank] = useState(inisb?.bank ?? '')
  const [sbGuthaben, setSbGuthaben] = useState(String(inisb?.guthaben ?? ''))
  const [sbZins, setSbZins] = useState(String(inisb?.zinssatz ?? ''))
  const [sbZinsgut, setSbZinsgut] = useState<ZinsgutschriftArt>(inisb?.zinsgutschrift ?? 'jährlich')
  const [sbKuendFrist, setSbKuendFrist] = useState(String(inisb?.kuendigungsfrist ?? ''))
  const [sbKuendEinheit, setSbKuendEinheit] = useState<KuendigungsfristEinheit>(inisb?.kuendigungsfristEinheit ?? 'Monate')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const base = { id: initial?.id ?? crypto.randomUUID(), kontoId, name: name.trim(), notiz: notiz.trim() || undefined }

    let pos: Position
    if (anlageklasse === 'Aktie' || anlageklasse === 'ETF') {
      const stkN = Number(stueckzahl) || 0
      const finalEinstand = preisModus === 'gesamt'
        ? (stkN > 0 ? Number(investText) / stkN : 0)
        : Number(einstandskurs)
      pos = { ...base, anlageklasse, isin: isin || undefined, ticker: ticker || undefined, stueckzahl: Number(stueckzahl), einstandskurs: finalEinstand, waehrung, aktuellerKurs: manuellerKurs ? Number(manuellerKurs) : ini?.aktuellerKurs, kursZeitstempel: ini?.kursZeitstempel, kaufdatum: kaufdatum || undefined, jaehresDividende: ini?.jaehresDividende }
    } else if (anlageklasse === 'Zinssparen' || anlageklasse === 'Sparbrief' || anlageklasse === 'Festgeld') {
      pos = { ...base, anlageklasse, anlagebetrag: Number(anlagebetrag), zinssatz: Number(zinssatz), startDatum, laufzeitEnde, zinsgutschrift,
        kuendigungsterminDatum: kuendModus === 'datum' && kuendDatum ? kuendDatum : undefined,
        kuendigungsfrist: kuendModus === 'frist' ? Number(kuendFrist) : undefined,
        kuendigungsfristEinheit: kuendModus === 'frist' ? kuendEinheit : undefined,
      }
    } else if (anlageklasse === 'VL') {
      pos = { ...base, anlageklasse, anbieter, monatsBetrag: Number(monatsBetrag), laufzeit: Number(laufzeit), sperrfristEnde, aktuellerStand: Number(vlStand) }
    } else if (anlageklasse === 'Sparbuch') {
      pos = { ...base, anlageklasse, bank: sbBank || undefined, guthaben: Number(sbGuthaben), zinssatz: Number(sbZins), zinsgutschrift: sbZinsgut,
        kuendigungsfrist: sbKuendFrist ? Number(sbKuendFrist) : undefined,
        kuendigungsfristEinheit: sbKuendFrist ? sbKuendEinheit : undefined }
    } else {
      pos = { ...base, anlageklasse: 'Sonstiges', aktuellWert: Number(sonstigesWert) }
    }
    onSave(pos)
  }

  const inputCls = "w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-[#38383a] bg-white dark:bg-[#2c2c2e] text-sm"
  const labelCls = "block text-sm font-medium mb-1"

  // Live preview for Aktie/ETF
  const pvStk = Number(stueckzahl) || 0
  const pvEin = preisModus === 'gesamt' ? (pvStk > 0 ? Number(investText) / pvStk : 0) : (Number(einstandskurs) || 0)
  const pvInvestiert = pvStk * pvEin
  const pvKurs = Number(manuellerKurs) || ini?.aktuellerKurs || 0
  const pvWert = pvKurs > 0 ? pvStk * pvKurs : pvInvestiert
  const pvPerfPct = pvKurs > 0 && pvInvestiert > 0 ? ((pvWert - pvInvestiert) / pvInvestiert) * 100 : null

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Anlageklasse */}
      <div>
        <label className={labelCls}>Anlageklasse</label>
        <div className="flex flex-wrap gap-2">
          {ANLAGEKLASSEN.map(k => (
            <button key={k} type="button" onClick={() => setAnlageklasse(k)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${anlageklasse === k ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 dark:border-[#38383a] text-gray-600 dark:text-gray-400'}`}>
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Konto */}
      {konten.length > 0 && (
        <div>
          <label className={labelCls}>Konto / Depot</label>
          <select className={inputCls} value={kontoId} onChange={e => setKontoId(e.target.value)}>
            {konten.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </div>
      )}

      {/* Name */}
      <div>
        <label className={labelCls}>Bezeichnung</label>
        <input className={inputCls} value={name} onChange={e => setName(e.target.value)} placeholder="z. B. iShares MSCI World" required autoFocus />
      </div>

      {/* Aktie / ETF */}
      {(anlageklasse === 'Aktie' || anlageklasse === 'ETF') && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Stückzahl</label>
              <input className={inputCls} type="number" min="0" step="0.0001" inputMode="decimal" value={stueckzahl} onChange={e => setStueckzahl(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Kaufdatum (optional)</label>
              <input className={inputCls} type="date" value={kaufdatum} onChange={e => setKaufdatum(e.target.value)} />
            </div>
          </div>

          {/* Preis je Stück ODER investierter Gesamtbetrag */}
          <div>
            <div className="flex gap-2 mb-2">
              {([['stueck', 'Ø Einstand'], ['gesamt', 'Investiert gesamt']] as const).map(([m, lbl]) => (
                <button key={m} type="button" onClick={() => setPreisModus(m)}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-medium border transition-colors ${preisModus === m ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 dark:border-[#38383a] text-gray-600 dark:text-gray-400'}`}>
                  {lbl}
                </button>
              ))}
              <InfoHint label="Einstand oder Gesamtbetrag" text="Gib entweder den Preis je Stück (Einstandskurs) oder den insgesamt investierten Betrag ein – das jeweils andere wird aus der Stückzahl berechnet." />
            </div>
            {preisModus === 'stueck' ? (
              <input className={inputCls} type="number" min="0" step="0.01" inputMode="decimal" value={einstandskurs} onChange={e => setEinstandskurs(e.target.value)} placeholder="Ø Einstand je Stück €" required />
            ) : (
              <input className={inputCls} type="number" min="0" step="0.01" inputMode="decimal" value={investText} onChange={e => setInvestText(e.target.value)} placeholder="Investierter Gesamtbetrag €" required />
            )}
          </div>

          {/* Live-Vorschau */}
          {pvStk > 0 && (pvEin > 0 || pvKurs > 0) && (
            <div className="rounded-xl bg-gray-50 dark:bg-[#2c2c2e] px-3 py-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">{pvKurs > 0 ? 'Aktueller Wert' : 'Investiert'}</span>
                <span className="font-semibold tabular-nums">{pvWert.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</span>
              </div>
              {pvPerfPct !== null && (
                <div className="flex justify-between mt-0.5">
                  <span className="text-gray-500 dark:text-gray-400">Performance</span>
                  <span className="font-semibold tabular-nums" style={{ color: pvPerfPct >= 0 ? '#34c759' : '#ef4444' }}>
                    {pvPerfPct >= 0 ? '+' : ''}{pvPerfPct.toLocaleString('de-DE', { maximumFractionDigits: 1 })} %
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Weitere Angaben (eingeklappt) */}
          <div>
            <button type="button" onClick={() => setWeitereOffen(o => !o)}
              className="flex items-center gap-1 text-sm font-medium text-blue-600">
              {weitereOffen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              Weitere Angaben
            </button>
            {weitereOffen && (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>ISIN
                      <InfoHint label="ISIN" text="Internationale 12-stellige Wertpapierkennnummer, eindeutig für jede Aktie oder jeden ETF (z. B. IE00B4L5Y983). Hilft beim automatischen Kursabruf." />
                    </label>
                    <input className={inputCls} value={isin} onChange={e => setIsin(e.target.value)} placeholder="IE00B4L5Y983" />
                  </div>
                  <div>
                    <label className={labelCls}>Ticker</label>
                    <input className={inputCls} value={ticker} onChange={e => setTicker(e.target.value)} placeholder="ETR:EXS1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Währung</label>
                    <select className={inputCls} value={waehrung} onChange={e => setWaehrung(e.target.value)}>
                      {WAEHRUNGEN.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Kurs manuell
                      <InfoHint label="Kurs manuell überschreiben" text="Normalerweise wird der aktuelle Kurs automatisch geholt. Trage hier einen Wert ein, wenn kein automatischer Kurs verfügbar ist oder du ihn überschreiben willst." />
                    </label>
                    <input className={inputCls} type="number" min="0" step="0.01" inputMode="decimal" value={manuellerKurs} onChange={e => setManuellerKurs(e.target.value)} placeholder="z. B. 92.50" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Zinssparen / Sparbrief / Festgeld */}
      {(anlageklasse === 'Zinssparen' || anlageklasse === 'Sparbrief' || anlageklasse === 'Festgeld') && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Anlagebetrag €</label>
              <input className={inputCls} type="number" min="0" step="0.01" value={anlagebetrag} onChange={e => setAnlagebetrag(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Zinssatz % p. a.
                <InfoHint label="Zinssatz & Zinsbindung" text="Jährlicher Zinssatz (% p. a.). Bei Festgeld und Sparbrief ist er über die ganze Laufzeit fest – das nennt man Zinsbindung. Bei Tagesgeld oder Sparbuch ist er meist variabel." />
              </label>
              <input className={inputCls} type="number" min="0" step="0.01" value={zinssatz} onChange={e => setZinssatz(e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Startdatum</label>
              <input className={inputCls} type="date" value={startDatum} onChange={e => setStartDatum(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Laufzeitende</label>
              <input className={inputCls} type="date" value={laufzeitEnde} onChange={e => setLaufzeitEnde(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className={labelCls}>Zinsgutschrift
              <InfoHint label="Zinsgutschrift" text="Wann die Zinsen deinem Konto gutgeschrieben werden: laufend, einmal jährlich oder erst am Laufzeitende." />
            </label>
            <div className="flex gap-2">
              {ZINSGUTSCHRIFT.map(z => (
                <button key={z} type="button" onClick={() => setZinsgutschrift(z)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${zinsgutschrift === z ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 dark:border-[#38383a] text-gray-600 dark:text-gray-400'}`}>
                  {z}
                </button>
              ))}
            </div>
          </div>

          {/* Kündigungstermin (optional) */}
          <div>
            <label className={labelCls}>Kündigungstermin (optional)
              <InfoHint label="Kündigungstermin" text="Wann du spätestens kündigen musst. Entweder als festes Datum, oder als Frist vor dem Laufzeitende – daraus wird der späteste Kündigungstermin berechnet und in den Terminen angezeigt." />
            </label>
            <div className="flex gap-2">
              {(['kein', 'datum', 'frist'] as const).map(m => (
                <button key={m} type="button" onClick={() => setKuendModus(m)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${kuendModus === m ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 dark:border-[#38383a] text-gray-600 dark:text-gray-400'}`}>
                  {m === 'kein' ? 'Keiner' : m === 'datum' ? 'Datum' : 'Frist'}
                </button>
              ))}
            </div>
            {kuendModus === 'datum' && (
              <input className={`${inputCls} mt-2`} type="date" value={kuendDatum} onChange={e => setKuendDatum(e.target.value)} />
            )}
            {kuendModus === 'frist' && (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <input className={inputCls} type="number" min="0" inputMode="numeric" value={kuendFrist} onChange={e => setKuendFrist(e.target.value)} placeholder="z. B. 3" />
                <select className={inputCls} value={kuendEinheit} onChange={e => setKuendEinheit(e.target.value as KuendigungsfristEinheit)}>
                  {(['Tage', 'Wochen', 'Monate'] as KuendigungsfristEinheit[]).map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            )}
          </div>
        </>
      )}

      {/* VL */}
      {anlageklasse === 'VL' && (
        <>
          <div>
            <label className={labelCls}>Anbieter / Fonds</label>
            <input className={inputCls} value={anbieter} onChange={e => setAnbieter(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Monatsbetrag €</label>
              <input className={inputCls} type="number" min="0" step="0.01" value={monatsBetrag} onChange={e => setMonatsBetrag(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Laufzeit (Monate)</label>
              <input className={inputCls} type="number" min="1" value={laufzeit} onChange={e => setLaufzeit(e.target.value)} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Sperrfristende</label>
              <input className={inputCls} type="date" value={sperrfristEnde} onChange={e => setSperrfristEnde(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Aktueller Stand €</label>
              <input className={inputCls} type="number" min="0" step="0.01" value={vlStand} onChange={e => setVlStand(e.target.value)} required />
            </div>
          </div>
        </>
      )}

      {/* Sparbuch */}
      {anlageklasse === 'Sparbuch' && (
        <>
          <div>
            <label className={labelCls}>Bank</label>
            <input className={inputCls} value={sbBank} onChange={e => setSbBank(e.target.value)} placeholder="z. B. Sparkasse" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Guthaben €
                <InfoHint label="Guthaben" text="Dein aktuelles Guthaben auf dem Sparbuch. Einzahlungen und Abhebungen trägst du hier ein, indem du den Betrag anpasst." />
              </label>
              <input className={inputCls} type="number" min="0" step="0.01" inputMode="decimal" value={sbGuthaben} onChange={e => setSbGuthaben(e.target.value)} required autoFocus />
            </div>
            <div>
              <label className={labelCls}>Zinssatz % p. a.
                <InfoHint label="Zinssatz (variabel)" text="Der Zinssatz beim Sparbuch ist meist variabel – du kannst ihn jederzeit anpassen, wenn die Bank ihn ändert." />
              </label>
              <input className={inputCls} type="number" min="0" step="0.01" inputMode="decimal" value={sbZins} onChange={e => setSbZins(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className={labelCls}>Zinsgutschrift
              <InfoHint label="Zinsgutschrift" text="Wann die Zinsen deinem Sparbuch gutgeschrieben werden – beim Sparbuch üblicherweise einmal jährlich." />
            </label>
            <div className="flex gap-2">
              {ZINSGUTSCHRIFT.map(z => (
                <button key={z} type="button" onClick={() => setSbZinsgut(z)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${sbZinsgut === z ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 dark:border-[#38383a] text-gray-600 dark:text-gray-400'}`}>
                  {z}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={labelCls}>Kündigungsfrist (optional)
              <InfoHint label="Kündigungsfrist" text="Viele Sparbücher erlauben nur eine begrenzte Abhebung pro Monat ohne Kündigung. Trage hier die Frist ein, falls für größere Abhebungen eine Kündigung nötig ist." />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} type="number" min="0" inputMode="numeric" value={sbKuendFrist} onChange={e => setSbKuendFrist(e.target.value)} placeholder="z. B. 3" />
              <select className={inputCls} value={sbKuendEinheit} onChange={e => setSbKuendEinheit(e.target.value as KuendigungsfristEinheit)}>
                {(['Tage', 'Wochen', 'Monate'] as KuendigungsfristEinheit[]).map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
        </>
      )}

      {/* Sonstiges */}
      {anlageklasse === 'Sonstiges' && (
        <div>
          <label className={labelCls}>Aktueller Wert €</label>
          <input className={inputCls} type="number" min="0" step="0.01" value={sonstigesWert} onChange={e => setSonstigesWert(e.target.value)} required />
        </div>
      )}

      {/* Notiz */}
      <div>
        <label className={labelCls}>Notiz (optional)</label>
        <input className={inputCls} value={notiz} onChange={e => setNotiz(e.target.value)} placeholder="Freitext" />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-[#38383a] text-sm font-medium">Abbrechen</button>
        <button type="submit" className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-sm font-medium">Speichern</button>
      </div>
    </form>
  )
}
