import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Check, Plus, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";

const activityOptions = [
  { id: "sedentary", label: "خامل", desc: "لا رياضة تقريباً", icon: "🛋️" },
  { id: "light", label: "خفيف", desc: "رياضة 1-3 أيام/أسبوع", icon: "🚶" },
  { id: "moderate", label: "معتدل", desc: "رياضة 3-5 أيام/أسبوع", icon: "🏃" },
  { id: "active", label: "نشيط", desc: "رياضة 6-7 أيام/أسبوع", icon: "⚡" },
  {
    id: "very_active",
    label: "نشيط جداً",
    desc: "رياضة مكثفة يومية",
    icon: "🔥",
  },
];

const allergyOptions = [
  { id: "lactose", label: "لاكتوز", icon: "🥛" },
  { id: "gluten", label: "جلوتين", icon: "🌾" },
  { id: "beans", label: "فول", icon: "🫘" },
  { id: "eggs", label: "بيض", icon: "🥚" },
  { id: "fish", label: "سمك", icon: "🐟" },
  { id: "nuts", label: "مكسرات", icon: "🥜" },
];

const chronicOptions = [
  { id: "diabetes", label: "سكري", icon: "🩺" },
  { id: "hypertension", label: "ضغط", icon: "❤️" },
  { id: "heart", label: "قلب", icon: "🫀" },
  { id: "cholesterol", label: "كوليسترول", icon: "🩸" },
  { id: "pregnancy", label: "حمل", icon: "🤰" },
  { id: "ibs", label: "قولون عصبي", icon: "🩹" },
  { id: "joints", label: "مفاصل", icon: "🦴" },
];

function calculateNeeds(profile) {
  const {
    age = 25,
    gender = "male",
    weight = 70,
    height = 170,
    activityLevel = "moderate",
    goal = "maintain",
  } = profile;
  let bmr =
    gender === "male"
      ? 88.36 + 13.4 * weight + 4.8 * height - 5.7 * age
      : 447.6 + 9.2 * weight + 3.1 * height - 4.3 * age;

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };
  let tdee = bmr * (activityMultipliers[activityLevel] || 1.55);
  if (goal === "fat_loss") tdee -= 500;
  else if (goal === "muscle_gain") tdee += 300;

  const calories = Math.round(tdee);
  const protein = Math.round(weight * (goal === "muscle_gain" ? 2.2 : 1.8));
  const fats = Math.round((calories * 0.25) / 9);
  const carbs = Math.round((calories - protein * 4 - fats * 9) / 4);
  return { calories, protein, carbs, fats };
}

