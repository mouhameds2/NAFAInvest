import { Clock, Lock, PlayCircle, Unlock } from 'lucide-react'
import type { Course } from '../data/courses'

type CourseCardProps = {
  course: Course
}

export function CourseCard({ course }: CourseCardProps) {
  const isPremium = course.access === 'Premium'

  return (
    <article className="flex h-full flex-col rounded-lg border border-mist bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-md bg-cloud px-3 py-1 text-xs font-semibold text-ink">{course.level}</span>
        <span
          className={[
            'inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold',
            isPremium ? 'bg-ink text-white' : 'bg-gold/15 text-gold-deep',
          ].join(' ')}
        >
          {isPremium ? (
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {course.access}
        </span>
      </div>
      <h3 className="mt-5 text-xl font-semibold text-ink">{course.title}</h3>
      <p className="mt-4 inline-flex items-center gap-2 text-sm text-graphite">
        <Clock className="h-4 w-4 text-sage" aria-hidden="true" />
        Durée estimée : {course.duration}
      </p>
      {/* Les cours ne sont pas encore en ligne : pas de bouton qui ne mène nulle part. */}
      <p className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md border border-dashed border-mist bg-paper px-4 text-sm font-semibold text-graphite">
        <PlayCircle className="h-4 w-4" aria-hidden="true" />
        Bientôt disponible
      </p>
    </article>
  )
}
