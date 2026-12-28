import { AlertTriangle, CheckCircle2, HelpCircle, PieChart, ShieldAlert, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { PremiumContentStatus } from '../components/PremiumContentStatus'
import { PremiumGate } from '../components/PremiumGate'
import { simulateDilution, type Round } from '../lib/dilution'
import { GLOBAL_EDUCATIONAL_DISCLAIMER } from '../lib/disclaimers'
import { usePremiumContent } from '../lib/premiumContent'

type PeContent = {
  sections: { id: string; title: string; paragraphs?: string[]; bullets?: string[] }[]
  cases: { title: string; context: string; points: string[]; rounds: Round[] }[]
  disclaimer: string
}

export function PrivateEquityAcademyPage() {
  return (
    <>
      <PageHero
        eyebrow="Private equity · UEMOA"
        title="Investir dans des entreprises non cotées : comment ça marche dans l’UEMOA."
        description="Qui investit dans la zone, comment un particulier peut y accéder (fonds agréés AMF-UMOA, Troisième Compartiment de la BRVM, investissement direct), le cycle d’un fonds, les arnaques à repérer et un simulateur de dilution."
      >
        <span className="inline-flex items-center gap-2 rounded-md bg-gold px-3 py-2 text-sm font-semibold text-ink">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Module Premium
        </span>
      </PageHero>

      <section className="bg-paper">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <PremiumGate
            requiredPlan="premium"
            title="Le module Private equity est réservé au plan Premium"
            description="Le paysage du capital-investissement dans l’UEMOA, les fonds accessibles aux particuliers, les arnaques à repérer, trois cas pratiques et le simulateur de dilution."
          >
            <PeContentView />
          </PremiumGate>
        </div>
      </section>
    </>
  )
}

function PeContentView() {
  const state = usePremiumContent<PeContent>('private-equity-uemoa')
  if (state.status !== 'ready') return <PremiumContentStatus state={state} />
  const content = state.data
  const sections = content.sections ?? []
  const cases = content.cases ?? []
  const glossaryIndex = sections.findIndex((section) => section.id === 'glossaire')
  const beforeCases = glossaryIndex >= 0 ? sections.slice(0, glossaryIndex) : sections
  const glossary = glossaryIndex >= 0 ? sections.slice(glossaryIndex) : []

  return (
    <div className="grid gap-6">
      <p className="flex gap-3 rounded-lg border border-gold/50 bg-gold/10 p-4 text-sm leading-6 text-ink">
        <AlertTriangle className="mt-0.5 h-5 w-5 flex-none text-gold-deep" aria-hidden="true" />
        {content.disclaimer} {GLOBAL_EDUCATIONAL_DISCLAIMER}
      </p>

      <nav aria-label="Sommaire" className="rounded-lg border border-mist bg-white p-5">
        <p className="text-sm font-semibold uppercase text-gold-deep">Sommaire</p>
        <ol className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
          {beforeCases.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-ink hover:text-gold-deep">
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
          <li>
            <a href="#cas" className="font-semibold text-ink hover:text-gold-deep">
              Cas pratiques et simulateur de dilution
            </a>
          </li>
          {glossary.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-ink hover:text-gold-deep">
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {beforeCases.map((section) => (
        <Section key={section.id} section={section} />
      ))}

      {cases.length ? <DilutionSimulator cases={cases} /> : null}

      {glossary.map((section) => (
        <Section key={section.id} section={section} />
      ))}

      <p className="text-xs leading-5 text-graphite">
        Sources : liste des OPC agréés de l’AMF-UMOA (amf-umoa.org), décision de l’AMF-UMOA du 23 décembre
        2022 (FCPR Allianz Africa), BRVM (Troisième Compartiment), communications des sociétés de gestion
        citées. Voir aussi{' '}
        <Link to="/methode-transparence" className="font-semibold text-gold-deep underline">
          Méthode et transparence
        </Link>
        .
      </p>
    </div>
  )
}

function Section({ section }: { section: PeContent['sections'][number] }) {
  const Icon = section.id === 'arnaques' ? ShieldAlert : section.id === 'direct' ? HelpCircle : null
  return (
    <article
      id={section.id}
      className={[
        'scroll-mt-28 rounded-lg border bg-white p-6 shadow-sm',
        section.id === 'arnaques' ? 'border-red-200' : 'border-mist',
      ].join(' ')}
    >
      <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
        {Icon ? (
          <Icon
            className={['h-5 w-5', section.id === 'arnaques' ? 'text-red-700' : 'text-gold-deep'].join(' ')}
            aria-hidden="true"
          />
        ) : null}
        {section.title}
      </h2>
      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph} className="mt-3 text-sm leading-7 text-graphite">
          {paragraph}
        </p>
      ))}
      {section.bullets ? (
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-graphite">
          {section.bullets.map((bullet) => {
            const [term, ...rest] = section.id === 'glossaire' ? bullet.split(' : ') : [bullet]
            return (
              <li key={bullet} className="flex gap-2">
                <span
                  className={[
                    'mt-2.5 h-1.5 w-1.5 flex-none rounded-full',
                    section.id === 'arnaques' ? 'bg-red-700' : 'bg-gold-deep',
                  ].join(' ')}
                />
                <span>
                  {rest.length ? (
                    <>
                      <strong className="text-ink">{term}</strong> : {rest.join(' : ')}
                    </>
                  ) : (
                    bullet
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      ) : null}
    </article>
  )
}

// ---------------------------------------------------------------------------
// Simulateur de dilution

const money = (value: number) => {
  if (value >= 1e9) return `${(value / 1e9).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} Md F`
  if (value >= 1e6) return `${(value / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M F`
  return `${Math.round(value).toLocaleString('fr-FR')} F`
}
const pct = (value: number) => `${value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`
const inputClass =
  'focus-ring w-full rounded-md border border-mist bg-white px-2 py-1.5 text-sm text-ink tabular-nums'

function DilutionSimulator({ cases }: { cases: PeContent['cases'] }) {
  const [caseIndex, setCaseIndex] = useState(0)
  const [rounds, setRounds] = useState<Round[]>(cases[0].rounds)
  const [investment, setInvestment] = useState(5_000_000)
  const current = cases[caseIndex]
  const results = simulateDilution(rounds, investment)
  const last = results[results.length - 1]
  const downRound = results.find((result) => result.priceChange !== null && result.priceChange < 1)

  const pickCase = (index: number) => {
    setCaseIndex(index)
    setRounds(cases[index].rounds)
  }
  const updateRound = (index: number, field: 'preMoney' | 'raised', value: number) =>
    setRounds((list) =>
      list.map((round, i) => (i === index ? { ...round, [field]: Math.max(0, value) } : round)),
    )

  return (
    <section id="cas" className="scroll-mt-28 grid gap-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cas pratiques">
        {cases.map((item, index) => (
          <button
            key={item.title}
            type="button"
            role="tab"
            aria-selected={caseIndex === index}
            onClick={() => pickCase(index)}
            className={[
              'focus-ring rounded-full border px-4 py-2 text-sm font-semibold',
              caseIndex === index
                ? 'border-ink bg-ink text-white'
                : 'border-mist bg-white text-ink hover:border-ink',
            ].join(' ')}
          >
            {item.title}
          </button>
        ))}
      </div>

      <article className="rounded-lg border border-mist bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase text-gold-deep">Cas pratique fictif</p>
        <h2 className="mt-2 text-xl font-semibold text-ink">{current.title}</h2>
        <p className="mt-3 text-sm leading-6 text-graphite">{current.context}</p>
        <ul className="mt-4 grid gap-2 text-sm leading-6 text-ink">
          {current.points.map((point) => (
            <li key={point} className="flex gap-2">
              <CheckCircle2 className="mt-1 h-4 w-4 flex-none text-sage" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </article>

      <div className="rounded-lg border border-ink/20 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
          <PieChart className="h-5 w-5 text-gold-deep" aria-hidden="true" />
          Simulateur de dilution
        </h2>
        <p className="mt-2 text-sm leading-6 text-graphite">
          Vous entrez au premier tour avec le montant choisi, puis la société lève à nouveau sans que vous
          remettiez d’argent. Modifiez les valorisations et les montants levés pour voir l’effet sur votre
          part.
        </p>

        <label className="mt-4 grid max-w-xs gap-1 text-sm font-semibold text-ink">
          Votre apport au premier tour (FCFA)
          <input
            type="number"
            min={0}
            step={1_000_000}
            value={investment}
            onChange={(event) => setInvestment(Math.max(0, Number(event.target.value) || 0))}
            className={inputClass}
          />
        </label>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase text-graphite">
              <tr>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Tour
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Valorisation pré-money
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Montant levé
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">
                  Fondateurs
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">
                  Autres investisseurs
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">
                  Votre part
                </th>
                <th scope="col" className="py-2 text-right font-semibold">
                  Valeur théorique
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {results.map((result, index) => (
                <tr key={`${result.label}-${index}`}>
                  <td className="py-2 pr-3 font-semibold text-ink">
                    {result.label}
                    {result.priceChange !== null && result.priceChange < 1 ? (
                      <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-xs text-red-700">
                        en baisse
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min={0}
                      step={10_000_000}
                      value={rounds[index].preMoney}
                      aria-label={`Valorisation pré-money, ${result.label}`}
                      onChange={(event) => updateRound(index, 'preMoney', Number(event.target.value) || 0)}
                      className={inputClass}
                    />
                  </td>
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min={0}
                      step={10_000_000}
                      value={rounds[index].raised}
                      aria-label={`Montant levé, ${result.label}`}
                      onChange={(event) => updateRound(index, 'raised', Number(event.target.value) || 0)}
                      className={inputClass}
                    />
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">{pct(result.founders)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {pct(Math.max(0, 100 - result.founders - result.you))}
                  </td>
                  <td className="py-2 pr-3 text-right font-semibold tabular-nums text-ink">
                    {pct(result.you)}
                  </td>
                  <td className="py-2 text-right tabular-nums">{money(result.yourValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="mt-5 grid gap-2 text-sm leading-6 text-graphite">
          {results.length ? (
            <li>
              Votre part passe de <strong className="text-ink">{pct(results[0].you)}</strong> à{' '}
              <strong className="text-ink">{pct(last.you)}</strong> : chaque levée crée de nouvelles parts
              pour les nouveaux investisseurs.
            </li>
          ) : null}
          {last && investment > 0 ? (
            <li>
              Valeur théorique de votre part après le dernier tour :{' '}
              <strong className="text-ink">{money(last.yourValue)}</strong> pour {money(investment)} investis
              ({(last.yourValue / investment).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}x). C’est
              une valeur sur le papier : tant qu’aucun acheteur ne reprend vos parts, vous ne pouvez pas
              l’encaisser.
            </li>
          ) : null}
          {downRound ? (
            <li className="text-red-700">
              Le tour « {downRound.label} » se fait à une valorisation plus basse que la précédente : votre
              part est diluée et sa valeur baisse en même temps. Un pacte d’actionnaires peut prévoir une
              protection contre ce cas (clause anti-dilution).
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  )
}
