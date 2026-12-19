// Site internet des sociétés de gestion d'OPCVM (SGO), par nom tel que publié
// par la BRVM. Sources : annuaire des SGO de brvm.org, documents des fonds.
// Une SGO absente d'ici n'a pas de site public connu : on renvoie alors vers
// la SGI dépositaire du fonds.
export const FUND_MANAGER_WEBSITES: Record<string, string> = {
  'AFRICABOURSE ASSET MANAGEMENT': 'https://www.africabourse-am.com',
  "AFRICAINE DE GESTION D'ACTIFS": 'https://aga-funds.com',
  'AFRICAM SA': 'https://www.sbifbourse.bf',
  'ATLANTIC ASSET MANAGEMENT': 'https://www.atlanticassetmanagement.net',
  'ATTIJARI ASSET MANAGEMENT': 'https://www.attijarigestion.com',
  'BNI GESTION': 'https://www.bnigestion.net',
  'CGF GESTION': 'https://www.cgfgestion.com',
  'EDC Asset Management': 'https://ecobank.com',
  'EDC Investment Corporation': 'https://ecobank.com',
  'NSIA AM': 'https://www.nsia-asset.com',
  'PhoenixAfrica Asset Management': 'https://phoenixafricaholding.com',
  'SOAGA-SA': 'https://www.soaga.org',
  // Devenue Société Générale Capital Asset Management West Africa.
  SOGESPAR:
    'https://societegenerale.africa/fr/des-services-sur-mesure/une-expertise-marches-financiers/gestion-intermediation/',
}
