import Layout from '../../components/Layout'
import Link from 'next/link'
import { Shield, ArrowRight, Home, Eye, Cookie, Mail, Lock, BarChart3, Globe, Thermometer } from 'lucide-react'
import { VERANTWOORDELIJKE } from '../../lib/verantwoordelijke'

// Datum waarop deze tekst voor het laatst naast de code is gelegd.
const NAGEKEKEN = '10 december 2026'

export const metadata = {
  title: 'Privacy Beleid | TOGWaarde.nl',
  description: 'Welke gegevens TOGWaarde.nl verwerkt: cookieloze bezoekersstatistieken, anonieme tellingen, de weersverwachting in de calculator en het contactformulier.',
}

const kaart = 'bg-white/80 backdrop-blur rounded-2xl border border-gray-200 p-6'
const kop = 'text-lg font-medium text-gray-800 mb-4 flex items-center'

function Lijst({ items }) {
  return (
    <ul className="space-y-2 text-gray-700">
      {items.map((item) => (
        <li key={item} className="flex items-start space-x-2">
          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2"></div>
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  )
}

const TELLINGEN = [
  [
    'Bezoek',
    'Dat er een bezoek was. Eén telling per sessie.',
    'Weten hoeveel mensen de site gebruiken.',
  ],
  [
    'Berekening',
    'Dat er een berekening was, met de kamertemperatuur in stappen van twee graden, de TOG-waarde, de slaapsituatie, de leeftijdsgroep en het advies dat de calculator gaf.',
    'Zien hoe de calculator gebruikt wordt en waar hij beter kan.',
  ],
  [
    'Productklik',
    'Welk product aangeklikt werd, en op welke pagina.',
    'Weten welke producten nuttig zijn.',
  ],
]

export default function PrivacyBeleidPage() {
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
          <span className="text-primary">Privacy Beleid</span>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-medium text-primary mb-3 flex items-center">
            <Shield className="w-6 h-6 mr-3 text-primary" />
            Privacy Beleid
          </h1>
          <p className="text-gray-600">
            Laatst bijgewerkt: {NAGEKEKEN}
          </p>
        </div>

        {/* Intro */}
        <div className={kaart}>
          <p className="text-gray-700 leading-relaxed">
            TOGWaarde.nl werkt zonder account, zonder trackingcookies en zonder advertentienetwerken. Hieronder leest u
            welke gegevens er wel verwerkt worden, door wie en waarom.
          </p>
        </div>

        {/* Verantwoordelijke */}
        <div className={kaart}>
          <h2 className="text-lg font-medium text-gray-800 mb-4">
            Wie is verantwoordelijk?
          </h2>
          <p className="text-gray-700 leading-relaxed">
            De verwerkingen in dit privacybeleid vallen onder {VERANTWOORDELIJKE.naam} ({VERANTWOORDELIJKE.rechtsvorm}),{' '}
            {VERANTWOORDELIJKE.adres}, ingeschreven bij de Kamer van Koophandel onder nummer{' '}
            {VERANTWOORDELIJKE.kvk}. Een vraag over uw gegevens stelt u via het{' '}
            <Link href="/contact/" className="text-primary hover:underline">contactformulier</Link> of per e-mail
            aan info@vidorra.nl.
          </p>
        </div>

        {/* Umami */}
        <div className={kaart}>
          <h2 className={kop}>
            <Eye className="w-5 h-5 mr-2 text-primary" />
            Bezoekersstatistieken
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Om te zien hoe de site gebruikt wordt, gebruiken wij Umami. Dat programma draait op onze eigen server en
            plaatst geen cookies. Het slaat uw IP-adres niet op en kan u niet volgen op andere websites. Umami houdt bij:
          </p>
          <Lijst
            items={[
              'welke pagina’s bekeken worden;',
              'via welke site of zoekmachine bezoekers binnenkomen;',
              'het type browser, besturingssysteem en apparaat;',
              'het land en de regio of plaats, afgeleid uit de verbinding.',
            ]}
          />
        </div>

        {/* Eigen tellingen */}
        <div className={kaart}>
          <h2 className={kop}>
            <BarChart3 className="w-5 h-5 mr-2 text-primary" />
            Wat wij zelf tellen
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 text-left">
              <thead>
                <tr className="bg-white">
                  <th className="border border-gray-300 px-4 py-2 font-medium text-gray-800">Wat</th>
                  <th className="border border-gray-300 px-4 py-2 font-medium text-gray-800">Wat wij opslaan</th>
                  <th className="border border-gray-300 px-4 py-2 font-medium text-gray-800">Waarom</th>
                </tr>
              </thead>
              <tbody>
                {TELLINGEN.map(([wat, opslag, waarom], i) => (
                  <tr key={wat} className={i % 2 === 1 ? 'bg-white' : undefined}>
                    <td className="border border-gray-300 px-4 py-2 font-medium text-gray-800 align-top">{wat}</td>
                    <td className="border border-gray-300 px-4 py-2 text-gray-700 align-top">{opslag}</td>
                    <td className="border border-gray-300 px-4 py-2 text-gray-700 align-top">{waarom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-gray-700 leading-relaxed mt-4">
            Bij die tellingen slaan wij geen IP-adres, geen naam en geen ander gegeven op waarmee wij u kunnen
            herkennen.
          </p>
        </div>

        {/* Browseropslag */}
        <div className={kaart}>
          <h2 className={kop}>
            <Cookie className="w-5 h-5 mr-2 text-primary" />
            Wat uw browser onthoudt
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Wij plaatsen geen cookies. Wel onthoudt uw browser in zijn eigen opslag of uw bezoek al geteld is, zodat
            wij het niet dubbel tellen. Dat gegeven blijft op uw toestel en verdwijnt als u het tabblad sluit.
          </p>
        </div>

        {/* Buitentemperatuur */}
        <div className={kaart}>
          <h2 className={kop}>
            <Thermometer className="w-5 h-5 mr-2 text-primary" />
            De buitentemperatuur in de calculator
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            De calculator toont de verwachte buitentemperatuur van vannacht. Die vraagt onze server op, niet uw
            browser:
          </p>
          <Lijst
            items={[
              'Cloudflare, waar het verkeer naar onze site langs loopt, leidt uit uw IP-adres af in welke plaats u ongeveer bent en geeft die plaats door aan onze server.',
              'Lukt dat niet, dan gebruikt onze server de tijdzone van uw browser, bijvoorbeeld Europe/Amsterdam, en neemt hij een vast punt in dat land.',
              'Onze server rondt de plaats af op een raster van ongeveer 30 bij 20 kilometer en vraagt voor dat vak de weersverwachting op bij het Noorse meteorologische instituut (MET Norway). MET Norway krijgt uw IP-adres niet.',
            ]}
          />
          <p className="text-gray-700 leading-relaxed mt-4">
            Wij slaan uw locatie niet op. De server onthoudt per vak ongeveer een uur alleen de verwachting, zonder te
            weten wie erom vroeg. Lukt het opvragen niet, dan schat de calculator de temperatuur aan de hand van het
            seizoen.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mt-4">
            Weerdata: gebaseerd op data van{' '}
            <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              MET Norway
            </a>{' '}
            onder licentie{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              CC BY 4.0
            </a>
            . Wij rekenen die verwachting om naar een gemiddelde over de nacht.
          </p>
        </div>

        {/* Contactformulier */}
        <div className={kaart}>
          <h2 className={kop}>
            <Mail className="w-5 h-5 mr-2 text-primary" />
            Het contactformulier
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Stuurt u ons een bericht, dan verwerken wij uw naam, uw e-mailadres, het onderwerp en uw bericht om u te
            kunnen antwoorden. Wij gebruiken die gegevens voor niets anders.
          </p>
          <Lijst
            items={[
              'Het bericht wordt als e-mail naar ons verstuurd via Resend, een dienst voor het versturen van e-mail.',
              'Tegen spam gebruiken wij Google reCAPTCHA. Dat script van Google wordt alleen geladen op de contactpagina en als u het contactvenster opent. Google ontvangt dan onder meer uw IP-adres en gegevens over uw browser.',
              'Om misbruik te beperken onthoudt de server een kwartier lang hoeveel berichten er van hetzelfde IP-adres komen. Daarna verdwijnt die telling vanzelf.',
              'Uw bericht blijft in onze mailbox zolang dat nodig is om uw vraag af te handelen.',
            ]}
          />
        </div>

        {/* Derden */}
        <div className={kaart}>
          <h2 className={kop}>
            <Globe className="w-5 h-5 mr-2 text-primary" />
            Diensten van anderen
          </h2>
          <Lijst
            items={[
              'De site draait op een server van Hetzner in de Europese Unie. Zoals bij elke website ontvangt de server technische gegevens zoals uw IP-adres om de pagina te kunnen tonen.',
              'Het verkeer loopt via Cloudflare, dat de site beschermt en sneller maakt. Ook Cloudflare ontvangt daarbij technische gegevens zoals uw IP-adres.',
              'Op sommige pagina’s tonen wij producten van webwinkels zoals bol. De productfoto’s komen van de servers van die winkels, die daarbij technische gegevens zoals uw IP-adres ontvangen. Wij laden geen scripts van die winkels. Klikt u door, dan geldt op hun site hun eigen privacybeleid.',
            ]}
          />
        </div>

        {/* Uw rechten */}
        <div className={kaart}>
          <h2 className={kop}>
            <Lock className="w-5 h-5 mr-2 text-primary" />
            Uw rechten
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            U kunt ons vragen welke gegevens wij over u hebben, ze laten verbeteren of laten wissen, of bezwaar maken
            tegen een verwerking. In de praktijk gaat dat alleen over berichten die u ons stuurde: de tellingen zijn
            anoniem en kunnen wij niet aan u koppelen.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Stuur uw vraag via het contactformulier of per e-mail aan info@vidorra.nl. Bent u niet tevreden over hoe
            wij met uw gegevens omgaan, dan kunt u een klacht indienen bij de{' '}
            <a
              href="https://www.autoriteitpersoonsgegevens.nl/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Autoriteit Persoonsgegevens
            </a>.
          </p>
        </div>

        {/* Wijzigingen */}
        <div className={kaart}>
          <h2 className="text-lg font-medium text-gray-800 mb-4">
            Wijzigingen
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Verandert er iets aan wat wij verwerken, dan passen wij dit privacybeleid aan. Laatst nagekeken op{' '}
            {NAGEKEKEN}.
          </p>
        </div>

        {/* Contact */}
        <div className="bg-primary-gradient rounded-2xl p-6 text-white">
          <h2 className="font-medium text-lg mb-4 flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Vragen over privacy?
          </h2>
          <p className="text-white/90 mb-4">
            Heeft u vragen over dit privacybeleid of over hoe wij omgaan met uw gegevens? Neem dan contact met ons op.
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
