// Traduction des messages d'erreur techniques (Supabase, réseau) en français clair.

const translations: [RegExp, string][] = [
  [/trop de demandes/i, 'Trop de demandes envoyées depuis cette adresse. Réessayez dans une heure.'],
  [/check constraint.*email/i, 'Adresse e-mail invalide.'],
  [
    /formulaire est indisponible/i,
    'Le formulaire est indisponible pour le moment. Écrivez-nous par e-mail ou WhatsApp.',
  ],
  [/invalid login credentials/i, 'E-mail ou mot de passe incorrect.'],
  [
    /email not confirmed/i,
    'Votre adresse e-mail n’est pas encore confirmée. Cliquez sur le lien reçu par e-mail, puis reconnectez-vous.',
  ],
  [
    /user already registered|already been registered/i,
    'Un compte existe déjà avec cette adresse e-mail. Connectez-vous ou réinitialisez votre mot de passe.',
  ],
  [
    /password should be at least|password is too short|weak password/i,
    'Mot de passe trop faible : utilisez au moins 8 caractères, avec des lettres et des chiffres.',
  ],
  [
    /rate limit|too many requests|security purposes/i,
    'Trop de tentatives en peu de temps. Patientez une minute puis réessayez.',
  ],
  [/invalid email|unable to validate email/i, 'Adresse e-mail invalide.'],
  [
    /permission denied|row-level security|jwt|not authenticated|401/i,
    'Votre session a expiré ou vous n’êtes pas connecté. Reconnectez-vous puis réessayez.',
  ],
  [
    /failed to fetch|network|load failed/i,
    'Connexion impossible. Vérifiez votre connexion Internet puis réessayez.',
  ],
]

export function toFrenchError(
  error: unknown,
  fallback = 'Une erreur est survenue. Réessayez dans un instant.',
): string {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  // Messages déjà rédigés en français par la base (limites des comptes gratuits).
  if (/^(Sans abonnement|Liquidités insuffisantes)/.test(message)) return message
  if (message.startsWith('Entraide : ')) {
    const text = message.slice('Entraide : '.length)
    return text.charAt(0).toUpperCase() + text.slice(1)
  }
  for (const [pattern, translation] of translations) {
    if (pattern.test(message)) return translation
  }
  return fallback
}
