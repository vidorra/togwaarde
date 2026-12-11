import Layout from '../../components/Layout'
import Link from 'next/link'
import { FileText, ArrowRight, Home, AlertTriangle, Building2, Calculator, ShoppingBag, Scale, Copyright, Mail, Shield } from 'lucide-react'
import { VERANTWOORDELIJKE } from '../../lib/verantwoordelijke'

// Datum waarop deze tekst voor het laatst naast de site is gelegd.
const NAGEKEKEN = '11 december 2026'

export const metadata = {
  title: 'Gebruiksvoorwaarden | TOGWaarde.nl',
  description: 'De voorwaarden voor het gebruik van de TOG-calculator en de artikelen op TOGWaarde.nl: wie de site maakt, hoe productlinks werken en waar u met vragen terechtkunt.',
  alternates: { canonical: '/gebruiksvoorwaarden/' },
}

const kaart = 'bg-white/80 backdrop-blur rounded-2xl border border-gray-200 p-6'
const kop = 'text-lg font-medium text-gray-800 mb-4 flex items-center'
const tekst = 'space-y-3 text-gray-700 leading-relaxed'
const link = 'text-primary hover:underline'

export default function GebruiksvoorwaardenPage() {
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
          <span className="text-primary">Gebruiksvoorwaarden</span>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-medium text-primary mb-3 flex items-center">
            <FileText className="w-6 h-6 mr-3 text-primary" />
            Gebruiksvoorwaarden
          </h1>
          <p className="text-gray-600">Laatst bijgewerkt: {NAGEKEKEN}</p>
        </div>

        <div className={kaart}>
          <p className="text-gray-700 leading-relaxed">
            Deze voorwaarden gelden voor iedereen die TOGWaarde.nl bezoekt of de TOG-calculator gebruikt. Het gebruik
            van de site is gratis en u hoeft geen account aan te maken.
          </p>
        </div>

        {/* Wie */}
        <div className={kaart}>
          <h2 className={kop}>
            <Building2 className="w-5 h-5 mr-2 text-primary" />
            Wie de site maakt
          </h2>
          <p className="text-gray-700 leading-relaxed">
            TOGWaarde.nl is een website van {VERANTWOORDELIJKE.naam} ({VERANTWOORDELIJKE.rechtsvorm}),{' '}
            {VERANTWOORDELIJKE.adres}, ingeschreven bij de Kamer van Koophandel onder nummer {VERANTWOORDELIJKE.kvk}.
            U bereikt ons via het{' '}
            <Link href="/contact/" className={link}>contactformulier</Link> of per e-mail aan info@vidorra.nl.
          </p>
        </div>

        {/* Medisch */}
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
          <h2 className="text-lg font-medium text-amber-800 mb-3 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Algemene informatie
          </h2>
          <div className="space-y-3 text-amber-800 leading-relaxed">
            <p>
              De calculator en de artikelen geven algemene informatie over TOG-waarden en veilig slapen. Ze zijn geen
              medisch advies. Twijfelt u over uw baby, neem dan contact op met het consultatiebureau of de huisarts.
            </p>
            <p>
              Waar de calculator wel en geen rekening mee houdt, leest u in de{' '}
              <Link href="/medische-disclaimer/" className="underline hover:no-underline">medische disclaimer</Link>.
            </p>
          </div>
        </div>

        {/* Gebruik */}
        <div className={kaart}>
          <h2 className={kop}>
            <Calculator className="w-5 h-5 mr-2 text-primary" />
            Gebruik van de site
          </h2>
          <div className={tekst}>
            <p>
              U mag de calculator en de artikelen gebruiken voor uzelf en uw gezin, en u mag naar elke pagina linken.
            </p>
            <p>Zonder onze toestemming mag u niet:</p>
            <ul className="space-y-2">
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>
                <span>teksten of de calculator overnemen op een andere website of in een app;</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>
                <span>de site automatisch en op grote schaal uitlezen, of zo vaak opvragen dat hij voor anderen trager wordt;</span>
              </li>
              <li className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>
                <span>het contactformulier gebruiken voor reclame of andere ongevraagde berichten.</span>
              </li>
            </ul>
            <p>
              Verkeer dat de site overbelast, kunnen wij tijdelijk weigeren.
            </p>
          </div>
        </div>

        {/* Productlinks */}
        <div className={kaart}>
          <h2 className={kop}>
            <ShoppingBag className="w-5 h-5 mr-2 text-primary" />
            Productlinks en prijzen
          </h2>
          <div className={tekst}>
            <p>
              Bij sommige artikelen tonen wij slaapzakken en andere producten met een link naar een webwinkel, zoals
              bol. Koopt u via zo&apos;n link, dan krijgen wij mogelijk een commissie van de winkel. U betaalt daarvoor
              niets extra.
            </p>
            <p>
              Een aankoop sluit u met de webwinkel. Voor de bestelling en de levering gelden de voorwaarden van die
              winkel; wij zijn daarbij geen partij. Prijzen op onze site kunnen afwijken van de
              prijs in de winkel. De prijs bij de winkel op het moment van bestellen geldt.
            </p>
            <p>
              Hoe wij producten kiezen en prijzen bijhouden, staat in de{' '}
              <Link href="/affiliate-disclaimer/" className={link}>affiliate-disclaimer</Link>.
            </p>
          </div>
        </div>

        {/* Rechten */}
        <div className={kaart}>
          <h2 className={kop}>
            <Copyright className="w-5 h-5 mr-2 text-primary" />
            Teksten en afbeeldingen
          </h2>
          <div className={tekst}>
            <p>
              De teksten, de afbeeldingen en de opzet van de calculator zijn van ons, tenzij er iets anders bij staat.
              Productfoto&apos;s komen van de webwinkels en fabrikanten. Merknamen zijn van hun eigenaren.
            </p>
            <p>
              Een kort citaat mag, met een duidelijke bronvermelding en een link naar de pagina waar het vandaan komt.
              Wilt u meer overnemen, vraag het ons dan eerst.
            </p>
          </div>
        </div>

        {/* Aansprakelijkheid */}
        <div className={kaart}>
          <h2 className={kop}>
            <Scale className="w-5 h-5 mr-2 text-primary" />
            Aansprakelijkheid
          </h2>
          <div className={tekst}>
            <p>
              Wij doen ons best om de informatie op TOGWaarde.nl juist te houden, maar kunnen niet garanderen dat elke
              tekst foutloos en actueel is. Adviezen over veilig slapen veranderen soms.
            </p>
            <p>
              Voor zover de wet dat toestaat, zijn wij niet aansprakelijk voor schade door het gebruik van de site of de
              informatie erop. Dat geldt ook voor schade doordat de site tijdelijk niet werkt, en voor
              de inhoud van websites waar wij naar linken. Deze beperking geldt niet bij opzet of bewuste roekeloosheid
              van onze kant.
            </p>
          </div>
        </div>

        {/* Privacy */}
        <div className={kaart}>
          <h2 className={kop}>
            <Shield className="w-5 h-5 mr-2 text-primary" />
            Privacy
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Welke gegevens wij verwerken als u de site bezoekt of het contactformulier gebruikt, staat in het{' '}
            <Link href="/privacy-beleid/" className={link}>privacybeleid</Link>.
          </p>
        </div>

        {/* Wijzigingen en recht */}
        <div className={kaart}>
          <h2 className={kop}>
            <FileText className="w-5 h-5 mr-2 text-primary" />
            Wijzigingen en toepasselijk recht
          </h2>
          <div className={tekst}>
            <p>
              Wij kunnen deze voorwaarden aanpassen, bijvoorbeeld als de site verandert. De datum bovenaan laat zien
              wanneer dat voor het laatst is gebeurd.
            </p>
            <p>Op deze voorwaarden en het gebruik van de site is Nederlands recht van toepassing.</p>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-primary rounded-2xl p-6 text-white">
          <h2 className="font-medium text-lg mb-2 flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Vragen over deze voorwaarden?
          </h2>
          <p className="text-white/90 mb-4">
            Stuur ons een bericht via de contactpagina.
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
