import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  PenLine,
  Bell,
  ChevronLeft,
  Zap,
  Droplets,
  Wheat,
  X,
  Plus,
  Minus,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";

function CircularProgress({ consumed, total }) {
  const pct = Math.min(consumed / total, 1);
  const radius = 70;
  const circ = 2 * Math.PI * radius;
  const [animPct, setAnimPct] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimPct(pct), 300);
    return () => clearTimeout(timer);
  }, [pct]);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 180, height: 180 }}
    >
      <svg width="180" height="180" style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="12"
        />
        <motion.circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="url(#grad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circ}
          animate={{ strokeDashoffset: circ * (1 - animPct) }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 8px rgba(0,230,118,0.6))" }}
        />
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00E676" />
            <stop offset="100%" stopColor="#00BFA5" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          style={{
            color: "#00E676",
            fontSize: "2rem",
            fontWeight: 800,
            fontFamily: "Cairo, sans-serif",
            lineHeight: 1,
          }}
        >
          {consumed}
        </span>
        <span
          style={{
            color: "#6B7280",
            fontSize: "0.7rem",
            fontFamily: "Cairo, sans-serif",
          }}
        >
          من {total}
        </span>
        <span
          style={{
            color: "#9CA3AF",
            fontSize: "0.75rem",
            fontFamily: "Cairo, sans-serif",
          }}
        >
          سعرة حرارية
        </span>
        <div
          className="mt-1 px-2 py-0.5 rounded-full"
          style={{ background: "rgba(0,230,118,0.15)" }}
        >
          <span
            style={{
              color: "#00E676",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            متبقي {Math.max(0, total - consumed)}
          </span>
        </div>
      </div>
    </div>
  );
}

