import { NextResponse } from 'next/server'
import { TIMEZONE_COORDS, REGION_FALLBACK_COORDS } from '../../../lib/tog-constants'
import { rondAf, leesCoord, viaCloudflare, regioLabel, nachtGemiddelde } from '../../../lib/buitentemp.js'

export const dynamic = 'force-dynamic'

// Per rastervak een uur bewaren. Geen IP, geen bezoeker: alleen vak en reeks.
const CACHE_MS = 60 * 60 * 1000
const FOUT_MS = 5 * 60 * 1000
const MAX_VAKKEN = 2000
// Rem op Open-Meteo (gratis: 5.000 per uur). In Nederland en België samen zijn
// er zo'n 150 vakken van 0,25 graad, dus dit haalt een gewone dag nooit.
const MAX_OPHALEN_PER_UUR = 500

const vakken = new Map() // 'lat,lon' -> { tot, belofte }
let teller = { begin: 0, aantal: 0 }

/**
 * Waar is de bezoeker ongeveer? Eerst de locatie die Cloudflare meestuurt
 * (Managed Transform "Add visitor location headers"), maar alleen als het
 * verzoek echt van Cloudflare komt. Anders de tijdzone van de browser.
 */
function bepaalPlek(request) {
  const h = request.headers
  if (viaCloudflare(h)) {
    const lat = leesCoord(h.get('cf-iplatitude'), 90)
    const lon = leesCoord(h.get('cf-iplongitude'), 180)
    if (lat !== null && lon !== null) {
      const land = (h.get('cf-ipcountry') || '').trim().toUpperCase()
      return { lat, lon, regio: regioLabel(land, lat), bron: 'cloudflare' }
    }
  }

  const tz = new URL(request.url).searchParams.get('tz') || ''
  let plek = Object.hasOwn(TIMEZONE_COORDS, tz) ? TIMEZONE_COORDS[tz] : null
  if (!plek) {
    const deel = tz.split('/')[0]
    plek = deel !== 'default' && Object.hasOwn(REGION_FALLBACK_COORDS, deel)
      ? REGION_FALLBACK_COORDS[deel]
      : REGION_FALLBACK_COORDS.default
  }
  return { lat: plek.lat, lon: plek.lon, regio: plek.city, bron: 'tijdzone' }
}

async function haalReeks(lat, lon) {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}` +
    '&hourly=temperature_2m&timezone=auto&timeformat=unixtime&past_days=1&forecast_days=2'
  const res = await fetch(url, { signal: AbortSignal.timeout(5000), cache: 'no-store' })
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`)
  const data = await res.json()
  const tijden = data?.hourly?.time
  const temps = data?.hourly?.temperature_2m
  if (!Array.isArray(tijden) || !Array.isArray(temps) || !Number.isFinite(data.utc_offset_seconds)) {
    throw new Error('Open-Meteo: onverwacht antwoord')
  }
  return { tijden, temps, utcOffset: data.utc_offset_seconds }
}

function opruimen(nu) {
  if (vakken.size <= MAX_VAKKEN) return
  for (const [sleutel, vak] of vakken) if (vak.tot < nu) vakken.delete(sleutel)
  for (const sleutel of vakken.keys()) {
    if (vakken.size <= MAX_VAKKEN) break
    vakken.delete(sleutel)
  }
}

/** Reeks voor een rastervak: uit de cache, of één keer ophalen (ook bij gelijktijdige vragen). */
function reeksVoor(lat, lon) {
  const nu = Date.now()
  const sleutel = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const vak = vakken.get(sleutel)
  if (vak && vak.tot > nu) return vak.belofte

  if (nu - teller.begin > 3600_000) teller = { begin: nu, aantal: 0 }
  if (teller.aantal >= MAX_OPHALEN_PER_UUR) return Promise.resolve(null)
  teller.aantal++

  const belofte = haalReeks(lat, lon).catch((err) => {
    console.error('buitentemp:', err.message)
    const mislukt = vakken.get(sleutel)
    if (mislukt) mislukt.tot = Date.now() + FOUT_MS
    return null
  })
  vakken.delete(sleutel)
  vakken.set(sleutel, { tot: nu + CACHE_MS, belofte })
  opruimen(nu)
  return belofte
}

export async function GET(request) {
  const plek = bepaalPlek(request)
  const reeks = await reeksVoor(rondAf(plek.lat), rondAf(plek.lon))
  const temp = reeks ? nachtGemiddelde(reeks) : null

  return NextResponse.json(
    { temp, regio: temp === null ? '' : plek.regio, bron: plek.bron },
    { headers: { 'Cache-Control': 'private, max-age=900' } }
  )
}
