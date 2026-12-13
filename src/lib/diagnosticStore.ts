import { updateProfileFromDiagnostic } from './auth'
import { computeDiagnostic, SMALL_START, type DiagnosticAnswers, type DiagnosticResult } from './diagnostic'
import { getInvestorDiagnostics, saveInvestorDiagnostic, type InvestorDiagnosticRecord } from './supabase'

/** Enregistre un diagnostic pour le membre et met à jour son profil (niveau, profil de risque). */
export async function saveDiagnostic(
  userId: string,
  answers: DiagnosticAnswers,
): Promise<{ record: InvestorDiagnosticRecord; result: DiagnosticResult }> {
  const result = computeDiagnostic(answers)
  const record = await saveInvestorDiagnostic({
    user_id: userId,
    starting_amount: answers.startingAmount,
    monthly_amount: answers.monthlyAmount,
    horizon: answers.horizon,
    knowledge_level: answers.knowledgeLevel,
    risk_tolerance: answers.riskTolerance,
    objective: answers.objective,
    country: answers.country,
    preferred_products: answers.products,
    islamic_portfolio: answers.products.includes('Portefeuille islamique'),
    result_profile: result.profile,
  })
  await updateProfileFromDiagnostic(userId, {
    investor_level: result.investorLevel,
    risk_profile: result.label.replace('Profil ', '').replace(/^./, (c) => c.toUpperCase()),
  })
  return { record, result }
}

/** Réponses du dernier diagnostic enregistré, ou null. */
export async function getLatestAnswers(userId: string): Promise<DiagnosticAnswers | null> {
  const [latest] = await getInvestorDiagnostics(userId)
  if (!latest) return null
  return {
    // Ancien libellé (« 50 000 FCFA ») remplacé par « Moins de 100 000 FCFA ».
    startingAmount: latest.starting_amount === '50 000 FCFA' ? SMALL_START : latest.starting_amount,
    monthlyAmount: latest.monthly_amount ?? '',
    horizon: latest.horizon,
    knowledgeLevel: latest.knowledge_level,
    riskTolerance: latest.risk_tolerance,
    objective: latest.objective,
    country: latest.country ?? '',
    products: latest.preferred_products ?? [],
  }
}
