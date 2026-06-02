import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  RefreshCw,
  CheckCircle2,
  Circle,
  Star,
  Clock,
  ChevronLeft,
  X,
  Check,
  RefreshCcw,
  Camera,
  ScanLine,
  Scan,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";
import { generateMealPlan } from "../../api/aiAgent";

const allergyIngredientMap = {
  lactose: ["حليب", "جبن", "لبن", "زبادي", "قريش"],
  gluten: ["خبز", "مكرونة", "دقيق", "توست"],
  beans: ["فول", "حمص", "عدس", "فاصوليا"],
  eggs: ["بيض", "بيضات", "بيضتين", "بيضة"],
  fish: ["سالمون", "تونة", "سمك"],
  nuts: ["مكسرات", "لوز", "فول سوداني", "جوز", "كاجو"],
};

function mealContainsAllergen(ingredients, allergies, customAllergy) {
  const ingredText = ingredients.join(" ");
  for (const aid of allergies) {
    const kws = allergyIngredientMap[aid] || [];
    if (kws.some((kw) => ingredText.includes(kw))) return true;
  }
  if (customAllergy) {
    const customs = customAllergy.split(/[،,\s]+/).filter(Boolean);
    if (customs.some((c) => ingredText.includes(c))) return true;
  }
  return false;
}

function mealIsFavorite(mealName, ingredients, favoriteFoods) {
  if (!favoriteFoods.trim()) return false;
  const words = favoriteFoods.split(/[،,\s]+/).filter((w) => w.length > 1);
  const text = mealName + " " + ingredients.join(" ");
  return words.some((w) => text.includes(w));
}

const IMGS = {
  b: "https://images.unsplash.com/photo-1584079822534-ded0800c615a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  l: "https://images.unsplash.com/photo-1778449588437-97bd47f88276?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  d: "https://images.unsplash.com/photo-1588428894220-ae6af96e8c2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  s1: "https://images.unsplash.com/photo-1674316037121-5210009059f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  s2: "https://images.unsplash.com/photo-1701428178884-bc82b7037f6f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  a1: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  a2: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  a3: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
  a4: "https://images.unsplash.com/photo-1632748441719-b62b3d01c48a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
};

const originalMeals = [
  {
    id: 0,
    type: "فطور",
    time: "7:00 ص",
    emoji: "🌅",
    name: "بيض مسلوق مع أفوكادو وتوست",
    calories: 420,
    protein: 28,
    carbs: 35,
    fats: 18,
    image: IMGS.b,
    rating: 4.5,
    prepTime: 15,
    ingredients: ["3 بيضات", "نصف أفوكادو", "شريحتا خبز أسمر", "طماطم كرزية"],
  },
  {
    id: 1,
    type: "غداء",
    time: "1:00 م",
    emoji: "☀️",
    name: "صدر دجاج مشوي مع سلطة خضراء",
    calories: 580,
    protein: 52,
    carbs: 28,
    fats: 14,
    image: IMGS.l,
    rating: 4.8,
    prepTime: 25,
    ingredients: ["200جم صدر دجاج", "خس", "طماطم", "خيار", "زيت زيتون"],
  },
  {
    id: 2,
    type: "سناك 1",
    time: "4:00 م",
    emoji: "🌿",
    name: "مكسرات مشكلة وتفاحة",
    calories: 220,
    protein: 8,
    carbs: 25,
    fats: 12,
    image: IMGS.s1,
    rating: 4.2,
    prepTime: 0,
    ingredients: ["30جم مكسرات مشكلة", "تفاحة متوسطة"],
  },
  {
    id: 3,
    type: "عشاء",
    time: "7:30 م",
    emoji: "🌙",
    name: "سمك سالمون مشوي مع خضروات",
    calories: 490,
    protein: 45,
    carbs: 22,
    fats: 20,
    image: IMGS.d,
    rating: 4.9,
    prepTime: 30,
    ingredients: ["200جم سالمون", "كوسا مشوية", "جزر", "بروكلي", "ليمون"],
  },
  {
    id: 4,
    type: "سناك 2",
    time: "10:00 م",
    emoji: "⭐",
    name: "بروتين شيك بالموز والفول السوداني",
    calories: 310,
    protein: 30,
    carbs: 28,
    fats: 8,
    image: IMGS.s2,
    rating: 4.6,
    prepTime: 5,
    ingredients: ["1 سكوب بروتين", "موزة", "1 م.ك زبدة فول سوداني", "حليب لوز"],
  },
];

