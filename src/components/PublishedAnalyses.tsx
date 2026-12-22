import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { analysisDate, analysisVisual, brvmAnalyses, changeDirection } from '../data/weeklySnapshot'
import { SectionHeader } from './SectionHeader'

const ANCHOR = 'dernieres-analyses'

const changeClass = { up: 'text-sage', down: 'text-red-700', flat: 'text-graphite' }

/** Toutes les analyses BRVM publiées, la plus récente en premier. */
export function PublishedAnalyses() {
  const sectionRef = useRef<HTMLElement>(null)
  const { hash, key } = useLocation()

  // `key` change à chaque clic : le bouton fonctionne aussi depuis cette page.
  useEffect(() => {
    if (hash === `#${ANCHOR}`) sectionRef.current?.scrollIntoView()
  }, [hash, key])

  return (
    <section id={ANCHOR} ref={sectionRef} className="scroll-mt-20 bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Nos analyses"
          title="Les dernières analyses publiées."
          description="Le bilan de la semaine et le point de mi-semaine, avec une notion expliquée à chaque fois."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {brvmAnalyses.map((analysis) => (
            <article
              key={analysis.date}
              className="flex h-full flex-col rounded-lg border border-mist bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase text-gold-deep">
                {analysis.title} · {analysis.period}
              </p>
              <h3 className="mt-3 text-xl font-semibold text-ink">{analysis.notion}</h3>
              <p className="mt-3 text-sm text-graphite">
                BRVM Composite : <span className="font-semibold text-ink">{analysis.close}</span>{' '}
                <span className={`font-semibold ${changeClass[changeDirection(analysis.change)]}`}>
                  {analysis.change}
                </span>{' '}
                {analysis.changeLabel}
              </p>
              <p className="mt-3 flex-1 text-sm leading-6 text-graphite">{analysis.takeaway}</p>
              <a
                href={analysisVisual(analysis)}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-gold underline-offset-4"
                aria-label={`Voir le visuel de l’analyse du ${analysisDate(analysis)}`}
              >
                Voir le visuel
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
