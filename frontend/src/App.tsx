import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { IncidentProvider } from './context/IncidentContext';
import { SidebarProvider, useSidebar } from './context/SidebarContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppSidebar } from './components/AppSidebar';
import { LoadingState } from './components/StateViews';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ReportIncidentPage = lazy(() =>
  import('./pages/ReportIncidentPage').then((m) => ({ default: m.ReportIncidentPage }))
);
const IncidentManagementPage = lazy(() =>
  import('./pages/IncidentManagementPage').then((m) => ({
    default: m.IncidentManagementPage,
  }))
);
const IncidentAnalysisPage = lazy(() =>
  import('./pages/IncidentAnalysisPage').then((m) => ({
    default: m.IncidentAnalysisPage,
  }))
);
const ResourceFinderPage = lazy(() =>
  import('./pages/ResourceFinderPage').then((m) => ({ default: m.ResourceFinderPage }))
);
const ActionPlannerPage = lazy(() =>
  import('./pages/ActionPlannerPage').then((m) => ({ default: m.ActionPlannerPage }))
);
const ReportsAnalyticsPage = lazy(() =>
  import('./pages/ReportsAnalyticsPage').then((m) => ({
    default: m.ReportsAnalyticsPage,
  }))
);
const IncidentDetailsPage = lazy(() =>
  import('./pages/IncidentDetailsPage').then((m) => ({ default: m.IncidentDetailsPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const HelpSupportPage = lazy(() =>
  import('./pages/HelpSupportPage').then((m) => ({ default: m.HelpSupportPage }))
);

function AppShell() {
  const { mobileOpen, closeMobile } = useSidebar();
  return (
    <div className="flex min-h-screen bg-[#f4f6f9] overflow-x-hidden">
      <AppSidebar mobileOpen={mobileOpen} onClose={closeMobile} />
      <Suspense fallback={<LoadingState message="Loading view..." />}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/report" element={<ReportIncidentPage />} />
          <Route path="/incidents" element={<IncidentManagementPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailsPage />} />
          <Route path="/analysis" element={<IncidentAnalysisPage />} />
          <Route path="/analysis/:id" element={<IncidentAnalysisPage />} />
          <Route path="/resources" element={<ResourceFinderPage />} />
          <Route path="/planner" element={<ActionPlannerPage />} />
          <Route path="/planner/:id" element={<ActionPlannerPage />} />
          <Route path="/reports" element={<ReportsAnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help" element={<HelpSupportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <IncidentProvider>
        <SidebarProvider>
          <BrowserRouter>
            <Suspense fallback={<LoadingState message="Loading LIFEBridge AI..." />}>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  path="/*"
                  element={
                    <ProtectedRoute>
                      <AppShell />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SidebarProvider>
      </IncidentProvider>
    </AuthProvider>
  );
}

export default App;
