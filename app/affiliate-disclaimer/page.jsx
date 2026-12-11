import Layout from '../../components/Layout'
import Link from 'next/link'
import { ShoppingBag, ArrowRight, Home, HeartHandshake, Info, Euro, RefreshCw, Copyright, Mail } from 'lucide-react'

// Datum waarop deze tekst voor het laatst naast de productlinks en de prijssync is gelegd.
const NAGEKEKEN = '11 december 2026'

export const metadata = {
  title: 'Affiliate-disclaimer | TOGWaarde.nl',
  description: 'Hoe de productlinks naar bol en Amazon op TOGWaarde.nl werken, wat wij eraan verdienen en wat de prijs bij een product betekent.',
  alternates: { canonical: '/affiliate-disclaimer/' },
}

const kaart = 'bg-white/80 backdrop-blur rounded-2xl border border-gray-200 p-6'
const kop = 'text-lg font-medium text-gray-800 mb-4 flex items-center'
const tekst = 'space-y-3 text-gray-700 leading-relaxed'
const link = 'text-primary hover:underline'

export default function AffiliateDisclaimerPage() {
  return (
    <Layout>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Link href="/" className="hover:text-primary flex items-center">
            <Home className="w-4 h-4 mr-1" />
            Home
          </Link>
          <ArrowRight className="w-4 h-4" />
          <span className="text-primary">Affiliate-disclaimer</span>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-medium text-primary mb-3 flex items-center">
            <ShoppingBag className="w-6 h-6 mr-3 text-primary" />
            Affiliate-disclaimer
          </h1>
          <p className="text-gray-600">Laatst bijgewerkt: {NAGEKEKEN}</p>
        </div>

        <div className={kaart}>
          <p className="text-gray-700 leading-relaxed">
            Bij veel artikelen tonen wij slaapzakken en andere producten met een link naar bol of Amazon. Hier leest u
            wat wij daaraan verdienen en wat de prijs bij een product betekent.
          </p>
        </div>

        {/* Commissie */}
        <div className={kaart}>
          <h2 className={kop}>
            <HeartHandshake className="w-5 h-5 mr-2 text-primary" />
            Wat wij verdienen
          </h2>
          <div className={tekst}>
            <p>
              Koopt u iets via zo&apos;n link, dan krijgen wij mogelijk een commissie van de winkel. U betaalt daarvoor
              niets extra.
            </p>
            <p>Als Amazon-partner verdienen wij aan in aanmerking komende aankopen.</p>
            <p>Met die commissies houden wij de calculator en de kennisbank gratis.</p>
          </div>
        </div>

        {/* Keuze */}
        <div className={kaart}>
          <h2 className={kop}>
            <Info className="w-5 h-5 mr-2 text-primary" />
            Hoe wij producten kiezen
          </h2>
          <p className="text-gray-700 leading-relaxed">
            De producten kiezen wij zelf, bijvoorbeeld een slaapzak met de TOG-waarde die bij het onderwerp van het
            artikel past. Het advies van de calculator hangt alleen af van wat u invult. Winkels en merken hebben daar
            geen invloed op.
          </p>
        </div>

        {/* Prijzen */}
        <div className={kaart}>
          <h2 className={kop}>
            <Euro className="w-5 h-5 mr-2 text-primary" />
            De prijs bij een product
          </h2>
          <div className={tekst}>
            <p>
              Onder de prijs staat de datum waarop wij die prijs bij de winkel hebben opgehaald (&quot;Prijs van
              ...&quot;). Prijzen in webwinkels veranderen vaak, dus de prijs in de winkel kan inmiddels anders zijn.
            </p>
            <p>
              De prijs bij de winkel op het moment van bestellen geldt. Aan de prijzen op TOGWaarde.nl kunt u geen
              rechten ontlenen.
            </p>
          </div>
        </div>

        {/* Beschikbaarheid */}
        <div className={kaart}>
          <h2 className={kop}>
            <RefreshCw className="w-5 h-5 mr-2 text-primary" />
            Uitverkocht of verdwenen
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Een product kan uitverkocht raken of uit het assortiment van de winkel verdwijnen. Het kan even duren
            voordat wij het van de site halen. Ziet u een product dat niet meer te koop is, dan horen wij dat graag
            via het <Link href="/contact/" className={link}>contactformulier</Link>.
          </p>
        </div>

        {/* Merken */}
        <div className={kaart}>
          <h2 className={kop}>
            <Copyright className="w-5 h-5 mr-2 text-primary" />
            Merknamen
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Merknamen en logo&apos;s, waaronder die van bol en Amazon, zijn van hun eigenaren. Wij gebruiken ze alleen
            om te laten zien waar een product te koop is.
          </p>
        </div>

        {/* Contact */}
        <div className="bg-primary rounded-2xl p-6 text-white">
          <h2 className="font-medium text-lg mb-2 flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Vragen over de productlinks?
          </h2>
          <p className="text-white/90 mb-4">
            Stuur ons een bericht via de contactpagina. Zie ook de{' '}
            <Link href="/gebruiksvoorwaarden/" className="underline hover:no-underline">gebruiksvoorwaarden</Link> en de{' '}
            <Link href="/medische-disclaimer/" className="underline hover:no-underline">medische disclaimer</Link>.
          </p>
          <Link
            href="/contact/"
            className="bg-white/20 hover:bg-white/30 backdrop-blur text-white font-medium py-3 px-6 rounded-xl transition-all inline-flex items-center"
          >
            <ArrowRight className="w-5 h-5 mr-2" />
            Contact opnemen
          </Link>
        </div>
      </div>
    </Layout>
  )
}
