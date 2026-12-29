import { lazy, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AiTutorWidget } from './components/AiTutorWidget';
import { HomePage } from './pages/HomePage';

const CoursesPage = lazy(() =>
  import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage })),
);
const CourseDetailPage = lazy(() =>
  import('./pages/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })),
);
const HardwarePage = lazy(() =>
  import('./pages/HardwarePage').then((m) => ({ default: m.HardwarePage })),
);
const CompilerPage = lazy(() =>
  import('./pages/CompilerPage').then((m) => ({ default: m.CompilerPage })),
);
const AiLabPage = lazy(() =>
  import('./pages/AiLabPage').then((m) => ({ default: m.AiLabPage })),
);
const LibraryPage = lazy(() =>
  import('./pages/LibraryPage').then((m) => ({ default: m.LibraryPage })),
);
const NoticesPage = lazy(() =>
  import('./pages/NoticesPage').then((m) => ({ default: m.NoticesPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const HelpDeskPage = lazy(() =>
  import('./pages/HelpDeskPage').then((m) => ({ default: m.HelpDeskPage })),
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })),
);

function PageLoader() {
  return (
    <div className="min-h-[55vh] flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-3 border-slate-200 border-t-[#1D4ED8] animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading PROPORIX...</p>
      </div>
    </div>
  );
}

function AppShell() {
  const { page } = useApp();

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage />;
      case 'courses':
        return <CoursesPage />;
      case 'course-detail':
        return <CourseDetailPage />;
      case 'hardware':
        return <HardwarePage />;
      case 'compiler':
        return <CompilerPage />;
      case 'ai-lab':
        return <AiLabPage />;
      case 'library':
        return <LibraryPage />;
      case 'notices':
        return <NoticesPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'login':
        return <LoginPage />;
      case 'help-desk':
        return <HelpDeskPage />;
      case 'privacy':
        return <LegalPage type="privacy" />;
      case 'terms':
        return <LegalPage type="terms" />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header />
      <main key={page} className="flex-1 animate-page-enter">
        <Suspense fallback={<PageLoader />}>{renderPage()}</Suspense>
      </main>
      <Footer />
      <AiTutorWidget />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
