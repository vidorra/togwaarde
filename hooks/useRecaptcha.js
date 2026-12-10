'use client'
import { useEffect, useState } from 'react'

const SCRIPT_SELECTOR = 'script[src*="recaptcha/api.js"]'

const getSiteKey = () => {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  if (!siteKey || siteKey === 'your_recaptcha_site_key_here') return null
  return siteKey
}

// reCAPTCHA v3. Het contactformulier stuurt zonder token niets: de server
// weigert het bericht dan. `actief` = false laadt niets: het Google-script komt
// pas op de pagina als iemand het formulier opent, niet bij elk bezoek.
export const useRecaptcha = (actief = true) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!actief) return
    const siteKey = getSiteKey()
    if (!siteKey) {
      console.warn('reCAPTCHA site key not configured')
      return
    }

    let cancelled = false
    const onLoad = () => {
      if (cancelled) return
      setIsLoaded(true)
      window.grecaptcha?.ready(() => {
        if (!cancelled) setIsReady(true)
      })
    }

    if (window.grecaptcha?.ready) {
      onLoad()
      return () => {
        cancelled = true
      }
    }

    // Een tweede component wacht op het script dat er al staat
    let script = document.querySelector(SCRIPT_SELECTOR)
    if (!script) {
      script = document.createElement('script')
      script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }

    const onError = () => console.warn('reCAPTCHA script blocked or failed to load')
    script.addEventListener('load', onLoad)
    script.addEventListener('error', onError)

    return () => {
      cancelled = true
      script?.removeEventListener('load', onLoad)
      script?.removeEventListener('error', onError)
    }
  }, [actief])

  // Token ophalen. Werkt ook als het script net klaar is maar de state nog niet.
  const executeRecaptcha = async (action = 'submit') => {
    const siteKey = getSiteKey()
    const grecaptcha = window.grecaptcha
    if (!siteKey || !grecaptcha?.ready) {
      console.warn('reCAPTCHA not ready or not configured')
      return null
    }

    try {
      await new Promise((resolve) => grecaptcha.ready(resolve))
      return await grecaptcha.execute(siteKey, { action })
    } catch (error) {
      console.error('reCAPTCHA execution failed')
      return null
    }
  }

  return {
    isLoaded,
    isReady,
    executeRecaptcha
  }
}
