import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { AboutPage } from './pages/AboutPage'
import { AcademyPage } from './pages/AcademyPage'
import { AiToolsPage } from './pages/AiToolsPage'
import { ClubPage } from './pages/ClubPage'
import { ContactPage } from './pages/ContactPage'
import { EventsPage } from './pages/EventsPage'
import { HomePage } from './pages/HomePage'
import { MarketPage } from './pages/MarketPage'
import { MediaPage } from './pages/MediaPage'
import { MemberPage } from './pages/MemberPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PortfoliosPage } from './pages/PortfoliosPage'
import { PricingPage } from './pages/PricingPage'

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-paper">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/academie" element={<AcademyPage />} />
            <Route path="/club" element={<ClubPage />} />
            <Route path="/analyses" element={<MarketPage />} />
            <Route path="/portefeuilles" element={<PortfoliosPage />} />
            <Route path="/assistant-ia" element={<AiToolsPage />} />
            <Route path="/abonnements" element={<PricingPage />} />
            <Route path="/conferences" element={<EventsPage />} />
            <Route path="/medias" element={<MediaPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/espace-membre" element={<MemberPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
