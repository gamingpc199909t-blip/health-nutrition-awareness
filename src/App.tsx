import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { NavbarDesktop } from './components/NavbarDesktop';
import { NavbarMobile } from './components/NavbarMobile';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ConfirmModal } from './components/ConfirmModal';
import { HomePage } from './pages/HomePage';
import { NutritionPage } from './pages/NutritionPage';
import { YogaFitnessPage } from './pages/YogaFitnessPage';
import { HygieneLifestylePage } from './pages/HygieneLifestylePage';
import { PreSurveyPage } from './pages/PreSurveyPage';
import { PostSurveyPage } from './pages/PostSurveyPage';
import { HealthQuizPage } from './pages/HealthQuizPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { WellnessTrackerPage } from './pages/WellnessTrackerPage';
import { CommunityDashboardPage } from './pages/CommunityDashboardPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { AdminPanelPage } from './pages/AdminPanelPage';
import type { PageId } from './types/healthylife';

function getPageMotionVariants(page: PageId) {
  switch (page) {
    case 'home':
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
    case 'nutrition':
      return { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } };
    case 'yoga':
      return { initial: { opacity: 0, scale: 0.985 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0 } };
    case 'hygiene':
      return { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -24 } };
    case 'pre-survey':
    case 'post-survey':
      return { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -18 } };
    case 'quiz':
      return { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.98 } };
    case 'meal-planner':
      return { initial: { opacity: 0, x: -20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 20 } };
    default:
      return { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };
  }
}

function ActivePageRouter() {
  const { currentPage, pageRefreshKey } = useApp();
  const variants = getPageMotionVariants(currentPage);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'nutrition':
        return <NutritionPage />;
      case 'yoga':
        return <YogaFitnessPage />;
      case 'hygiene':
        return <HygieneLifestylePage />;
      case 'pre-survey':
        return <PreSurveyPage />;
      case 'post-survey':
        return <PostSurveyPage />;
      case 'quiz':
        return <HealthQuizPage />;
      case 'meal-planner':
        return <MealPlannerPage />;
      case 'wellness':
        return <WellnessTrackerPage />;
      case 'dashboard':
        return <CommunityDashboardPage />;
      case 'resources':
        return <ResourcesPage />;
      case 'admin':
        return <AdminPanelPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7F5] dark:bg-[#0D1512]">
      <NavbarDesktop />
      <NavbarMobile />
      <SettingsDrawer />
      <ConfirmModal />

      <main className="pt-[52px] md:pt-16 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentPage}-${pageRefreshKey}`}
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7F5] text-[#202B25] p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#DCE7DF] p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-[#1B6B4A]">HealthyLife</h1>
            <p className="text-sm text-neutral-600">
              Something interrupted loading this view ({this.state.message}).
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-sm font-semibold hover:bg-[#15553A]"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <ActivePageRouter />
      </AppProvider>
    </AppErrorBoundary>
  );
}
