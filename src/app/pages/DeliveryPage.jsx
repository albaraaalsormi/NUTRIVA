import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  X,
  Minus,
  Plus,
  MapPin,
  Calendar,
  CreditCard,
  Wallet,
  ChevronRight,
  Check,
  Truck,
  ChefHat,
  Lock,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";

const DELIVERY_MEALS = [
  {
    id: 101,
    name: "طبق الدجاج الصحي",
    price: 35,
    calories: 520,
    protein: 48,
    image:
      "https://images.unsplash.com/photo-1778449588437-97bd47f88276?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    tag: "الأكثر طلباً",
    tagColor: "#00E676",
  },
  {
    id: 102,
    name: "سالمون مشوي ممتاز",
    price: 55,
    calories: 480,
    protein: 42,
    image:
      "https://images.unsplash.com/photo-1588428894220-ae6af96e8c2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    tag: "جديد",
    tagColor: "#6C63FF",
  },
  {
    id: 103,
    name: "بول الفراولة والموز",
    price: 28,
    calories: 310,
    protein: 22,
    image:
      "https://images.unsplash.com/photo-1584079822534-ded0800c615a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    tag: null,
    tagColor: "",
  },
  {
    id: 104,
    name: "بروتين شيك الشوكولاتة",
    price: 22,
    calories: 280,
    protein: 30,
    image:
      "https://images.unsplash.com/photo-1701428178884-bc82b7037f6f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    tag: "خصم 15%",
    tagColor: "#FFD93D",
  },
  {
    id: 105,
    name: "سناك الأفوكادو المحشي",
    price: 30,
    calories: 350,
    protein: 15,
    image:
      "https://images.unsplash.com/photo-1674316037121-5210009059f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    tag: null,
    tagColor: "",
  },
  {
    id: 106,
    name: "شوربة العدس الصحية",
    price: 18,
    calories: 220,
    protein: 12,
    image:
      "https://images.unsplash.com/photo-1632748441719-b62b3d01c48a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    tag: null,
    tagColor: "",
  },
];

const HOME_RECIPES = [
  {
    id: 201,
    name: "بيض مخفوق بالخضروات",
    price: 0,
    calories: 320,
    protein: 24,
    image:
      "https://images.unsplash.com/photo-1584079822534-ded0800c615a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    prepTime: "15 دقيقة",
    difficulty: "سهل",
  },
  {
    id: 202,
    name: "أرز بالدجاج والكركم",
    price: 0,
    calories: 580,
    protein: 45,
    image:
      "https://images.unsplash.com/photo-1778449588437-97bd47f88276?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    prepTime: "30 دقيقة",
    difficulty: "متوسط",
  },
  {
    id: 203,
    name: "سالمون بالأعشاب",
    price: 0,
    calories: 450,
    protein: 40,
    image:
      "https://images.unsplash.com/photo-1588428894220-ae6af96e8c2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    prepTime: "25 دقيقة",
    difficulty: "متوسط",
  },
  {
    id: 204,
    name: "سلطة الكينوا الغنية",
    price: 0,
    calories: 390,
    protein: 18,
    image:
      "https://images.unsplash.com/photo-1632748441719-b62b3d01c48a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    prepTime: "20 دقيقة",
    difficulty: "سهل",
  },
];

