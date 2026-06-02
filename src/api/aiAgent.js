
import { supabase } from "./supabase";

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function generateMealPlan(userId, userProfile) {
  const {
    allergies,
    dislikes,
    goal,
    dailyCalories,
    dailyProtein,
    dailyCarbs,
    dailyFats,
  } = userProfile;

  const mealTimes = [
    { name: "فطور", ratio: 0.25 },
    { name: "غداء", ratio: 0.3 },
    { name: "عشاء", ratio: 0.25 },
    { name: "وجبة خفيفة 1", ratio: 0.1 },
    { name: "وجبة خفيفة 2", ratio: 0.1 },
  ];

  const meals = [];

  for (const meal of mealTimes) {
    const targetCals = Math.round(dailyCalories * meal.ratio);
    const targetProtein = Math.round(dailyProtein * meal.ratio);
    const targetCarbs = Math.round(dailyCarbs * meal.ratio);
    const targetFats = Math.round(dailyFats * meal.ratio);

    const prompt = `أنت شيف محترف وأخصائي تغذية. ولّد وجبة ${meal.name} عربية صحية.

المتطلبات الغذائية:
- السعرات: ${targetCals} سعرة (±10%)
- البروتين: ${targetProtein} جرام (±5g)
- الكربوهيدرات: ${targetCarbs} جرام (±5g)
- الدهون: ${targetFats} جرام (±3g)

🚫 ممنوع استخدام (حساسيات): ${allergies?.join("، ") || "لا يوجد"}
❌ ممنوع استخدام (أكلات مكروهة): ${dislikes?.join("، ") || "لا يوجد"}
🎯 الهدف: ${goal === "lose_fat" ? "خسارة دهون" : goal === "build_muscle" ? "زيادة عضلات" : "ثبات وزن"}

📝 أعد الوجبة بصيغة JSON فقط:
{
  "name": "اسم الوجبة بالعربية",
  "description": "وصف مختصر",
  "ingredients": ["مكون 1 - كمية", "مكون 2 - كمية"],
  "instructions": "طريقة التحضير في 3-4 خطوات",
  "calories": رقم,
  "protein": رقم,
  "carbs": رقم,
  "fats": رقم,
  "tags": ["وسم1", "وسم2"]
}

🧠 مهم: نوّع الوجبات. لا تكرر نفس الوصفات. استخدم مكونات مختلفة.`;

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: "أنت شيف محترف وأخصائي تغذية. أجب بصيغة JSON فقط.",
              },
              { role: "user", content: prompt },
            ],
            temperature: 0.9,
            max_tokens: 500,
          }),
        },
      );

      const data = await response.json();
      const content = data.choices[0].message.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const mealData = JSON.parse(jsonMatch[0]);

      meals.push({
        ...mealData,
        meal_time: meal.name,
        user_id: userId,
        created_at: new Date(),
      });
    } catch (error) {
      console.error(`Error generating ${meal.name}:`, error);
      meals.push({
        name: `${meal.name} صحي`,
        description: "وجبة احتياطية",
        ingredients: ["مكونات طازجة"],
        instructions: "تحضير حسب الرغبة",
        calories: targetCals,
        protein: targetProtein,
        carbs: targetCarbs,
        fats: targetFats,
        tags: ["صحي"],
        meal_time: meal.name,
        user_id: userId,
        created_at: new Date(),
      });
    }
  }

  const { error } = await supabase.from("ai_generated_meals").insert(meals);
  if (error) console.error("Error saving meals:", error);

  return meals;
}