const alternativePool = {
  0: [
    {
      id: 0,
      type: "فطور",
      time: "7:00 ص",
      emoji: "🌅",
      name: "شوفان بالفواكه والعسل",
      calories: 360,
      protein: 12,
      carbs: 58,
      fats: 8,
      image: IMGS.a1,
      rating: 4.4,
      prepTime: 8,
      ingredients: ["50جم شوفان", "موزة", "تفاحة", "عسل", "قرفة"],
    },
    {
      id: 0,
      type: "فطور",
      time: "7:00 ص",
      emoji: "🌅",
      name: "شوفان بالحليب والمكسرات",
      calories: 390,
      protein: 14,
      carbs: 55,
      fats: 12,
      image: IMGS.a2,
      rating: 4.3,
      prepTime: 10,
      ingredients: ["50جم شوفان", "كوب حليب", "مكسرات", "عسل"],
    },
    {
      id: 0,
      type: "فطور",
      time: "7:00 ص",
      emoji: "🌅",
      name: "زبادي يوناني مع توت",
      calories: 280,
      protein: 18,
      carbs: 28,
      fats: 6,
      image: IMGS.a3,
      rating: 4.5,
      prepTime: 2,
      ingredients: ["200جم زبادي يوناني", "توت مشكل", "عسل"],
    },
    {
      id: 0,
      type: "فطور",
      time: "7:00 ص",
      emoji: "🌅",
      name: "توست الأفوكادو بالليمون",
      calories: 340,
      protein: 8,
      carbs: 38,
      fats: 18,
      image: IMGS.a4,
      rating: 4.2,
      prepTime: 7,
      ingredients: ["شريحتا توست", "أفوكادو", "ليمون", "ملح وفلفل"],
    },
    {
      id: 0,
      type: "فطور",
      time: "7:00 ص",
      emoji: "🌅",
      name: "سموثي بروتين الفراولة",
      calories: 310,
      protein: 25,
      carbs: 32,
      fats: 6,
      image: IMGS.a1,
      rating: 4.6,
      prepTime: 5,
      ingredients: ["فراولة", "حليب لوز", "بروتين", "عسل"],
    },
  ],
  1: [
    {
      id: 1,
      type: "غداء",
      time: "1:00 م",
      emoji: "☀️",
      name: "أرز بني مع تونة وخضروات",
      calories: 520,
      protein: 42,
      carbs: 55,
      fats: 10,
      image: IMGS.a2,
      rating: 4.5,
      prepTime: 20,
      ingredients: ["150جم أرز بني", "علبة تونة", "خيار", "طماطم", "ليمون"],
    },
    {
      id: 1,
      type: "غداء",
      time: "1:00 م",
      emoji: "☀️",
      name: "سلطة كينوا بالدجاج والأفوكادو",
      calories: 545,
      protein: 48,
      carbs: 40,
      fats: 16,
      image: IMGS.a3,
      rating: 4.7,
      prepTime: 22,
      ingredients: [
        "100جم كينوا",
        "180جم دجاج",
        "خيار",
        "طماطم كرزية",
        "أفوكادو",
      ],
    },
    {
      id: 1,
      type: "غداء",
      time: "1:00 م",
      emoji: "☀️",
      name: "ستيك لحم مع بطاطا حلوة",
      calories: 610,
      protein: 50,
      carbs: 38,
      fats: 22,
      image: IMGS.a4,
      rating: 4.8,
      prepTime: 35,
      ingredients: [
        "200جم لحم بقر",
        "150جم بطاطا حلوة",
        "ثوم",
        "روزماري",
        "زيت زيتون",
      ],
    },
    {
      id: 1,
      type: "غداء",
      time: "1:00 م",
      emoji: "☀️",
      name: "دجاج بالأعشاب والليمون",
      calories: 490,
      protein: 46,
      carbs: 15,
      fats: 18,
      image: IMGS.a1,
      rating: 4.6,
      prepTime: 28,
      ingredients: ["200جم دجاج", "ليمون", "روزماري", "ثوم", "زيت زيتون"],
    },
    {
      id: 1,
      type: "غداء",
      time: "1:00 م",
      emoji: "☀️",
      name: "شوربة عدس بالخضروات",
      calories: 380,
      protein: 18,
      carbs: 55,
      fats: 8,
      image: IMGS.a2,
      rating: 4.3,
      prepTime: 25,
      ingredients: ["عدس", "جزر", "كوسا", "كرفس", "كمون", "ليمون"],
    },
  ],
  2: [
    {
      id: 2,
      type: "سناك 1",
      time: "4:00 م",
      emoji: "🌿",
      name: "زبادي يوناني مع عسل",
      calories: 200,
      protein: 12,
      carbs: 22,
      fats: 5,
      image: IMGS.a3,
      rating: 4.5,
      prepTime: 0,
      ingredients: ["200جم زبادي يوناني", "ملعقة عسل", "قرفة"],
    },
    {
      id: 2,
      type: "سناك 1",
      time: "4:00 م",
      emoji: "🌿",
      name: "موزة مع زبدة اللوز",
      calories: 235,
      protein: 6,
      carbs: 28,
      fats: 10,
      image: IMGS.a4,
      rating: 4.1,
      prepTime: 0,
      ingredients: ["موزة", "ملعقة زبدة لوز"],
    },
    {
      id: 2,
      type: "سناك 1",
      time: "4:00 م",
      emoji: "🌿",
      name: "تفاحة مع جبن قريش",
      calories: 190,
      protein: 14,
      carbs: 20,
      fats: 4,
      image: IMGS.a1,
      rating: 4.4,
      prepTime: 2,
      ingredients: ["تفاحة", "100جم جبن قريش"],
    },
    {
      id: 2,
      type: "سناك 1",
      time: "4:00 م",
      emoji: "🌿",
      name: "كيل بار بروتين",
      calories: 220,
      protein: 20,
      carbs: 18,
      fats: 7,
      image: IMGS.a2,
      rating: 4.3,
      prepTime: 0,
      ingredients: ["بار بروتين جاهز"],
    },
    {
      id: 2,
      type: "سناك 1",
      time: "4:00 م",
      emoji: "🌿",
      name: "خضروات مع حمص",
      calories: 180,
      protein: 7,
      carbs: 22,
      fats: 7,
      image: IMGS.a3,
      rating: 4.0,
      prepTime: 3,
      ingredients: ["جزر", "خيار", "فلفل", "حمص"],
    },
  ],
  3: [
    {
      id: 3,
      type: "عشاء",
      time: "7:30 م",
      emoji: "🌙",
      name: "دجاج بالأعشاب مع بطاطا حلوة",
      calories: 510,
      protein: 42,
      carbs: 35,
      fats: 16,
      image: IMGS.a4,
      rating: 4.7,
      prepTime: 35,
      ingredients: [
        "200جم دجاج",
        "150جم بطاطا حلوة",
        "روزماري",
        "ثوم",
        "زيت زيتون",
      ],
    },
    {
      id: 3,
      type: "عشاء",
      time: "7:30 م",
      emoji: "🌙",
      name: "سلطة مكرونة بالتونة",
      calories: 475,
      protein: 35,
      carbs: 48,
      fats: 14,
      image: IMGS.a1,
      rating: 4.3,
      prepTime: 20,
      ingredients: ["100جم مكرونة", "130جم تونة", "خضروات مشكلة", "زيت زيتون"],
    },
    {
      id: 3,
      type: "عشاء",
      time: "7:30 م",
      emoji: "🌙",
      name: "أرز بالدجاج والكركم",
      calories: 535,
      protein: 44,
      carbs: 52,
      fats: 12,
      image: IMGS.a2,
      rating: 4.5,
      prepTime: 30,
      ingredients: ["أرز", "دجاج", "كركم", "بهارات", "بصل"],
    },
    {
      id: 3,
      type: "عشاء",
      time: "7:30 م",
      emoji: "🌙",
      name: "تاكو الدجاج الصحي",
      calories: 480,
      protein: 40,
      carbs: 42,
      fats: 14,
      image: IMGS.a3,
      rating: 4.4,
      prepTime: 25,
      ingredients: ["دجاج مشوي", "تورتيا", "خس", "طماطم", "ليمون"],
    },
    {
      id: 3,
      type: "عشاء",
      time: "7:30 م",
      emoji: "🌙",
      name: "فلفل محشي بالأرز والخضروات",
      calories: 420,
      protein: 18,
      carbs: 55,
      fats: 10,
      image: IMGS.a4,
      rating: 4.2,
      prepTime: 40,
      ingredients: ["فلفل ألوان", "أرز", "طماطم", "بصل", "بهارات"],
    },
  ],
  4: [
    {
      id: 4,
      type: "سناك 2",
      time: "10:00 م",
      emoji: "⭐",
      name: "بيض مسلوق مع أفوكادو",
      calories: 280,
      protein: 18,
      carbs: 8,
      fats: 20,
      image: IMGS.a1,
      rating: 4.4,
      prepTime: 8,
      ingredients: ["2 بيضتين", "نصف أفوكادو", "ملح وفلفل"],
    },
    {
      id: 4,
      type: "سناك 2",
      time: "10:00 م",
      emoji: "⭐",
      name: "جبن قريش مع عسل وقرفة",
      calories: 295,
      protein: 25,
      carbs: 18,
      fats: 10,
      image: IMGS.a2,
      rating: 4.2,
      prepTime: 2,
      ingredients: ["200جم جبن قريش", "ملعقة عسل", "قرفة"],
    },
    {
      id: 4,
      type: "سناك 2",
      time: "10:00 م",
      emoji: "⭐",
      name: "سموثي الكازين الليلي",
      calories: 270,
      protein: 28,
      carbs: 20,
      fats: 6,
      image: IMGS.a3,
      rating: 4.5,
      prepTime: 3,
      ingredients: ["كازين بروتين", "حليب لوز", "موزة", "قرفة"],
    },
    {
      id: 4,
      type: "سناك 2",
      time: "10:00 م",
      emoji: "⭐",
      name: "موزة مع زبدة الفول السوداني",
      calories: 310,
      protein: 10,
      carbs: 35,
      fats: 14,
      image: IMGS.a4,
      rating: 4.0,
      prepTime: 0,
      ingredients: ["موزة", "ملعقتان فول سوداني"],
    },
    {
      id: 4,
      type: "سناك 2",
      time: "10:00 م",
      emoji: "⭐",
      name: "تفاح مع جوز وعسل",
      calories: 255,
      protein: 5,
      carbs: 32,
      fats: 12,
      image: IMGS.a1,
      rating: 4.1,
      prepTime: 2,
      ingredients: ["تفاحة", "20جم جوز", "عسل"],
    },
  ],
};

