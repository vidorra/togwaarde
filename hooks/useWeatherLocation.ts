import { useState, useEffect } from 'react'
import { SEIZOEN_TEMP_NL, SEIZOEN_TEMP_GENERAL } from '../lib/tog-constants'
import type { Seizoen, WeatherLocationResult } from '../lib/tog-types'

interface BuitentempResponse {
  temp: number | null
  regio: string
}

/**
 * Determine current season based on month
 *
 * Season mapping (Northern Hemisphere):
 * - Spring (lente): March-May
 * - Summer (zomer): June-August
 * - Fall (herfst): September-November
 * - Winter (winter): December-February
 *
 * @function getHuidigSeizoen
 * @returns {Seizoen} Current season key ('lente', 'zomer', 'herfst', or 'winter')
 *
 * @example
 * const seizoen = getHuidigSeizoen() // 'lente' in April
 */
export function getHuidigSeizoen(): Seizoen {
  const maand = new Date().getMonth() + 1 // 1-12
  if (maand >= 3 && maand <= 5) return 'lente'
  if (maand >= 6 && maand <= 8) return 'zomer'
  if (maand >= 9 && maand <= 11) return 'herfst'
  return 'winter'
}

/**
 * Get estimated outdoor night temperature as fallback when API is unavailable
 *
 * Uses smart fallback logic:
 * 1. Detects user timezone to determine location region
 * 2. For Netherlands/Belgium: Uses detailed seasonal month-by-month estimates
 * 3. For other regions: Uses general seasonal temperature estimates
 * 4. Data based on typical night-time temperatures for each season
 *
 * This ensures the calculator always has a reasonable temperature value
 * even if geolocation or weather API fails.
 *
 * @function getGeschatteBuitenTemp
 * @returns {number} Estimated outdoor night temperature in Celsius
 *
 * @example
 * const fallbackTemp = getGeschatteBuitenTemp() // ~12°C in winter, ~18°C in summer
 */
export function getGeschatteBuitenTemp(): number {
  const seizoen = getHuidigSeizoen()
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  // Detecteer of gebruiker in Nederland/België is (CET timezone)
  const isNederlands = timezone.includes('Amsterdam') ||
                       timezone.includes('Brussels') ||
                       timezone.includes('Europe')

  if (!isNederlands) {
    return SEIZOEN_TEMP_GENERAL[seizoen]
  }

  // Voor Nederland: specifiekere schatting op basis van seizoen en maand
  const maand = new Date().getMonth() + 1
  const seizoenTemps = SEIZOEN_TEMP_NL[seizoen]

  return seizoenTemps[maand] || SEIZOEN_TEMP_GENERAL[seizoen]
}

/**
 * De verwachte buitentemperatuur van vannacht, voor de calculator.
 *
 * De browser vraagt alleen onze eigen route /api/buitentemp/. Die bepaalt de
 * regio uit de locatie die Cloudflare meestuurt (of uit de tijdzone die we
 * hier meegeven) en haalt de verwachting bij MET Norway op. Zo krijgt geen
 * andere partij het IP-adres van de bezoeker. Staat zo in het privacybeleid.
 *
 * Tot het antwoord binnen is, of als het mislukt, staat er een schatting op
 * basis van het seizoen.
 */
export function useWeatherLocation(): WeatherLocationResult {
  // Vaste beginwaarden: de pagina wordt gebouwd op een server in UTC en op een
  // andere datum dan het bezoek. Rekenden we hier al met tijdzone en maand,
  // dan week de server-HTML af van de eerste render in de browser en gooide
  // React de hele server-render weg (hydratiefout #418/#425, 16-11-2026).
  // De schatting voor vandaag volgt direct na het laden, in de effect hieronder.
  const [buitenTemp, setBuitenTemp] = useState<number>(10)
  const [locationCity, setLocationCity] = useState<string>('')
  const [seizoen, setSeizoen] = useState<Seizoen>('herfst')
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setSeizoen(getHuidigSeizoen())
    setBuitenTemp(getGeschatteBuitenTemp())
  }, [])

  useEffect(() => {
    // Tot 10-12-2026 bewaarde de browser regio en temperatuur zelf. Opruimen.
    try {
      localStorage.removeItem('tog_location_cache')
      localStorage.removeItem('tog_weather_cache')
    } catch {
      // opslag geblokkeerd: niets op te ruimen
    }

    const afbreken = new AbortController()
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''

    fetch(`/api/buitentemp/?tz=${encodeURIComponent(tz)}`, { signal: afbreken.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<BuitentempResponse>
      })
      .then((data) => {
        if (typeof data.temp !== 'number') throw new Error('Geen temperatuur')
        setBuitenTemp(data.temp)
        setLocationCity(data.regio || '')
        setError(null)
      })
      .catch((err) => {
        if (afbreken.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Onbekende fout')
        setBuitenTemp(getGeschatteBuitenTemp())
      })
      .finally(() => {
        if (!afbreken.signal.aborted) setIsLoading(false)
      })

    return () => afbreken.abort()
  }, [])

  return {
    buitenTemp,
    setBuitenTemp,
    locationCity,
    seizoen,
    setSeizoen,
    isLoading,
    error
  }
}
