import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

type ModuleCardProps = {
  title: string
  description: string
  href: string
  icon: ReactNode
}

export function ModuleCard({ title, description, href, icon }: ModuleCardProps) {
  return (
    <Link
      to={href}
      className="focus-ring group flex h-full flex-col rounded-lg border border-mist bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold hover:shadow-soft"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">{icon}</div>
      <h3 className="mt-5 text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-graphite">{description}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep">
        Explorer
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  )
}
