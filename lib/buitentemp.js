import { isCloudflareIp } from './client-ip.js'

/**
 * Hulpfuncties voor /api/buitentemp/: de verwachte buitentemperatuur van
 * vannacht, opgehaald door onze server in plaats van door de browser. De
 * verwachting komt van MET Norway (api.met.no, CC BY 4.0); die krijgt alleen
 * een afgerond rastervak, nooit het IP-adres van de bezoeker.
 * Staat zo in het privacybeleid, met de bronvermelding. Verandert dit, pas dat
 * dan aan.
 */

// Raster voor de cache en voor de vraag aan MET Norway: 0,25 graad is in
// Nederland ongeveer 28 km noord-zuid en 17 km oost-west.
export const RASTER = 0.25

export function rondAf(graden) {
  return Number((Math.round(graden / RASTER) * RASTER).toFixed(2))
}

/** Getal uit een header, of null als het leeg, onzin of buiten bereik is. */
export function leesCoord(waarde, max) {
  if (waarde == null || String(waarde).trim() === '') return null
  const n = Number(waarde)
  if (!Number.isFinite(n) || Math.abs(n) > max) return null
  return n
}

/**
 * Kwam dit verzoek echt via Cloudflare binnen? Zelfde regel als getClientIp in
 * client-ip.js: CapRover zet het adres dat hij ziet achteraan x-forwarded-for.
 * Alleen dan zijn de cf-*-headers van Cloudflare en niet van de bezoeker.
 */
export function viaCloudflare(headers) {
  const delen = (headers.get('x-forwarded-for') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return isCloudflareIp(delen[delen.length - 1] || headers.get('x-real-ip') || '')
}

let landnamen = null
function landnaam(code) {
  try {
    landnamen ??= new Intl.DisplayNames(['nl'], { type: 'region' })
    const naam = landnamen.of(code)
    return naam && naam !== code ? naam : ''
  } catch {
    return ''
  }
}

/** Wat de calculator achter "Vannacht in" zet. Zelfde indeling als vroeger. */
export function regioLabel(land, lat) {
  if (land === 'NL') return lat >= 52.09 ? 'Noord-Nederland' : 'Zuid-Nederland'
  if (land === 'BE') return lat >= 50.8 ? 'Noord-België' : 'Zuid-België'
  if (/^[A-Z]{2}$/.test(land || '') && land !== 'XX') return landnaam(land)
  return ''
}

/** De tijdzone als Intl hem kent (bv. 'Europe/Amsterdam'), anders null. */
export function geldigeTijdzone(tz) {
  if (typeof tz !== 'string' || tz === '' || tz.length > 64) return null
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz })
    return tz
  } catch {
    return null
  }
}

/** Verschil tussen lokale tijd in `tz` en UTC op moment `nu`, in seconden. */
export function utcOffset(tz, nu = Date.now()) {
  const delen = {}
  const opmaak = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  })
  for (const { type, value } of opmaak.formatToParts(nu)) delen[type] = value
  const lokaal = Date.UTC(+delen.year, +delen.month - 1, +delen.day, +delen.hour, +delen.minute, +delen.second)
  return Math.round((lokaal - nu) / 60_000) * 60
}

/**
 * Antwoord van MET Norway (locationforecast/2.0/compact) naar twee lijsten:
 * tijden in unix-seconden (UTC) en temperaturen in °C.
 */
export function leesMetReeks(json) {
  const stappen = json?.properties?.timeseries
  if (!Array.isArray(stappen)) throw new Error('MET: onverwacht antwoord')
  const tijden = []
  const temps = []
  for (const stap of stappen) {
    const tijd = Date.parse(stap?.time)
    const temp = stap?.data?.instant?.details?.air_temperature
    if (Number.isFinite(tijd) && typeof temp === 'number' && Number.isFinite(temp)) {
      tijden.push(tijd / 1000)
      temps.push(temp)
    }
  }
  if (tijden.length === 0) throw new Error('MET: geen temperaturen')
  return { tijden, temps }
}

/**
 * Gemiddelde temperatuur van 20:00 tot 06:00, ter plekke gerekend. Voor 06:00
 * de nacht die nog loopt, daarna de komende nacht. MET levert geen uren uit
 * het verleden, dus van een lopende nacht is één uur genoeg; voor de komende
 * nacht moeten er minstens zes zijn.
 *
 * @param {{ tijden: number[], temps: number[], utcOffset: number }} reeks
 *   tijden in unix-seconden, utcOffset in seconden (zie utcOffset())
 * @returns {number | null}
 */
