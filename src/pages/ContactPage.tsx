import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'

const contactItems = [
  { label: 'WhatsApp', value: '+221 77 000 00 00', icon: MessageCircle },
  { label: 'Email', value: 'contact@nafainvest.com', icon: Mail },
  { label: 'Localisation', value: 'Dakar, Sénégal', icon: MapPin },
]

export function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Rejoindre la liste d’attente ou discuter d’un besoin financier."
        description="Le formulaire prépare la qualification des profils : débutant, investisseur, expert, diaspora ou entreprise."
      />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.75fr] lg:px-8">
          <form
            className="rounded-lg border border-mist bg-white p-6 shadow-sm"
            onSubmit={(event) => event.preventDefault()}
          >
            <SectionHeader
              eyebrow="Formulaire"
              title="Votre profil"
              description="Ces champs permettront de préparer la future liste d’attente, la newsletter et les accès membre."
            />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Nom
                <input
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  name="name"
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Email
                <input
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  name="email"
                  type="email"
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Téléphone
                <input
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  name="phone"
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink">
                Pays
                <input
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  name="country"
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                Profil
                <select
                  className="focus-ring h-11 rounded-md border border-mist px-3 font-normal text-ink"
                  name="profile"
                  defaultValue="débutant"
                >
                  <option value="débutant">Débutant</option>
                  <option value="investisseur">Investisseur</option>
                  <option value="expert">Expert</option>
                  <option value="entreprise">Entreprise</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-ink sm:col-span-2">
                Message
                <textarea
                  className="focus-ring min-h-36 rounded-md border border-mist px-3 py-3 font-normal text-ink"
                  name="message"
                />
              </label>
            </div>
            <button
              type="submit"
              className="focus-ring mt-6 inline-flex h-12 items-center justify-center rounded-md bg-ink px-6 font-semibold text-white transition hover:bg-midnight"
            >
              Envoyer
            </button>
          </form>

          <aside className="space-y-5">
            <SectionHeader
              eyebrow="Coordonnées"
              title="NAFA Invest à Dakar."
              description="Les canaux sont prêts à être branchés à WhatsApp, email transactionnel et CRM."
            />
            <div className="grid gap-4">
              {contactItems.map((item) => {
                const Icon = item.icon
                return (
                  <article key={item.label} className="rounded-lg border border-mist bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-gold">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-ink">{item.label}</h2>
                        <p className="text-sm text-graphite">{item.value}</p>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
