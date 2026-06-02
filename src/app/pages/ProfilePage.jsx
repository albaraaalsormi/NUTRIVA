import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Edit3,
  Target,
  AlertTriangle,
  ShoppingBag,
  LogOut,
  ChevronLeft,
  Camera,
  Check,
  X,
  Phone,
  Mail,
  Crown,
  Star,
  Zap,
  Trophy,
  Plus,
  Droplets,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";

const goalLabels = {
  fat_loss: "🔥 خسارة الدهون",
  muscle_gain: "🦾 زيادة العضلات",
  maintain: "⚖️ ثبات الوزن",
};
const activityLabels = {
  sedentary: "🛋️ خامل",
  light: "🚶 خفيف",
  moderate: "🏃 معتدل",
  active: "⚡ نشيط",
  very_active: "🔥 نشيط جداً",
};

const chronicLabels = {
  diabetes: { label: "سكري", icon: "🩺" },
  hypertension: { label: "ضغط", icon: "❤️" },
  heart: { label: "قلب", icon: "🫀" },
  cholesterol: { label: "كوليسترول", icon: "🩸" },
  pregnancy: { label: "حمل", icon: "🤰" },
  ibs: { label: "قولون عصبي", icon: "🩹" },
  joints: { label: "مفاصل", icon: "🦴" },
};

const allergyLabels = {
  lactose: { label: "لاكتوز", icon: "🥛" },
  gluten: { label: "جلوتين", icon: "🌾" },
  beans: { label: "فول", icon: "🫘" },
  eggs: { label: "بيض", icon: "🥚" },
  fish: { label: "سمك", icon: "🐟" },
  nuts: { label: "مكسرات", icon: "🥜" },
};

const orderHistory = [
  {
    id: "#1042",
    date: "10 مايو 2026",
    total: 90,
    items: ["دجاج مشوي", "سالمون"],
  },
  { id: "#1038", date: "7 مايو 2026", total: 55, items: ["سالمون ممتاز"] },
  {
    id: "#1031",
    date: "3 مايو 2026",
    total: 120,
    items: ["دجاج مشوي", "بروتين شيك", "سالمون"],
  },
];

const plans = [
  {
    id: "free",
    name: "خطة مجانية",
    price: 0,
    unit: "مجاناً",
    features: ["5 وجبات يومياً", "بدون AI", "توصيل بسعر عادي"],
    color: "#6B7280",
    icon: "🆓",
  },
  {
    id: "weekly",
    name: "خطة أسبوعية",
    price: 2900,
    unit: "ريال يمني/أسبوع",
    features: ["وجبات غير محدودة", "ذكاء اصطناعي AI", "استبدال الوجبات"],
    color: "#6C63FF",
    icon: "⚡",
  },
  {
    id: "monthly",
    name: "خطة شهرية",
    price: 7900,
    unit: "ريال يمني/شهر",
    features: ["كل مزايا الأسبوعية", "توصيل مجاني", "دعم أولوية 24/7"],
    color: "#00E676",
    icon: "👑",
    popular: true,
  },
];

