import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StamphyProvider } from './store/StamphyContext';
import { RequireRole } from './layouts/RouteGuards';
import { ToastContainer } from './components/ui/ToastContainer';
import { DevDemoSwitcher } from './components/ui/DevDemoSwitcher';

// Public & Auth
import { LandingPage } from './pages/public/LandingPage';
import { AuthPage } from './pages/public/AuthPage';
import { QrScannerPage } from './pages/public/QrScannerPage';
import { PublicShopPage } from './pages/public/PublicShopPage';

// Customer Panel
import { CustomerHomePage } from './pages/customer/CustomerHomePage';
import { MyLoyaltyCardsPage } from './pages/customer/MyLoyaltyCardsPage';
import { LoyaltyCardDetailPage } from './pages/customer/LoyaltyCardDetailPage';
import { CustomerRequestsPage } from './pages/customer/CustomerRequestsPage';
import { VisitHistoryPage } from './pages/customer/VisitHistoryPage';
import { ExploreShopsPage } from './pages/customer/ExploreShopsPage';
import { MyRewardsPage } from './pages/customer/MyRewardsPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

// Merchant Panel
import { MerchantAnalyticsPage } from './pages/merchant/MerchantAnalyticsPage';
import { MerchantRequestsPage } from './pages/merchant/MerchantRequestsPage';
import { MerchantCustomersPage } from './pages/merchant/MerchantCustomersPage';
import { MerchantQrCodesPage } from './pages/merchant/MerchantQrCodesPage';
import { MerchantRewardsPage } from './pages/merchant/MerchantRewardsPage';
import { MerchantProfilePage } from './pages/merchant/MerchantProfilePage';

const IS_DEMO_MODE = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

export function App() {
  return (
    <StamphyProvider>
      <BrowserRouter>
        <ToastContainer />
        <Routes>
          {/* Public & Shared Auth Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/scan" element={<QrScannerPage />} />
          <Route path="/s/:shopSlug" element={<PublicShopPage />} />

          {/* Customer Protected Routes */}
          <Route
            path="/customer"
            element={<Navigate to="/customer/home" replace />}
          />
          <Route
            path="/customer/home"
            element={
              <RequireRole role="customer">
                <CustomerHomePage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/loyalty-cards"
            element={
              <RequireRole role="customer">
                <MyLoyaltyCardsPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/loyalty-cards/:cardId"
            element={
              <RequireRole role="customer">
                <LoyaltyCardDetailPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/stamp-requests"
            element={
              <RequireRole role="customer">
                <CustomerRequestsPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/visit-history"
            element={
              <RequireRole role="customer">
                <VisitHistoryPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/explore-shops"
            element={
              <RequireRole role="customer">
                <ExploreShopsPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/rewards"
            element={
              <RequireRole role="customer">
                <MyRewardsPage />
              </RequireRole>
            }
          />
          <Route
            path="/customer/profile"
            element={
              <RequireRole role="customer">
                <CustomerProfilePage />
              </RequireRole>
            }
          />

          {/* Merchant Protected Routes (default = /merchant/analytics) */}
          <Route
            path="/merchant"
            element={<Navigate to="/merchant/analytics" replace />}
          />
          <Route
            path="/merchant/analytics"
            element={
              <RequireRole role="merchant">
                <MerchantAnalyticsPage />
              </RequireRole>
            }
          />
          <Route
            path="/merchant/requests"
            element={
              <RequireRole role="merchant">
                <MerchantRequestsPage />
              </RequireRole>
            }
          />
          <Route
            path="/merchant/customers"
            element={
              <RequireRole role="merchant">
                <MerchantCustomersPage />
              </RequireRole>
            }
          />
          <Route
            path="/merchant/qr-codes"
            element={
              <RequireRole role="merchant">
                <MerchantQrCodesPage />
              </RequireRole>
            }
          />
          <Route
            path="/merchant/rewards"
            element={
              <RequireRole role="merchant">
                <MerchantRewardsPage />
              </RequireRole>
            }
          />
          <Route
            path="/merchant/profile"
            element={
              <RequireRole role="merchant">
                <MerchantProfilePage />
              </RequireRole>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Development-only role switcher */}
        {IS_DEMO_MODE && <DevDemoSwitcher />}
      </BrowserRouter>
    </StamphyProvider>
  );
}

export default App;