function MacroBar({ label, value, max, color, icon }) {
  const pct = Math.min(value / max, 1) * 100;
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          {icon}
          <span
            style={{
              color: "#9CA3AF",
              fontSize: "0.8rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {label}
          </span>
        </div>
        <span
          style={{
            color: "#fff",
            fontSize: "0.8rem",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 600,
          }}
        >
          {value}g / {max}g
        </span>
      </div>
      <div
        className="h-2 rounded-full"
        style={{ background: "rgba(255,255,255,0.06)" }}
      >
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          style={{
            background: `linear-gradient(90deg, ${color}, ${color}aa)`,
            boxShadow: `0 0 8px ${color}60`,
          }}
        />
      </div>
    </div>
  );
}

function WaterModal({ cups, onClose, onChange }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(5px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25 }}
        className="w-full rounded-t-3xl p-6 pb-10"
        style={{
          background: "#1A1F2E",
          border: "1px solid rgba(56,189,248,0.2)",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        <div className="flex justify-center mb-4">
          <div
            className="w-12 h-1.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.2)" }}
          />
        </div>
        <div className="flex items-center justify-between mb-6">
          <button onClick={onClose}>
            <X size={22} color="#9CA3AF" />
          </button>
          <h3
            style={{
              color: "#fff",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
            }}
          >
            💧 تتبع الماء
          </h3>
          <div />
        </div>

        <div className="flex items-center justify-center mb-6">
          <div className="flex flex-col items-center gap-2">
            <span style={{ color: "#38BDF8", fontSize: "4rem" }}>💧</span>
            <span
              style={{
                color: "#38BDF8",
                fontSize: "3rem",
                fontWeight: 800,
                fontFamily: "Cairo, sans-serif",
                lineHeight: 1,
              }}
            >
              {cups}
            </span>
            <span style={{ color: "#6B7280", fontFamily: "Cairo, sans-serif" }}>
              من 8 أكواب
            </span>
          </div>
        </div>

        <div className="flex gap-2 mb-6 justify-center flex-wrap">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.85 }}
              onClick={() => onChange(i + 1 === cups ? i : i + 1)}
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                background:
                  i < cups ? "rgba(56,189,248,0.2)" : "rgba(26,31,46,0.8)",
                border: `2px solid ${i < cups ? "#38BDF8" : "rgba(255,255,255,0.08)"}`,
              }}
            >
              <span style={{ fontSize: "1.2rem" }}>
                {i < cups ? "💧" : "🫙"}
              </span>
            </motion.button>
          ))}
        </div>

        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(Math.max(0, cups - 1))}
            className="flex-1 py-3 rounded-2xl flex items-center justify-center gap-2"
            style={{
              background: "rgba(255,107,107,0.12)",
              border: "1px solid rgba(255,107,107,0.25)",
              color: "#FF6B6B",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
            }}
          >
            <Minus size={16} />
            <span>إزالة كوب</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(Math.min(8, cups + 1))}
            className="flex-1 py-3 rounded-2xl flex items-center justify-center gap-2"
            style={{
              background: "rgba(56,189,248,0.12)",
              border: "1px solid rgba(56,189,248,0.25)",
              color: "#38BDF8",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
            }}
          >
            <Plus size={16} />
            <span>إضافة كوب</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const {
    userProfile,
    setCurrentPage,
    consumedCalories,
    loggedMeals,
    setUserProfile,
  } = useApp();
  const { user } = useAuth();
  const [dailyTracking, setDailyTracking] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [waterCups, setWaterCups] = useState(6);
  const [exerciseMin, setExerciseMin] = useState(45);
  const [showWater, setShowWater] = useState(false);

  const xpCurrent = 850;
  const xpMax = 1000;
  const xpLevel = 5;

  const fetchedCalories = dailyTracking.reduce(
    (sum, item) => sum + (item.calories || 0),
    0,
  );
  const fetchedProtein = dailyTracking.reduce(
    (sum, item) => sum + (item.protein || 0),
    0,
  );
  const fetchedCarbs = dailyTracking.reduce(
    (sum, item) => sum + (item.carbs || 0),
    0,
  );
  const fetchedFats = dailyTracking.reduce(
    (sum, item) => sum + (item.fats || 0),
    0,
  );

  const consumedProtein = fetchedProtein || 85;
  const consumedCarbs = fetchedCarbs || 110;
  const consumedFats = fetchedFats || 32;
  const consumedCaloriesToday = fetchedCalories || consumedCalories;

  const tips = [
    "💧 اشرب 8 أكواب ماء اليوم",
    "🥗 لا تنسَ الخضروات في كل وجبة",
    "⏰ أكل البروتين بعد التمرين مباشرة",
  ];

  const notifications = [
    { id: 1, text: "حان وقت وجبة الغداء! 🍽️", time: "الآن" },
    { id: 2, text: "اشرب كوب ماء 💧", time: "منذ ساعة" },
    { id: 3, text: "أحسنت! أكملت 70% من هدفك اليوم 🎯", time: "منذ ساعتين" },
  ];

  useEffect(() => {
    if (!user?.id) return;
    const loadDashboardData = async () => {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (profile) {
        setUserProfile((prev) => ({
          ...prev,
          name: profile.full_name || prev.name,
          email: profile.email || prev.email,
          phone: profile.phone || prev.phone,
          age: profile.age || prev.age,
          weight: profile.weight || prev.weight,
          height: profile.height || prev.height,
          activityLevel: profile.activity_level || prev.activityLevel,
          goal: profile.goal || prev.goal,
          calories: profile.daily_calories || prev.calories,
          protein: profile.daily_protein || prev.protein,
          carbs: profile.daily_carbs || prev.carbs,
          fats: profile.daily_fats || prev.fats,
          allergies: profile.allergies || prev.allergies,
          customAllergy: profile.custom_allergy || prev.customAllergy,
          chronicDiseases: profile.chronic_diseases
            ? profile.chronic_diseases.split("، ").filter(Boolean)
            : prev.chronicDiseases,
          favoriteFoods: profile.favorite_foods || prev.favoriteFoods,
          subscription: profile.subscription || prev.subscription,
          onboardingCompleted:
            profile.onboarding_completed ?? prev.onboardingCompleted,
        }));
      }

      const { data: tracking, error: trackingError } = await supabase
        .from("daily_tracking")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (tracking) {
        setDailyTracking(tracking);
      }
    };

    loadDashboardData();
  }, [user?.id, setUserProfile]);

  return (
    <div
      className="min-h-screen pb-24"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-5 pt-12 pb-4 flex items-center justify-between">
        <motion.button
          whileTap={{ scale: 0.9 }}
          className="relative w-10 h-10 rounded-full flex items-center justify-center"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
          onClick={() => setCurrentPage("reminders")}
        >
          <Bell size={18} color="#9CA3AF" />
          <div
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: "#00E676" }}
          />
        </motion.button>
        <div className="text-right">
          <p style={{ color: "#6B7280", fontSize: "0.8rem" }}>صباح الخير 🌟</p>
          <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem" }}>
            مرحباً {userProfile.name}!
          </h2>
        </div>
        <motion.div
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentPage("profile")}
          className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden cursor-pointer"
          style={{ background: "linear-gradient(135deg, #00E676, #00BFA5)" }}
        >
          <span
            style={{ color: "#0A0E17", fontWeight: 800, fontSize: "1.1rem" }}
          >
            {userProfile.name.charAt(0)}
          </span>
        </motion.div>
      </div>

      <AnimatePresence>
        {showNotif && (
          <motion.div
            initial={{ opacity: 0, y: -10, scaleY: 0.9 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -10, scaleY: 0.9 }}
            className="mx-5 mb-3 rounded-2xl overflow-hidden"
            style={{
              background: "rgba(26,31,46,0.98)",
              border: "1px solid rgba(0,230,118,0.15)",
              backdropFilter: "blur(20px)",
              transformOrigin: "top",
            }}
          >
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <button onClick={() => setShowNotif(false)}>
                <X size={16} color="#6B7280" />
              </button>
              <span
                style={{
                  color: "#fff",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                }}
              >
                الإشعارات
              </span>
            </div>
            {notifications.map((n) => (
              <div
                key={n.id}
                className="flex items-center gap-3 px-4 py-3"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
              >
                <span
                  style={{
                    color: "#6B7280",
                    fontSize: "0.7rem",
                    fontFamily: "Cairo, sans-serif",
                    whiteSpace: "nowrap",
                  }}
                >
                  {n.time}
                </span>
                <p
                  style={{
                    color: "#D1D5DB",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.85rem",
                    flex: 1,
                    textAlign: "right",
                  }}
                >
                  {n.text}
                </p>
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#00E676", flexShrink: 0 }}
                />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="mx-5 mb-4 p-3 rounded-2xl flex items-center gap-2"
        style={{
          background: "rgba(0,230,118,0.08)",
          border: "1px solid rgba(0,230,118,0.15)",
        }}
      >
        <Zap size={16} color="#00E676" />
        <span
          style={{
            color: "#00E676",
            fontSize: "0.82rem",
            fontFamily: "Cairo, sans-serif",
          }}
        >
          {tips[new Date().getDay() % tips.length]}
        </span>
      </div>

      <div
        className="mx-5 rounded-3xl p-5 mb-4"
        style={{
          background: "rgba(26,31,46,0.9)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(0,230,118,0.12)",
          boxShadow: "0 4px 30px rgba(0,0,0,0.3)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <span
            className="px-3 py-1 rounded-full text-xs"
            style={{
              background: "rgba(0,230,118,0.15)",
              color: "#00E676",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {new Date().toLocaleDateString("ar-SA", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </span>
          <h3 style={{ color: "#fff", fontWeight: 700 }}>السعرات اليومية</h3>
        </div>
        <div className="flex items-center justify-center mb-5">
          <CircularProgress
            consumed={consumedCaloriesToday}
            total={userProfile.calories}
          />
        </div>
        <div className="flex flex-col gap-3">
          <MacroBar
            label="بروتين"
            value={consumedProtein}
            max={userProfile.protein}
            color="#6C63FF"
            icon={<Zap size={14} color="#6C63FF" />}
          />
          <MacroBar
            label="كاربوهيدرات"
            value={consumedCarbs}
            max={userProfile.carbs}
            color="#FFD93D"
            icon={<Wheat size={14} color="#FFD93D" />}
          />
          <MacroBar
            label="دهون"
            value={consumedFats}
            max={userProfile.fats}
            color="#FF6B6B"
            icon={<Droplets size={14} color="#FF6B6B" />}
          />
        </div>
      </div>

      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={() => setCurrentPage("meals")}
        className="mx-5 mb-4 p-4 rounded-2xl flex items-center justify-between cursor-pointer"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <ChevronLeft size={18} color="#6B7280" />
        <div className="text-right">
          <p style={{ color: "#9CA3AF", fontSize: "0.8rem" }}>
            الوجبات المسجلة
          </p>
          <div className="flex items-center gap-2 justify-end mt-0.5">
            <span style={{ color: "#fff", fontWeight: 700 }}>
              أكملت {loggedMeals.length} من 5 وجبات
            </span>
            <span>🍽️</span>
          </div>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="w-2.5 h-2.5 rounded-full"
              style={{
                background: loggedMeals.includes(i)
                  ? "#00E676"
                  : "rgba(255,255,255,0.1)",
              }}
            />
          ))}
        </div>
      </motion.div>

      <div
        className="mx-5 mb-4 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(0,230,118,0.1)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div
            className="flex items-center gap-2 px-3 py-1 rounded-full"
            style={{
              background: "rgba(255,184,0,0.12)",
              border: "1px solid rgba(255,184,0,0.2)",
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>🔥</span>
            <span
              style={{
                color: "#FFD93D",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
            >
              ملتزم 12 يوم متتالي
            </span>
          </div>
          <h4
            style={{
              color: "#fff",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            نسبة التطور 📈
          </h4>
        </div>
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span
              style={{
                color: "#00E676",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.8rem",
                fontWeight: 700,
              }}
            >
              70%
            </span>
            <span
              style={{
                color: "#9CA3AF",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.8rem",
              }}
            >
              أكملت 70% من هدفك الأسبوعي
            </span>
          </div>
          <div
            className="h-2.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: "70%" }}
              transition={{ duration: 1.2, delay: 0.3 }}
              style={{
                background: "linear-gradient(90deg, #00E676, #00BFA5)",
                boxShadow: "0 0 8px rgba(0,230,118,0.5)",
              }}
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2">
          <span
            style={{
              color: "#6B7280",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.78rem",
            }}
          >
            خسرت{" "}
            <span style={{ color: "#00E676", fontWeight: 700 }}>3 كجم</span> من{" "}
            <span style={{ color: "#fff", fontWeight: 700 }}>10 كجم</span>{" "}
            المستهدفة
          </span>
          <span style={{ fontSize: "1rem" }}>⚖️</span>
        </div>
      </div>

      <div className="mx-5 grid grid-cols-3 gap-3 mb-5">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowWater(true)}
          className="p-3 rounded-2xl text-center"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(56,189,248,0.15)",
          }}
        >
          <div style={{ fontSize: "1.4rem" }}>💧</div>
          <div
            style={{
              color: "#38BDF8",
              fontWeight: 700,
              fontSize: "1rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {waterCups}/8
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            كوب
          </div>
          <div
            style={{
              color: "#9CA3AF",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            الماء
          </div>
        </motion.button>

        <div
          className="p-3 rounded-2xl text-center"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ fontSize: "1.4rem" }}>🏋️</div>
          <div
            style={{
              color: "#A78BFA",
              fontWeight: 700,
              fontSize: "1rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {exerciseMin}
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            دقيقة
          </div>
          <div
            style={{
              color: "#9CA3AF",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            التمرين
          </div>
        </div>

        <div
          className="p-3 rounded-2xl text-center"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ fontSize: "1.4rem" }}>😴</div>
          <div
            style={{
              color: "#FB923C",
              fontWeight: 700,
              fontSize: "1rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            7.5
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            ساعة
          </div>
          <div
            style={{
              color: "#9CA3AF",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            النوم
          </div>
        </div>
      </div>

      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={() => setCurrentPage("progress")}
        className="mx-5 mb-4 p-4 rounded-2xl cursor-pointer"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,184,0,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <span
            style={{
              color: "#FFD93D",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.78rem",
              fontWeight: 700,
            }}
          >
            {xpCurrent} / {xpMax} XP
          </span>
          <div className="flex items-center gap-1.5">
            <span
              style={{
                color: "#FFD93D",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 800,
                fontSize: "0.95rem",
              }}
            >
              المستوى {xpLevel} ⭐
            </span>
          </div>
        </div>
        <div
          className="h-2 rounded-full"
          style={{ background: "rgba(255,255,255,0.06)" }}
        >
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(xpCurrent / xpMax) * 100}%` }}
            transition={{ duration: 1.2, delay: 0.5 }}
            style={{
              background: "linear-gradient(90deg, #FFD93D, #FB923C)",
              boxShadow: "0 0 8px rgba(255,184,0,0.5)",
            }}
          />
        </div>
        <p
          style={{
            color: "#6B7280",
            fontFamily: "Cairo, sans-serif",
            fontSize: "0.72rem",
            marginTop: "0.4rem",
            textAlign: "left",
          }}
        >
          {xpMax - xpCurrent} XP للمستوى التالي 🚀
        </p>
      </motion.div>

      <div
        className="mx-5 mb-4 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(108,99,255,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <span
            style={{
              color: "#6B7280",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.75rem",
            }}
          >
            9:00 م
          </span>
          <h4
            style={{
              color: "#fff",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            تقرير يومك 📋
          </h4>
        </div>
        <div className="flex flex-col gap-2">
          {[
            {
              label: `سعرات: ${consumedCaloriesToday}/${userProfile.calories}`,
              status:
                consumedCaloriesToday >= userProfile.calories * 0.8
                  ? "✅"
                  : "⚠️",
              color:
                consumedCaloriesToday >= userProfile.calories * 0.8
                  ? "#00E676"
                  : "#FFD93D",
            },
            { label: "بروتين: ناقص 25g", status: "⚠️", color: "#FFD93D" },
            {
              label: "ماء: 6/8 أكواب",
              status: consumedCalories > 0 ? "✅" : "❌",
              color: "#38BDF8",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 justify-end"
            >
              <span
                style={{
                  color: item.color,
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.82rem",
                }}
              >
                {item.label}
              </span>
              <span style={{ fontSize: "0.85rem" }}>{item.status}</span>
            </div>
          ))}
        </div>
        <div
          className="mt-3 pt-3"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <p
            style={{
              color: "#6C63FF",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.8rem",
              textAlign: "right",
            }}
          >
            💡 نصيحة: غداً أضف بيض في الفطور لتعويض البروتين
          </p>
        </div>
      </div>

      <div className="mx-5 flex gap-3">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setCurrentPage("meals")}
          className="flex-1 py-4 rounded-2xl flex items-center justify-center gap-2"
          style={{
            background: "linear-gradient(135deg, #00E676, #00BFA5)",
            color: "#0A0E17",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
            boxShadow: "0 6px 20px rgba(0,230,118,0.3)",
          }}
        >
          <Bot size={18} />
          <span>توليد خطة ذكية</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setCurrentPage("meals")}
          className="flex-1 py-4 rounded-2xl flex items-center justify-center gap-2"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(0,230,118,0.25)",
            color: "#00E676",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
          }}
        >
          <PenLine size={18} />
          <span>سجل وجبة</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {showWater && (
          <WaterModal
            cups={waterCups}
            onClose={() => setShowWater(false)}
            onChange={setWaterCups}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
