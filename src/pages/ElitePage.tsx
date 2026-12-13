import { ArrowRight, CalendarDays, Crown, Gem, Mail, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeader } from '../components/SectionHeader'
import {
  circleBenefits,
  circleEvents,
  circleExperts,
  circleWebinars,
  communityFeatures,
  eliteSlogan,
  eliteStatuses,
  opportunityCases,
} from '../data/elite'
import { ELITE_COMPLIANCE_DISCLAIMER } from '../lib/disclaimers'

const eliteStats = [
  { value: '100', label: 'places Founders Club' },
  { value: '4', label: 'rencontres Dakar par an' },
  { value: '5', label: 'statuts membres' },
]

export function ElitePage() {
  return (
    <>
      <section className="bg-[#05070d] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-md border border-gold/40 bg-gold/10 px-3 py-2 text-sm font-semibold text-gold">
              <Crown className="h-4 w-4" aria-hidden="true" />
              Accès sur candidature ou invitation uniquement.
            </span>
            <p className="mt-8 text-sm font-semibold uppercase text-gold">NAFA Elite</p>
            <h1 className="mt-4 text-5xl font-semibold md:text-7xl">NAFA Elite</h1>
            <p className="mt-5 max-w-2xl text-2xl font-semibold leading-tight text-white">
              Le cercle privé des investisseurs et dirigeants d'Afrique de l'Ouest.
            </p>
            <p className="mt-6 max-w-2xl text-base leading-8 text-mist">
              Rejoignez un écosystème exclusif réunissant investisseurs, entrepreneurs, dirigeants
              d'entreprise, professionnels de la finance et membres influents de la diaspora africaine.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#elite-waitlist"
                className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-gold px-6 font-semibold text-ink transition hover:bg-white"
              >
                Rejoindre la liste d'attente
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#elite-invitation"
                className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/25 px-6 font-semibold text-white transition hover:border-gold hover:text-gold"
              >
                Demander une invitation
              </a>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-6 shadow-soft">
            <div className="rounded-lg border border-gold/30 bg-[#08111f] p-6">
              <img
                src="/logo-nafa-invest-128.webp"
                width={64}
                height={64}
                alt="NAFA Invest"
                className="h-16 w-16 rounded-md object-contain"
              />
              <p className="mt-6 text-sm font-semibold uppercase text-gold">NAFA Circle</p>
              <h2 className="mt-3 text-3xl font-semibold">Un club privé, pas un abonnement classique.</h2>
              <p className="mt-4 text-sm leading-7 text-mist">
                {eliteSlogan} L’expérience combine confidentialité, réseau, influence et accès à des échanges
                de haut niveau.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {eliteStats.map((stat) => (
                  <div key={stat.label} className="rounded-md border border-white/10 bg-white/5 p-4">
                    <p className="text-2xl font-semibold text-gold">{stat.value}</p>
                    <p className="mt-1 text-xs leading-5 text-mist">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
          <SectionHeader
            eyebrow="NAFA Circle"
            title="La communauté privée de NAFA Invest."
            description="NAFA Circle est destinée aux investisseurs expérimentés, dirigeants et entrepreneurs. L’objectif est de créer des connexions durables et un réseau financier de référence en Afrique de l’Ouest."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {circleBenefits.map((benefit) => {
              const Icon = benefit.icon
              return (
                <article key={benefit.title} className="rounded-lg border border-mist bg-paper p-5 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{benefit.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{benefit.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#07101d] text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-gold">Les Rencontres NAFA Circle</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Événements trimestriels à Dakar.</h2>
            <p className="mt-4 text-base leading-7 text-mist">
              Des formats confidentiels pour rapprocher investisseurs, entrepreneurs, dirigeants et experts
              financiers dans un cadre sélectif.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {circleEvents.map((event) => (
              <article key={event.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
                <span className="inline-flex rounded-md bg-gold px-3 py-1 text-xs font-semibold text-ink">
                  {event.access}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-white">{event.title}</h3>
                <dl className="mt-5 grid gap-3 text-sm">
                  {[
                    ['Date', event.date],
                    ['Lieu', event.place],
                    ['Places', event.seats],
                    ['Format', event.format],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                      <dt className="text-mist">{label}</dt>
                      <dd className="text-right font-semibold text-white">{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Webinaires privés"
            title="Une bibliothèque réservée aux membres NAFA Circle."
            description="Les sessions couvrent marchés africains, patrimoine financier, Private Equity africain, Crédit Lombard, financement d’entreprise et économie UEMOA."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {circleWebinars.map((webinar) => (
              <article key={webinar.title} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <CalendarDays className="h-5 w-5 text-gold-deep" aria-hidden="true" />
                  <span className="rounded-md bg-cloud px-3 py-1 text-xs font-semibold text-ink">
                    Replay : {webinar.replay}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-ink">{webinar.title}</h3>
                <dl className="mt-5 grid gap-2 text-sm text-graphite">
                  <div className="flex justify-between gap-4">
                    <dt>Durée</dt>
                    <dd className="font-semibold text-ink">{webinar.duration}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>Intervenant</dt>
                    <dd className="font-semibold text-ink">{webinar.speaker}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>Niveau</dt>
                    <dd className="font-semibold text-ink">{webinar.level}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Nos Experts"
            title="Des intervenants aux parcours variés."
            description="Chaque expert est présenté avec sa photo, sa biographie, sa spécialité et son pays. Les profils ci-dessous sont des exemples : les intervenants réels sont vérifiés avant d’être publiés."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {circleExperts.map((expert) => (
              <article key={expert.name} className="rounded-lg border border-mist bg-paper p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-md bg-ink text-lg font-semibold text-gold">
                    {expert.name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-ink">{expert.name}</h3>
                    <p className="text-sm text-gold-deep">{expert.country}</p>
                  </div>
                </div>
                <p className="mt-5 text-sm font-semibold text-ink">{expert.category}</p>
                <p className="mt-2 text-sm text-graphite">{expert.specialty}</p>
                <p className="mt-4 text-sm leading-6 text-graphite">{expert.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#05070d] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-gold">La Communauté NAFA Circle</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Un espace privé pensé pour le réseau.</h2>
            <p className="mt-4 text-base leading-7 text-mist">
              NAFA Circle réunit des échanges privés, groupes thématiques, invitations, messagerie, annuaire
              et mise en relation entre membres validés.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {communityFeatures.map((feature) => {
              const Icon = feature.icon
              return (
                <article
                  key={feature.title}
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-5"
                >
                  <Icon className="h-5 w-5 text-gold" aria-hidden="true" />
                  <h3 className="mt-5 text-lg font-semibold text-white">{feature.title}</h3>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Opportunités d'investissement et études de cas"
            title="Des cas encadrés pour comprendre sans ambiguïté commerciale."
            description="Les contenus utilisent uniquement des formulations pédagogiques : étude de cas, exemple éducatif, analyse pédagogique et scénario d’apprentissage."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {opportunityCases.map((item) => (
              <article key={item.title} className="rounded-lg border border-mist bg-white p-6 shadow-sm">
                <span className="rounded-md bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-deep">
                  {item.label}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-graphite">{item.description}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 rounded-lg border border-gold/40 bg-gold/10 p-5 text-sm leading-6 text-ink">
            Les contenus présentés ont une vocation exclusivement éducative et informative.
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Niveaux d’accès"
            title="Des statuts premium pour organiser le cercle privé."
            description="Chaque statut ouvre une expérience différente : membre, fondateur, ambassadeur, expert ou invité validé."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {eliteStatuses.map((status) => {
              const Icon = status.icon
              return (
                <article key={status.label} className="rounded-lg border border-mist bg-paper p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{status.label}</h3>
                  <p className="mt-3 text-sm leading-6 text-graphite">{status.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="elite-invitation" className="bg-[#07101d] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <article className="rounded-lg border border-gold/30 bg-white/[0.04] p-6">
            <Gem className="h-8 w-8 text-gold" aria-hidden="true" />
            <p className="mt-6 text-sm font-semibold uppercase text-gold">NAFA Elite</p>
            <h2 className="mt-3 text-3xl font-semibold">50 000 FCFA/mois ou 500 000 FCFA/an</h2>
            <p className="mt-4 text-sm leading-7 text-mist">
              Accès à NAFA Circle, rencontres trimestrielles, webinaires privés, annuaire membre et contenus
              réservés.
            </p>
            <a
              href="#elite-waitlist"
              className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-gold px-5 text-sm font-semibold text-ink transition hover:bg-white"
            >
              Rejoindre la liste d'attente
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
          <article className="rounded-lg border border-gold bg-gold/10 p-6">
            <Crown className="h-8 w-8 text-gold" aria-hidden="true" />
            <p className="mt-6 text-sm font-semibold uppercase text-gold">Elite Founders Club</p>
            <h2 className="mt-3 text-3xl font-semibold">1 000 000 FCFA/an</h2>
            <p className="mt-4 text-sm leading-7 text-mist">
              Accès limité aux 100 premiers membres avec événements privés exclusifs, accès prioritaire,
              rencontres restreintes, lien direct avec certains experts et reconnaissance fondateur.
            </p>
            <Link
              to="/contact"
              className="focus-ring mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-5 text-sm font-semibold text-ink transition hover:bg-gold"
            >
              Demander une invitation
              <Mail className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <section id="elite-waitlist" className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-gold-deep">Candidature</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink md:text-4xl">
              Accès sélectif, expérience confidentielle.
            </h2>
            <p className="mt-4 text-sm leading-6 text-graphite">
              L’entrée se fait sur liste d’attente puis sur invitation. Chaque demande est étudiée
              manuellement afin de préserver la qualité du réseau et la confidentialité des échanges.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ['1', 'Demande', 'Le membre manifeste son intérêt via la liste d’attente ou une invitation.'],
              [
                '2',
                'Validation',
                'L’équipe vérifie le profil, le niveau attendu et la cohérence avec le cercle.',
              ],
              [
                '3',
                'Accès Circle',
                'Le membre rejoint les événements, webinaires, groupes et contenus réservés.',
              ],
            ].map(([step, title, text]) => (
              <article key={step} className="rounded-lg border border-mist bg-paper p-5">
                <span className="rounded-md bg-ink px-3 py-1 text-sm font-semibold text-gold">{step}</span>
                <h3 className="mt-5 text-xl font-semibold text-ink">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-graphite">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#05070d] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
            <p className="flex gap-3 text-sm leading-6 text-mist">
              <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-gold" aria-hidden="true" />
              <span>{ELITE_COMPLIANCE_DISCLAIMER}</span>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
