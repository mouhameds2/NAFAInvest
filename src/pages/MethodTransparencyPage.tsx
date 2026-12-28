import { Ban, Check, Database, LockKeyhole, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/PageHero'
import { SectionHeader } from '../components/SectionHeader'
import { GLOBAL_EDUCATIONAL_DISCLAIMER, REGULATORY_NOTICE } from '../lib/disclaimers'
import { STOCK_CRITERIA } from '../lib/investmentIdeas'

const DOES = [
  'Expliquer les produits de la BRVM (actions, obligations, OPCVM) et les risques qui vont avec.',
  'Publier des données de marché de fin de journée, avec leur source.',
  'Proposer des outils d’apprentissage : diagnostic, portefeuilles modèles, pistes à étudier selon des critères affichés, portefeuilles virtuels.',
]

const DOES_NOT = [
  'Donner un conseil personnalisé : NAFA Invest n’est pas un conseiller en investissement agréé par l’AMF-UMOA.',
  'Recevoir de l’argent ou transmettre des ordres : NAFA Invest n’est ni une SGI ni une société de gestion. Les ordres des portefeuilles virtuels sont simulés.',
  'Fournir des cours en temps réel : les données sont celles de la dernière séance publiée.',
  'Promettre une performance : aucun chiffre du site n’annonce un gain futur.',
]

const SOURCES = [
  {
    data: 'Cours de clôture, variation du jour, indices BRVM Composite, BRVM 30 et BRVM Prestige',
    source: 'Pages de la séance sur brvm.org',
    update: 'Chaque jour de séance, vers 15 h 20, 17 h 20 et 22 h 50 (GMT)',
  },
  {
    data: 'PER, rendement net, variation depuis le 1er janvier, valeurs liquidatives des OPCVM',
    source: 'Bulletin officiel de la cote (BOC) de la BRVM',
    update: 'Chaque soir de séance à 23 h 30 (GMT), dès que la BRVM publie le bulletin',
  },
  {
    data: 'Nombre de titres (pour la capitalisation), composition du BRVM Prestige',
    source: 'Pages « Capitalisations » et « BRVM Prestige » de brvm.org',
    update: 'Chaque soir de séance',
  },
  {
    data: 'Composition du BRVM 30',
    source: 'Avis trimestriel de la BRVM, saisi par l’équipe',
    update: 'À chaque révision trimestrielle',
  },
  {
    data: 'Dividendes (montant net, date de paiement, date de détachement)',
    source: 'Avis de paiement de dividendes publiés par la BRVM',
    update: 'Derniers avis chaque soir de séance, historique complet chaque dimanche',
  },
  {
    data: 'Obligations cotées (taux, échéance, dernier cours) et annuaire des OPCVM',
    source: 'Annuaire de la BRVM, fiches officielles des fonds (DICI) et sites des sociétés de gestion',
    update: 'Chaque semaine, et à la publication d’une nouvelle fiche',
  },
]

const CALCULATIONS = [
  {
    title: 'PER',
    text: 'Cours divisé par le bénéfice net par action, tel que publié dans le BOC. Un PER inférieur à 3 est souvent dû à un bénéfice exceptionnel : il est signalé et écarté des pistes.',
  },
  {
    title: 'Rendement net',
    text: 'Dernier dividende net versé divisé par le cours (BOC). Au-delà de 15 %, il s’agit presque toujours d’un dividende exceptionnel : il n’est pas retenu comme critère.',
  },
  {
    title: 'Régularité du dividende',
    text: 'Nombre d’exercices, sur les cinq derniers, pour lesquels un dividende a été versé.',
  },
  {
    title: 'Fractionnements d’actions',
    text: 'Quand une société divise son action (Sonatel, par 10, en octobre 2026), les dividendes passés et les quantités détenues sont ajustés pour rester comparables.',
  },
  {
    title: 'Capitalisation',
    text: 'Dernier cours de clôture multiplié par le nombre de titres publié par la BRVM.',
  },
  {
    title: 'Diagnostic investisseur',
    text: 'Les réponses (horizon, tolérance aux baisses, objectif, expérience, montants) donnent un profil : prudent, équilibré, dynamique ou horizon court. Des règles de cohérence plafonnent le profil : une faible tolérance aux baisses le garde prudent, un horizon de 1 à 3 ans ou un premier investissement le limite à équilibré. Chaque limitation est expliquée dans le résultat.',
  },
  {
    title: 'Portefeuilles modèles',
    text: 'Répartitions par grandes familles (actions, obligations, OPCVM, liquidités), sans titre précis. Le modèle mis en avant est celui qui correspond au profil du diagnostic.',
  },
  {
    title: 'Portefeuilles virtuels',
    text: 'Valorisés au dernier cours de clôture pour les actions et les obligations, à la valeur liquidative saisie pour les OPCVM. Le prix de revient est le prix moyen d’achat, frais compris. Un achat ne peut pas dépasser les liquidités disponibles à sa date.',
  },
]

const ISLAMIC_RULES =
  'Banques, assurances et sociétés de crédit (intérêt), tabac, alcool et jeux de hasard sont signalés comme non conformes, ainsi que les obligations classiques et les fonds qui ne se présentent pas comme conformes à la charia. Ce filtre est simplifié : la conformité se vérifie auprès d’un comité charia.'

const WATCH = [
  {
    title: 'Notion clé',
    text: 'Le principe à comprendre : comment le produit rapporte et ce qui fait varier son prix.',
  },
  {
    title: 'À surveiller',
    text: 'Les indicateurs à suivre : résultats, dividendes, taux, liquidité, poids dans le portefeuille.',
  },
  {
    title: 'Signal de risque',
    text: 'Une dégradation qui mérite attention : résultats en baisse, dette en hausse, dividende réduit.',
  },
  { title: 'Quand réexaminer', text: 'Un changement d’horizon, de projet ou de tolérance au risque.' },
]

const PROFILE_ROWS = (['prudent', 'équilibré', 'dynamique'] as const).map((profile) => ({
  profile,
  ...STOCK_CRITERIA[profile],
}))

export function MethodTransparencyPage() {
  return (
    <>
      <PageHero
        eyebrow="Méthode et transparence"
        title="D’où viennent nos chiffres, comment nos outils les utilisent, et ce que nous ne faisons pas."
        description="Chaque donnée affichée sur NAFA Invest a une source, une date de mise à jour et des limites. Cette page les rassemble pour que vous puissiez tout vérifier."
      />

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Notre rôle"
            title="Une plateforme d’éducation financière, pas un intermédiaire."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-mist bg-paper p-6">
              <h2 className="text-lg font-semibold text-ink">Ce que NAFA Invest fait</h2>
              <ul className="mt-4 grid gap-3 text-sm leading-6 text-graphite">
                {DOES.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-1 h-4 w-4 flex-none text-sage" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-mist bg-paper p-6">
              <h2 className="text-lg font-semibold text-ink">Ce que NAFA Invest ne fait pas</h2>
              <ul className="mt-4 grid gap-3 text-sm leading-6 text-graphite">
                {DOES_NOT.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Ban className="mt-1 h-4 w-4 flex-none text-red-700" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Nos données"
            title="Source et mise à jour de chaque donnée."
            description="Les données de marché sont celles de la dernière séance publiée par la BRVM : elles peuvent avoir un ou deux jours de décalage quand une publication tarde."
          />
          <div className="mt-10 overflow-x-auto rounded-lg border border-mist bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-ink text-xs uppercase tracking-wide text-gold">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Donnée
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Source
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Mise à jour
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {SOURCES.map((row) => (
                  <tr key={row.data} className="align-top">
                    <td className="px-4 py-3 font-semibold text-ink">{row.data}</td>
                    <td className="px-4 py-3 text-graphite">{row.source}</td>
                    <td className="px-4 py-3 text-graphite">{row.update}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Nos calculs"
            title="Comment nos outils calculent."
            description="Les mêmes règles s’appliquent à tous les titres : nos listes sont calculées uniquement à partir de ces critères."
          />
          <dl className="mt-10 grid gap-5 md:grid-cols-2">
            {CALCULATIONS.map((item) => (
              <div key={item.title} className="rounded-lg border border-mist bg-paper p-5">
                <dt className="font-semibold text-ink">{item.title}</dt>
                <dd className="mt-2 text-sm leading-6 text-graphite">{item.text}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 rounded-lg border border-mist bg-paper p-5">
            <h3 className="font-semibold text-ink">Critères des « Pistes à étudier » (actions)</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs uppercase text-graphite">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Profil
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      PER
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Rendement net
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      Dividende versé
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-ink">
                  {PROFILE_ROWS.map((row) => (
                    <tr key={row.profile}>
                      <td className="py-2 pr-4 font-semibold capitalize">{row.profile}</td>
                      <td className="py-2 pr-4">entre 3 et {row.maxPer}</td>
                      <td className="py-2 pr-4">
                        {row.minYield > 0 ? `au moins ${row.minYield} %` : 'non exigé'}
                      </td>
                      <td className="py-2">au moins {row.minDividendYears} années sur 5</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 pr-4 font-semibold">Horizon court</td>
                    <td className="py-2" colSpan={3}>
                      Pas d’actions : sur moins d’un an, une baisse n’a pas le temps d’être rattrapée.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm leading-6 text-graphite">
              Obligations : émetteur et échéance compatibles avec le profil et l’horizon. OPCVM : catégorie
              (monétaire, obligataire, diversifié, actions) adaptée au profil. Ces listes ne disent ni quoi
              acheter ni combien.
            </p>
            <p className="mt-3 text-sm leading-6 text-graphite">
              <strong className="text-ink">Finance islamique.</strong> {ISLAMIC_RULES}
            </p>
          </div>

          <div className="mt-8">
            <h3 className="font-semibold text-ink">
              Les quatre points d’attention des portefeuilles modèles
            </h3>
            <p className="mt-2 text-sm leading-6 text-graphite">
              Ils aident à suivre un placement dans la durée. Ce ne sont pas des signaux d’achat ou de vente.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WATCH.map((item) => (
                <div key={item.title} className="rounded-lg border border-mist bg-paper p-4">
                  <p className="font-semibold text-ink">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-graphite">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
              <LockKeyhole className="h-5 w-5 text-gold-deep" aria-hidden="true" />
              Vos données
            </h2>
            <p className="mt-3 text-sm leading-6 text-graphite">
              Votre compte est protégé par une authentification sécurisée. Votre diagnostic, votre abonnement
              et vos portefeuilles virtuels ne sont visibles que par vous : chaque accès est contrôlé par la
              base de données elle-même, et non seulement par l’application.
            </p>
          </div>
          <div className="rounded-lg border border-mist bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
              <Mail className="h-5 w-5 text-gold-deep" aria-hidden="true" />
              Signaler une erreur
            </h2>
            <p className="mt-3 text-sm leading-6 text-graphite">
              Une donnée vous paraît fausse ou en retard ? Écrivez-nous en précisant la page et le titre
              concernés : nous vérifions la source et corrigeons.
            </p>
            <Link
              to="/contact"
              className="focus-ring mt-4 inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-midnight"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-gold/40 bg-gold/10 p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-ink">
              <Database className="h-5 w-5 text-gold-deep" aria-hidden="true" />
              Avertissement
            </h2>
            <p className="mt-3 text-sm leading-6 text-graphite">
              {GLOBAL_EDUCATIONAL_DISCLAIMER} {REGULATORY_NOTICE} Tout investissement peut entraîner une perte
              partielle ou totale du capital, y compris sur des produits cotés ou obligataires.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
