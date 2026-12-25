import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_URL,
  CONTACT_WHATSAPP_DISPLAY,
  CONTACT_WHATSAPP_URL,
} from '../data/contact'
import {
  ELITE_COMPLIANCE_DISCLAIMER,
  GLOBAL_EDUCATIONAL_DISCLAIMER,
  REGULATORY_NOTICE,
} from '../lib/disclaimers'

const footerLinks = [
  {
    title: 'Plateforme',
    links: [
      { label: 'Académie', href: '/academie' },
      { label: 'Guide BRVM', href: '/guide' },
      { label: 'Club privé', href: '/club' },
      { label: 'Entraide', href: '/dashboard/entraide' },
      { label: 'Annuaire du marché', href: '/marches' },
      { label: 'Analyses', href: '/analyses' },
      { label: 'Portefeuilles modèles', href: '/portefeuilles' },
      { label: 'Diagnostic investisseur', href: '/diagnostic-investisseur' },
      { label: 'NAFA Elite', href: '/elite' },
      { label: 'Private Equity Academy', href: '/private-equity-academy' },
      { label: 'Crédit Lombard Academy', href: '/credit-lombard-academy' },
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
      { label: 'Cas pédagogiques', href: '/cas-pedagogiques' },
      { label: 'Tarifs', href: '/abonnements' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Formulaire de contact', href: '/contact' },
      { label: `WhatsApp ${CONTACT_WHATSAPP_DISPLAY}`, href: CONTACT_WHATSAPP_URL },
      { label: CONTACT_EMAIL, href: CONTACT_EMAIL_URL },
      { label: 'À propos', href: '/a-propos' },
    ],
  },
]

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
            <p className="mt-6 max-w-xl text-sm leading-6 text-graphite">{GLOBAL_EDUCATIONAL_DISCLAIMER}</p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-graphite">{ELITE_COMPLIANCE_DISCLAIMER}</p>
            <p className="mt-3 max-w-xl text-sm font-semibold leading-6 text-ink">{REGULATORY_NOTICE}</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h2 className="text-sm font-semibold text-ink">{group.title}</h2>
                <ul className="mt-4 space-y-3 text-sm text-graphite">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('/') ? (
                        <Link className="focus-ring rounded-md hover:text-gold-deep" to={link.href}>
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          className="focus-ring rounded-md hover:text-gold-deep"
                          href={link.href}
                          target={link.href.startsWith('http') ? '_blank' : undefined}
                          rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-mist pt-6 text-sm text-graphite sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 NAFA Invest. Tous droits réservés.</p>
          <p>Plateforme d’éducation financière dédiée à l’Afrique de l’Ouest.</p>
        </div>
      </div>
    </footer>
  )
}
