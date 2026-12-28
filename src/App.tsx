import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { GlobalDiagnosticCta } from './components/GlobalDiagnosticCta'
import { MarketTicker } from './components/MarketTicker'
import { ScrollToTop } from './components/ScrollToTop'
import { Header } from './components/Header'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { STAFF_ROLES } from './lib/roles'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

// Pages chargées à la demande : le premier chargement ne contient que l'accueil.
const DashboardLayout = lazy(() =>
  import('./layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout })),
)
const AdminPage = lazy(() => import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })))
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })))
const AcademyPage = lazy(() => import('./pages/AcademyPage').then((m) => ({ default: m.AcademyPage })))
const AiToolsPage = lazy(() => import('./pages/AiToolsPage').then((m) => ({ default: m.AiToolsPage })))
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
)
const LoginPage = lazy(() => import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })),
)
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
)
const ClubPage = lazy(() => import('./pages/ClubPage').then((m) => ({ default: m.ClubPage })))
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })))
const CreditLombardAcademyPage = lazy(() =>
  import('./pages/CreditLombardAcademyPage').then((m) => ({ default: m.CreditLombardAcademyPage })),
)
const AssistantAIPage = lazy(() =>
  import('./pages/dashboard/AssistantAIPage').then((m) => ({ default: m.AssistantAIPage })),
)
const DashboardPage = lazy(() =>
  import('./pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const DiagnosticPage = lazy(() =>
  import('./pages/dashboard/DiagnosticPage').then((m) => ({ default: m.DiagnosticPage })),
)
const EliteDashboardPage = lazy(() =>
  import('./pages/dashboard/EliteDashboardPage').then((m) => ({ default: m.EliteDashboardPage })),
)
const PortfolioDashboardPage = lazy(() =>
  import('./pages/dashboard/PortfolioDashboardPage').then((m) => ({ default: m.PortfolioDashboardPage })),
)
const VirtualPortfoliosPage = lazy(() =>
  import('./pages/dashboard/VirtualPortfoliosPage').then((m) => ({ default: m.VirtualPortfoliosPage })),
)
const SubscriptionPage = lazy(() =>
  import('./pages/dashboard/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage })),
)
const DiagnosticInvestorPage = lazy(() =>
  import('./pages/DiagnosticInvestorPage').then((m) => ({ default: m.DiagnosticInvestorPage })),
)
const ForumPage = lazy(() => import('./pages/dashboard/ForumPage').then((m) => ({ default: m.ForumPage })))
const ForumQuestionPage = lazy(() =>
  import('./pages/dashboard/ForumQuestionPage').then((m) => ({ default: m.ForumQuestionPage })),
)
const GuidePage = lazy(() => import('./pages/GuidePage').then((m) => ({ default: m.GuidePage })))
const GuideReaderPage = lazy(() =>
  import('./pages/dashboard/GuideReaderPage').then((m) => ({ default: m.GuideReaderPage })),
)
const ElitePage = lazy(() => import('./pages/ElitePage').then((m) => ({ default: m.ElitePage })))
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })))
const CompanyPage = lazy(() => import('./pages/CompanyPage').then((m) => ({ default: m.CompanyPage })))
const MarketDirectoryPage = lazy(() =>
  import('./pages/MarketDirectoryPage').then((m) => ({ default: m.MarketDirectoryPage })),
)
const MarketPage = lazy(() => import('./pages/MarketPage').then((m) => ({ default: m.MarketPage })))
const MediaPage = lazy(() => import('./pages/MediaPage').then((m) => ({ default: m.MediaPage })))
const MemberPage = lazy(() => import('./pages/MemberPage').then((m) => ({ default: m.MemberPage })))
const MethodTransparencyPage = lazy(() =>
  import('./pages/MethodTransparencyPage').then((m) => ({ default: m.MethodTransparencyPage })),
)
const PaymentCancelPage = lazy(() =>
  import('./pages/payment/PaymentCancelPage').then((m) => ({ default: m.PaymentCancelPage })),
)
const PaymentSuccessPage = lazy(() =>
  import('./pages/payment/PaymentSuccessPage').then((m) => ({ default: m.PaymentSuccessPage })),
)
const PortfolioModelPage = lazy(() =>
  import('./pages/PortfolioModelPage').then((m) => ({ default: m.PortfolioModelPage })),
)
const PortfoliosPage = lazy(() =>
  import('./pages/PortfoliosPage').then((m) => ({ default: m.PortfoliosPage })),
)
const PremiumCaseLibraryPage = lazy(() =>
  import('./pages/PremiumCaseLibraryPage').then((m) => ({ default: m.PremiumCaseLibraryPage })),
)
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })))
const PrivateEquityAcademyPage = lazy(() =>
  import('./pages/PrivateEquityAcademyPage').then((m) => ({ default: m.PrivateEquityAcademyPage })),
)

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-paper">
          <Header />
          <MarketTicker />
          <ScrollToTop />
          <GlobalDiagnosticCta />
          <main className="flex-1">
            <Suspense fallback={<p className="px-4 py-16 text-center text-sm text-graphite">Chargement…</p>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/academie" element={<AcademyPage />} />
                <Route path="/guide" element={<GuidePage />} />
                <Route path="/club" element={<ClubPage />} />
                <Route path="/analyses" element={<MarketPage />} />
                <Route path="/marches" element={<MarketDirectoryPage />} />
                <Route path="/marches/actions/:symbol" element={<CompanyPage />} />
                <Route path="/portefeuilles" element={<PortfoliosPage />} />
                <Route path="/portefeuilles/:slug" element={<PortfolioModelPage />} />
                <Route path="/assistant-ia" element={<AiToolsPage />} />
                <Route path="/private-equity-academy" element={<PrivateEquityAcademyPage />} />
                <Route path="/credit-lombard-academy" element={<CreditLombardAcademyPage />} />
                <Route path="/cas-pedagogiques" element={<PremiumCaseLibraryPage />} />
                <Route path="/elite" element={<ElitePage />} />
                <Route path="/abonnements" element={<PricingPage />} />
                <Route path="/conferences" element={<EventsPage />} />
                <Route path="/medias" element={<MediaPage />} />
                <Route path="/a-propos" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/diagnostic-investisseur" element={<DiagnosticInvestorPage />} />
                <Route path="/methode-transparence" element={<MethodTransparencyPage />} />
                {/* Anciennes adresses, fusionnées dans « Méthode et transparence ». */}
                <Route path="/methodologie" element={<Navigate to="/methode-transparence" replace />} />
                <Route
                  path="/securite-conformite"
                  element={<Navigate to="/methode-transparence" replace />}
                />
                <Route path="/espace-membre" element={<MemberPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/payment/success" element={<PaymentSuccessPage />} />
                <Route path="/payment/cancel" element={<PaymentCancelPage />} />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />
                  <Route path="diagnostic" element={<DiagnosticPage />} />
                  <Route path="assistant-ia" element={<AssistantAIPage />} />
                  <Route path="abonnement" element={<SubscriptionPage />} />
                  <Route path="portefeuilles" element={<PortfolioDashboardPage />} />
                  <Route path="portefeuilles-virtuels" element={<VirtualPortfoliosPage />} />
                  <Route path="guide" element={<GuideReaderPage />} />
                  <Route path="entraide" element={<ForumPage />} />
                  <Route path="entraide/:id" element={<ForumQuestionPage />} />
                  <Route path="elite" element={<EliteDashboardPage />} />
                </Route>

                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requiredRole={STAFF_ROLES}>
                      <AdminPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
