import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { StickyCTA } from './components/StickyCTA';
import { SpotlightEffect } from './components/SpotlightEffect';
import { CurrencyProvider } from './context/CurrencyContext';
import { CookieConsent } from './components/CookieConsent';

// Loading Component
const PageLoader = () => (
  <div className="fixed inset-0 bg-bg-dark flex flex-col items-center justify-center z-[100]">
    <div className="w-16 h-16 border-4 border-orange/10 border-t-orange rounded-full animate-spin mb-4"></div>
    <p className="text-text-muted font-black uppercase tracking-[0.2em] animate-pulse">Načítání...</p>
  </div>
);

// Pages - Lazy loaded
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const MotorsPage = lazy(() => import('./pages/MotorsPage').then(m => ({ default: m.MotorsPage })));
const ServicePage = lazy(() => import('./pages/ServicePage').then(m => ({ default: m.ServicePage })));
const DPFPage = lazy(() => import('./pages/DPFPage').then(m => ({ default: m.DPFPage })));
const ShopPage = lazy(() => import('./pages/ShopPage').then(m => ({ default: m.ShopPage })));
const FAQPage = lazy(() => import('./pages/FAQPage').then(m => ({ default: m.FAQPage })));
const TechGuidePage = lazy(() => import('./pages/TechGuidePage').then(m => ({ default: m.TechGuidePage })));
const TechArticleDetailPage = lazy(() => import('./pages/TechArticleDetailPage').then(m => ({ default: m.TechArticleDetailPage })));
const TechQuestionsPage = lazy(() => import('./pages/TechQuestionsPage').then(m => ({ default: m.TechQuestionsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// Admin Pages - Lazy loaded
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin').then(m => ({ default: m.AdminLogin })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminMotors = lazy(() => import('./pages/admin/AdminMotors').then(m => ({ default: m.AdminMotors })));
const AdminSales = lazy(() => import('./pages/admin/AdminSales').then(m => ({ default: m.AdminSales })));
const AdminInquiries = lazy(() => import('./pages/admin/AdminInquiries').then(m => ({ default: m.AdminInquiries })));
const AdminStats = lazy(() => import('./pages/admin/AdminStats').then(m => ({ default: m.AdminStats })));
const AdminExport = lazy(() => import('./pages/admin/AdminExport').then(m => ({ default: m.AdminExport })));
const AdminMockup = lazy(() => import('./pages/admin/AdminMockup').then(m => ({ default: m.AdminMockup })));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings').then(m => ({ default: m.AdminSettings })));
const AdminGemBot = lazy(() => import('./pages/admin/AdminGemBot').then(m => ({ default: m.AdminGemBot })));
const AdminSEOHub = lazy(() => import('./pages/admin/AdminSEOHub').then(m => ({ default: m.AdminSEOHub })));

// Sales Hub Pages
const SalesHubLogin = lazy(() => import('./pages/sales-hub/SalesHubLogin').then(m => ({ default: m.SalesHubLogin })));
const SalesHubDashboard = lazy(() => import('./pages/sales-hub/SalesHubDashboard').then(m => ({ default: m.SalesHubDashboard })));

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/motors" element={<PageTransition><MotorsPage /></PageTransition>} />
          <Route path="/service" element={<PageTransition><ServicePage /></PageTransition>} />
          <Route path="/dpf" element={<PageTransition><DPFPage /></PageTransition>} />
          <Route path="/shop" element={<PageTransition><ShopPage /></PageTransition>} />
          <Route path="/faq" element={<PageTransition><FAQPage /></PageTransition>} />
          <Route path="/tech-guide" element={<PageTransition><TechGuidePage /></PageTransition>} />
          <Route path="/tech-guide/:id" element={<PageTransition><TechArticleDetailPage /></PageTransition>} />
          <Route path="/tech-questions" element={<PageTransition><TechQuestionsPage /></PageTransition>} />
          <Route path="/admin" element={<PageTransition><AdminLogin /></PageTransition>} />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute>
              <PageTransition><AdminDashboard /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/sales" element={
            <ProtectedRoute>
              <PageTransition><AdminSales /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/motors" element={
            <ProtectedRoute>
              <PageTransition><AdminMotors /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/inquiries" element={
            <ProtectedRoute>
              <PageTransition><AdminInquiries /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/stats" element={
            <ProtectedRoute>
              <PageTransition><AdminStats /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/export" element={
            <ProtectedRoute>
              <PageTransition><AdminExport /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/mockup" element={
            <ProtectedRoute>
              <PageTransition><AdminMockup /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/settings" element={
            <ProtectedRoute>
              <PageTransition><AdminSettings /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/gem-bot" element={
            <ProtectedRoute>
              <PageTransition><AdminGemBot /></PageTransition>
            </ProtectedRoute>
          } />
          <Route path="/admin/seo-hub" element={
            <ProtectedRoute>
              <PageTransition><AdminSEOHub /></PageTransition>
            </ProtectedRoute>
          } />

          {/* Sales Hub Dedicated Area */}
          <Route path="/sales-hub/login" element={<PageTransition><SalesHubLogin /></PageTransition>} />
          <Route path="/sales-hub/dashboard" element={
            <ProtectedRoute>
              <PageTransition><SalesHubDashboard /></PageTransition>
            </ProtectedRoute>
          } />

          <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

const App: React.FC = () => {
  return (
    <HelmetProvider>
      <CurrencyProvider>
        <AuthProvider>
          <BrowserRouter>
            <SpotlightEffect />
            <ScrollToTop />
            <AnimatedRoutes />
            <CookieConsent />
            <StickyCTA />
          </BrowserRouter>
        </AuthProvider>
      </CurrencyProvider>
    </HelmetProvider>
  );
};

export default App;
