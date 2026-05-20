import { useState } from "react";
import { useApp } from "../context/AppContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Share2,
  Plus,
  X,
  Check,
  Camera,
  Users,
} from "lucide-react";

const initialPosts = [
  {
    id: 1,
    user: "سارة م.",
    avatar: "س",
    meal: "أرز بالدجاج والكركم 🍛",
    calories: 520,
    image:
      "https://images.unsplash.com/photo-1778449588437-97bd47f88276?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    likes: 42,
    comments: 8,
    time: "منذ ساعة",
    liked: false,
    recipe: "دجاج مشوي مع أرز بني وتوابل كركم وزنجبيل",
  },
  {
    id: 2,
    user: "عمر ك.",
    avatar: "ع",
    meal: "سلطة كينوا بالأفوكادو 🥑",
    calories: 380,
    image:
      "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    likes: 27,
    comments: 5,
    time: "منذ ساعتين",
    liked: false,
    recipe: "كينوا مسلوق مع أفوكادو وطماطم كرزية وليمون",
  },
  {
    id: 3,
    user: "لميس ع.",
    avatar: "ل",
    meal: "سالمون مشوي مع خضروات 🐟",
    calories: 490,
    image:
      "https://images.unsplash.com/photo-1588428894220-ae6af96e8c2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    likes: 61,
    comments: 14,
    time: "منذ 3 ساعات",
    liked: true,
  },
  {
    id: 4,
    user: "فيصل ن.",
    avatar: "ف",
    meal: "شوفان الصباح بالموز 🌾",
    calories: 320,
    image:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    likes: 19,
    comments: 3,
    time: "منذ 5 ساعات",
    liked: false,
    recipe: "شوفان مع حليب لوز وموزة وعسل وقرفة",
  },
  {
    id: 5,
    user: "نور ف.",
    avatar: "ن",
    meal: "بروتين شيك الفراولة 🍓",
    calories: 280,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    likes: 35,
    comments: 7,
    time: "منذ 6 ساعات",
    liked: false,
  },
];