function EditProfileModal({ onClose }) {
  const { userProfile, setUserProfile } = useApp();
  const { user } = useAuth();
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);
  const [age, setAge] = useState(String(userProfile.age));
  const [weight, setWeight] = useState(String(userProfile.weight));
  const [height, setHeight] = useState(String(userProfile.height));

  const save = async () => {
    const updated = {
      ...userProfile,
      name,
      email,
      phone,
      age: parseInt(age),
      weight: parseFloat(weight),
      height: parseFloat(height),
    };
    setUserProfile(updated);
    const userId = user?.id || userProfile.id;
    if (userId) {
      await supabase.from("profiles").upsert(
        {
          id: userId,
          full_name: updated.name,
          email: updated.email,
          phone: updated.phone,
          age: updated.age,
          weight: updated.weight,
          height: updated.height,
        },
        { onConflict: "id" },
      );
    }
    onClose();
  };

  const fields = [
    { label: "الاسم", value: name, setter: setName, type: "text" },
    {
      label: "البريد الإلكتروني",
      value: email,
      setter: setEmail,
      type: "email",
    },
    { label: "رقم الجوال", value: phone, setter: setPhone, type: "tel" },
    { label: "العمر", value: age, setter: setAge, type: "number" },
    { label: "الوزن (كجم)", value: weight, setter: setWeight, type: "number" },
    { label: "الطول (سم)", value: height, setter: setHeight, type: "number" },
  ];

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
        className="w-full rounded-t-3xl overflow-y-auto"
        style={{
          background: "#1A1F2E",
          border: "1px solid rgba(0,230,118,0.12)",
          maxHeight: "85vh",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        <div className="p-6 pb-10">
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
              تعديل البيانات
            </h3>
            <button onClick={save}>
              <Check size={22} color="#00E676" />
            </button>
          </div>
          {fields.map((f) => (
            <div key={f.label} className="mb-4">
              <label
                style={{
                  color: "#9CA3AF",
                  fontSize: "0.8rem",
                  fontFamily: "Cairo, sans-serif",
                  display: "block",
                  marginBottom: "0.3rem",
                }}
              >
                {f.label}
              </label>
              <input
                type={f.type}
                value={f.value}
                onChange={(e) => f.setter(e.target.value)}
                className="w-full py-3 pr-4 pl-4 rounded-xl outline-none"
                style={{
                  background: "rgba(10,14,23,0.8)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#fff",
                  fontFamily: "Cairo, sans-serif",
                  direction: "rtl",
                }}
              />
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function AllergiesModal({ onClose }) {
  const { userProfile, setUserProfile } = useApp();
  const { user } = useAuth();
  const [allergies, setAllergies] = useState(userProfile.allergies);
  const [customAllergy, setCustomAllergy] = useState(userProfile.customAllergy);
  const [inputVal, setInputVal] = useState("");

  const toggle = (id) =>
    setAllergies((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  const addCustom = () => {
    const val = inputVal.trim();
    if (val) {
      setCustomAllergy((prev) => (prev ? prev + "، " + val : val));
      setInputVal("");
    }
  };
  const save = async () => {
    const updated = { ...userProfile, allergies, customAllergy };
    setUserProfile(updated);
    const userId = user?.id || userProfile.id;
    if (userId) {
      await supabase.from("profiles").upsert(
        {
          id: userId,
          full_name: updated.name,
          email: updated.email,
          phone: updated.phone,
          allergies: updated.allergies,
          custom_allergy: updated.customAllergy,
        },
        { onConflict: "id" },
      );
      if (allergies.length) {
        await supabase.from("user_allergies").delete().eq("user_id", userId);
        await supabase
          .from("user_allergies")
          .insert(allergies.map((allergy) => ({ user_id: userId, allergy })));
      }
    }
    onClose();
  };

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
        className="w-full rounded-t-3xl overflow-y-auto"
        style={{
          background: "#1A1F2E",
          maxHeight: "85vh",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        <div className="p-6 pb-10">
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
              إدارة الحساسيات 🚫
            </h3>
            <button onClick={save}>
              <Check size={22} color="#00E676" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {Object.entries(allergyLabels).map(([id, { label, icon }]) => (
              <button
                key={id}
                onClick={() => toggle(id)}
                className="p-3 rounded-2xl flex items-center gap-2"
                style={{
                  background: allergies.includes(id)
                    ? "rgba(255,107,107,0.15)"
                    : "rgba(10,14,23,0.6)",
                  border: `2px solid ${allergies.includes(id) ? "#FF6B6B" : "rgba(255,255,255,0.08)"}`,
                }}
              >
                <span>{icon}</span>
                <span
                  style={{
                    color: allergies.includes(id) ? "#FF6B6B" : "#fff",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 600,
                    fontSize: "0.88rem",
                  }}
                >
                  {label}
                </span>
                {allergies.includes(id) && (
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center mr-auto"
                    style={{ background: "#FF6B6B" }}
                  >
                    <Check size={10} color="#fff" />
                  </div>
                )}
              </button>
            ))}
          </div>
          <label
            style={{
              color: "#9CA3AF",
              fontSize: "0.85rem",
              display: "block",
              marginBottom: "0.5rem",
              textAlign: "right",
            }}
          >
            حساسيات أخرى
          </label>
          <div className="flex gap-2 mb-3">
            <button
              onClick={addCustom}
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(255,107,107,0.15)",
                border: "1px solid rgba(255,107,107,0.3)",
              }}
            >
              <span style={{ color: "#FF6B6B", fontSize: "1.2rem" }}>+</span>
            </button>
            <input
              type="text"
              placeholder="اكتب الحساسية..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustom()}
              className="flex-1 py-3 px-4 rounded-xl outline-none"
              style={{
                background: "rgba(10,14,23,0.8)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
                direction: "rtl",
              }}
            />
          </div>
          {customAllergy && (
            <div className="flex flex-wrap gap-2">
              {customAllergy
                .split("، ")
                .filter(Boolean)
                .map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-full flex items-center gap-1"
                    style={{
                      background: "rgba(255,107,107,0.12)",
                      border: "1px solid rgba(255,107,107,0.3)",
                      color: "#FF6B6B",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.8rem",
                    }}
                  >
                    🚫 {item}
                    <button
                      onClick={() =>
                        setCustomAllergy((prev) =>
                          prev
                            .split("، ")
                            .filter((i) => i !== item)
                            .join("، "),
                        )
                      }
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function OrdersModal({ onClose }) {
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
        className="w-full rounded-t-3xl p-6 pb-10 overflow-y-auto"
        style={{
          background: "#1A1F2E",
          maxHeight: "80vh",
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
            سجل الطلبات 📦
          </h3>
          <div />
        </div>
        {orderHistory.map((order) => (
          <div
            key={order.id}
            className="mb-3 p-4 rounded-2xl"
            style={{
              background: "rgba(10,14,23,0.6)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                style={{
                  color: "#00E676",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                }}
              >
                {order.total} ريال يمني
              </span>
              <div className="text-right">
                <span
                  style={{
                    color: "#fff",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 600,
                  }}
                >
                  {order.id}
                </span>
                <p
                  style={{
                    color: "#6B7280",
                    fontSize: "0.75rem",
                    fontFamily: "Cairo, sans-serif",
                  }}
                >
                  {order.date}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 justify-end">
              {order.items.map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 rounded-lg text-xs"
                  style={{
                    background: "rgba(0,230,118,0.08)",
                    color: "#9CA3AF",
                    fontFamily: "Cairo, sans-serif",
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}

function MedicalTestsModal({ onClose }) {
  const [tests, setTests] = useState({
    sugar: "",
    cholesterol: "",
    iron: "",
    vitaminD: "",
    hemoglobin: "",
  });
  const [saved, setSaved] = useState(false);

  const fields = [
    {
      key: "sugar",
      label: "السكر في الدم",
      unit: "mg/dL",
      icon: "🩸",
      normal: "70–100",
    },
    {
      key: "cholesterol",
      label: "الكوليسترول",
      unit: "mg/dL",
      icon: "💉",
      normal: "أقل من 200",
    },
    {
      key: "iron",
      label: "الحديد",
      unit: "μg/dL",
      icon: "⚗️",
      normal: "60–170",
    },
    {
      key: "vitaminD",
      label: "فيتامين د",
      unit: "ng/mL",
      icon: "☀️",
      normal: "20–50",
    },
    {
      key: "hemoglobin",
      label: "الهيموجلوبين",
      unit: "g/dL",
      icon: "🔬",
      normal: "12–17",
    },
  ];

  const advice =
    tests.sugar && parseFloat(tests.sugar) > 100
      ? "بناءً على تحليلك: زيد سبانخ وكبدة وقلل السكريات"
      : tests.vitaminD && parseFloat(tests.vitaminD) < 20
        ? "بناءً على تحليلك: عرض للشمس أكثر وزيد السمك والبيض"
        : tests.iron && parseFloat(tests.iron) < 60
          ? "بناءً على تحليلك: زيد اللحم الأحمر والبقوليات والمكسرات"
          : null;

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
        className="w-full rounded-t-3xl overflow-y-auto"
        style={{
          background: "#1A1F2E",
          maxHeight: "88vh",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        <div className="p-6 pb-10">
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
              تحاليلي 🩸
            </h3>
            <button onClick={() => setSaved(true)}>
              <Check size={22} color="#00E676" />
            </button>
          </div>
          {fields.map((f) => (
            <div key={f.key} className="mb-4">
              <label
                style={{
                  color: "#9CA3AF",
                  fontSize: "0.78rem",
                  fontFamily: "Cairo, sans-serif",
                  display: "block",
                  marginBottom: "0.3rem",
                  textAlign: "right",
                }}
              >
                {f.icon} {f.label}{" "}
                <span style={{ color: "#4B5563" }}>
                  ({f.normal} {f.unit})
                </span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="أدخل القيمة..."
                  value={tests[f.key]}
                  onChange={(e) =>
                    setTests((prev) => ({ ...prev, [f.key]: e.target.value }))
                  }
                  className="w-full py-3 pr-4 pl-14 rounded-xl outline-none"
                  style={{
                    background: "rgba(10,14,23,0.8)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#fff",
                    fontFamily: "Cairo, sans-serif",
                    direction: "rtl",
                  }}
                />
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{
                    color: "#6B7280",
                    fontSize: "0.7rem",
                    fontFamily: "Cairo, sans-serif",
                  }}
                >
                  {f.unit}
                </span>
              </div>
            </div>
          ))}
          <AnimatePresence>
            {(saved || advice) && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl mt-2"
                style={{
                  background: "rgba(0,230,118,0.08)",
                  border: "1px solid rgba(0,230,118,0.2)",
                }}
              >
                <p
                  style={{
                    color: "#00E676",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.85rem",
                    textAlign: "right",
                  }}
                >
                  {advice || "✅ تم حفظ تحاليلك بنجاح"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function ProfilePage() {
  const {
    userProfile,
    setUserProfile,
    setIsLoggedIn,
    setCurrentPage,
    setOnboardingComplete,
  } = useApp();
  const { user } = useAuth();
  const [modal, setModal] = useState(null);
  const [healthConnected, setHealthConnected] = useState({
    apple: false,
    google: false,
  });

  useEffect(() => {
    if (!user?.id) return;
    const loadProfile = async () => {
      const { data: profile } = await supabase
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
    };
    loadProfile();
  }, [user?.id, setUserProfile]);

  const handleLogout = () => {
    setIsLoggedIn(false);
    setOnboardingComplete(false);
    setCurrentPage("login");
  };

  const handleUpgrade = (plan) => {
    setUserProfile({ ...userProfile, subscription: plan });
  };

  const menuItems = [
    {
      icon: Edit3,
      label: "تعديل البيانات الشخصية",
      color: "#6C63FF",
      action: () => setModal("edit"),
    },
    {
      icon: Target,
      label: "تعديل الهدف",
      sub: goalLabels[userProfile.goal],
      color: "#00E676",
      action: () => setCurrentPage("onboarding"),
    },
    {
      icon: AlertTriangle,
      label: "إدارة الحساسيات",
      sub:
        userProfile.allergies.length > 0 || userProfile.customAllergy
          ? `${userProfile.allergies.length} حساسية مسجلة`
          : "لا توجد حساسيات",
      color: "#FF6B6B",
      action: () => setModal("allergies"),
    },
    {
      icon: Trophy,
      label: "إنجازاتي 🏆",
      sub: "3 شارات مفتوحة",
      color: "#FFD93D",
      action: () => setCurrentPage("progress"),
    },
    {
      icon: ShoppingBag,
      label: "سجل الطلبات",
      sub: `${orderHistory.length} طلب سابق`,
      color: "#FB923C",
      action: () => setModal("orders"),
    },
  ];

  const subIcon = { free: "🆓", weekly: "⚡", monthly: "👑" };
  const subLabel = { free: "مجانية", weekly: "أسبوعية", monthly: "شهرية" };

  return (
    <div
      className="min-h-screen pb-24"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-5 pt-12 pb-6">
        <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
          الحساب الشخصي 👤
        </h2>
      </div>

      <div
        className="mx-5 mb-5 p-5 rounded-3xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(0,230,118,0.15)",
          boxShadow: "0 4px 30px rgba(0,0,0,0.3)",
        }}
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <div
              className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #00E676, #00BFA5)",
              }}
            >
              <span
                style={{ color: "#0A0E17", fontSize: "2rem", fontWeight: 800 }}
              >
                {userProfile.name.charAt(0)}
              </span>
            </div>
            <button
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: "#1A1F2E", border: "2px solid #00E676" }}
            >
              <Camera size={12} color="#00E676" />
            </button>
          </div>
          <div className="flex-1 text-right">
            <h3 style={{ color: "#fff", fontWeight: 700, fontSize: "1.2rem" }}>
              {userProfile.name}
            </h3>
            <div className="flex items-center gap-1 justify-end mt-0.5">
              <span style={{ color: "#6B7280", fontSize: "0.8rem" }}>
                {userProfile.email}
              </span>
              <Mail size={13} color="#6B7280" />
            </div>
            {userProfile.phone && (
              <div className="flex items-center gap-1 justify-end mt-0.5">
                <span style={{ color: "#6B7280", fontSize: "0.8rem" }}>
                  {userProfile.phone}
                </span>
                <Phone size={13} color="#6B7280" />
              </div>
            )}
            <div className="flex gap-2 mt-2 justify-end">
              <span
                className="px-2 py-0.5 rounded-full text-xs"
                style={{
                  background: "rgba(0,230,118,0.12)",
                  border: "1px solid rgba(0,230,118,0.25)",
                  color: "#00E676",
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                {goalLabels[userProfile.goal]}
              </span>
              <span
                className="px-2 py-0.5 rounded-full text-xs"
                style={{
                  background: "rgba(108,99,255,0.12)",
                  border: "1px solid rgba(108,99,255,0.25)",
                  color: "#6C63FF",
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                {subIcon[userProfile.subscription]}{" "}
                {subLabel[userProfile.subscription]}
              </span>
            </div>
          </div>
        </div>

        <div
          className="grid grid-cols-4 gap-2 mt-5 pt-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          {[
            { label: "العمر", value: `${userProfile.age} سنة` },
            { label: "الوزن", value: `${userProfile.weight} كجم` },
            { label: "الطول", value: `${userProfile.height} سم` },
            { label: "السعرات", value: `${userProfile.calories}` },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div
                style={{
                  color: "#00E676",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  fontFamily: "Cairo, sans-serif",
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
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
            textAlign: "right",
            marginBottom: "0.75rem",
          }}
        >
          أهدافك الغذائية اليومية 🎯
        </h4>
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "بروتين",
              value: `${userProfile.protein}g`,
              color: "#6C63FF",
            },
            { label: "كارب", value: `${userProfile.carbs}g`, color: "#FFD93D" },
            { label: "دهون", value: `${userProfile.fats}g`, color: "#FF6B6B" },
          ].map((m) => (
            <div
              key={m.label}
              className="p-3 rounded-xl text-center"
              style={{
                background: `${m.color}15`,
                border: `1px solid ${m.color}30`,
              }}
            >
              <div
                style={{
                  color: m.color,
                  fontWeight: 700,
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                {m.value}
              </div>
              <div
                style={{
                  color: "#6B7280",
                  fontSize: "0.72rem",
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {userProfile.chronicDiseases.length > 0 && (
        <div
          className="mx-5 mb-5 p-4 rounded-2xl"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(108,99,255,0.12)",
          }}
        >
          <h4
            style={{
              color: "#fff",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
              textAlign: "right",
              marginBottom: "0.75rem",
            }}
          >
            أمراضي 🏥
          </h4>
          <div className="flex flex-wrap gap-2">
            {userProfile.chronicDiseases.map((id) => {
              const info = chronicLabels[id];
              return info ? (
                <span
                  key={id}
                  className="px-3 py-1.5 rounded-xl flex items-center gap-1.5"
                  style={{
                    background: "rgba(108,99,255,0.12)",
                    border: "1px solid rgba(108,99,255,0.2)",
                    color: "#9CA3AF",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.82rem",
                  }}
                >
                  {info.icon} {info.label}
                </span>
              ) : null;
            })}
          </div>
        </div>
      )}

      <div className="mx-5 mb-5">
        <h4
          style={{
            color: "#fff",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
            textAlign: "right",
            marginBottom: "0.75rem",
          }}
        >
          اشتراكي 💎
        </h4>
        <div className="flex flex-col gap-3">
          {plans.map((plan) => {
            const isCurrent = userProfile.subscription === plan.id;
            return (
              <div
                key={plan.id}
                className="p-4 rounded-2xl relative"
                style={{
                  background: isCurrent
                    ? `${plan.color}12`
                    : "rgba(26,31,46,0.9)",
                  border: `2px solid ${isCurrent ? plan.color : "rgba(255,255,255,0.06)"}`,
                  boxShadow: isCurrent ? `0 4px 20px ${plan.color}25` : "none",
                }}
              >
                {plan.popular && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full"
                    style={{
                      background: "linear-gradient(135deg, #00E676, #00BFA5)",
                      color: "#0A0E17",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                    }}
                  >
                    ⭐ الأكثر شعبية
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 justify-end mb-1">
                      {isCurrent && (
                        <span
                          className="px-2 py-0.5 rounded-full text-xs"
                          style={{
                            background: `${plan.color}20`,
                            border: `1px solid ${plan.color}40`,
                            color: plan.color,
                            fontFamily: "Cairo, sans-serif",
                            fontWeight: 700,
                          }}
                        >
                          ✓ خطتك الحالية
                        </span>
                      )}
                      <h5
                        style={{
                          color: isCurrent ? plan.color : "#fff",
                          fontFamily: "Cairo, sans-serif",
                          fontWeight: 700,
                        }}
                      >
                        {plan.icon} {plan.name}
                      </h5>
                    </div>
                    <ul className="mb-3">
                      {plan.features.map((f) => (
                        <li
                          key={f}
                          className="flex items-center gap-1.5 justify-end"
                          style={{
                            color: "#9CA3AF",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.78rem",
                            marginBottom: "0.2rem",
                          }}
                        >
                          <span>{f}</span>
                          <span
                            style={{ color: plan.color, fontSize: "0.7rem" }}
                          >
                            ✓
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between">
                      {!isCurrent && plan.id !== "free" ? (
                        <motion.button
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleUpgrade(plan.id)}
                          className="px-4 py-2 rounded-xl"
                          style={{
                            background: `linear-gradient(135deg, ${plan.color}, ${plan.color}bb)`,
                            color: plan.id === "monthly" ? "#0A0E17" : "#fff",
                            fontFamily: "Cairo, sans-serif",
                            fontWeight: 700,
                            fontSize: "0.85rem",
                            boxShadow: `0 4px 15px ${plan.color}35`,
                          }}
                        >
                          ترقية الآن ↑
                        </motion.button>
                      ) : isCurrent ? (
                        <span
                          style={{
                            color: plan.color,
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                          }}
                        >
                          مفعّل
                        </span>
                      ) : (
                        <div />
                      )}
                      <div className="text-right">
                        <span
                          style={{
                            color: plan.color,
                            fontWeight: 800,
                            fontFamily: "Cairo, sans-serif",
                            fontSize: plan.price === 0 ? "1rem" : "1.3rem",
                          }}
                        >
                          {plan.price === 0 ? "مجاني" : plan.price}
                        </span>
                        {plan.price > 0 && (
                          <span
                            style={{
                              color: "#6B7280",
                              fontFamily: "Cairo, sans-serif",
                              fontSize: "0.72rem",
                            }}
                          >
                            {" "}
                            {plan.unit}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl flex items-center justify-between"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <ChevronLeft size={18} color="#6B7280" />
        <div className="text-right">
          <p
            style={{
              color: "#9CA3AF",
              fontSize: "0.8rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            مستوى النشاط
          </p>
          <p
            style={{
              color: "#fff",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 600,
            }}
          >
            {activityLabels[userProfile.activityLevel]}
          </p>
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(0,230,118,0.1)" }}
        >
          <span style={{ fontSize: "1.3rem" }}>🏃</span>
        </div>
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(56,189,248,0.12)",
        }}
      >
        <h4
          style={{
            color: "#fff",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
            textAlign: "right",
            marginBottom: "0.75rem",
          }}
        >
          التكامل الصحي 💙
        </h4>
        <div className="flex flex-col gap-3">
          {[
            {
              key: "apple",
              label: "Apple Health",
              icon: "🍎",
              color: "#FF6B6B",
            },
            {
              key: "google",
              label: "Google Fit",
              icon: "🏃",
              color: "#00E676",
            },
          ].map((app) => (
            <div
              key={app.key}
              className="flex items-center justify-between p-3 rounded-xl"
              style={{
                background: "rgba(10,14,23,0.5)",
                border: `1px solid ${healthConnected[app.key] ? app.color + "40" : "rgba(255,255,255,0.06)"}`,
              }}
            >
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() =>
                  setHealthConnected((prev) => ({
                    ...prev,
                    [app.key]: !prev[app.key],
                  }))
                }
                className="px-3 py-1.5 rounded-lg"
                style={{
                  background: healthConnected[app.key]
                    ? `${app.color}20`
                    : "rgba(255,255,255,0.06)",
                  border: `1px solid ${healthConnected[app.key] ? app.color : "rgba(255,255,255,0.1)"}`,
                  color: healthConnected[app.key] ? app.color : "#6B7280",
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                }}
              >
                {healthConnected[app.key] ? "✓ مربوط" : "ربط"}
              </motion.button>
              <div className="text-right">
                <p
                  style={{
                    color: "#fff",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                  }}
                >
                  {app.icon} {app.label}
                </p>
                {healthConnected[app.key] && (
                  <div className="flex gap-3 mt-0.5 justify-end">
                    <span
                      style={{
                        color: "#9CA3AF",
                        fontFamily: "Cairo, sans-serif",
                        fontSize: "0.72rem",
                      }}
                    >
                      🔥 320 سعرة محروقة
                    </span>
                    <span
                      style={{
                        color: "#9CA3AF",
                        fontFamily: "Cairo, sans-serif",
                        fontSize: "0.72rem",
                      }}
                    >
                      👣 8,432 خطوة
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-5 mb-5">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setModal("medical")}
          className="w-full flex items-center gap-4 p-4 rounded-2xl"
          style={{
            background: "rgba(26,31,46,0.9)",
            border: "1px solid rgba(239,68,68,0.15)",
          }}
        >
          <ChevronLeft size={18} color="#6B7280" />
          <div className="flex-1 text-right">
            <p
              style={{
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 600,
              }}
            >
              تحاليلي 🩸
            </p>
            <p
              style={{
                color: "#6B7280",
                fontSize: "0.78rem",
                fontFamily: "Cairo, sans-serif",
              }}
            >
              أضف نتائج التحاليل للحصول على توصيات
            </p>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(239,68,68,0.1)" }}
          >
            <Droplets size={18} color="#EF4444" />
          </div>
        </motion.button>
      </div>

      <div className="mx-5 flex flex-col gap-3 mb-5">
        {menuItems.map((item, idx) => (
          <motion.button
            key={idx}
            whileTap={{ scale: 0.98 }}
            onClick={item.action}
            className="flex items-center gap-4 p-4 rounded-2xl"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <ChevronLeft size={18} color="#6B7280" />
            <div className="flex-1 text-right">
              <p
                style={{
                  color: "#fff",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 600,
                }}
              >
                {item.label}
              </p>
              {item.sub && (
                <p
                  style={{
                    color: "#6B7280",
                    fontSize: "0.78rem",
                    fontFamily: "Cairo, sans-serif",
                  }}
                >
                  {item.sub}
                </p>
              )}
            </div>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${item.color}15` }}
            >
              <item.icon size={18} color={item.color} />
            </div>
          </motion.button>
        ))}
      </div>

      <div className="mx-5 mb-5">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleLogout}
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
          style={{
            background: "rgba(255,107,107,0.1)",
            border: "1px solid rgba(255,107,107,0.25)",
            color: "#FF6B6B",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
          }}
        >
          <LogOut size={18} />
          <span>تسجيل الخروج</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {modal === "edit" && (
          <EditProfileModal onClose={() => setModal(null)} />
        )}
        {modal === "orders" && <OrdersModal onClose={() => setModal(null)} />}
        {modal === "allergies" && (
          <AllergiesModal onClose={() => setModal(null)} />
        )}
        {modal === "medical" && (
          <MedicalTestsModal onClose={() => setModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