const BARCODE_RESULTS = [
  {
    name: "شوفان كويكر",
    calories: 150,
    protein: 5,
    carbs: 27,
    fats: 3,
    barcode: "012345678",
  },
  {
    name: "حليب كامل الدسم",
    calories: 120,
    protein: 8,
    carbs: 9,
    fats: 5,
    barcode: "087654321",
  },
  {
    name: "بار بروتين كيندر",
    calories: 210,
    protein: 20,
    carbs: 18,
    fats: 7,
    barcode: "098765432",
  },
];

function BarcodeScannerModal({ onClose }) {
  const [scanning, setScanning] = useState(true);
  const [result, setResult] = useState(null);
  const [added, setAdded] = useState(false);
  const { addToCart } = useApp();

  const handleScan = () => {
    setScanning(false);
    setTimeout(() => {
      setResult(
        BARCODE_RESULTS[Math.floor(Math.random() * BARCODE_RESULTS.length)],
      );
    }, 1200);
  };

  const handleAdd = () => {
    if (!result) return;
    addToCart({
      id: Date.now(),
      name: result.name,
      price: 0,
      calories: result.calories,
      image: IMGS.a1,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(onClose, 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: "#000" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="flex items-center justify-between px-5 pt-12 pb-4"
        style={{ background: "rgba(0,0,0,0.8)" }}
      >
        <button onClick={onClose}>
          <X size={22} color="#fff" />
        </button>
        <h3
          style={{
            color: "#fff",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
          }}
        >
          مسح باركود المنتج 📷
        </h3>
        <div />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {scanning ? (
          <>
            <div className="relative w-64 h-64 mb-6">
              <div
                className="w-full h-full rounded-2xl overflow-hidden"
                style={{
                  background: "rgba(0,230,118,0.05)",
                  border: "2px solid rgba(0,230,118,0.4)",
                }}
              >
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0,230,118,0.05), rgba(0,0,0,0.8))",
                  }}
                >
                  <Scan size={64} color="rgba(0,230,118,0.5)" />
                </div>
              </div>
              {[
                ["top-0 right-0", "border-t-2 border-r-2"],
                ["top-0 left-0", "border-t-2 border-l-2"],
                ["bottom-0 right-0", "border-b-2 border-r-2"],
                ["bottom-0 left-0", "border-b-2 border-l-2"],
              ].map(([pos, border]) => (
                <div
                  key={pos}
                  className={`absolute ${pos} w-8 h-8 ${border}`}
                  style={{ borderColor: "#00E676" }}
                />
              ))}
              <motion.div
                animate={{ top: ["10%", "85%", "10%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute left-2 right-2 h-0.5"
                style={{
                  background: "rgba(0,230,118,0.8)",
                  boxShadow: "0 0 6px rgba(0,230,118,0.8)",
                }}
              />
            </div>
            <p
              style={{
                color: "#9CA3AF",
                fontFamily: "Cairo, sans-serif",
                marginBottom: "1.5rem",
                textAlign: "center",
              }}
            >
              وجّه الكاميرا نحو باركود المنتج
            </p>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleScan}
              className="px-8 py-3.5 rounded-2xl"
              style={{
                background: "linear-gradient(135deg, #00E676, #00BFA5)",
                color: "#0A0E17",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 800,
              }}
            >
              محاكاة المسح
            </motion.button>
          </>
        ) : !result ? (
          <div className="flex flex-col items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <ScanLine size={48} color="#00E676" />
            </motion.div>
            <p style={{ color: "#9CA3AF", fontFamily: "Cairo, sans-serif" }}>
              جاري قراءة الباركود...
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full p-5 rounded-3xl"
            style={{
              background: "rgba(26,31,46,0.95)",
              border: "1px solid rgba(0,230,118,0.2)",
            }}
          >
            <p
              style={{
                color: "#6B7280",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.75rem",
                textAlign: "center",
                marginBottom: "0.5rem",
              }}
            >
              تم العثور على المنتج ✅
            </p>
            <h3
              style={{
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 700,
                fontSize: "1.2rem",
                textAlign: "center",
                marginBottom: "1rem",
              }}
            >
              {result.name}
            </h3>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[
                { label: "سعرات", value: result.calories, color: "#00E676" },
                {
                  label: "بروتين",
                  value: `${result.protein}g`,
                  color: "#6C63FF",
                },
                { label: "كارب", value: `${result.carbs}g`, color: "#FFD93D" },
                { label: "دهون", value: `${result.fats}g`, color: "#FF6B6B" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="text-center py-2 rounded-xl"
                  style={{ background: "rgba(10,14,23,0.6)" }}
                >
                  <div
                    style={{
                      color: s.color,
                      fontWeight: 700,
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.9rem",
                    }}
                  >
                    {s.value}
                  </div>
                  <div
                    style={{
                      color: "#6B7280",
                      fontSize: "0.65rem",
                      fontFamily: "Cairo, sans-serif",
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            {added ? (
              <div
                className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2"
                style={{
                  background: "rgba(0,230,118,0.15)",
                  border: "1px solid #00E676",
                  color: "#00E676",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                }}
              >
                <Check size={18} /> أضيف للسلة ✓
              </div>
            ) : (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleAdd}
                className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2"
                style={{
                  background: "linear-gradient(135deg, #00E676, #00BFA5)",
                  color: "#0A0E17",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 800,
                }}
              >
                أضف لوجبات اليوم +
              </motion.button>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

const CAMERA_RESULTS = [
  { name: "أرز بالدجاج", calories: 520, protein: 38, carbs: 55, fats: 12 },
  { name: "سلطة خضراء", calories: 180, protein: 5, carbs: 22, fats: 8 },
  { name: "شوربة عدس", calories: 280, protein: 14, carbs: 42, fats: 6 },
  { name: "دجاج مشوي", calories: 340, protein: 48, carbs: 4, fats: 10 },
];

function MealCameraModal({ onClose }) {
  const [phase, setPhase] = useState("camera");
  const [result, setResult] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const { addToCart } = useApp();

  const handleCapture = () => {
    setPhase("analyzing");
    setTimeout(() => {
      setResult(
        CAMERA_RESULTS[Math.floor(Math.random() * CAMERA_RESULTS.length)],
      );
      setPhase("result");
    }, 2200);
  };

  const handleConfirm = () => {
    if (!result) return;
    addToCart({
      id: Date.now(),
      name: result.name,
      price: 0,
      calories: result.calories,
      image: IMGS.a1,
      quantity: 1,
    });
    setConfirmed(true);
    setTimeout(onClose, 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: "#000" }}
    >
      <div
        className="flex items-center justify-between px-5 pt-12 pb-4"
        style={{ background: "rgba(0,0,0,0.8)" }}
      >
        <button onClick={onClose}>
          <X size={22} color="#fff" />
        </button>
        <h3
          style={{
            color: "#fff",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
          }}
        >
          📸 صور وجبتك
        </h3>
        <div />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {phase === "camera" && (
          <>
            <div
              className="w-72 h-72 rounded-3xl overflow-hidden mb-6 relative"
              style={{
                background: "rgba(26,31,46,0.6)",
                border: "2px dashed rgba(0,230,118,0.3)",
              }}
            >
              <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                <span style={{ fontSize: "4rem" }}>🍽️</span>
                <p
                  style={{
                    color: "#6B7280",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.85rem",
                  }}
                >
                  ضع الوجبة أمام الكاميرا
                </p>
              </div>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCapture}
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                background: "#fff",
                boxShadow: "0 0 0 4px rgba(255,255,255,0.2)",
              }}
            >
              <Camera size={28} color="#000" />
            </motion.button>
          </>
        )}
        {phase === "analyzing" && (
          <div className="flex flex-col items-center gap-4">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              <span style={{ fontSize: "4rem" }}>🤖</span>
            </motion.div>
            <p
              style={{
                color: "#00E676",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 700,
                fontSize: "1.1rem",
              }}
            >
              جاري تحليل الوجبة...
            </p>
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#00E676" }}
                />
              ))}
            </div>
          </div>
        )}
        {phase === "result" && result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full p-5 rounded-3xl"
            style={{
              background: "rgba(26,31,46,0.95)",
              border: "1px solid rgba(0,230,118,0.2)",
            }}
          >
            <p
              style={{
                color: "#6B7280",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.75rem",
                textAlign: "center",
                marginBottom: "0.4rem",
              }}
            >
              الوجبة المقترحة 🤖
            </p>
            <h3
              style={{
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 700,
                fontSize: "1.15rem",
                textAlign: "center",
                marginBottom: "1rem",
              }}
            >
              {result.name}
            </h3>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[
                { label: "سعرات", value: result.calories, color: "#00E676" },
                {
                  label: "بروتين",
                  value: `${result.protein}g`,
                  color: "#6C63FF",
                },
                { label: "كارب", value: `${result.carbs}g`, color: "#FFD93D" },
                { label: "دهون", value: `${result.fats}g`, color: "#FF6B6B" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="text-center py-2 rounded-xl"
                  style={{ background: "rgba(10,14,23,0.6)" }}
                >
                  <div
                    style={{
                      color: s.color,
                      fontWeight: 700,
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.9rem",
                    }}
                  >
                    {s.value}
                  </div>
                  <div
                    style={{
                      color: "#6B7280",
                      fontSize: "0.65rem",
                      fontFamily: "Cairo, sans-serif",
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setPhase("camera")}
                className="flex-1 py-3 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#9CA3AF",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                }}
              >
                تعديل
              </motion.button>
              {confirmed ? (
                <div
                  className="flex-1 py-3 rounded-xl flex items-center justify-center gap-1"
                  style={{
                    background: "rgba(0,230,118,0.15)",
                    border: "1px solid #00E676",
                    color: "#00E676",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 700,
                  }}
                >
                  <Check size={16} /> تم الإضافة
                </div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleConfirm}
                  className="flex-1 py-3 rounded-xl"
                  style={{
                    background: "linear-gradient(135deg, #00E676, #00BFA5)",
                    color: "#0A0E17",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 800,
                  }}
                >
                  تأكيد الإضافة ✓
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function SwapModal({ mealId, onClose, onSelect }) {
  const { userProfile } = useApp();
  const pool = alternativePool[mealId] || [];
  const safeMeals = pool.filter(
    (m) =>
      !mealContainsAllergen(
        m.ingredients,
        userProfile.allergies,
        userProfile.customAllergy,
      ),
  );
  const [displayed, setDisplayed] = useState(() => {
    const shuffled = [...safeMeals].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  });
  const regenerate = () => {
    const shuffled = [...safeMeals].sort(() => Math.random() - 0.5);
    setDisplayed(shuffled.slice(0, 3));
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
        className="w-full rounded-t-3xl overflow-hidden"
        style={{
          background: "#1A1F2E",
          maxHeight: "82vh",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        <div className="overflow-y-auto" style={{ maxHeight: "82vh" }}>
          <div className="flex justify-center pt-3 pb-1">
            <div
              className="w-12 h-1.5 rounded-full"
              style={{ background: "rgba(255,255,255,0.2)" }}
            />
          </div>
          <div className="px-5 py-3 flex items-center justify-between">
            <button onClick={onClose}>
              <X size={22} color="#9CA3AF" />
            </button>
            <h3
              style={{
                color: "#fff",
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
                fontSize: "1.05rem",
              }}
            >
              🔄 اختر بديلاً
            </h3>
            <div />
          </div>
          <p
            style={{
              color: "#6B7280",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.8rem",
              textAlign: "center",
              marginBottom: "0.75rem",
            }}
          >
            وجبات آمنة لك حسب حساسياتك
          </p>
          <div className="px-5 flex flex-col gap-3">
            {displayed.length === 0 ? (
              <div className="text-center py-8">
                <p style={{ fontSize: "2rem" }}>🤔</p>
                <p
                  style={{ color: "#6B7280", fontFamily: "Cairo, sans-serif" }}
                >
                  لا توجد بدائل مناسبة لحساسياتك حالياً
                </p>
              </div>
            ) : (
              displayed.map((alt, idx) => {
                const isFav = mealIsFavorite(
                  alt.name,
                  alt.ingredients,
                  userProfile.favoriteFoods,
                );
                return (
                  <motion.button
                    key={idx}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelect(alt)}
                    className="flex items-center gap-3 p-3 rounded-2xl text-right"
                    style={{
                      background: "rgba(10,14,23,0.6)",
                      border: "1px solid rgba(0,230,118,0.15)",
                    }}
                  >
                    <img
                      src={alt.image}
                      alt={alt.name}
                      className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        style={{
                          color: "#fff",
                          fontFamily: "Cairo, sans-serif",
                          fontWeight: 600,
                          fontSize: "0.88rem",
                        }}
                      >
                        {alt.name}
                      </p>
                      <div className="flex gap-2 mt-1 flex-wrap">
                        <span
                          style={{
                            color: "#00E676",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.72rem",
                          }}
                        >
                          🔥 {alt.calories}
                        </span>
                        <span
                          style={{
                            color: "#6C63FF",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.72rem",
                          }}
                        >
                          P:{alt.protein}g
                        </span>
                        <span
                          style={{
                            color: "#FFD93D",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.72rem",
                          }}
                        >
                          C:{alt.carbs}g
                        </span>
                      </div>
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {isFav && (
                          <span
                            className="px-2 py-0.5 rounded-full text-xs"
                            style={{
                              background: "rgba(255,184,0,0.15)",
                              border: "1px solid rgba(255,184,0,0.3)",
                              color: "#FFD93D",
                              fontFamily: "Cairo, sans-serif",
                            }}
                          >
                            ⭐ من مفضلاتك
                          </span>
                        )}
                        <span
                          className="px-2 py-0.5 rounded-full text-xs"
                          style={{
                            background: "rgba(0,230,118,0.1)",
                            border: "1px solid rgba(0,230,118,0.25)",
                            color: "#00E676",
                            fontFamily: "Cairo, sans-serif",
                          }}
                        >
                          ✅ آمنة لك
                        </span>
                      </div>
                    </div>
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "rgba(0,230,118,0.15)",
                        border: "1px solid rgba(0,230,118,0.25)",
                      }}
                    >
                      <Check size={16} color="#00E676" />
                    </div>
                  </motion.button>
                );
              })
            )}
          </div>
          {safeMeals.length > 3 && (
            <div className="px-5 py-4">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={regenerate}
                className="w-full py-3.5 rounded-2xl flex items-center justify-center gap-2"
                style={{
                  background: "rgba(108,99,255,0.1)",
                  border: "1px solid rgba(108,99,255,0.25)",
                  color: "#6C63FF",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                }}
              >
                <RefreshCcw size={16} />
                <span>توليد 3 خيارات جديدة</span>
              </motion.button>
            </div>
          )}
          <div className="pb-6" />
        </div>
      </motion.div>
    </motion.div>
  );
}

function Toast({ message, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-28 left-1/2 z-50 px-5 py-3 rounded-2xl flex items-center gap-2"
          style={{
            transform: "translateX(-50%)",
            background: "rgba(0,230,118,0.9)",
            backdropFilter: "blur(10px)",
            maxWidth: "320px",
            boxShadow: "0 8px 25px rgba(0,230,118,0.4)",
            pointerEvents: "none",
          }}
        >
          <Check size={18} color="#0A0E17" strokeWidth={2.5} />
          <span
            style={{
              color: "#0A0E17",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
              fontSize: "0.9rem",
            }}
          >
            {message}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MealCard({ meal, isLogged, hasAllergen, onLog, onSwap }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <motion.div
      layout
      className="rounded-3xl overflow-hidden mb-4"
      style={{
        background: "rgba(26,31,46,0.9)",
        border: `1px solid ${isLogged ? "rgba(0,230,118,0.3)" : hasAllergen ? "rgba(255,107,107,0.2)" : "rgba(255,255,255,0.06)"}`,
        backdropFilter: "blur(15px)",
        opacity: hasAllergen ? 0.75 : 1,
      }}
    >
      <div className="relative" style={{ height: 150 }}>
        <img
          src={meal.image}
          alt={meal.name}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(26,31,46,0.95) 0%, transparent 50%)",
          }}
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <span
            className="px-2.5 py-1 rounded-full text-xs"
            style={{
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(10px)",
              color: "#00E676",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {meal.emoji} {meal.type}
          </span>
          {hasAllergen && (
            <span
              className="px-2.5 py-1 rounded-full text-xs"
              style={{
                background: "rgba(255,107,107,0.7)",
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
              }}
            >
              🚫 حساسية
            </span>
          )}
        </div>
        {isLogged && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-3 left-3 w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: "#00E676" }}
          >
            <CheckCircle2 size={16} color="#0A0E17" />
          </motion.div>
        )}
        <div className="absolute bottom-2 right-3 flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Clock size={12} color="#9CA3AF" />
            <span
              style={{
                color: "#9CA3AF",
                fontSize: "0.7rem",
                fontFamily: "Cairo, sans-serif",
              }}
            >
              {meal.prepTime > 0 ? `${meal.prepTime} د` : "جاهز"}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Star size={12} color="#FFD93D" fill="#FFD93D" />
            <span
              style={{
                color: "#FFD93D",
                fontSize: "0.7rem",
                fontFamily: "Cairo, sans-serif",
              }}
            >
              {meal.rating}
            </span>
          </div>
          <span
            style={{
              color: "#9CA3AF",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {meal.time}
          </span>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <button onClick={() => setExpanded(!expanded)}>
            <ChevronLeft
              size={18}
              color="#6B7280"
              style={{
                transform: expanded ? "rotate(-90deg)" : "rotate(0)",
                transition: "0.2s",
              }}
            />
          </button>
          <div className="text-right">
            <h3
              style={{
                color: "#fff",
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.95rem",
              }}
            >
              {meal.name}
            </h3>
            <span
              style={{
                color: "#00E676",
                fontSize: "0.8rem",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 600,
              }}
            >
              🔥 {meal.calories} سعرة
            </span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: "بروتين", v: meal.protein, c: "#6C63FF" },
            { label: "كارب", v: meal.carbs, c: "#FFD93D" },
            { label: "دهون", v: meal.fats, c: "#FF6B6B" },
          ].map((m) => (
            <div
              key={m.label}
              className="text-center py-2 rounded-xl"
              style={{ background: "rgba(10,14,23,0.6)" }}
            >
              <div
                style={{
                  color: m.c,
                  fontWeight: 700,
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.9rem",
                }}
              >
                {m.v}g
              </div>
              <div
                style={{
                  color: "#6B7280",
                  fontSize: "0.7rem",
                  fontFamily: "Cairo, sans-serif",
                }}
              >
                {m.label}
              </div>
            </div>
          ))}
        </div>
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-3"
            >
              <div
                className="p-3 rounded-xl mb-3"
                style={{ background: "rgba(10,14,23,0.5)" }}
              >
                <p
                  style={{
                    color: "#9CA3AF",
                    fontSize: "0.8rem",
                    fontFamily: "Cairo, sans-serif",
                    marginBottom: "0.4rem",
                  }}
                >
                  المكونات:
                </p>
                <div className="flex flex-wrap gap-2">
                  {meal.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className="px-2 py-1 rounded-lg text-xs"
                      style={{
                        background: "rgba(0,230,118,0.08)",
                        color: "#9CA3AF",
                        fontFamily: "Cairo, sans-serif",
                      }}
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onSwap}
            className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5"
            style={{
              background: "rgba(10,14,23,0.6)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#9CA3AF",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.85rem",
            }}
          >
            <RefreshCw size={14} />
            <span>استبدال</span>
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onLog}
            className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5"
            style={{
              background: isLogged
                ? "rgba(0,230,118,0.2)"
                : "rgba(0,230,118,0.1)",
              border: `1px solid ${isLogged ? "#00E676" : "rgba(0,230,118,0.3)"}`,
              color: "#00E676",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.85rem",
              fontWeight: isLogged ? 700 : 400,
            }}
          >
            {isLogged ? <CheckCircle2 size={14} /> : <Circle size={14} />}
            <span>{isLogged ? "تم ✓" : "تسجيل ✅"}</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function MealsPage() {
  const {
    loggedMeals,
    setLoggedMeals,
    setConsumedCalories,
    consumedCalories,
    userProfile,
    addToCart,
  } = useApp();
  const { user } = useAuth();
  const [generating, setGenerating] = useState(false);
  const [swappingId, setSwappingId] = useState(null);
  const [meals, setMeals] = useState(originalMeals);
  const [filter, setFilter] = useState("all");
  const [showBarcode, setShowBarcode] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });

  const showToast = (msg) => {
    setToast({ visible: true, message: msg });
    setTimeout(() => setToast({ visible: false, message: "" }), 2500);
  };

  const handleLog = async (meal) => {
    if (!user) {
      showToast("⚠️ يجب تسجيل الدخول أولاً");
      return;
    }

    const isLogged = loggedMeals.includes(meal.id);
    const today = new Date().toISOString().split("T")[0];

    if (isLogged) {
      setLoggedMeals(loggedMeals.filter((id) => id !== meal.id));
      setConsumedCalories(Math.max(0, consumedCalories - meal.calories));
      await supabase
        .from("daily_tracking")
        .delete()
        .eq("user_id", user.id)
        .eq("meal_id", meal.id)
        .eq("date", today);
    } else {
      setLoggedMeals([...loggedMeals, meal.id]);
      setConsumedCalories(consumedCalories + meal.calories);
      addToCart({
        id: meal.id + 1000,
        name: meal.name,
        price: 0,
        calories: meal.calories,
        image: meal.image,
        quantity: 1,
      });
      showToast(`تمت إضافة ${meal.name} للسلة ✅`);
      await supabase.from("daily_tracking").insert([
        {
          user_id: user.id,
          meal_id: meal.id,
          meal_name: meal.name,
          date: today,
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fats: meal.fats,
        },
      ]);
    }
  };

  const handleSwapSelect = (swapped) => {
    setMeals((prev) => prev.map((m) => (m.id === swappingId ? swapped : m)));
    setSwappingId(null);
  };

  const handleAIGenerate = async () => {
    if (!user) {
      showToast("⚠️ يجب تسجيل الدخول أولاً");
      return;
    }

    setGenerating(true);
    try {
      const generatedMeals = await generateMealPlan(user.id, userProfile);
      setMeals(generatedMeals);
      setLoggedMeals([]);
      setConsumedCalories(0);
      showToast("تم توليد خطة وجبات جديدة بالذكاء الاصطناعي");
    } catch (error) {
      console.error("Failed to generate AI meal plan:", error);
      showToast("حدث خطأ أثناء توليد خطة وجبات، حاول مرة أخرى");
    } finally {
      setGenerating(false);
    }
  };

  const filteredMeals = meals.filter((meal) => {
    const allergen = mealContainsAllergen(
      meal.ingredients,
      userProfile.allergies,
      userProfile.customAllergy,
    );
    if (filter === "safe") return !allergen;
    if (filter === "favorites")
      return mealIsFavorite(
        meal.name,
        meal.ingredients,
        userProfile.favoriteFoods,
      );
    return true;
  });

  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);

  const filterButtons = [
    { id: "all", label: "الكل 🍽️" },
    { id: "safe", label: "الآمنة ✅" },
    { id: "favorites", label: "المفضلة ⭐" },
  ];

  return (
    <div
      className="min-h-screen pb-24"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-5 pt-12 pb-3 flex items-center justify-between">
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowBarcode(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <Scan size={18} color="#6C63FF" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowCamera(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <Camera size={18} color="#00E676" />
          </motion.button>
        </div>
        <div className="text-right">
          <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
            خطة وجباتك 🍽️
          </h2>
          <p style={{ color: "#6B7280", fontSize: "0.85rem" }}>
            {new Date().toLocaleDateString("ar-SA", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>
      </div>

      <div className="mx-5 mb-4 flex gap-2">
        {filterButtons.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className="flex-1 py-2.5 rounded-xl transition-all"
            style={{
              background:
                filter === f.id ? "rgba(0,230,118,0.15)" : "rgba(26,31,46,0.9)",
              border: `1px solid ${filter === f.id ? "#00E676" : "rgba(255,255,255,0.06)"}`,
              color: filter === f.id ? "#00E676" : "#6B7280",
              fontFamily: "Cairo, sans-serif",
              fontSize: "0.82rem",
              fontWeight: filter === f.id ? 700 : 400,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        className="mx-5 mb-5 p-4 rounded-2xl flex items-center justify-between"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(0,230,118,0.12)",
        }}
      >
        <div className="text-center">
          <div
            style={{
              color: "#FF6B6B",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {meals.reduce((s, m) => s + m.fats, 0)}g
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            دهون
          </div>
        </div>
        <div className="text-center">
          <div
            style={{
              color: "#FFD93D",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {meals.reduce((s, m) => s + m.carbs, 0)}g
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            كارب
          </div>
        </div>
        <div className="flex flex-col items-center">
          <div
            style={{
              color: "#00E676",
              fontWeight: 800,
              fontSize: "1.2rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            🔥 {totalCalories}
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            من {userProfile.calories}
          </div>
        </div>
        <div className="text-center">
          <div
            style={{
              color: "#6C63FF",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {meals.reduce((s, m) => s + m.protein, 0)}g
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            بروتين
          </div>
        </div>
        <div className="text-center">
          <div
            style={{
              color: "#00E676",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            {loggedMeals.length}/{meals.length}
          </div>
          <div
            style={{
              color: "#6B7280",
              fontSize: "0.7rem",
              fontFamily: "Cairo, sans-serif",
            }}
          >
            مكتملة
          </div>
        </div>
      </div>

      <div className="px-5">
        {filteredMeals.length === 0 ? (
          <div className="text-center py-12">
            <p style={{ fontSize: "3rem" }}>🍽️</p>
            <p style={{ color: "#6B7280", fontFamily: "Cairo, sans-serif" }}>
              لا توجد وجبات في هذا الفلتر
            </p>
          </div>
        ) : (
          filteredMeals.map((meal) => (
            <MealCard
              key={meal.id}
              meal={meal}
              isLogged={loggedMeals.includes(meal.id)}
              hasAllergen={
                filter !== "safe" &&
                mealContainsAllergen(
                  meal.ingredients,
                  userProfile.allergies,
                  userProfile.customAllergy,
                )
              }
              onLog={() => handleLog(meal)}
              onSwap={() => setSwappingId(meal.id)}
            />
          ))
        )}
      </div>

      <div className="mx-5 mt-2">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleAIGenerate}
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
          style={{
            background: generating
              ? "rgba(26,31,46,0.9)"
              : "linear-gradient(135deg, #00E676, #00BFA5)",
            color: generating ? "#00E676" : "#0A0E17",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 800,
            fontSize: "1rem",
            border: generating ? "1px solid #00E676" : "none",
            boxShadow: generating ? "none" : "0 8px 25px rgba(0,230,118,0.3)",
          }}
        >
          {generating ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Bot size={20} />
              </motion.div>
              <span>جاري توليد خطتك...</span>
            </>
          ) : (
            <>
              <Bot size={20} />
              <span>توليد يوم كامل بالذكاء الاصطناعي 🤖</span>
            </>
          )}
        </motion.button>
      </div>

      <Toast message={toast.message} visible={toast.visible} />

      <AnimatePresence>
        {swappingId !== null && (
          <SwapModal
            mealId={swappingId}
            onClose={() => setSwappingId(null)}
            onSelect={handleSwapSelect}
          />
        )}
        {showBarcode && (
          <BarcodeScannerModal onClose={() => setShowBarcode(false)} />
        )}
        {showCamera && <MealCameraModal onClose={() => setShowCamera(false)} />}
      </AnimatePresence>
    </div>
  );
}
