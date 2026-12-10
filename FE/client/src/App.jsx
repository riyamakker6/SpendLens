import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';


import { LandingPage } from './pages/LandingPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { OptimizerPage } from './pages/OptimizerPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AiDetectivePage } from './pages/AiDetectivePage';
import { ProfilePage } from './pages/ProfilePage';

function ProtectedAppPage({ children }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <FinanceProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />

                {/* Protected Application Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedAppPage>
                      <DashboardPage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/subscriptions"
                  element={
                    <ProtectedAppPage>
                      <SubscriptionsPage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/optimizer"
                  element={
                    <ProtectedAppPage>
                      <OptimizerPage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/budgets"
                  element={
                    <ProtectedAppPage>
                      <BudgetsPage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <ProtectedAppPage>
                      <AnalyticsPage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/insights"
                  element={
                    <ProtectedAppPage>
                      <AnalyticsPage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/ai-detective"
                  element={
                    <ProtectedAppPage>
                      <AiDetectivePage />
                    </ProtectedAppPage>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedAppPage>
                      <ProfilePage />
                    </ProtectedAppPage>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </FinanceProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
