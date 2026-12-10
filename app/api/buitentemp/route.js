import { NextResponse } from 'next/server'
import { TIMEZONE_COORDS, REGION_FALLBACK_COORDS } from '../../../lib/tog-constants'
import {
  rondAf,
  leesCoord,
  viaCloudflare,
  regioLabel,
  nachtGemiddelde,
  geldigeTijdzone,
  utcOffset,
  maakMetBron,
} from '../../../lib/buitentemp.js'

export const dynamic = 'force-dynamic'

// Verwachting per rastervak van MET Norway, minstens een uur bewaard. Rem: 500
// keer ophalen per uur. MET staat 20 verzoeken per seconde toe; in Nederland en
// België samen zijn er zo'n 150 vakken, dus dit haalt een gewone dag nooit.
const met = maakMetBron()

/**
 * Waar is de bezoeker ongeveer, en in welke tijdzone? Eerst de locatie die
 * Cloudflare meestuurt (Managed Transform "Add visitor location headers"), maar
 * alleen als het verzoek echt van Cloudflare komt. Anders de tijdzone van de
 * browser. De tijdzone bepaalt wanneer het ter plekke 20:00 en 06:00 is.
 */
function bepaalPlek(request) {
  const h = request.headers
  const tz = new URL(request.url).searchParams.get('tz') || ''
  const tzBrowser = geldigeTijdzone(tz)

  if (viaCloudflare(h)) {
    const lat = leesCoord(h.get('cf-iplatitude'), 90)
    const lon = leesCoord(h.get('cf-iplongitude'), 180)
    if (lat !== null && lon !== null) {
      const land = (h.get('cf-ipcountry') || '').trim().toUpperCase()
      return {
        lat,
        lon,
        regio: regioLabel(land, lat),
        bron: 'cloudflare',
        tz: geldigeTijdzone(h.get('cf-timezone')) ?? tzBrowser ?? 'Europe/Amsterdam',
      }
    }
  }

  let plek = Object.hasOwn(TIMEZONE_COORDS, tz) ? TIMEZONE_COORDS[tz] : null
  if (!plek) {
    const deel = tz.split('/')[0]
    plek = deel !== 'default' && Object.hasOwn(REGION_FALLBACK_COORDS, deel)
      ? REGION_FALLBACK_COORDS[deel]
      : REGION_FALLBACK_COORDS.default
  }
  return { lat: plek.lat, lon: plek.lon, regio: plek.city, bron: 'tijdzone', tz: tzBrowser ?? 'Europe/Amsterdam' }
}

export async function GET(request) {
  const plek = bepaalPlek(request)
  const reeks = await met.reeksVoor(rondAf(plek.lat), rondAf(plek.lon))
  const temp = reeks ? nachtGemiddelde({ ...reeks, utcOffset: utcOffset(plek.tz) }) : null

  return NextResponse.json(
    { temp, regio: temp === null ? '' : plek.regio, bron: plek.bron },
    { headers: { 'Cache-Control': 'private, max-age=900' } }
  )
}
