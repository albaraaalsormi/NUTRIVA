import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  Trophy,
  Star,
  Zap,
  TrendingDown,
  X,
  Plus,
  TrendingUp,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";

const caloriesData = [
  { day: "الأح", calories: 1850, target: 2000 },
  { day: "الإث", calories: 2100, target: 2000 },
  { day: "الثل", calories: 1920, target: 2000 },
  { day: "الأر", calories: 1750, target: 2000 },
  { day: "الخم", calories: 2200, target: 2000 },
  { day: "الجم", calories: 1980, target: 2000 },
  { day: "اليوم", calories: 870, target: 2000 },
];

const weightDataBase = [
  { week: "أسبوع 1", weight: 82 },
  { week: "أسبوع 2", weight: 81.5 },
  { week: "أسبوع 3", weight: 80.8 },
  { week: "أسبوع 4", weight: 79.9 },
  { week: "أسبوع 5", weight: 79.2 },
  { week: "الآن", weight: 78.5 },
];

const CustomTooltipCalories = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div
        className="rounded-xl p-3"
        style={{
          background: "#1A1F2E",
          border: "1px solid rgba(0,230,118,0.2)",
          fontFamily: "Cairo, sans-serif",
        }}
      >
        <p style={{ color: "#00E676", fontWeight: 700 }}>
          {payload[0].value} سعرة
        </p>
        <p style={{ color: "#6B7280", fontSize: "0.75rem" }}>
          الهدف: {payload[1]?.value}
        </p>
      </div>
    );
  }
  return null;
};

const CustomTooltipWeight = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div
        className="rounded-xl p-3"
        style={{
          background: "#1A1F2E",
          border: "1px solid rgba(108,99,255,0.2)",
          fontFamily: "Cairo, sans-serif",
        }}
      >
        <p style={{ color: "#6C63FF", fontWeight: 700 }}>
          {payload[0].value} كجم
        </p>
      </div>
    );
  }
  return null;
};

const levels = [
  {
    id: "bronze",
    label: "برونزي",
    icon: "🥉",
    points: 0,
    max: 100,
    color: "#CD7F32",
  },
  {
    id: "silver",
    label: "فضي",
    icon: "🥈",
    points: 100,
    max: 300,
    color: "#C0C0C0",
  },
  {
    id: "gold",
    label: "ذهبي",
    icon: "🥇",
    points: 300,
    max: 600,
    color: "#FFD700",
  },
  {
    id: "champion",
    label: "بطل",
    icon: "🏆",
    points: 600,
    max: 1000,
    color: "#00E676",
  },
];

const achievements = [
  { id: 1, title: "أول وجبة مسجلة", icon: "🥗", unlocked: true, points: 10 },
  { id: 2, title: "7 أيام متتالية", icon: "🔥", unlocked: true, points: 50 },
  { id: 3, title: "فقدان 1 كجم", icon: "⚡", unlocked: true, points: 100 },
  { id: 4, title: "30 يوم نشاط", icon: "💪", unlocked: false, points: 200 },
  { id: 5, title: "وصلت لهدفك", icon: "🎯", unlocked: false, points: 500 },
  { id: 6, title: "بطل الشهر", icon: "🏆", unlocked: false, points: 300 },
];