function ShareMealModal({ onClose, onPost }) {
  const { userProfile } = useApp();
  const [meal, setMeal] = useState("");
  const [recipe, setRecipe] = useState("");
  const [calories, setCalories] = useState("");
  const [posted, setPosted] = useState(false);

  const handlePost = () => {
    if (!meal.trim()) return;
    onPost({
      id: Date.now(),
      user: userProfile?.name || "Guest",
      avatar: (userProfile?.name || "Guest").charAt(0),
      meal: meal.trim(),
      calories: parseInt(calories) || 0,
      image:
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
      likes: 0,
      comments: 0,
      time: "الآن",
      liked: false,
      recipe: recipe.trim(),
    });
    setPosted(true);
    setTimeout(onClose, 1500);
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
        className="w-full rounded-t-3xl p-6 pb-10"
        style={{ background: "#1A1F2E", maxWidth: "430px", margin: "0 auto" }}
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
            شارك وجبتك 📸
          </h3>
          <button onClick={handlePost}>
            <Check size={22} color="#00E676" />
          </button>
        </div>

        {posted ? (
          <div className="flex flex-col items-center py-8 gap-3">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring" }}
            >
              <span style={{ fontSize: "3rem" }}>🎉</span>
            </motion.div>
            <p
              style={{
                color: "#00E676",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 700,
              }}
            >
              تم نشر وجبتك!
            </p>
          </div>
        ) : (
          <>
            <div
              className="mb-4 p-8 rounded-2xl flex flex-col items-center gap-2 cursor-pointer"
              style={{
                background: "rgba(10,14,23,0.6)",
                border: "2px dashed rgba(0,230,118,0.2)",
              }}
            >
              <Camera size={32} color="#6B7280" />
              <p
                style={{
                  color: "#6B7280",
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.85rem",
                }}
              >
                اضغط لرفع صورة الوجبة
              </p>
            </div>

            <div className="mb-3">
              <label
                style={{
                  color: "#9CA3AF",
                  fontSize: "0.8rem",
                  fontFamily: "Cairo, sans-serif",
                  display: "block",
                  marginBottom: "0.3rem",
                }}
              >
                اسم الوجبة *
              </label>
              <input
                type="text"
                placeholder="مثال: أرز بالدجاج المشوي"
                value={meal}
                onChange={(e) => setMeal(e.target.value)}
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

            <div className="mb-3">
              <label
                style={{
                  color: "#9CA3AF",
                  fontSize: "0.8rem",
                  fontFamily: "Cairo, sans-serif",
                  display: "block",
                  marginBottom: "0.3rem",
                }}
              >
                السعرات الحرارية
              </label>
              <input
                type="number"
                placeholder="مثال: 450"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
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

            <div className="mb-4">
              <label
                style={{
                  color: "#9CA3AF",
                  fontSize: "0.8rem",
                  fontFamily: "Cairo, sans-serif",
                  display: "block",
                  marginBottom: "0.3rem",
                }}
              >
                الوصفة (اختياري)
              </label>
              <textarea
                placeholder="اشرح طريقة التحضير..."
                value={recipe}
                onChange={(e) => setRecipe(e.target.value)}
                rows={3}
                className="w-full py-3 pr-4 pl-4 rounded-xl outline-none resize-none"
                style={{
                  background: "rgba(10,14,23,0.8)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#fff",
                  fontFamily: "Cairo, sans-serif",
                  direction: "rtl",
                }}
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handlePost}
              className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
              style={{
                background: "linear-gradient(135deg, #00E676, #00BFA5)",
                color: "#0A0E17",
                fontFamily: "Cairo, sans-serif",
                fontWeight: 800,
              }}
            >
              <Share2 size={18} />
              <span>نشر الوجبة 📤</span>
            </motion.button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

function CommentModal({ post, onClose }) {
  const [comment, setComment] = useState("");
  const { userProfile } = useApp();
  const [comments, setComments] = useState([
    {
      id: 1,
      user: "أحمد",
      text: "ماشاء الله وجبة رائعة! 🌟",
      time: "منذ 10 دقائق",
    },
    {
      id: 2,
      user: "ريم",
      text: "هل يمكنك مشاركة الوصفة كاملة؟",
      time: "منذ 25 دقيقة",
    },
  ]);

  const addComment = () => {
    if (!comment.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: Date.now(),
        user: userProfile?.name || "Guest",
        text: comment.trim(),
        time: "الآن",
      },
    ]);
    setComment("");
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
          maxHeight: "75vh",
          maxWidth: "430px",
          margin: "0 auto",
        }}
      >
        <div
          className="overflow-y-auto flex flex-col"
          style={{ maxHeight: "75vh" }}
        >
          <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
            <div
              className="w-12 h-1.5 rounded-full"
              style={{ background: "rgba(255,255,255,0.2)" }}
            />
          </div>
          <div
            className="px-5 py-3 flex items-center justify-between flex-shrink-0"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
          >
            <button onClick={onClose}>
              <X size={22} color="#9CA3AF" />
            </button>
            <h3
              style={{
                color: "#fff",
                fontWeight: 700,
                fontFamily: "Cairo, sans-serif",
              }}
            >
              التعليقات 💬
            </h3>
            <div />
          </div>

          <div className="flex-1 px-5 py-3 overflow-y-auto">
            {comments.map((c) => (
              <div key={c.id} className="flex gap-3 mb-4">
                <div className="flex flex-col items-end flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        color: "#6B7280",
                        fontSize: "0.7rem",
                        fontFamily: "Cairo, sans-serif",
                      }}
                    >
                      {c.time}
                    </span>
                    <span
                      style={{
                        color: "#00E676",
                        fontFamily: "Cairo, sans-serif",
                        fontWeight: 700,
                        fontSize: "0.82rem",
                      }}
                    >
                      {c.user}
                    </span>
                  </div>
                  <div
                    className="mt-1 px-3 py-2 rounded-2xl rounded-tr-sm"
                    style={{
                      background: "rgba(10,14,23,0.6)",
                      maxWidth: "85%",
                    }}
                  >
                    <p
                      style={{
                        color: "#D1D5DB",
                        fontFamily: "Cairo, sans-serif",
                        fontSize: "0.85rem",
                      }}
                    >
                      {c.text}
                    </p>
                  </div>
                </div>
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{
                    background: "rgba(108,99,255,0.2)",
                    border: "1px solid rgba(108,99,255,0.3)",
                  }}
                >
                  <span
                    style={{
                      color: "#6C63FF",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                    }}
                  >
                    {c.user.charAt(0)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div
            className="px-5 py-3 flex gap-2 flex-shrink-0"
            style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
          >
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={addComment}
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background: "rgba(0,230,118,0.15)",
                border: "1px solid rgba(0,230,118,0.3)",
              }}
            >
              <Check size={18} color="#00E676" />
            </motion.button>
            <input
              type="text"
              placeholder="اكتب تعليقاً..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addComment()}
              className="flex-1 py-2.5 px-4 rounded-xl outline-none"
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
      </motion.div>
    </motion.div>
  );
}

