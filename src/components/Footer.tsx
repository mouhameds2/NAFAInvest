import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'

const footerLinks = [
  {
    title: 'Plateforme',
    links: [
      { label: 'Académie', href: '/academie' },
      { label: 'Club privé', href: '/club' },
      { label: 'Analyses', href: '/analyses' },
      { label: 'Portefeuilles', href: '/portefeuilles' },
      { label: 'Diagnostic investisseur', href: '/diagnostic-investisseur' },
    ],
  },
  {
    title: 'Ressources',
    links: [
      { label: 'Assistant IA', href: '/assistant-ia' },
      { label: 'Conférences', href: '/conferences' },
      { label: 'Podcasts et vidéos', href: '/medias' },
      { label: 'Méthodologie', href: '/methodologie' },
      { label: 'Sécurité & conformité', href: '/securite-conformite' },
      { label: 'Tarifs', href: '/abonnements' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'WhatsApp', href: '/contact' },
      { label: 'contact@nafainvest.com', href: '/contact' },
      { label: 'Dakar, Sénégal', href: '/contact' },
      { label: 'À propos', href: '/a-propos' },
    ],
  },
]

const disclaimer =
  'NAFA Invest fournit des contenus éducatifs et informatifs. Les informations publiées ne constituent pas une recommandation personnalisée, ni une sollicitation à acheter ou vendre un produit financier. Tout investissement comporte des risques de perte en capital.'

export function Footer() {
  return (
    <footer className="border-t border-mist bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Link to="/" className="focus-ring inline-flex items-center gap-3 rounded-md">
              <BrandLogo size="lg" />
              <span>
                <span className="block text-xl font-bold text-ink">NAFA Invest</span>
                <span className="block text-sm text-graphite">Comprendre. Investir. Grandir.</span>
              </span>
            </Link>
            <p className="mt-6 max-w-xl text-sm leading-6 text-graphite">{disclaimer}</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h2 className="text-sm font-semibold text-ink">{group.title}</h2>
                <ul className="mt-4 space-y-3 text-sm text-graphite">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link className="focus-ring rounded-md hover:text-gold-deep" to={link.href}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-mist pt-6 text-sm text-graphite sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 NAFA Invest. Tous droits réservés.</p>
          <p>Plateforme privée dédiée aux marchés financiers d’Afrique de l’Ouest.</p>
        </div>
      </div>
    </footer>
  )
}
