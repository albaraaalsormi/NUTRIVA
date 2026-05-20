import { AnimatePresence, motion } from "framer-motion";
import { AppProvider, useApp } from "./app/context/AppContext";
import { BottomNav } from "./app/components/BottomNav";
import DashboardPage from "./app/pages/DashboardPage.jsx";
import MealsPage from "./app/pages/MealsPage.jsx";
import DeliveryPage from "./app/pages/DeliveryPage.jsx";
import CommunityPage from "./app/pages/CommunityPage.jsx";
import ProgressPage from "./app/pages/ProgressPage.jsx";
import RemindersPage from "./app/pages/RemindersPage.jsx";
import ProfilePage from "./app/pages/ProfilePage.jsx";
import OnboardingPage from "./app/pages/OnboardingPage.jsx";
import LoginPage from "./app/pages/LoginPage.jsx";

const pageMap = {
  login: LoginPage,
  onboarding: OnboardingPage,
  dashboard: DashboardPage,
  meals: MealsPage,
  delivery: DeliveryPage,
  community: CommunityPage,
  progress: ProgressPage,
  reminders: RemindersPage,
  profile: ProfilePage,
};

function AppContent() {
  const { currentPage, isLoggedIn, onboardingComplete } = useApp();
  const Page = pageMap[currentPage] || DashboardPage;

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  if (!onboardingComplete) {
    return <OnboardingPage />;
  }

  return (
    <div
      className="app-shell min-h-screen relative mx-auto px-3"
      style={{ background: "#0A0E17" }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.24 }}
          className="pb-24"
        >
          <Page />
        </motion.div>
      </AnimatePresence>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
