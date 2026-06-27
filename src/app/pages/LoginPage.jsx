import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Leaf, User, Globe } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";

export default function LoginPage() {
  const {
    setIsLoggedIn,
    setCurrentPage,
    setOnboardingComplete,
    setUserProfile,
    userProfile,
  } = useApp();
  const { signIn, signInWithGoogle, signUp } = useAuth();

  const [activeTab, setActiveTab] = useState("login");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});

  function validateLogin() {
    const e = {};
    if (!loginEmail || !loginEmail.includes("@"))
      e.loginEmail = "أدخل بريد إلكتروني صحيح";
    if (!loginPassword) e.loginPassword = "كلمة المرور مطلوبة";
    return e;
  }

  function validateRegister() {
    const e = {};
    if (!name || name.trim().length < 2)
      e.name = "الاسم مطلوب (حرفان على الأقل)";
    if (!email || !email.includes("@")) e.email = "أدخل بريد إلكتروني صحيح";
    if (!password || password.length < 8)
      e.password = "كلمة المرور 8 أحرف على الأقل";
    if (!confirmPassword) e.confirmPassword = "تأكيد كلمة المرور مطلوب";
    else if (password !== confirmPassword)
      e.confirmPassword = "كلمتا المرور غير متطابقتين";
    return e;
  }

  async function handleLogin() {
    const e = validateLogin();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setErrors({});
    setLoading(true);
    const normalizedEmail = loginEmail.trim();
    const { data, error } = await signIn(normalizedEmail, loginPassword);
    if (error) {
      setErrors({
        loginEmail: error.message || "الإيميل أو كلمة المرور خطأ",
      });
      setLoading(false);
      return;
    }

    const userId = data?.user?.id || data?.session?.user?.id;
    if (!userId) {
      setErrors({ loginEmail: "حدث خطأ أثناء تسجيل الدخول" });
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (profile) {
      setUserProfile({
        ...userProfile,
        name: profile.full_name || userProfile.name,
        email: profile.email || userProfile.email,
        phone: profile.phone || userProfile.phone,
        age: profile.age || userProfile.age,
        weight: profile.weight || userProfile.weight,
        height: profile.height || userProfile.height,
        activityLevel: profile.activity_level || userProfile.activityLevel,
        goal: profile.goal || userProfile.goal,
        calories: profile.daily_calories || userProfile.calories,
        protein: profile.daily_protein || userProfile.protein,
        carbs: profile.daily_carbs || userProfile.carbs,
        fats: profile.daily_fats || userProfile.fats,
        allergies: profile.allergies || userProfile.allergies,
        customAllergy: profile.custom_allergy || userProfile.customAllergy,
        chronicDiseases: profile.chronic_diseases
          ? profile.chronic_diseases.split("، ").filter(Boolean)
          : userProfile.chronicDiseases,
        favoriteFoods: profile.favorite_foods || userProfile.favoriteFoods,
        onboardingCompleted:
          profile.onboarding_completed ?? userProfile.onboardingCompleted,
      });
    }

    setIsLoggedIn(true);
    setOnboardingComplete(false);
    setCurrentPage("onboarding");
    setLoading(false);
  }

  async function handleRegister() {
    const e = validateRegister();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setErrors({});
    setLoading(true);
    const normalizedEmail = email.trim();
    const normalizedName = name.trim();

    const finishLogin = async (authData) => {
      const userId = authData?.user?.id || authData?.session?.user?.id;
      if (!userId) return false;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (profile) {
        setUserProfile({
          ...userProfile,
          name: profile.full_name || userProfile.name,
          email: profile.email || userProfile.email,
          phone: profile.phone || userProfile.phone,
          age: profile.age || userProfile.age,
          weight: profile.weight || userProfile.weight,
          height: profile.height || userProfile.height,
          activityLevel: profile.activity_level || userProfile.activityLevel,
          goal: profile.goal || userProfile.goal,
          calories: profile.daily_calories || userProfile.calories,
          protein: profile.daily_protein || userProfile.protein,
          carbs: profile.daily_carbs || userProfile.carbs,
          fats: profile.daily_fats || userProfile.fats,
          allergies: profile.allergies || userProfile.allergies,
          customAllergy: profile.custom_allergy || userProfile.customAllergy,
          chronicDiseases: profile.chronic_diseases
            ? profile.chronic_diseases.split("، ").filter(Boolean)
            : userProfile.chronicDiseases,
          favoriteFoods: profile.favorite_foods || userProfile.favoriteFoods,
          onboardingCompleted:
            profile.onboarding_completed ?? userProfile.onboardingCompleted,
        });
      }

      setIsLoggedIn(true);
      setOnboardingComplete(false);
      setCurrentPage("onboarding");
      return true;
    };

    const { data, error } = await signUp(
      normalizedEmail,
      password,
      normalizedName,
    );
    if (error) {
      let message = error.message;
      const lowerMessage = message?.toLowerCase() || "";
      const shouldTryLogin =
        lowerMessage.includes("already registered") ||
        lowerMessage.includes("already exists") ||
        lowerMessage.includes("email already") ||
        lowerMessage.includes("user already") ||
        lowerMessage.includes("duplicate") ||
        lowerMessage.includes("used") ||
        lowerMessage.includes("exists");

      if (shouldTryLogin) {
        const { data: loginData, error: loginError } = await signIn(
          normalizedEmail,
          password,
        );
        if (!loginError && (await finishLogin(loginData))) {
          setLoading(false);
          return;
        }
        message =
          "هذا البريد الإلكتروني مستخدم بالفعل. الرجاء استخدام تسجيل الدخول أو استعادة كلمة المرور إذا نسيتها.";
      }

      setErrors({ email: message });
      setLoading(false);
      return;
    }

    let authData = data;
    if (!authData?.session && authData?.user) {
      const { data: loginData, error: loginError } = await signIn(
        normalizedEmail,
        password,
      );
      if (!loginError) {
        authData = loginData;
      }
    }

    const userId = authData?.user?.id || authData?.session?.user?.id;
    if (userId) {
      await supabase.from("profiles").upsert(
        {
          id: userId,
          full_name: normalizedName,
          email: normalizedEmail,
          phone: "",
          onboarding_completed: false,
        },
        { onConflict: "id" },
      );
    }

    if (await finishLogin(authData)) {
      setLoading(false);
      return;
    }

    setUserProfile({
      ...userProfile,
      name: normalizedName,
      email: normalizedEmail,
    });
    setIsLoggedIn(true);
    setOnboardingComplete(false);
    setCurrentPage("onboarding");
    setLoading(false);
  }

  async function handleGoogleSignIn() {
    setErrors({});
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setErrors({
        email: error.message || "حدث خطأ أثناء تسجيل الدخول عبر Google",
      });
      setLoading(false);
    }
  }

  function ErrorMsg({ field }) {
    if (!errors[field]) return null;
    return (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#FF6B6B] text-xs mt-1 text-right"
      >
        {errors[field]}
      </motion.p>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden bg-[#0A0E17]"
      style={{ fontFamily: "Cairo, sans-serif" }}
    >
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-10"
        style={{
          background: "radial-gradient(circle, #00E676, transparent)",
          top: "-100px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center mb-8"
      >
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
          style={{
            background: "linear-gradient(135deg, #00E676, #00BFA5)",
            boxShadow: "0 0 30px rgba(0,230,118,0.4)",
          }}
        >
          <Leaf size={36} color="#0A0E17" strokeWidth={2.5} />
        </div>
        <h1 className="text-[#00E676] text-4xl font-extrabold">NUTRIVA</h1>
        <p className="text-gray-500 mt-1">خطط وجباتك الصحية بذكاء</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm rounded-3xl p-6 bg-[#1A1F2E]/90 backdrop-blur-xl border border-[#00E676]/20"
      >
        <div className="flex bg-[#0A0E17] rounded-2xl p-1 mb-6">
          <button
            onClick={() => {
              setActiveTab("login");
              setErrors({});
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold transition ${activeTab === "login" ? "bg-[#00E676] text-black" : "text-gray-500"}`}
          >
            تسجيل دخول
          </button>
          <button
            onClick={() => {
              setActiveTab("register");
              setErrors({});
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold transition ${activeTab === "register" ? "bg-[#00E676] text-black" : "text-gray-500"}`}
          >
            حساب جديد
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {activeTab === "register" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="relative mb-3">
                  <User
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                    color={errors.name ? "#FF6B6B" : "#6B7280"}
                  />
                  <input
                    type="text"
                    placeholder="الاسم الكامل"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full py-3.5 pr-12 pl-4 rounded-xl bg-[#0A0E17] text-white border outline-none"
                    style={{
                      borderColor: errors.name
                        ? "#FF6B6B"
                        : "rgba(255,255,255,0.08)",
                    }}
                  />
                </div>
                <ErrorMsg field="name" />
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <div className="relative">
              <Mail
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                color={
                  (activeTab === "login" ? errors.loginEmail : errors.email)
                    ? "#FF6B6B"
                    : "#6B7280"
                }
              />
              <input
                type="email"
                placeholder="البريد الإلكتروني"
                value={activeTab === "login" ? loginEmail : email}
                onChange={(e) =>
                  activeTab === "login"
                    ? setLoginEmail(e.target.value)
                    : setEmail(e.target.value)
                }
                className="w-full py-3.5 pr-12 pl-4 rounded-xl bg-[#0A0E17] text-white border outline-none"
                style={{
                  borderColor: (
                    activeTab === "login" ? errors.loginEmail : errors.email
                  )
                    ? "#FF6B6B"
                    : "rgba(255,255,255,0.08)",
                }}
              />
            </div>
            <ErrorMsg field={activeTab === "login" ? "loginEmail" : "email"} />
          </div>

          <div>
            <div className="relative">
              <Lock
                size={18}
                className="absolute right-4 top-1/2 -translate-y-1/2"
                color={
                  (
                    activeTab === "login"
                      ? errors.loginPassword
                      : errors.password
                  )
                    ? "#FF6B6B"
                    : "#6B7280"
                }
              />
              <input
                type={showPass ? "text" : "password"}
                placeholder="كلمة المرور"
                value={activeTab === "login" ? loginPassword : password}
                onChange={(e) =>
                  activeTab === "login"
                    ? setLoginPassword(e.target.value)
                    : setPassword(e.target.value)
                }
                className="w-full py-3.5 pr-12 pl-12 rounded-xl bg-[#0A0E17] text-white border outline-none"
                style={{
                  borderColor: (
                    activeTab === "login"
                      ? errors.loginPassword
                      : errors.password
                  )
                    ? "#FF6B6B"
                    : "rgba(255,255,255,0.08)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute left-4 top-1/2 -translate-y-1/2"
              >
                {showPass ? (
                  <EyeOff size={18} color="#6B7280" />
                ) : (
                  <Eye size={18} color="#6B7280" />
                )}
              </button>
            </div>
            <ErrorMsg
              field={activeTab === "login" ? "loginPassword" : "password"}
            />
          </div>

          <AnimatePresence>
            {activeTab === "register" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                    color={errors.confirmPassword ? "#FF6B6B" : "#6B7280"}
                  />
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="تأكيد كلمة المرور"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full py-3.5 pr-12 pl-12 rounded-xl bg-[#0A0E17] text-white border outline-none"
                    style={{
                      borderColor: errors.confirmPassword
                        ? "#FF6B6B"
                        : "rgba(255,255,255,0.08)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute left-4 top-1/2 -translate-y-1/2"
                  >
                    {showConfirm ? (
                      <EyeOff size={18} color="#6B7280" />
                    ) : (
                      <Eye size={18} color="#6B7280" />
                    )}
                  </button>
                </div>
                <ErrorMsg field="confirmPassword" />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={activeTab === "login" ? handleLogin : handleRegister}
            disabled={loading}
            className="w-full py-4 rounded-2xl mt-1 font-extrabold text-lg bg-gradient-to-r from-[#00E676] to-[#00BFA5] text-black shadow-lg shadow-[#00E676]/25"
          >
            {loading
              ? "جاري..."
              : activeTab === "login"
                ? "دخول →"
                : "إنشاء الحساب →"}
          </motion.button>

          <div className="flex items-center gap-3 mt-4 mb-2">
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-gray-400 text-xs">أو</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-4 rounded-2xl mt-1 font-bold text-sm bg-[#111826] text-white border border-white/10 shadow-lg shadow-black/10"
          >
            <div className="flex items-center justify-center gap-2">
              <Globe size={18} />
              متابعة عبر Google
            </div>
          </motion.button>
        </div>
      </motion.div>

      <p className="mt-6 text-gray-500 text-sm">
        بتسجيلك أنت توافق على{" "}
        <span className="text-[#00E676]">شروط الاستخدام</span>
      </p>
    </div>
  );
}
