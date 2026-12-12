import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { GlobalDiagnosticCta } from './components/GlobalDiagnosticCta'
import { MarketTicker } from './components/MarketTicker'
import { ScrollToTop } from './components/ScrollToTop'
import { Header } from './components/Header'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { DashboardLayout } from './layouts/DashboardLayout'
import { AdminPage } from './pages/admin/AdminPage'
import { STAFF_ROLES } from './lib/roles'
import { AboutPage } from './pages/AboutPage'
import { AcademyPage } from './pages/AcademyPage'
import { AiToolsPage } from './pages/AiToolsPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { ClubPage } from './pages/ClubPage'
import { ContactPage } from './pages/ContactPage'
import { CreditLombardAcademyPage } from './pages/CreditLombardAcademyPage'
import { AssistantAIPage } from './pages/dashboard/AssistantAIPage'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { DiagnosticPage } from './pages/dashboard/DiagnosticPage'
import { EliteDashboardPage } from './pages/dashboard/EliteDashboardPage'
import { PortfolioDashboardPage } from './pages/dashboard/PortfolioDashboardPage'
import { SubscriptionPage } from './pages/dashboard/SubscriptionPage'
import { DiagnosticInvestorPage } from './pages/DiagnosticInvestorPage'
import { ElitePage } from './pages/ElitePage'
import { EventsPage } from './pages/EventsPage'
import { HomePage } from './pages/HomePage'
import { CompanyPage } from './pages/CompanyPage'
import { MarketDirectoryPage } from './pages/MarketDirectoryPage'
import { MarketPage } from './pages/MarketPage'
import { MediaPage } from './pages/MediaPage'
import { MemberPage } from './pages/MemberPage'
import { MethodologyPage } from './pages/MethodologyPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PaymentCancelPage } from './pages/payment/PaymentCancelPage'
import { PaymentSuccessPage } from './pages/payment/PaymentSuccessPage'
import { PortfoliosPage } from './pages/PortfoliosPage'
import { PremiumCaseLibraryPage } from './pages/PremiumCaseLibraryPage'
import { PricingPage } from './pages/PricingPage'
import { PrivateEquityAcademyPage } from './pages/PrivateEquityAcademyPage'
import { SecurityCompliancePage } from './pages/SecurityCompliancePage'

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
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/academie" element={<AcademyPage />} />
              <Route path="/club" element={<ClubPage />} />
              <Route path="/analyses" element={<MarketPage />} />
              <Route path="/marches" element={<MarketDirectoryPage />} />
              <Route path="/marches/actions/:symbol" element={<CompanyPage />} />
              <Route path="/portefeuilles" element={<PortfoliosPage />} />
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
              <Route path="/methodologie" element={<MethodologyPage />} />
              <Route path="/securite-conformite" element={<SecurityCompliancePage />} />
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
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
