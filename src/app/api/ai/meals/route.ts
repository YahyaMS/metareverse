import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { 
      preferences, 
      dietaryRestrictions, 
      healthGoals, 
      glucoseTrends,
      timeframe = 'week'
    } = await request.json()

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    const context = `
User Profile:
- Dietary Preferences: ${preferences?.join(', ') || 'None specified'}
- Dietary Restrictions: ${dietaryRestrictions?.join(', ') || 'None'}
- Health Goals: ${healthGoals?.join(', ') || 'General health improvement'}
- Glucose Trends: ${glucoseTrends?.trend || 'stable'} (Average: ${glucoseTrends?.average || 'N/A'} mg/dL)
- Timeframe: ${timeframe}

Meal Planning Requirements:
1. Focus on blood sugar control and weight management
2. Include balanced macronutrients
3. Consider glycemic index of foods
4. Provide portion guidance
5. Include meal timing suggestions
6. Consider intermittent fasting if applicable
7. Suggest healthy snacks and alternatives
`

    const prompt = `
You are an expert nutritionist specializing in diabetes and obesity management. 
Create a personalized meal plan based on the user's profile and goals.

Context:
${context}

Generate a ${timeframe}ly meal plan with the following structure:

1. **Daily Meal Structure**: Recommended meal timing and frequency
2. **Meal Suggestions**: 3-4 specific meal ideas with ingredients
3. **Snack Options**: 2-3 healthy snack suggestions
4. **Nutritional Guidelines**: Daily targets for calories, carbs, protein, fat
5. **Blood Sugar Management**: Specific tips for glucose control
6. **Hydration Recommendations**: Daily water intake goals
7. **Shopping List**: Key ingredients to purchase

Format your response as a JSON object:
{
  "mealStructure": {
    "breakfast": "time and description",
    "lunch": "time and description", 
    "dinner": "time and description",
    "snacks": "timing suggestions"
  },
  "mealSuggestions": [
    {
      "name": "Meal Name",
      "type": "breakfast|lunch|dinner|snack",
      "ingredients": ["ingredient1", "ingredient2"],
      "instructions": "Brief preparation instructions",
      "nutrition": {
        "calories": number,
        "carbs": number,
        "protein": number,
        "fat": number
      }
    }
  ],
  "snackOptions": [
    {
      "name": "Snack Name",
      "ingredients": ["ingredient1", "ingredient2"],
      "benefits": "Health benefits"
    }
  ],
  "nutritionTargets": {
    "dailyCalories": number,
    "carbs": number,
    "protein": number,
    "fat": number,
    "fiber": number
  },
  "bloodSugarTips": ["tip1", "tip2", "tip3"],
  "hydration": {
    "dailyWaterLiters": number,
    "tips": ["tip1", "tip2"]
  },
  "shoppingList": ["item1", "item2", "item3"]
}

Focus on:
- Low glycemic index foods
- High fiber content
- Lean proteins
- Healthy fats
- Complex carbohydrates
- Portion control
- Meal timing for optimal blood sugar control
`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert nutritionist specializing in diabetes and obesity management. Create evidence-based, personalized meal plans.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 1500
    })

    const responseContent = completion.choices[0]?.message?.content
    
    if (!responseContent) {
      throw new Error('No response from AI')
    }

    try {
      const mealPlan = JSON.parse(responseContent)
      return NextResponse.json(mealPlan)
    } catch (parseError) {
      // If JSON parsing fails, return structured fallback
      return NextResponse.json({
        mealStructure: {
          breakfast: "7:00 AM - High protein, low carb breakfast",
          lunch: "12:00 PM - Balanced lunch with vegetables and lean protein",
          dinner: "6:00 PM - Light dinner with healthy fats",
          snacks: "Between meals if needed"
        },
        mealSuggestions: [
          {
            name: "Greek Yogurt with Berries",
            type: "breakfast",
            ingredients: ["Greek yogurt", "Mixed berries", "Chia seeds", "Almonds"],
            instructions: "Mix all ingredients in a bowl",
            nutrition: { calories: 280, carbs: 20, protein: 20, fat: 12 }
          }
        ],
        snackOptions: [
          {
            name: "Apple with Almond Butter",
            ingredients: ["Apple", "Almond butter"],
            benefits: "Fiber and healthy fats for stable blood sugar"
          }
        ],
        nutritionTargets: {
          dailyCalories: 1800,
          carbs: 150,
          protein: 120,
          fat: 60,
          fiber: 30
        },
        bloodSugarTips: ["Eat meals at consistent times", "Combine carbs with protein"],
        hydration: {
          dailyWaterLiters: 2.5,
          tips: ["Drink water before meals", "Monitor urine color"]
        },
        shoppingList: ["Greek yogurt", "Berries", "Apples", "Almonds"]
      })
    }

  } catch (error) {
    console.error('AI meal planning error:', error)
    return NextResponse.json(
      { error: 'Failed to generate meal plan' },
      { status: 500 }
    )
  }
}