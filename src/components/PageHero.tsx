import type { ReactNode } from 'react'

type PageHeroProps = {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-4xl">
          <p className="mb-4 text-sm font-semibold uppercase text-gold">{eyebrow}</p>
          <h1 className="text-4xl font-semibold md:text-6xl">{title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-mist">{description}</p>
        </div>
        {children}
      </div>
    </section>
  )
}