export default function OnboardingPage() {
  const { setCurrentPage, setOnboardingComplete, setUserProfile, userProfile } =
    useApp();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const totalSteps = 6;

  const [age, setAge] = useState("25");
  const [gender, setGender] = useState("male");
  const [weight, setWeight] = useState("75");
  const [height, setHeight] = useState("175");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [goal, setGoal] = useState("fat_loss");
  const [allergies, setAllergies] = useState([]);
  const [customAllergy, setCustomAllergy] = useState("");
  const [customAllergyInput, setCustomAllergyInput] = useState("");
  const [chronicDiseases, setChronicDiseases] = useState([]);
  const [customDisease, setCustomDisease] = useState("");
  const [customDiseaseInput, setCustomDiseaseInput] = useState("");
  const [favoriteFoods, setFavoriteFoods] = useState("");

  const goNext = () => {
    if (step < totalSteps) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      finishOnboarding();
    }
  };
  const goBack = () => {
    if (step > 1) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const toggleAllergy = (id) =>
    setAllergies((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );

  const toggleChronic = (id) =>
    setChronicDiseases((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    );

  const addCustomAllergy = () => {
    const val = customAllergyInput.trim();
    if (val) {
      setCustomAllergy((prev) => (prev ? prev + "، " + val : val));
      setCustomAllergyInput("");
    }
  };

  const addCustomDisease = () => {
    const val = customDiseaseInput.trim();
    if (val) {
      setCustomDisease((prev) => (prev ? prev + "، " + val : val));
      setCustomDiseaseInput("");
    }
  };

  const finishOnboarding = async () => {
    const partialProfile = {
      age: parseInt(age),
      gender,
      weight: parseFloat(weight),
      height: parseFloat(height),
      activityLevel,
      goal,
      allergies,
      customAllergy,
      chronicDiseases,
      favoriteFoods,
    };
    const needs = calculateNeeds(partialProfile);
    const updatedProfile = { ...userProfile, ...partialProfile, ...needs };
    setUserProfile(updatedProfile);
    setOnboardingComplete(true);
    setCurrentPage("dashboard");

    if (!user?.id) return;

    const chronicDiseasesText = [
      ...chronicDiseases,
      ...customDisease.split("، ").filter(Boolean),
    ]
      .filter(Boolean)
      .join("، ");

    await supabase.from("profiles").upsert(
      {
        id: user.id,
        full_name: userProfile.name || "",
        email: userProfile.email || "",
        age: parseInt(age),
        gender,
        weight: parseFloat(weight),
        height: parseFloat(height),
        activity_level: activityLevel,
        goal,
        daily_calories: needs.calories,
        daily_protein: needs.protein,
        daily_carbs: needs.carbs,
        daily_fats: needs.fats,
        allergies,
        custom_allergy: customAllergy,
        chronic_diseases: chronicDiseasesText,
        favorite_foods: favoriteFoods,
        onboarding_completed: true,
      },
      { onConflict: "id" },
    );

    if (allergies.length) {
      const { error: allergiesError } = await supabase
        .from("user_allergies")
        .delete()
        .eq("user_id", user.id);
      if (!allergiesError) {
        await supabase
          .from("user_allergies")
          .insert(allergies.map((allergy) => ({ user_id: user.id, allergy })));
      }
    }
  };

  const variants = {
    enter: (d) => ({ x: d > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d) => ({ x: d > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <div
      className="min-h-screen flex flex-col px-0"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-6 pt-12 pb-4">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={goBack}
            disabled={step === 1}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              background: step === 1 ? "transparent" : "rgba(26,31,46,0.8)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <ChevronRight
              size={20}
              color={step === 1 ? "transparent" : "#9CA3AF"}
            />
          </button>
          <span style={{ color: "#9CA3AF", fontSize: "0.85rem" }}>
            الخطوة {step} من {totalSteps}
          </span>
          <div className="w-10" />
        </div>
        <div
          className="h-1.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #00E676, #00BFA5)" }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative px-6">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="absolute inset-x-6"
          >
            {step === 1 && (
              <div className="pt-4">
                <h2
                  style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 700 }}
                >
                  مرحباً! أخبرنا عنك 👋
                </h2>
                <p style={{ color: "#6B7280", marginBottom: "1.5rem" }}>
                  لنحسب احتياجاتك الغذائية بدقة
                </p>
                <div className="mb-5">
                  <label style={{ color: "#9CA3AF", fontSize: "0.85rem" }}>
                    الجنس
                  </label>
                  <div className="flex gap-3 mt-2">
                    {[
                      { id: "male", label: "ذكر", icon: "👨" },
                      { id: "female", label: "أنثى", icon: "👩" },
                    ].map((g) => (
                      <button
                        key={g.id}
                        onClick={() => setGender(g.id)}
                        className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
                        style={{
                          background:
                            gender === g.id
                              ? "rgba(0,230,118,0.15)"
                              : "rgba(26,31,46,0.8)",
                          border: `2px solid ${gender === g.id ? "#00E676" : "rgba(255,255,255,0.08)"}`,
                          color: gender === g.id ? "#00E676" : "#9CA3AF",
                          fontFamily: "Cairo, sans-serif",
                          fontWeight: 600,
                        }}
                      >
                        <span>{g.icon}</span> {g.label}
                      </button>
                    ))}
                  </div>
                </div>
                {[
                  { label: "العمر", unit: "سنة", value: age, setter: setAge },
                  {
                    label: "الوزن",
                    unit: "كجم",
                    value: weight,
                    setter: setWeight,
                  },
                  {
                    label: "الطول",
                    unit: "سم",
                    value: height,
                    setter: setHeight,
                  },
                ].map((field) => (
                  <div key={field.label} className="mb-4">
                    <label style={{ color: "#9CA3AF", fontSize: "0.85rem" }}>
                      {field.label}
                    </label>
                    <div className="relative mt-1">
                      <input
                        type="number"
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        className="w-full py-3.5 pr-4 pl-16 rounded-xl outline-none"
                        style={{
                          background: "rgba(26,31,46,0.8)",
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
                        {field.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="pt-4">
                <h2
                  style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 700 }}
                >
                  مستوى نشاطك 💪
                </h2>
                <p style={{ color: "#6B7280", marginBottom: "1.5rem" }}>
                  كم مرة تمارس الرياضة في الأسبوع؟
                </p>
                <div className="flex flex-col gap-3">
                  {activityOptions.map((opt) => (
                    <motion.button
                      key={opt.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActivityLevel(opt.id)}
                      className="flex items-center gap-4 p-4 rounded-2xl transition-all"
                      style={{
                        background:
                          activityLevel === opt.id
                            ? "rgba(0,230,118,0.12)"
                            : "rgba(26,31,46,0.8)",
                        border: `2px solid ${activityLevel === opt.id ? "#00E676" : "rgba(255,255,255,0.08)"}`,
                      }}
                    >
                      <span style={{ fontSize: "1.8rem" }}>{opt.icon}</span>
                      <div className="flex-1 text-right">
                        <div
                          style={{
                            color:
                              activityLevel === opt.id ? "#00E676" : "#fff",
                            fontWeight: 700,
                            fontFamily: "Cairo, sans-serif",
                          }}
                        >
                          {opt.label}
                        </div>
                        <div
                          style={{
                            color: "#6B7280",
                            fontSize: "0.8rem",
                            fontFamily: "Cairo, sans-serif",
                          }}
                        >
                          {opt.desc}
                        </div>
                      </div>
                      {activityLevel === opt.id && (
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center"
                          style={{ background: "#00E676" }}
                        >
                          <Check size={14} color="#0A0E17" />
                        </div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="pt-4">
                <h2
                  style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 700 }}
                >
                  ما هو هدفك؟ 🎯
                </h2>
                <p style={{ color: "#6B7280", marginBottom: "1.5rem" }}>
                  اختر هدفك الغذائي الأساسي
                </p>
                <div className="flex flex-col gap-4">
                  {[
                    {
                      id: "fat_loss",
                      label: "خسارة الدهون",
                      desc: "احرق الدهون وتمتع بجسم رشيق",
                      icon: "🔥",
                      color: "#FF6B6B",
                    },
                    {
                      id: "muscle_gain",
                      label: "زيادة العضلات",
                      desc: "ابنِ عضلات قوية ومتناسقة",
                      icon: "🦾",
                      color: "#6C63FF",
                    },
                    {
                      id: "maintain",
                      label: "ثبات الوزن",
                      desc: "حافظ على وزنك المثالي",
                      icon: "⚖️",
                      color: "#FFD93D",
                    },
                  ].map((g) => (
                    <motion.button
                      key={g.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setGoal(g.id)}
                      className="p-5 rounded-2xl text-right"
                      style={{
                        background:
                          goal === g.id ? `${g.color}25` : "rgba(26,31,46,0.8)",
                        border: `2px solid ${goal === g.id ? g.color : "rgba(255,255,255,0.08)"}`,
                        boxShadow:
                          goal === g.id ? `0 4px 20px ${g.color}30` : "none",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span style={{ fontSize: "2.5rem" }}>{g.icon}</span>
                        <div className="flex-1">
                          <div
                            style={{
                              color: goal === g.id ? g.color : "#fff",
                              fontWeight: 700,
                              fontSize: "1.1rem",
                              fontFamily: "Cairo, sans-serif",
                            }}
                          >
                            {g.label}
                          </div>
                          <div
                            style={{
                              color: "#6B7280",
                              fontSize: "0.85rem",
                              fontFamily: "Cairo, sans-serif",
                            }}
                          >
                            {g.desc}
                          </div>
                        </div>
                        {goal === g.id && (
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                            style={{ background: g.color }}
                          >
                            <Check size={16} color="#fff" />
                          </div>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="pt-4">
                <h2
                  style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 700 }}
                >
                  الحساسيات الغذائية 🚫
                </h2>
                <p style={{ color: "#6B7280", marginBottom: "1.5rem" }}>
                  حدد ما لا يناسبك (اختياري)
                </p>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {allergyOptions.map((a) => (
                    <motion.button
                      key={a.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => toggleAllergy(a.id)}
                      className="p-4 rounded-2xl flex items-center gap-3"
                      style={{
                        background: allergies.includes(a.id)
                          ? "rgba(255,107,107,0.15)"
                          : "rgba(26,31,46,0.8)",
                        border: `2px solid ${allergies.includes(a.id) ? "#FF6B6B" : "rgba(255,255,255,0.08)"}`,
                      }}
                    >
                      <span style={{ fontSize: "1.5rem" }}>{a.icon}</span>
                      <span
                        style={{
                          color: allergies.includes(a.id) ? "#FF6B6B" : "#fff",
                          fontFamily: "Cairo, sans-serif",
                          fontWeight: 600,
                        }}
                      >
                        {a.label}
                      </span>
                      {allergies.includes(a.id) && (
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center mr-auto"
                          style={{ background: "#FF6B6B" }}
                        >
                          <Check size={12} color="#fff" />
                        </div>
                      )}
                    </motion.button>
                  ))}
                </div>
                <div>
                  <label
                    style={{
                      color: "#9CA3AF",
                      fontSize: "0.85rem",
                      display: "block",
                      marginBottom: "0.5rem",
                      textAlign: "right",
                    }}
                  >
                    أضف حساسية أخرى
                  </label>
                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={addCustomAllergy}
                      className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "rgba(0,230,118,0.15)",
                        border: "1px solid rgba(0,230,118,0.3)",
                      }}
                    >
                      <Plus size={18} color="#00E676" />
                    </motion.button>
                    <input
                      type="text"
                      placeholder="مثال: فراولة، مانجو..."
                      value={customAllergyInput}
                      onChange={(e) => setCustomAllergyInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addCustomAllergy()}
                      className="flex-1 py-3 px-4 rounded-xl outline-none"
                      style={{
                        background: "rgba(26,31,46,0.8)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#fff",
                        fontFamily: "Cairo, sans-serif",
                        direction: "rtl",
                      }}
                    />
                  </div>
                  {customAllergy && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {customAllergy.split("، ").map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1 rounded-full flex items-center gap-1"
                          style={{
                            background: "rgba(255,107,107,0.12)",
                            border: "1px solid rgba(255,107,107,0.3)",
                            color: "#FF6B6B",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.82rem",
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
              </div>
            )}

            {step === 5 && (
              <div className="pt-4">
                <h2
                  style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 700 }}
                >
                  الأمراض المزمنة 🏥
                </h2>
                <p style={{ color: "#6B7280", marginBottom: "1.5rem" }}>
                  لنخصص لك خطة غذائية آمنة (اختياري)
                </p>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {chronicOptions.map((opt) => (
                    <motion.button
                      key={opt.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => toggleChronic(opt.id)}
                      className="p-4 rounded-2xl flex items-center gap-3"
                      style={{
                        background: chronicDiseases.includes(opt.id)
                          ? "rgba(108,99,255,0.15)"
                          : "rgba(26,31,46,0.8)",
                        border: `2px solid ${chronicDiseases.includes(opt.id) ? "#6C63FF" : "rgba(255,255,255,0.08)"}`,
                      }}
                    >
                      <span style={{ fontSize: "1.5rem" }}>{opt.icon}</span>
                      <span
                        style={{
                          color: chronicDiseases.includes(opt.id)
                            ? "#6C63FF"
                            : "#fff",
                          fontFamily: "Cairo, sans-serif",
                          fontWeight: 600,
                        }}
                      >
                        {opt.label}
                      </span>
                      {chronicDiseases.includes(opt.id) && (
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center mr-auto"
                          style={{ background: "#6C63FF" }}
                        >
                          <Check size={12} color="#fff" />
                        </div>
                      )}
                    </motion.button>
                  ))}
                </div>
                <div>
                  <label
                    style={{
                      color: "#9CA3AF",
                      fontSize: "0.85rem",
                      display: "block",
                      marginBottom: "0.5rem",
                      textAlign: "right",
                    }}
                  >
                    أضف مرض آخر
                  </label>
                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={addCustomDisease}
                      className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "rgba(108,99,255,0.15)",
                        border: "1px solid rgba(108,99,255,0.3)",
                      }}
                    >
                      <Plus size={18} color="#6C63FF" />
                    </motion.button>
                    <input
                      type="text"
                      placeholder="اكتب اسم المرض..."
                      value={customDiseaseInput}
                      onChange={(e) => setCustomDiseaseInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addCustomDisease()}
                      className="flex-1 py-3 px-4 rounded-xl outline-none"
                      style={{
                        background: "rgba(26,31,46,0.8)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#fff",
                        fontFamily: "Cairo, sans-serif",
                        direction: "rtl",
                      }}
                    />
                  </div>
                  {customDisease && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {customDisease.split("، ").map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1 rounded-full"
                          style={{
                            background: "rgba(108,99,255,0.12)",
                            border: "1px solid rgba(108,99,255,0.3)",
                            color: "#6C63FF",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.82rem",
                          }}
                        >
                          🏥 {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="pt-4">
                <h2
                  style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 700 }}
                >
                  أكلاتك المفضلة 😋
                </h2>
                <p style={{ color: "#6B7280", marginBottom: "1.5rem" }}>
                  أخبرنا بما تحب لنقترح وجبات تناسبك (اختياري)
                </p>
                <textarea
                  value={favoriteFoods}
                  onChange={(e) => setFavoriteFoods(e.target.value)}
                  placeholder="مثال: أحب الدجاج، الأرز، الخضروات المشوية، أكره البروكلي..."
                  rows={5}
                  className="w-full p-4 rounded-2xl outline-none resize-none"
                  style={{
                    background: "rgba(26,31,46,0.8)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#fff",
                    fontFamily: "Cairo, sans-serif",
                    direction: "rtl",
                    lineHeight: 1.8,
                  }}
                />
                <div
                  className="mt-5 p-4 rounded-2xl"
                  style={{
                    background: "rgba(0,230,118,0.08)",
                    border: "1px solid rgba(0,230,118,0.2)",
                  }}
                >
                  <h3
                    style={{
                      color: "#00E676",
                      fontFamily: "Cairo, sans-serif",
                      fontWeight: 700,
                      marginBottom: "0.5rem",
                    }}
                  >
                    🤖 سيقوم الذكاء الاصطناعي بـ:
                  </h3>
                  <ul
                    style={{
                      color: "#9CA3AF",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.9rem",
                      lineHeight: 2,
                    }}
                  >
                    <li>✅ حساب سعراتك الحرارية اليومية</li>
                    <li>✅ تصميم خطة وجبات مخصصة لك</li>
                    <li>✅ اقتراح وجبات تناسب تفضيلاتك</li>
                    <li>✅ تتبع تقدمك نحو هدفك</li>
                  </ul>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="px-6 pb-10 pt-6">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={goNext}
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
          style={{
            background: "linear-gradient(135deg, #00E676, #00BFA5)",
            color: "#0A0E17",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 800,
            fontSize: "1.05rem",
            boxShadow: "0 8px 25px rgba(0,230,118,0.35)",
          }}
        >
          {step < totalSteps ? (
            <>
              <span>التالي</span>
              <ChevronLeft size={18} />
            </>
          ) : (
            <span>احسب احتياجاتي 🚀</span>
          )}
        </motion.button>
      </div>
    </div>
  );
}
