import { isCloudflareIp } from './client-ip.js'

/**
 * Hulpfuncties voor /api/buitentemp/: de verwachte buitentemperatuur van
 * vannacht, opgehaald door onze server in plaats van door de browser. Zo
 * krijgen ipapi.co en Open-Meteo het IP-adres van de bezoeker niet meer.
 * Staat zo in het privacybeleid; verandert dit, pas dat dan aan.
 */

// Raster voor de cache en voor de vraag aan Open-Meteo: 0,25 graad is in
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

/**
 * Gemiddelde temperatuur van 20:00 tot 06:00, ter plekke gerekend. Voor 06:00
 * de nacht die nog loopt, daarna de komende nacht.
 *
 * @param {{ tijden: number[], temps: number[], utcOffset: number }} reeks
 *   tijden in unix-seconden, utcOffset in seconden (van Open-Meteo)
 * @returns {number | null}
 */
export function nachtGemiddelde({ tijden, temps, utcOffset }, nu = Date.now()) {
  const lokaal = new Date(nu + utcOffset * 1000)
  const middernacht = Date.UTC(lokaal.getUTCFullYear(), lokaal.getUTCMonth(), lokaal.getUTCDate())
  const beginLokaal = middernacht + (lokaal.getUTCHours() < 6 ? -4 : 20) * 3600_000
  const begin = (beginLokaal - utcOffset * 1000) / 1000
  const eind = begin + 10 * 3600

  const waarden = []
  for (let i = 0; i < tijden.length; i++) {
    if (tijden[i] >= begin && tijden[i] < eind && Number.isFinite(temps[i])) waarden.push(temps[i])
  }
  if (waarden.length < 6) return null
  return Math.round(waarden.reduce((som, t) => som + t, 0) / waarden.length)
}