function WeightModal({ weightData, onClose, onAdd }) {
  const [inputWeight, setInputWeight] = useState("");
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
          border: "1px solid rgba(108,99,255,0.2)",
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
        <div className="flex items-center justify-between mb-5">
          <button onClick={onClose}>
            <X size={22} color="#9CA3AF" />
          </button>
          <h3
            style={{
              color: "#fff",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
            }}
          >
            ⚖️ تسجيل الوزن
          </h3>
          <div />
        </div>
        <div className="flex items-center gap-3 mb-5">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              const w = parseFloat(inputWeight);
              if (!isNaN(w) && w > 30 && w < 300) {
                onAdd(w);
                setInputWeight("");
                onClose();
              }
            }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #00E676, #00BFA5)",
              boxShadow: "0 4px 15px rgba(0,230,118,0.35)",
            }}
          >
            <Plus size={22} color="#0A0E17" strokeWidth={2.5} />
          </motion.button>
          <div className="relative flex-1">
            <input
              type="number"
              value={inputWeight}
              onChange={(e) => setInputWeight(e.target.value)}
              placeholder="أدخل وزنك الحالي..."
              className="w-full py-3.5 pr-4 pl-16 rounded-xl outline-none"
              style={{
                background: "rgba(10,14,23,0.8)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
                direction: "rtl",
              }}
            />
            <span
              className="absolute left-4 top-1/2 -translate-y-1/2"
              style={{
                color: "#00E676",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.85rem",
              }}
            >
              كجم
            </span>
          </div>
        </div>
        <div
          className="p-3 rounded-2xl"
          style={{
            background: "rgba(108,99,255,0.08)",
            border: "1px solid rgba(108,99,255,0.15)",
          }}
        >
          <p
            style={{
              color: "#9CA3AF",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.8rem",
              textAlign: "right",
              marginBottom: "0.5rem",
            }}
          >
            سجل وزنك الأسبوعي لتتبع تقدمك
          </p>
          <p
            style={{
              color: "#6C63FF",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
              textAlign: "right",
              fontSize: "0.85rem",
            }}
          >
            آخر وزن مسجل: {weightData[weightData.length - 1].weight} كجم
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ProgressPage() {
  const { userProfile } = useApp();
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightData, setWeightData] = useState(weightDataBase);
  const [weeklyCalories, setWeeklyCalories] = useState(caloriesData);

  const currentPoints = 160;
  const currentLevelIdx = 1;
  const currentLevel = levels[currentLevelIdx];
  const nextLevel = levels[currentLevelIdx + 1];
  const levelProgress =
    ((currentPoints - currentLevel.points) /
      (currentLevel.max - currentLevel.points)) *
    100;

  const weightLost = parseFloat(
    (weightData[0].weight - weightData[weightData.length - 1].weight).toFixed(
      1,
    ),
  );

  const handleAddWeight = async (w) => {
    if (user?.id) {
      await supabase
        .from("weight_log")
        .insert([{ user_id: user.id, weight: w }]);
    }
    setWeightData((prev) => {
      const newEntry = { week: "اليوم", weight: w };
      const updated = [...prev];
      if (updated[updated.length - 1].week === "اليوم") {
        updated[updated.length - 1] = newEntry;
      } else {
        updated.push(newEntry);
      }
      return updated;
    });
  };

  useEffect(() => {
    if (!user?.id) return;

    const loadProgress = async () => {
      const { data: weightHistory } = await supabase
        .from("weight_log")
        .select("weight, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(6);
      if (weightHistory?.length) {
        setWeightData(
          weightHistory.map((entry, index) => ({
            week:
              index === weightHistory.length - 1
                ? "الآن"
                : `أسبوع ${index + 1}`,
            weight: entry.weight,
          })),
        );
      }

      const { data: calorieHistory } = await supabase
        .from("daily_tracking")
        .select("date, calories")
        .eq("user_id", user.id)
        .order("date", { ascending: true })
        .limit(7);
      if (calorieHistory?.length) {
        const grouped = calorieHistory.reduce((acc, entry) => {
          const day = new Date(entry.date).toLocaleDateString("ar-EG", {
            weekday: "short",
          });
          const existing = acc.find((item) => item.day === day);
          if (existing) existing.calories += entry.calories || 0;
          else acc.push({ day, calories: entry.calories || 0, target: 2000 });
          return acc;
        }, []);
        setWeeklyCalories(grouped);
      }
    };

    loadProgress();
  }, [user?.id]);

  return (
    <div
      className="min-h-screen pb-24"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-5 pt-12 pb-4">
        <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
          تتبع التقدم 📊
        </h2>
        <p style={{ color: "#6B7280", fontSize: "0.85rem" }}>
          انظر كيف تتحسن يوماً بيوم
        </p>
      </div>

      <div
        className="mx-5 mb-5 p-5 rounded-3xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(26,31,46,0.95), rgba(26,31,46,0.8))",
          border: `1px solid ${currentLevel.color}40`,
          boxShadow: `0 4px 30px ${currentLevel.color}20`,
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="text-right">
            <h3 style={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem" }}>
              مستواك الحالي
            </h3>
            <p style={{ color: "#6B7280", fontSize: "0.8rem" }}>
              استمر وارتقِ للمستوى التالي
            </p>
          </div>
          <div className="text-center">
            <span style={{ fontSize: "3rem" }}>{currentLevel.icon}</span>
            <p
              style={{
                color: currentLevel.color,
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.9rem",
              }}
            >
              {currentLevel.label}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-2">
          <span
            style={{
              color: "#9CA3AF",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.8rem",
            }}
          >
            {nextLevel
              ? `→ ${nextLevel.label} ${nextLevel.icon}`
              : "🏆 المستوى الأعلى"}
          </span>
          <span
            style={{
              color: "#9CA3AF",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.8rem",
            }}
          >
            {currentPoints} / {currentLevel.max} نقطة
          </span>
        </div>
        <div
          className="h-2.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${levelProgress}%` }}
            transition={{ duration: 1.2 }}
            style={{
              background: `linear-gradient(90deg, ${currentLevel.color}, ${currentLevel.color}aa)`,
              boxShadow: `0 0 10px ${currentLevel.color}60`,
            }}
          />
        </div>
      </div>

      <div className="mx-5 grid grid-cols-3 gap-3 mb-5">
        {[
          {
            label: "الوزن المفقود",
            value: `${weightLost} كجم`,
            icon: <TrendingDown size={16} color="#00E676" />,
            color: "#00E676",
          },
          {
            label: "سلسلة الأيام",
            value: "12 يوم",
            icon: <Zap size={16} color="#FFD93D" />,
            color: "#FFD93D",
          },
          {
            label: "النقاط",
            value: currentPoints,
            icon: <Star size={16} color="#A78BFA" />,
            color: "#A78BFA",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="p-3 rounded-2xl text-center"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex justify-center mb-1">{s.icon}</div>
            <div
              style={{
                color: s.color,
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.95rem",
              }}
            >
              {s.value}
            </div>
            <div
              style={{
                color: "#6B7280",
                fontSize: "0.68rem",
                fontFamily: "Cairo, sans-serif",
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      <div className="mx-5 flex gap-2 mb-4">
        {[
          { id: "week", label: "أسبوع" },
          { id: "month", label: "شهر" },
        ].map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPeriod(p.id)}
            className="px-4 py-2 rounded-xl"
            style={{
              background:
                selectedPeriod === p.id
                  ? "rgba(0,230,118,0.15)"
                  : "rgba(26,31,46,0.9)",
              border: `1px solid ${selectedPeriod === p.id ? "#00E676" : "rgba(255,255,255,0.06)"}`,
              color: selectedPeriod === p.id ? "#00E676" : "#6B7280",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.85rem",
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: "#00E676" }}
            />
            <span
              style={{
                color: "#9CA3AF",
                fontSize: "0.75rem",
                fontFamily: "Cairo, sans-serif",
              }}
            >
              الهدف
            </span>
          </div>
          <h4
            style={{
              color: "#fff",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            السعرات الأسبوعية 🔥
          </h4>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart
            data={weeklyCalories}
            margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00E676" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00E676" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
            />
            <XAxis
              dataKey="day"
              tick={{ fill: "#6B7280", fontSize: 11, fontFamily: "Cairo" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "Cairo" }}
              axisLine={false}
              tickLine={false}
              domain={[1500, 2300]}
            />
            <Tooltip content={<CustomTooltipCalories />} />
            <Area
              type="monotone"
              dataKey="calories"
              stroke="#00E676"
              strokeWidth={2.5}
              fill="url(#calGrad)"
              dot={{ fill: "#00E676", r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#FFD93D"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowWeightModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
            style={{
              background: "rgba(108,99,255,0.15)",
              border: "1px solid rgba(108,99,255,0.3)",
              color: "#6C63FF",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.78rem",
              fontWeight: 700,
            }}
          >
            <Plus size={14} />
            <span>تسجيل</span>
          </motion.button>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <TrendingDown size={16} color="#00E676" />
              <span
                style={{
                  color: "#6B7280",
                  fontSize: "0.8rem",
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                - {weightLost} كجم 🎉
              </span>
            </div>
            <h4
              style={{
                color: "#fff",
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
              }}
            >
              تغير الوزن ⚖️
            </h4>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart
            data={weightData}
            margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
          >
            <defs>
              <linearGradient id="weightGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6C63FF" />
                <stop offset="100%" stopColor="#00E676" />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
            />
            <XAxis
              dataKey="week"
              tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "Cairo" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "Cairo" }}
              axisLine={false}
              tickLine={false}
              domain={["auto", "auto"]}
            />
            <Tooltip content={<CustomTooltipWeight />} />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="url(#weightGrad)"
              strokeWidth={3}
              dot={{ fill: "#6C63FF", r: 5, strokeWidth: 2, stroke: "#1A1F2E" }}
              activeDot={{ r: 7, fill: "#00E676" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mx-5 mb-5">
        <h4
          style={{
            color: "#fff",
            fontWeight: 700,
            fontFamily: "Cairo, sans-serif",
            marginBottom: "0.75rem",
            textAlign: "right",
          }}
        >
          الإنجازات 🏅
        </h4>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((a) => (
            <motion.div
              key={a.id}
              whileTap={{ scale: 0.95 }}
              className="p-3 rounded-2xl text-center"
              style={{
                background: a.unlocked
                  ? "rgba(0,230,118,0.08)"
                  : "rgba(26,31,46,0.6)",
                border: `1px solid ${a.unlocked ? "rgba(0,230,118,0.25)" : "rgba(255,255,255,0.04)"}`,
                opacity: a.unlocked ? 1 : 0.5,
              }}
            >
              <div
                style={{
                  fontSize: "1.8rem",
                  filter: a.unlocked ? "none" : "grayscale(100%)",
                }}
              >
                {a.icon}
              </div>
              <p
                style={{
                  color: a.unlocked ? "#fff" : "#6B7280",
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.68rem",
                  marginTop: "0.25rem",
                }}
              >
                {a.title}
              </p>
              <p
                style={{
                  color: a.unlocked ? "#00E676" : "#4B5563",
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.65rem",
                  fontWeight: 700,
                }}
              >
                +{a.points} نقطة
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <h4
          style={{
            color: "#fff",
            fontWeight: 700,
            fontFamily: "Cairo, sans-serif",
            marginBottom: "0.75rem",
            textAlign: "right",
          }}
        >
          مستويات الإنجاز 🎖️
        </h4>
        <div className="flex justify-between">
          {levels.map((l, idx) => (
            <div key={l.id} className="flex flex-col items-center gap-1">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{
                  background:
                    idx <= currentLevelIdx
                      ? `${l.color}20`
                      : "rgba(255,255,255,0.04)",
                  border: `2px solid ${idx <= currentLevelIdx ? l.color : "rgba(255,255,255,0.08)"}`,
                  filter: idx > currentLevelIdx ? "grayscale(100%)" : "none",
                }}
              >
                <span style={{ fontSize: "1.4rem" }}>{l.icon}</span>
              </div>
              <span
                style={{
                  color: idx <= currentLevelIdx ? l.color : "#4B5563",
                  fontSize: "0.7rem",
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                {l.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(26,31,46,0.95), rgba(26,31,46,0.8))",
          border: "1px solid rgba(108,99,255,0.2)",
          boxShadow: "0 4px 20px rgba(108,99,255,0.08)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <TrendingDown size={20} color="#00E676" />
          <h4
            style={{
              color: "#fff",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            توقع الوزن 🔮
          </h4>
        </div>

        <div className="flex flex-col gap-3 mb-4">
          {[
            {
              label: "بعد أسبوع",
              value: `${(weightData[weightData.length - 1].weight - 0.5).toFixed(1)} كجم`,
              color: "#6C63FF",
              icon: "📅",
            },
            {
              label: "بعد شهر",
              value: `${(weightData[weightData.length - 1].weight - 2.5).toFixed(1)} كجم`,
              color: "#00E676",
              icon: "🗓️",
            },
            {
              label: "ستصل لهدفك في",
              value: "15 يونيو 2026",
              color: "#FFD93D",
              icon: "🎯",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between px-3 py-2 rounded-xl"
              style={{ background: "rgba(10,14,23,0.4)" }}
            >
              <span
                style={{
                  color: item.color,
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                }}
              >
                {item.value}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  style={{
                    color: "#9CA3AF",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.8rem",
                  }}
                >
                  {item.label}
                </span>
                <span style={{ fontSize: "0.9rem" }}>{item.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={100}>
          <LineChart
            data={[
              ...weightData.map((d) => ({ week: d.week, actual: d.weight })),
              {
                week: "أسبوع 7",
                predicted: weightData[weightData.length - 1].weight - 0.5,
              },
              {
                week: "أسبوع 8",
                predicted: weightData[weightData.length - 1].weight - 1.0,
              },
              {
                week: "أسبوع 10",
                predicted: weightData[weightData.length - 1].weight - 2.5,
              },
            ]}
            margin={{ top: 5, right: 5, left: -30, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
            />
            <XAxis
              dataKey="week"
              tick={{ fill: "#4B5563", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#4B5563", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                background: "#1A1F2E",
                border: "1px solid rgba(108,99,255,0.2)",
                fontFamily: "Cairo",
              }}
              labelStyle={{ color: "#fff", fontSize: "0.75rem" }}
            />
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#6C63FF"
              strokeWidth={2.5}
              dot={{ fill: "#6C63FF", r: 3, strokeWidth: 2, stroke: "#1A1F2E" }}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#00E676"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "#00E676", r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>

        <div className="flex items-center justify-end gap-4 mt-2">
          <div className="flex items-center gap-1.5">
            <div
              className="w-5 h-0.5"
              style={{ background: "#00E676", borderTop: "2px dashed #00E676" }}
            />
            <span
              style={{
                color: "#6B7280",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.7rem",
              }}
            >
              متوقع
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-0.5" style={{ background: "#6C63FF" }} />
            <span
              style={{
                color: "#6B7280",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.7rem",
              }}
            >
              فعلي
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showWeightModal && (
          <WeightModal
            weightData={weightData}
            onClose={() => setShowWeightModal(false)}
            onAdd={handleAddWeight}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