export function nachtGemiddelde({ tijden, temps, utcOffset }, nu = Date.now()) {
  const lokaal = new Date(nu + utcOffset * 1000)
  const nachtLoopt = lokaal.getUTCHours() < 6
  const middernacht = Date.UTC(lokaal.getUTCFullYear(), lokaal.getUTCMonth(), lokaal.getUTCDate())
  const beginLokaal = middernacht + (nachtLoopt ? -4 : 20) * 3600_000
  const begin = (beginLokaal - utcOffset * 1000) / 1000
  const eind = begin + 10 * 3600

  const waarden = []
  for (let i = 0; i < tijden.length; i++) {
    if (tijden[i] >= begin && tijden[i] < eind && Number.isFinite(temps[i])) waarden.push(temps[i])
  }
  if (waarden.length < (nachtLoopt ? 1 : 6)) return null
  return Math.round(waarden.reduce((som, t) => som + t, 0) / waarden.length)
}

const MET_URL = 'https://api.met.no/weatherapi/locationforecast/2.0/compact'
// MET eist een herkenbare User-Agent met een site waar contactgegevens staan.
export const USER_AGENT = 'togwaarde.nl/1.0 https://togwaarde.nl/contact/'

/**
 * Verwachting per rastervak bij MET Norway, volgens hun regels
 * (api.met.no/doc/TermsOfService): herkenbare User-Agent, niet opnieuw vragen
 * voor Expires, daarna met If-Modified-Since, en stoppen bij 429.
 * Per vak minstens `cacheMs` bewaren. Geen IP, geen bezoeker: alleen vak en
 * reeks. Lukt ophalen niet, dan de vorige reeks van dat vak (of null).
 */
export function maakMetBron({
  fetchFn = (...args) => fetch(...args),
  klok = Date.now,
  cacheMs = 60 * 60_000,
  foutMs = 5 * 60_000,
  pauzeMs = 30 * 60_000,
  maxVakken = 2000,
  maxOphalenPerUur = 500,
} = {}) {
  const vakken = new Map() // 'lat,lon' -> { tot, belofte, reeks, lastModified }
  let teller = { begin: 0, aantal: 0 }
  let pauzeTot = 0
  let verouderdGemeld = false

  async function haal(lat, lon, vorig) {
    const headers = { 'User-Agent': USER_AGENT }
    if (vorig?.reeks && vorig.lastModified) headers['If-Modified-Since'] = vorig.lastModified
    const res = await fetchFn(`${MET_URL}?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`, {
      headers,
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    })
    const verloopt = Date.parse(res.headers.get('expires') || '')
    const lastModified = res.headers.get('last-modified') || ''

    if (res.status === 304 && vorig?.reeks) {
      return { reeks: vorig.reeks, lastModified: lastModified || vorig.lastModified, verloopt }
    }
    if (res.status !== 200 && res.status !== 203) {
      await res.body?.cancel?.()
      if (res.status === 429) pauzeTot = klok() + pauzeMs
      throw new Error(`MET ${res.status}`)
    }
    if (res.status === 203 && !verouderdGemeld) {
      verouderdGemeld = true
      console.warn('buitentemp: MET meldt 203, deze versie van locationforecast verdwijnt binnenkort')
    }
    return { reeks: leesMetReeks(await res.json()), lastModified, verloopt }
  }

  function opruimen(nu) {
    if (vakken.size <= maxVakken) return
    for (const [sleutel, vak] of vakken) if (vak.tot < nu) vakken.delete(sleutel)
    for (const sleutel of vakken.keys()) {
      if (vakken.size <= maxVakken) break
      vakken.delete(sleutel)
    }
  }

  /** Reeks voor een rastervak: uit de cache, of één keer ophalen (ook bij gelijktijdige vragen). */
  function reeksVoor(lat, lon) {
    const nu = klok()
    const sleutel = `${lat.toFixed(2)},${lon.toFixed(2)}`
    const vak = vakken.get(sleutel)
    if (vak && vak.tot > nu) return vak.belofte

    if (nu < pauzeTot) return Promise.resolve(vak?.reeks ?? null)
    if (nu - teller.begin > 3600_000) teller = { begin: nu, aantal: 0 }
    if (teller.aantal >= maxOphalenPerUur) return Promise.resolve(vak?.reeks ?? null)
    teller.aantal++

    const nieuw = { tot: nu + cacheMs, belofte: null, reeks: vak?.reeks ?? null, lastModified: vak?.lastModified ?? '' }
    nieuw.belofte = haal(lat, lon, vak).then(
      ({ reeks, lastModified, verloopt }) => {
        nieuw.reeks = reeks
        nieuw.lastModified = lastModified
        nieuw.tot = Math.max(Number.isFinite(verloopt) ? verloopt : 0, klok() + cacheMs)
        return reeks
      },
      (err) => {
        console.error('buitentemp:', err.message)
        nieuw.tot = klok() + foutMs
        return nieuw.reeks
      }
    )
    vakken.delete(sleutel)
    vakken.set(sleutel, nieuw)
    opruimen(nu)
    return nieuw.belofte
  }

  return { reeksVoor }
}
