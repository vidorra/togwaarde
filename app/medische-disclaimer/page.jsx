import Layout from '../../components/Layout'
import Link from 'next/link'
import { Shield, ArrowRight, Home, AlertTriangle, Calculator, Hand, Phone, BookOpen, Scale } from 'lucide-react'

// Datum waarop deze tekst voor het laatst naast de calculator en de kennisbank is gelegd.
const NAGEKEKEN = '10 december 2026'

export const metadata = {
  title: 'Medische disclaimer | TOGWaarde.nl',
  description: 'De TOG-calculator en de artikelen op TOGWaarde.nl geven algemene informatie over veilig slapen en vervangen geen medisch advies. Waar de calculator geen rekening mee houdt en wanneer u hulp zoekt.',
  alternates: { canonical: '/medische-disclaimer/' },
}

const kaart = 'bg-white/80 backdrop-blur rounded-2xl border border-gray-200 p-6'
const kop = 'text-lg font-medium text-gray-800 mb-4 flex items-center'
const link = 'text-primary hover:underline'

function Lijst({ items }) {
  return (
    <ul className="space-y-2 text-gray-700">
      {items.map((item, i) => (
        <li key={i} className="flex items-start space-x-2">
          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  )
}

const BEPERKINGEN = [
  'De TOG-waarden van losse kledingstukken en dekens zijn schattingen. Fabrikanten meten die niet allemaal op dezelfde manier.',
  'De ene baby heeft het sneller warm dan de andere. De calculator rekent met een gemiddelde baby.',
  'Bij ziekte of koorts heeft uw baby iets anders nodig. Volg dan het advies van de huisarts.',
  <>
    Voor te vroeg geboren baby&apos;s en baby&apos;s met een medische aandoening kunnen andere adviezen gelden.
    Vraag die na bij het ziekenhuis of het consultatiebureau. Meer hierover in{' '}
    <Link href="/kennisbank/premature-baby-tog-waarde/" className={link}>TOG-waarde voor premature baby&apos;s</Link>.
  </>,
  'De buitentemperatuur die de calculator laat zien, is een weersverwachting en alleen ter informatie. Het advies volgt uit de kamertemperatuur die u invult.',
]

export default function MedischeDisclaimerPage() {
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
          <span className="text-primary">Medische disclaimer</span>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-medium text-primary mb-3 flex items-center">
            <Shield className="w-6 h-6 mr-3 text-primary" />
            Medische disclaimer
          </h1>
          <p className="text-gray-600">Laatst bijgewerkt: {NAGEKEKEN}</p>
        </div>

        {/* Kern */}
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6">
          <h2 className="text-lg font-medium text-amber-800 mb-3 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Algemene informatie
          </h2>
          <div className="space-y-3 text-amber-800 leading-relaxed">
            <p>
              TOGWaarde.nl geeft algemene informatie over TOG-waarden en veilig slapen. De calculator en de
              artikelen zijn geen medisch advies en vervangen het advies van een arts of het consultatiebureau niet.
            </p>
            <p>
              Twijfelt u, of maakt u zich zorgen over uw baby? Neem dan contact op met het consultatiebureau of
              de huisarts.
            </p>
          </div>
        </div>

        {/* Wat de calculator doet */}
        <div className={kaart}>
          <h2 className={kop}>
            <Calculator className="w-5 h-5 mr-2 text-primary" />
            Wat de calculator doet
          </h2>
          <p className="text-gray-700 leading-relaxed">
            De calculator rekent met de kamertemperatuur die u invult, de leeftijd van uw baby, de slaapsituatie
            en de kleding die u kiest. Daaruit volgt een richtlijn voor de slaapzak en de lagen eronder. Die
            richtlijn is gebaseerd op de adviezen van VeiligheidNL, het NCJ (Nederlands Centrum
            Jeugdgezondheid), de NHS en The Lullaby Trust.
          </p>
        </div>

        {/* Beperkingen */}
        <div className={kaart}>
          <h2 className={kop}>
            <Scale className="w-5 h-5 mr-2 text-primary" />
            Waar de calculator geen rekening mee houdt
          </h2>
          <Lijst items={BEPERKINGEN} />
        </div>

        {/* Baby zelf voelen */}
        <div className={kaart}>
          <h2 className={kop}>
            <Hand className="w-5 h-5 mr-2 text-primary" />
            Voel altijd zelf
          </h2>
          <p className="text-gray-700 leading-relaxed">
            De calculator weet alleen hoe warm de kamer is. Voel daarom zelf in de nek of tussen de
            schouderbladen of uw baby het te warm of te koud heeft, en pas de lagen daarop aan. Hoe u dat doet,
            leest u in{' '}
            <Link href="/kennisbank/baby-temperatuur-controleren/" className={link}>de temperatuur van uw baby controleren</Link>.
          </p>
        </div>

        {/* Spoed */}
        <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
          <h2 className="text-lg font-medium text-red-800 mb-3 flex items-center">
            <Phone className="w-5 h-5 mr-2" />
            Bij spoed
          </h2>
          <div className="space-y-3 text-red-800 leading-relaxed">
            <p>
              Reageert uw baby niet, is de ademhaling onregelmatig of worden lippen of gezicht blauw? Bel dan
              direct 112.
            </p>
            <p>
              Bij andere zorgen belt u de huisarts, of buiten kantoortijd de huisartsenpost. Waar u op let bij een baby die het te warm heeft, leest u in{' '}
              <Link href="/kennisbank/oververhitting-herkennen/" className="underline hover:no-underline">oververhitting herkennen</Link>.
            </p>
          </div>
        </div>

        {/* Bronnen en aansprakelijkheid */}
        <div className={kaart}>
          <h2 className={kop}>
            <BookOpen className="w-5 h-5 mr-2 text-primary" />
            Bronnen en aansprakelijkheid
          </h2>
          <div className="space-y-3 text-gray-700 leading-relaxed">
            <p>
              Adviezen over veilig slapen veranderen soms. Wij kunnen niet garanderen dat elke tekst op elk
              moment actueel en volledig is.
            </p>
            <p>
              U gebruikt de calculator en de artikelen op eigen verantwoordelijkheid. Wij zijn niet aansprakelijk
              voor schade door het gebruik van deze informatie. Zie ook de{' '}
              <Link href="/gebruiksvoorwaarden/" className={link}>gebruiksvoorwaarden</Link>.
            </p>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-primary rounded-2xl p-6 text-white">
          <h2 className="font-medium text-lg mb-2">Vragen over deze disclaimer?</h2>
          <p className="text-white/90 mb-4">
            Ziet u een fout of heeft u een vraag over de calculator? Laat het ons weten.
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
