import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf } from "lucide-react";
import { AppProvider, useApp } from "./context/AppContext";
import { BottomNav } from "./components/BottomNav";
import LoginPage from "./pages/LoginPage";
import OnboardingPage from "./pages/OnboardingPage";
import DashboardPage from "./pages/DashboardPage";
import MealsPage from "./pages/MealsPage";
import DeliveryPage from "./pages/DeliveryPage";
import ProgressPage from "./pages/ProgressPage";
import ProfilePage from "./pages/ProfilePage";
import RemindersPage from "./pages/RemindersPage";
import CommunityPage from "./pages/CommunityPage";

function SplashScreen({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: "#0A0E17" }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 0.15 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full"
          style={{
            background: "radial-gradient(circle, #00E676, transparent)",
          }}
        />
      </div>

      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, type: "spring", damping: 15 }}
        className="relative z-10 flex flex-col items-center"
      >
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center mb-5"
          style={{
            background: "linear-gradient(135deg, #00E676, #00BFA5)",
            boxShadow: "0 0 50px rgba(0,230,118,0.5)",
          }}
        >
          <Leaf size={44} color="#0A0E17" strokeWidth={2.5} />
        </div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          style={{
            color: "#00E676",
            fontSize: "3rem",
            fontWeight: 800,
            letterSpacing: "0.15em",
            lineHeight: 1,
          }}
        >
          NUTRIVA
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          style={{
            color: "#6B7280",
            fontSize: "1rem",
            fontFamily: "Cairo, sans-serif",
            marginTop: "0.5rem",
          }}
        >
          خطط وجباتك الصحية بذكاء
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.4 }}
        className="absolute bottom-16 flex gap-2"
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
            className="w-2 h-2 rounded-full"
            style={{ background: "#00E676" }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

function AppContent() {
  const { currentPage, isLoggedIn, onboardingComplete } = useApp();

  if (!isLoggedIn && currentPage !== "meals") return <LoginPage />;
  if (!isLoggedIn && currentPage === "meals") return <MealsPage />;
  if (!onboardingComplete) return <OnboardingPage />;

  const pages = {
    dashboard: <DashboardPage />,
    meals: <MealsPage />,
    delivery: <DeliveryPage />,
    progress: <ProgressPage />,
    profile: <ProfilePage />,
    reminders: <RemindersPage />,
    community: <CommunityPage />,
  };

  return (
    <div
      className="relative"
      style={{ background: "#0A0E17", minHeight: "100vh" }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.22 }}
        >
          {pages[currentPage] || <DashboardPage />}
        </motion.div>
      </AnimatePresence>
      <BottomNav />
    </div>
  );
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <AppProvider>
      <div
        className="min-h-screen w-full flex justify-center"
        style={{ background: "#080B13", fontFamily: "Cairo, sans-serif" }}
      >
        <div
          className="w-full relative overflow-hidden"
          style={{
            maxWidth: "430px",
            minHeight: "100vh",
            background: "#0A0E17",
            direction: "rtl",
          }}
        >
          <AnimatePresence>
            {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
          </AnimatePresence>
          {splashDone && <AppContent />}
        </div>
      </div>
    </AppProvider>
  );
}
