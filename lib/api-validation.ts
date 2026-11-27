/**
 * reCAPTCHA verification result
 */
export interface RecaptchaResult {
  success: boolean
  score?: number
  action?: string
  challenge_ts?: string
  hostname?: string
  'error-codes'?: string[]
}

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean
  errors: string[]
  sanitized: {
    name: string
    email: string
    subject: string
    message: string
    type: string
  }
}

/**
 * Verify reCAPTCHA token (v3)
 * @param token - reCAPTCHA token from client
 * @returns {Promise<RecaptchaResult>} Verification result with score
 */
export async function verifyRecaptcha(token: string): Promise<RecaptchaResult> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY

  if (!secretKey) {
    console.error('RECAPTCHA_SECRET_KEY not configured')
    return { success: false, score: 0 }
  }

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ secret: secretKey, response: token }).toString(),
      signal: AbortSignal.timeout(10_000),
    })

    const data = await response.json() as RecaptchaResult
    return {
      success: data.success,
      score: data.score || 0,
      action: data.action,
      challenge_ts: data.challenge_ts,
      hostname: data.hostname,
      'error-codes': data['error-codes']
    }
  } catch (error) {
    console.error('reCAPTCHA verification failed:', error instanceof Error ? error.message : 'Unknown error')
    return { success: false, score: 0 }
  }
}

// Alleen strings; regeleinden en stuurtekens eruit voor velden die in
// mailheaders kunnen belanden (naam, onderwerp).
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
// eslint-disable-next-line no-control-regex
const oneLine = (v: unknown): string => str(v).replace(/[\u0000-\u001f\u007f]+/g, ' ')

const EMAIL_REGEX = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]{2,}$/

/**
 * Validate and sanitize contact form input.
 * De mail gaat als platte tekst weg, dus geen HTML-sanitizer nodig (die maakte
 * van "&" in een bericht "&amp;"). Alleen < en > gaan eruit.
 * @param data - Form data object
 * @returns {ValidationResult} Validation result with sanitized data or errors
 */
export function validateContactInput(data: Record<string, unknown>): ValidationResult {
  const errors: string[] = []

  const name = oneLine(data.name)
  if (!name || name.length < 2 || name.length > 100) {
    errors.push('Naam moet tussen 2 en 100 tekens lang zijn.')
  }

  const email = str(data.email)
  if (!email || !EMAIL_REGEX.test(email) || email.length > 254) {
    errors.push('Vul een geldig e-mailadres in.')
  }

  const message = str(data.message)
  if (!message || message.length < 10 || message.length > 5000) {
    errors.push('Het bericht moet tussen 10 en 5000 tekens lang zijn.')
  }

  const type = str(data.type)
  if (!['feedback', 'contact'].includes(type)) {
    errors.push('Ongeldig soort bericht.')
  }

  const subject = oneLine(data.subject).slice(0, 200)

  // Duidelijke spampatronen. Een of twee links mag (een ouder die een
  // product noemt), meer niet.
  const fullText = `${name} ${subject} ${message}`
  const urlCount = (fullText.match(/https?:\/\/\S+/gi) || []).length
  const suspicious =
    urlCount > 2 ||
    /\b(buy now|click here|free money|win big|viagra|casino|lottery|investment opportunity)\b/i.test(fullText) ||
    /(.)\1{15,}/.test(fullText) || // Te veel herhaalde tekens
    /[A-Z]{25,}/.test(fullText) // Lange reeks hoofdletters

  if (suspicious) {
    errors.push('Het bericht lijkt op spam. Haal extra links of herhaalde tekens weg en probeer het opnieuw.')
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      name: name.replace(/[<>]/g, ''),
      email: email.toLowerCase(),
      subject: subject.replace(/[<>]/g, ''),
      message: message.replace(/[<>]/g, ''),
      type
    }
  }
}
