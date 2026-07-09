import { Bell, ClipboardList, LineChart, Users } from 'lucide-react'

const adminCards = [
  { title: 'Utilisateurs', value: '128', text: 'Comptes membres mockés', icon: Users },
  { title: 'Abonnements', value: '42', text: 'Plans actifs ou en attente', icon: ClipboardList },
  { title: 'Diagnostics', value: '89', text: 'Profils investisseurs enregistrés', icon: LineChart },
  { title: 'Alertes', value: '6', text: 'Alertes prêtes à publier', icon: Bell },
]

const adminActions = [
  'Voir les utilisateurs',
  'Voir les abonnements',
  'Voir les diagnostics',
  'Ajouter/modifier les analyses de marché',
  'Ajouter/modifier les portefeuilles modèles',
  'Publier une alerte',
]

export function AdminPage() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase text-gold-deep">Admin</p>
          <h1 className="mt-3 text-4xl font-semibold text-ink">Console administrateur NAFA Invest.</h1>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-graphite">
            Première version protégée par rôle admin. Les données sont mockées tant que Supabase n’est pas
            entièrement connecté.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {adminCards.map((card) => {
            const Icon = card.icon
            return (
              <article key={card.title} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-5 text-sm font-semibold text-gold-deep">{card.title}</p>
                <h2 className="mt-2 text-3xl font-semibold text-ink">{card.value}</h2>
                <p className="mt-2 text-sm text-graphite">{card.text}</p>
              </article>
            )
          })}
        </div>

        <div className="mt-6 rounded-lg border border-mist bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold text-ink">Fonctions V2 prévues</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {adminActions.map((action) => (
              <button
                key={action}
                type="button"
                className="focus-ring rounded-md border border-mist bg-paper px-4 py-3 text-left text-sm font-semibold text-ink transition hover:border-gold"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