function CartModal({ onClose }) {
  const { cart, setCart } = useApp();
  const { user } = useAuth();
  const [step, setStep] = useState("cart");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [payMethod, setPayMethod] = useState("cash");
  const [ordered, setOrdered] = useState(false);

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const updateQty = (id, delta) => {
    setCart(
      cart
        .map((i) =>
          i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const placeOrder = async () => {
    if (!user) {
      return;
    }

    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const orderPayload = {
      user_id: user.id,
      total,
      address,
      delivery_date: date || new Date().toISOString().split("T")[0],
      payment_method: payMethod,
      status: "pending",
    };

    const { data: orderData } = await supabase
      .from("orders")
      .insert([orderPayload])
      .select("id")
      .single();
    if (orderData?.id) {
      await supabase.from("order_items").insert(
        cart.map((item) => ({
          order_id: orderData.id,
          meal_id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
        })),
      );
    }

    setOrdered(true);
    setTimeout(() => {
      setCart([]);
      onClose();
    }, 2500);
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
        style={{ background: "#1A1F2E", maxHeight: "90vh" }}
      >
        {ordered ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring" }}
              className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
              style={{
                background: "rgba(0,230,118,0.2)",
                border: "2px solid #00E676",
              }}
            >
              <Check size={40} color="#00E676" />
            </motion.div>
            <h3
              style={{
                color: "#fff",
                fontSize: "1.4rem",
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
              }}
            >
              تم تأكيد طلبك! 🎉
            </h3>
            <p style={{ color: "#6B7280", fontFamily: "Cairo, sans-serif" }}>
              سيصلك خلال 30-45 دقيقة
            </p>
          </div>
        ) : (
          <div className="overflow-y-auto" style={{ maxHeight: "90vh" }}>
            <div className="flex justify-center pt-3 pb-2">
              <div
                className="w-12 h-1.5 rounded-full"
                style={{ background: "rgba(255,255,255,0.2)" }}
              />
            </div>
            <div className="px-5 pb-4 flex items-center justify-between">
              <button onClick={onClose}>
                <X size={22} color="#9CA3AF" />
              </button>
              <h3
                style={{
                  color: "#fff",
                  fontWeight: 700,
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "1.1rem",
                }}
              >
                {step === "cart"
                  ? "🛒 سلتك"
                  : step === "address"
                    ? "📍 التوصيل"
                    : "💳 تأكيد الطلب"}
              </h3>
              <div />
            </div>

            {step === "cart" && (
              <div className="px-5">
                {cart.length === 0 ? (
                  <div className="text-center py-10">
                    <div style={{ fontSize: "3rem" }}>🛒</div>
                    <p
                      style={{
                        color: "#6B7280",
                        fontFamily: "Cairo, sans-serif",
                      }}
                    >
                      سلتك فارغة
                    </p>
                  </div>
                ) : (
                  <>
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 mb-4 p-3 rounded-2xl"
                        style={{ background: "rgba(10,14,23,0.5)" }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover"
                        />
                        <div className="flex-1 text-right">
                          <p
                            style={{
                              color: "#fff",
                              fontFamily: "Cairo, sans-serif",
                              fontWeight: 600,
                              fontSize: "0.9rem",
                            }}
                          >
                            {item.name}
                          </p>
                          <p
                            style={{
                              color: "#00E676",
                              fontFamily: "Cairo, sans-serif",
                              fontWeight: 700,
                            }}
                          >
                            {item.price * item.quantity} ريال يمني
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                            style={{
                              background: "rgba(255,107,107,0.15)",
                              border: "1px solid rgba(255,107,107,0.3)",
                            }}
                          >
                            <Minus size={12} color="#FF6B6B" />
                          </button>
                          <span
                            style={{
                              color: "#fff",
                              fontFamily: "Cairo, sans-serif",
                              fontWeight: 700,
                              minWidth: "1.2rem",
                              textAlign: "center",
                            }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center"
                            style={{
                              background: "rgba(0,230,118,0.15)",
                              border: "1px solid rgba(0,230,118,0.3)",
                            }}
                          >
                            <Plus size={12} color="#00E676" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div
                      className="p-4 rounded-2xl mb-4"
                      style={{
                        background: "rgba(0,230,118,0.08)",
                        border: "1px solid rgba(0,230,118,0.2)",
                      }}
                    >
                      <div className="flex justify-between mb-2">
                        <span
                          style={{
                            color: "#00E676",
                            fontWeight: 800,
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "1.1rem",
                          }}
                        >
                          {total} ريال يمني
                        </span>
                        <span
                          style={{
                            color: "#9CA3AF",
                            fontFamily: "Cairo, sans-serif",
                          }}
                        >
                          المجموع
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span
                          style={{
                            color: "#9CA3AF",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.85rem",
                          }}
                        >
                          مجاني 🚗
                        </span>
                        <span
                          style={{
                            color: "#9CA3AF",
                            fontFamily: "Cairo, sans-serif",
                            fontSize: "0.85rem",
                          }}
                        >
                          التوصيل
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setStep("address")}
                      className="w-full py-4 rounded-2xl mb-6"
                      style={{
                        background: "linear-gradient(135deg, #00E676, #00BFA5)",
                        color: "#0A0E17",
                        fontFamily: "Cairo, sans-serif",
                        fontWeight: 800,
                      }}
                    >
                      متابعة لعنوان التوصيل →
                    </button>
                  </>
                )}
              </div>
            )}

            {step === "address" && (
              <div className="px-5 pb-8">
                <div className="mb-4">
                  <label
                    style={{
                      color: "#9CA3AF",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.85rem",
                    }}
                  >
                    📍 عنوان التوصيل
                  </label>
                  <div className="relative mt-2">
                    <MapPin
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      color="#6B7280"
                    />
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="الحي، الشارع، رقم المبنى..."
                      className="w-full py-3.5 pr-10 pl-4 rounded-xl outline-none"
                      style={{
                        background: "rgba(10,14,23,0.8)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#fff",
                        fontFamily: "Cairo, sans-serif",
                        direction: "rtl",
                      }}
                    />
                  </div>
                </div>
                <div className="mb-5">
                  <label
                    style={{
                      color: "#9CA3AF",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.85rem",
                    }}
                  >
                    📅 موعد التوصيل
                  </label>
                  <div className="relative mt-2">
                    <Calendar
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      color="#6B7280"
                    />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full py-3.5 pr-10 pl-4 rounded-xl outline-none"
                      style={{
                        background: "rgba(10,14,23,0.8)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "#fff",
                        fontFamily: "Cairo, sans-serif",
                      }}
                    />
                  </div>
                </div>
                <div className="mb-5">
                  <label
                    style={{
                      color: "#9CA3AF",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.85rem",
                      marginBottom: "0.5rem",
                      display: "block",
                    }}
                  >
                    💳 طريقة الدفع
                  </label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setPayMethod("cash")}
                      className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2"
                      style={{
                        background:
                          payMethod === "cash"
                            ? "rgba(0,230,118,0.15)"
                            : "rgba(10,14,23,0.6)",
                        border: `2px solid ${payMethod === "cash" ? "#00E676" : "rgba(255,255,255,0.08)"}`,
                        color: payMethod === "cash" ? "#00E676" : "#9CA3AF",
                        fontFamily: "Cairo, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      <Wallet size={18} /> كاش
                    </button>
                    <div
                      className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2 relative"
                      style={{
                        background: "rgba(10,14,23,0.3)",
                        border: "2px solid rgba(255,255,255,0.04)",
                        color: "#374151",
                        cursor: "not-allowed",
                        fontFamily: "Cairo, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      <CreditCard size={18} />
                      <span>بطاقة</span>
                      <div
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: "#FFD93D" }}
                      >
                        <Lock size={10} color="#0A0E17" />
                      </div>
                    </div>
                  </div>
                  <p
                    style={{
                      color: "#6B7280",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.75rem",
                      textAlign: "right",
                      marginTop: "0.5rem",
                    }}
                  >
                    🔒 الدفع بالبطاقة قريباً في التحديث القادم
                  </p>
                </div>
                <button
                  onClick={() => setStep("confirm")}
                  className="w-full py-4 rounded-2xl"
                  style={{
                    background: "linear-gradient(135deg, #00E676, #00BFA5)",
                    color: "#0A0E17",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 800,
                  }}
                >
                  مراجعة الطلب →
                </button>
              </div>
            )}

            {step === "confirm" && (
              <div className="px-5 pb-8">
                <div
                  className="p-4 rounded-2xl mb-4"
                  style={{ background: "rgba(10,14,23,0.5)" }}
                >
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between mb-2">
                      <span
                        style={{
                          color: "#00E676",
                          fontFamily: "Cairo, sans-serif",
                        }}
                      >
                        {item.price * item.quantity} ريال يمني
                      </span>
                      <span
                        style={{
                          color: "#9CA3AF",
                          fontFamily: "Cairo, sans-serif",
                          fontSize: "0.9rem",
                        }}
                      >
                        × {item.quantity} {item.name}
                      </span>
                    </div>
                  ))}
                  <div
                    className="border-t mt-3 pt-3"
                    style={{ borderColor: "rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex justify-between">
                      <span
                        style={{
                          color: "#00E676",
                          fontWeight: 800,
                          fontFamily: "Cairo, sans-serif",
                          fontSize: "1.1rem",
                        }}
                      >
                        {total} ريال يمني
                      </span>
                      <span
                        style={{
                          color: "#fff",
                          fontWeight: 700,
                          fontFamily: "Cairo, sans-serif",
                        }}
                      >
                        الإجمالي
                      </span>
                    </div>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={placeOrder}
                  className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
                  style={{
                    background: "linear-gradient(135deg, #00E676, #00BFA5)",
                    color: "#0A0E17",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 800,
                    fontSize: "1.05rem",
                  }}
                >
                  <Truck size={20} />
                  <span>تأكيد الطلب 🛵</span>
                </motion.button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function DeliveryPage() {
  const { cart, addToCart } = useApp();
  const [mode, setMode] = useState("delivery");
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const handleAdd = (meal) => {
    addToCart({
      id: meal.id,
      name: meal.name,
      price: meal.price,
      calories: meal.calories,
      image: meal.image,
      quantity: 1,
    });
  };

  const items = mode === "delivery" ? DELIVERY_MEALS : HOME_RECIPES;

  return (
    <div
      className="min-h-screen pb-24"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-5 pt-12 pb-3 flex items-center justify-between">
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setCartOpen(true)}
            className="w-11 h-11 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <ShoppingCart size={20} color="#9CA3AF" />
            {cartCount > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: "#00E676" }}
              >
                <span
                  style={{
                    color: "#0A0E17",
                    fontSize: "0.65rem",
                    fontWeight: 800,
                  }}
                >
                  {cartCount}
                </span>
              </motion.div>
            )}
          </motion.button>
        </div>
        <div className="text-right">
          <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.3rem" }}>
            الوجبات 🛵
          </h2>
        </div>
      </div>

      <div
        className="mx-5 mb-5 rounded-2xl p-1 flex"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {[
          { id: "delivery", label: "توصيل جاهز 🛵" },
          { id: "home", label: "وصفات منزلية 👨‍🍳" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setMode(t.id)}
            className="flex-1 py-3 rounded-xl transition-all"
            style={{
              background:
                mode === t.id
                  ? "linear-gradient(135deg, #00E676, #00BFA5)"
                  : "transparent",
              color: mode === t.id ? "#0A0E17" : "#6B7280",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
              fontSize: "0.9rem",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-5 grid grid-cols-2 gap-3">
        {items.map((item) => (
          <motion.div
            key={item.id}
            whileTap={{ scale: 0.97 }}
            className="rounded-2xl overflow-hidden"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="relative" style={{ height: 120 }}>
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(26,31,46,0.9) 0%, transparent 60%)",
                }}
              />
              {mode === "delivery" && item.tag && (
                <div
                  className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs"
                  style={{
                    background: `${item.tagColor}30`,
                    border: `1px solid ${item.tagColor}`,
                    color: item.tagColor,
                    fontFamily: "Cairo, sans-serif",
                  }}
                >
                  {item.tag}
                </div>
              )}
              {mode === "home" && (
                <div className="absolute bottom-1 right-2">
                  <span
                    style={{
                      color: "#00E676",
                      fontSize: "0.7rem",
                      fontFamily: "Cairo, sans-serif",
                    }}
                  >
                    ⏱ {item.prepTime}
                  </span>
                </div>
              )}
            </div>
            <div className="p-3">
              <h4
                style={{
                  color: "#fff",
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  marginBottom: "0.25rem",
                  textAlign: "right",
                }}
              >
                {item.name}
              </h4>
              <div className="flex items-center justify-between mt-2">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => mode === "delivery" && handleAdd(item)}
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    background: "rgba(0,230,118,0.15)",
                    border: "1px solid rgba(0,230,118,0.3)",
                  }}
                >
                  {mode === "delivery" ? (
                    <Plus size={14} color="#00E676" />
                  ) : (
                    <ChefHat size={14} color="#00E676" />
                  )}
                </motion.button>
                <div className="text-right">
                  <div
                    style={{
                      color: mode === "delivery" ? "#00E676" : "#6C63FF",
                      fontWeight: 700,
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.9rem",
                    }}
                  >
                    {mode === "delivery"
                      ? `${item.price} ريال يمني`
                      : item.difficulty}
                  </div>
                  <div
                    style={{
                      color: "#6B7280",
                      fontSize: "0.7rem",
                      fontFamily: "Cairo, sans-serif",
                    }}
                  >
                    🔥 {item.calories} سعرة
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div
        className="mx-5 mt-4 mb-4 p-4 rounded-2xl"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px solid rgba(0,230,118,0.15)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <span
            className="px-2 py-0.5 rounded-full text-xs"
            style={{
              background: "rgba(0,230,118,0.12)",
              color: "#00E676",
              fontFamily: "Cairo, sans-serif",
              fontWeight: 700,
              border: "1px solid rgba(0,230,118,0.25)",
            }}
          >
            قيد التوصيل 🔴
          </span>
          <h4
            style={{
              color: "#fff",
              fontWeight: 700,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            تتبع طلبك 📍
          </h4>
        </div>

        <div
          className="relative w-full h-32 rounded-2xl overflow-hidden mb-3"
          style={{
            background: "rgba(10,14,23,0.8)",
            border: "1px solid rgba(0,230,118,0.1)",
          }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(0,230,118,0.04), rgba(108,99,255,0.04))",
            }}
          >
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute w-full h-px"
                style={{
                  top: `${20 * i + 10}%`,
                  background: "rgba(255,255,255,0.04)",
                }}
              />
            ))}
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute h-full w-px"
                style={{
                  left: `${20 * i + 10}%`,
                  background: "rgba(255,255,255,0.04)",
                }}
              />
            ))}
          </div>
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 120">
            <path
              d="M30,90 Q120,40 220,60"
              stroke="rgba(0,230,118,0.4)"
              strokeWidth="2"
              strokeDasharray="6 3"
              fill="none"
            />
          </svg>
          <div className="absolute bottom-4 right-10 flex flex-col items-center">
            <span style={{ fontSize: "1.2rem" }}>🏠</span>
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#00E676" }}
            />
          </div>
          <motion.div
            animate={{
              left: ["12%", "50%", "65%"],
              top: ["70%", "35%", "47%"],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "linear",
              repeatType: "reverse",
            }}
            className="absolute flex flex-col items-center"
            style={{ transform: "translate(-50%, -50%)" }}
          >
            <span style={{ fontSize: "1.4rem" }}>🛵</span>
          </motion.div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} style={{ color: "#FFD93D", fontSize: "0.7rem" }}>
                  ⭐
                </span>
              ))}
            </div>
            <span
              style={{
                color: "#6B7280",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.75rem",
              }}
            >
              4.9
            </span>
          </div>
          <div className="text-right">
            <p
              style={{
                color: "#fff",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 700,
                fontSize: "0.9rem",
              }}
            >
              محمد العزاني 🧑‍💼
            </p>
            <p
              style={{
                color: "#00E676",
                fontFamily: "Cairo, sans-serif",
                fontSize: "0.78rem",
              }}
            >
              يصل بعد 10 دقائق
            </p>
          </div>
        </div>
      </div>

      <div className="mx-5 mb-4">
        <h4
          style={{
            color: "#fff",
            fontFamily: "Cairo, sans-serif",
            fontWeight: 700,
            textAlign: "right",
            marginBottom: "0.75rem",
          }}
        >
          باقات الكريدت 💎
        </h4>
        <div className="flex flex-col gap-2">
          {[
            { gems: 100, price: 900, color: "#6B7280", bonus: "" },
            { gems: 300, price: 1900, color: "#6C63FF", bonus: "+30 مجاناً" },
            {
              gems: 500,
              price: 2900,
              color: "#00E676",
              bonus: "+100 مجاناً",
              popular: true,
            },
          ].map((pkg) => (
            <div
              key={pkg.gems}
              className="flex items-center gap-3 p-3 rounded-2xl relative"
              style={{
                background: pkg.popular
                  ? "rgba(0,230,118,0.08)"
                  : "rgba(26,31,46,0.9)",
                border: `1px solid ${pkg.popular ? "rgba(0,230,118,0.25)" : "rgba(255,255,255,0.06)"}`,
              }}
            >
              {pkg.popular && (
                <div
                  className="absolute -top-2 left-3 px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(0,230,118,0.9)",
                    color: "#0A0E17",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.65rem",
                    fontWeight: 800,
                  }}
                >
                  الأفضل قيمة
                </div>
              )}
              <motion.button
                whileTap={{ scale: 0.96 }}
                className="px-4 py-2 rounded-xl flex-shrink-0"
                style={{
                  background: `${pkg.color}15`,
                  border: `1px solid ${pkg.color}40`,
                  color: pkg.color,
                  fontFamily: "Cairo, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                }}
              >
                شراء
              </motion.button>
              <div className="flex-1 text-right">
                <div className="flex items-center gap-2 justify-end">
                  {pkg.bonus && (
                    <span
                      className="px-2 py-0.5 rounded-full text-xs"
                      style={{
                        background: "rgba(255,184,0,0.12)",
                        color: "#FFD93D",
                        fontFamily: "Cairo, sans-serif",
                        border: "1px solid rgba(255,184,0,0.2)",
                      }}
                    >
                      {pkg.bonus}
                    </span>
                  )}
                  <span
                    style={{
                      color: "#fff",
                      fontFamily: "Cairo, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    💎 {pkg.gems} كريدت
                  </span>
                </div>
                <span
                  style={{
                    color: pkg.color,
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 800,
                    fontSize: "0.95rem",
                  }}
                >
                  {pkg.price.toLocaleString()} ريال يمني
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {cartOpen && <CartModal onClose={() => setCartOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