export default function CommunityPage() {
  const [posts, setPosts] = useState(initialPosts);
  const [showShare, setShowShare] = useState(false);
  const [commentPost, setCommentPost] = useState(null);

  const toggleLike = (id) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
          : p,
      ),
    );
  };

  const handlePost = (p) => {
    setPosts((prev) => [p, ...prev]);
  };

  return (
    <div
      className="min-h-screen pb-24"
      style={{ background: "#0A0E17", fontFamily: "Cairo, sans-serif" }}
    >
      <div className="px-5 pt-12 pb-4 flex items-center justify-between">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowShare(true)}
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{
            background: "rgba(0,230,118,0.1)",
            border: "1px solid rgba(0,230,118,0.2)",
          }}
        >
          <Plus size={20} color="#00E676" />
        </motion.button>
        <div className="text-right">
          <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
            المجتمع 👥
          </h2>
          <p style={{ color: "#6B7280", fontSize: "0.85rem" }}>
            شارك وجباتك الصحية
          </p>
        </div>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ background: "rgba(108,99,255,0.1)" }}
        >
          <Users size={18} color="#6C63FF" />
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => setShowShare(true)}
        className="mx-5 mb-4 p-3 rounded-2xl flex items-center gap-3"
        style={{
          background: "rgba(26,31,46,0.9)",
          border: "1px dashed rgba(0,230,118,0.25)",
        }}
      >
        <span style={{ fontSize: "1.2rem" }}>📸</span>
        <span
          style={{
            color: "#6B7280",
            fontFamily: "Cairo, sans-serif",
            fontSize: "0.85rem",
          }}
        >
          شارك وجبتك اليوم...
        </span>
        <div
          className="mr-auto px-3 py-1 rounded-xl"
          style={{
            background: "rgba(0,230,118,0.1)",
            border: "1px solid rgba(0,230,118,0.2)",
            color: "#00E676",
            fontFamily: "Cairo, sans-serif",
            fontSize: "0.78rem",
            fontWeight: 700,
          }}
        >
          نشر
        </div>
      </motion.button>

      <div className="flex flex-col gap-4 px-5">
        {posts.map((post) => (
          <motion.div
            key={post.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl overflow-hidden"
            style={{
              background: "rgba(26,31,46,0.9)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center gap-3 p-4 pb-2">
              <div />
              <div className="flex-1 text-right">
                <p
                  style={{
                    color: "#fff",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                  }}
                >
                  {post.user}
                </p>
                <p
                  style={{
                    color: "#6B7280",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.72rem",
                  }}
                >
                  {post.time}
                </p>
              </div>
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #6C63FF, #00E676)",
                }}
              >
                <span
                  style={{ color: "#fff", fontWeight: 800, fontSize: "1rem" }}
                >
                  {post.avatar}
                </span>
              </div>
            </div>

            <div className="relative" style={{ height: 200 }}>
              <img
                src={post.image}
                alt={post.meal}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(26,31,46,0.8) 0%, transparent 60%)",
                }}
              />
              <div className="absolute bottom-3 right-4">
                <p
                  style={{
                    color: "#fff",
                    fontFamily: "Cairo, sans-serif",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                  }}
                >
                  {post.meal}
                </p>
                {post.calories > 0 && (
                  <span
                    style={{
                      color: "#00E676",
                      fontFamily: "Cairo, sans-serif",
                      fontSize: "0.78rem",
                    }}
                  >
                    🔥 {post.calories} سعرة
                  </span>
                )}
              </div>
            </div>

            {post.recipe && (
              <div className="px-4 pt-3">
                <p
                  style={{
                    color: "#9CA3AF",
                    fontFamily: "Cairo, sans-serif",
                    fontSize: "0.8rem",
                    textAlign: "right",
                  }}
                >
                  📝 {post.recipe}
                </p>
              </div>
            )}

            <div className="flex items-center px-4 py-3 gap-4">
              <span
                style={{
                  color: "#6B7280",
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.75rem",
                }}
              >
                {post.comments} تعليق
              </span>
              <span
                style={{
                  color: post.liked ? "#FF6B6B" : "#6B7280",
                  fontFamily: "Cairo, sans-serif",
                  fontSize: "0.75rem",
                }}
              >
                {post.likes} إعجاب
              </span>
              <div className="flex gap-3 mr-auto">
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setCommentPost(post)}
                >
                  <Share2 size={18} color="#6B7280" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setCommentPost(post)}
                >
                  <MessageCircle size={18} color="#6B7280" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => toggleLike(post.id)}
                >
                  <Heart
                    size={18}
                    color={post.liked ? "#FF6B6B" : "#6B7280"}
                    fill={post.liked ? "#FF6B6B" : "none"}
                  />
                </motion.button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showShare && (
          <ShareMealModal
            onClose={() => setShowShare(false)}
            onPost={handlePost}
          />
        )}
        {commentPost && (
          <CommentModal
            post={commentPost}
            onClose={() => setCommentPost(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
