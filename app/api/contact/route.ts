import { NextResponse } from 'next/server'
import { rateLimitMiddleware } from '../../../lib/rate-limiter'
import { readJsonCapped } from '../../../lib/read-body.js'
import { verifyRecaptcha, validateContactInput } from '../../../lib/api-validation'
import type { NextRequest } from 'next/server'
import type { ValidationResult } from '../../../lib/api-validation'

const MAX_BODY_BYTES = 32 * 1024
const RECAPTCHA_ACTION = 'contact_form'
const CAPTCHA_ERROR =
  'Beveiligingscontrole mislukt. Vernieuw de pagina en probeer het opnieuw, of mail naar info@vidorra.nl.'

// Versturen via Resend, vanaf website-mail.nl (zelfde verzenddomein als de
// klantsites van Webbureau Noord). Alleen platte tekst: niets van de bezoeker
// wordt als HTML weergegeven. De ontvanger staat vast in de server-env, de
// bezoeker kan hem niet kiezen.
const FROM = 'Togwaarde <togwaarde@website-mail.nl>'
const DEFAULT_TO = 'info@vidorra.nl'
const SITE = 'togwaarde.nl'

// Globale rem: ook met wisselende IP's nooit meer dan dit aantal mails per dag.
const DAILY_CAP = 50
const daily = { day: '', count: 0 }

function takeDailySlot(): boolean {
  const day = new Date().toISOString().slice(0, 10)
  if (daily.day !== day) {
    daily.day = day
    daily.count = 0
  }
  if (daily.count >= DAILY_CAP) return false
  daily.count++
  return true
}

async function sendEmail(formData: ValidationResult['sanitized']): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  const to = (process.env.CONTACT_TO || DEFAULT_TO).trim()
  const label = formData.type === 'feedback' ? 'Feedback' : 'Contact'
  const subject = `[Togwaarde] ${formData.subject || `${label} van ${formData.name}`}`
  const when = new Date().toLocaleString('nl-NL', {
    timeZone: 'Europe/Amsterdam',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
  const text = [
    `Soort: ${label}`,
    `Naam: ${formData.name}`,
    `E-mail: ${formData.email}`,
    formData.subject ? `Onderwerp: ${formData.subject}` : null,
    '',
    formData.message,
    '',
    '-----',
    `Verstuurd via het contactformulier op ${SITE} (${when}). Beantwoorden gaat rechtstreeks naar de afzender.`
  ].filter((line) => line !== null).join('\n')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: formData.email,
      subject,
      text
    }),
    signal: AbortSignal.timeout(10_000)
  })

  // Alleen de status loggen: de foutmelding van Resend kan adressen bevatten.
  if (!response.ok) {
    throw new Error(`Resend API error: ${response.status}`)
  }
}

/**
 * Handle POST requests to contact form
 * @param request - Next.js request object
 * @returns JSON response with success or error
 */
export async function POST(request: NextRequest) {
  try {
    // Limiet per bezoekers-IP (Redis of geheugen, zie lib/rate-limiter.js)
    const rateLimit = await rateLimitMiddleware(request, 'contact')

    if (rateLimit.limited) {
      return NextResponse.json(
        rateLimit.response,
        { status: 429, headers: rateLimit.headers }
      )
    }

    // Body met harde grens, ook zonder Content-Length
    const { tooLarge, data } = await readJsonCapped(request, MAX_BODY_BYTES)
    if (tooLarge) {
      return NextResponse.json(
        { error: 'Bericht is te groot' },
        { status: 413, headers: rateLimit.headers }
      )
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json(
        { error: 'Ongeldig verzoek' },
        { status: 400, headers: rateLimit.headers }
      )
    }
    const body = data as Record<string, unknown>

    // reCAPTCHA is verplicht. Zonder geheime sleutels faalt de route gesloten.
    if (!process.env.RECAPTCHA_SECRET_KEY || !process.env.RESEND_API_KEY) {
      console.error('Contact form disabled: RECAPTCHA_SECRET_KEY or RESEND_API_KEY not configured')
      return NextResponse.json(
        { error: 'Het formulier is tijdelijk niet beschikbaar' },
        { status: 503, headers: rateLimit.headers }
      )
    }

    const recaptchaToken = body.recaptchaToken
    if (typeof recaptchaToken !== 'string' || !recaptchaToken || recaptchaToken.length > 4096) {
      return NextResponse.json(
        { error: CAPTCHA_ERROR },
        { status: 400, headers: rateLimit.headers }
      )
    }
    const recaptchaResult = await verifyRecaptcha(recaptchaToken)
    const actionOk = !recaptchaResult.action || recaptchaResult.action === RECAPTCHA_ACTION
    if (!recaptchaResult.success || !actionOk || (recaptchaResult.score ?? 0) < 0.5) {
      console.warn('reCAPTCHA rejected:', {
        success: recaptchaResult.success,
        score: recaptchaResult.score,
        action: recaptchaResult.action,
        errors: recaptchaResult['error-codes'],
      })
      return NextResponse.json(
        { error: CAPTCHA_ERROR },
        { status: 400, headers: rateLimit.headers }
      )
    }

    const validation = validateContactInput(body)
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.errors[0], details: validation.errors },
        { status: 400, headers: rateLimit.headers }
      )
    }

    if (!takeDailySlot()) {
      console.warn('Contact form: daily cap reached')
      return NextResponse.json(
        { error: 'Het formulier is vandaag te vaak gebruikt. Mail ons direct op info@vidorra.nl.' },
        { status: 429, headers: rateLimit.headers }
      )
    }

    // Versturen. Mislukt dat, dan een eerlijke fout en geen persoonsgegevens
    // in de log (naam, e-mail en IP bleven daar eerder staan).
    try {
      await sendEmail(validation.sanitized)
      console.log(`Contact form submitted (${validation.sanitized.type})`)
      return NextResponse.json(
        { success: true, message: 'Bericht succesvol verzonden' },
        { headers: rateLimit.headers }
      )
    } catch (emailError) {
      console.error('Contact form: email sending failed:', emailError instanceof Error ? emailError.message : 'Unknown error')
      return NextResponse.json(
        { error: 'Versturen is niet gelukt. Probeer het later opnieuw.' },
        { status: 502, headers: rateLimit.headers }
      )
    }
  } catch (error) {
    console.error('Contact form error:', error instanceof Error ? error.message : 'Unknown error')

    return NextResponse.json(
      { error: 'Er ging iets mis. Probeer het later opnieuw.' },
      { status: 500 }
    )
  }
}

/**
 * Handle other HTTP methods - only POST is allowed
 * @returns 405 Method Not Allowed response
 */
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}
