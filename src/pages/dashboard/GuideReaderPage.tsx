import { ArrowLeft, ArrowRight, Loader2, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GuideToolView } from '../../components/guide/GuideTools'
import { useAuth } from '../../context/AuthContext'
import { guideOutline } from '../../data/guide'
import { toFrenchError } from '../../lib/errors'
import { loadGuideChapters, type GuideChapter } from '../../lib/guide'

export function GuideReaderPage() {
  const { profile } = useAuth()
  const [chapters, setChapters] = useState<GuideChapter[] | null>(null)
  const [error, setError] = useState('')
  const [position, setPosition] = useState(1)
  const top = useRef<HTMLDivElement>(null)
  const userId = profile?.id

  useEffect(() => {
    let cancelled = false
    loadGuideChapters()
      .then((rows) => !cancelled && setChapters(rows))
      .catch((caught) => !cancelled && setError(toFrenchError(caught, 'Le guide n’a pas pu être chargé.')))
    return () => {
      cancelled = true
    }
  }, [userId])

  const go = (next: number) => {
    setPosition(next)
    top.current?.scrollIntoView({ block: 'start' })
  }

  if (error) return <p className="rounded-lg bg-red-50 p-5 text-sm text-red-700">{error}</p>
  if (!chapters) {
    return (
      <p className="flex items-center gap-2 p-5 text-sm text-graphite">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Chargement du guide…
      </p>
    )
  }

  const chapter = chapters.find((item) => item.position === position)

  return (
    <div ref={top} className="scroll-mt-28">
      <p className="text-sm font-semibold text-gold-deep">Mon premier investissement à la BRVM</p>
      <label className="mt-3 block text-sm font-semibold text-ink">
        Chapitre
        <select
          value={position}
          onChange={(event) => go(Number(event.target.value))}
          className="focus-ring mt-1 h-12 w-full rounded-md border border-mist bg-white px-3 text-base text-ink"
        >
          {guideOutline.map((title, index) => (
            <option key={title} value={index + 1}>
              {index + 1}. {title}
              {chapters.some((item) => item.position === index + 1) ? '' : ' (réservé)'}
            </option>
          ))}
        </select>
      </label>

      <article className="mt-5 rounded-lg border border-mist bg-white p-5 shadow-sm sm:p-8">
        <h1 className="text-3xl font-semibold text-ink">{guideOutline[position - 1]}</h1>
        {chapter ? (
          <>
            {/* Texte écrit par NAFA Invest ; aucun membre ne peut modifier guide_chapters. */}
            <div className="guide-text mt-6" dangerouslySetInnerHTML={{ __html: chapter.body }} />
            <GuideToolView key={chapter.position} chapter={chapter} />
          </>
        ) : (
          <div className="mt-6 rounded-lg bg-cloud p-6">
            <Lock className="h-6 w-6 text-gold-deep" aria-hidden="true" />
            <p className="mt-3 text-lg font-semibold text-ink">
              Ce chapitre est réservé aux acheteurs du guide.
            </p>
            <Link
              to="/guide"
              className="focus-ring mt-5 inline-flex min-h-11 items-center rounded-md bg-ink px-5 text-sm font-semibold text-white hover:bg-midnight"
            >
              Voir l’offre
            </Link>
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <button
            type="button"
            disabled={position === 1}
            onClick={() => go(position - 1)}
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-md border border-mist px-4 text-sm font-semibold text-ink disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Précédent
          </button>
          <button
            type="button"
            disabled={position === guideOutline.length}
            onClick={() => go(position + 1)}
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white disabled:opacity-40"
          >
            Suivant
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </article>
      <p className="mt-4 text-sm leading-6 text-graphite">
        Exemplaire personnel de {profile?.full_name} ({profile?.email}). Contenu éducatif, pas un conseil en
        investissement.
      </p>
    </div>
  )
}
