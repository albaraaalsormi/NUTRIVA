import { supabase } from './supabase'

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY

// قائمة وجبات سابقة لتجنب التكرار
const usedMeals = []

function generateUniquePrompt(mealTime, macros, allergies, dislikes, goal) {
  const previousMeals = usedMeals.slice(-10).join('، ')
  
  return `أنت شيف محترف وأخصائي تغذية سعودي. ولّد وجبة ${mealTime} عربية صحية ومبتكرة.

🍽️ نوع الوجبة: ${mealTime}
📊 القيم الغذائية:
- السعرات: ${macros.calories} سعرة (±10%)
- البروتين: ${macros.protein} جرام (±5g)
- الكربوهيدرات: ${macros.carbs} جرام (±5g)
- الدهون: ${macros.fats} جرام (±3g)

🚫 ممنوع (حساسيات): ${allergies?.join('، ') || 'لا يوجد'}
❌ ممنوع (مكروهات): ${dislikes?.join('، ') || 'لا يوجد'}
🎯 الهدف: ${goal}

🧠 تعليمات مهمة:
1. الوجبة يجب أن تكون مناسبة لوقت ${mealTime}
2. فطور = خفيف ومغذي (بيض، شوفان، فواكه، خبز...)
3. غداء = مشبع ومتكامل (أرز، دجاج، لحم، خضروات...)
4. عشاء = خفيف وسهل الهضم (سمك، سلطات، شوربات...)
5. وجبة خفيفة = سناك صحي (مكسرات، فواكه، زبادي...)
6. لا تكرر هذه الوجبات: ${previousMeals || 'لا يوجد'}

📝 أعد JSON فقط:
{
  "name": "اسم الوجبة بالعربية",
  "description": "وصف مختصر",
  "ingredients": ["مكون - كمية"],
  "instructions": "طريقة التحضير",
  "calories": رقم,
  "protein": رقم,
  "carbs": رقم,
  "fats": رقم,
  "tags": ["وسم"]
}`
}

export async function generateMealPlan(userId, userProfile) {
  const { allergies = [], dislikes = [], goal, dailyCalories, dailyProtein, dailyCarbs, dailyFats } = userProfile

  const mealTimes = [
    { name: 'فطور', ratio: 0.25, time: 'breakfast' },
    { name: 'غداء', ratio: 0.30, time: 'lunch' },
    { name: 'عشاء', ratio: 0.25, time: 'dinner' },
    { name: 'وجبة خفيفة 1', ratio: 0.10, time: 'snack1' },
    { name: 'وجبة خفيفة 2', ratio: 0.10, time: 'snack2' },
  ]

  const meals = []
  usedMeals.length = 0 // مسح الذاكرة المؤقتة

  for (const meal of mealTimes) {
    const macros = {
      calories: Math.round(dailyCalories * meal.ratio),
      protein: Math.round(dailyProtein * meal.ratio),
      carbs: Math.round(dailyCarbs * meal.ratio),
      fats: Math.round(dailyFats * meal.ratio),
    }

    const prompt = generateUniquePrompt(meal.name, macros, allergies, dislikes, goal)

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'أنت شيف محترف. أجب بصيغة JSON فقط.' },
            { role: 'user', content: prompt }
          ],
          temperature: 1.0,
          max_tokens: 500
        })
      })

      const data = await response.json()
      const content = data.choices[0].message.content
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      const mealData = JSON.parse(jsonMatch[0])

      usedMeals.push(mealData.name)

      meals.push({
        ...mealData,
        meal_time: meal.time,
        meal_date: new Date().toISOString().split('T')[0],
        user_id: userId,
        is_used: false,
        created_at: new Date()
      })
    } catch (error) {
      console.error(`Error: ${meal.name}`, error)
      meals.push({
        name: `${meal.name} صحي متنوع`,
        description: 'وجبة احتياطية',
        ingredients: ['مكونات موسمية طازجة'],
        instructions: 'تحضير حسب الرغبة',
        calories: macros.calories,
        protein: macros.protein,
        carbs: macros.carbs,
        fats: macros.fats,
        tags: ['صحي', 'متنوع'],
        meal_time: meal.time,
        meal_date: new Date().toISOString().split('T')[0],
        user_id: userId,
        is_used: false,
        created_at: new Date()
      })
    }
  }

  // حفظ في قاعدة البيانات
  const { error } = await supabase.from('ai_generated_meals').insert(meals)
  if (error) console.error('Error saving:', error)

  return meals
}
