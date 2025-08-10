'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  ChefHat, 
  RefreshCw, 
  Clock, 
  Target,
  Droplets,
  ShoppingCart,
  Utensils,
  Apple,
  TrendingUp
} from 'lucide-react'
import { useSession } from 'next-auth/react'

interface MealSuggestion {
  name: string
  type: string
  ingredients: string[]
  instructions: string
  nutrition: {
    calories: number
    carbs: number
    protein: number
    fat: number
  }
}

interface SnackOption {
  name: string
  ingredients: string[]
  benefits: string
}

interface NutritionTargets {
  dailyCalories: number
  carbs: number
  protein: number
  fat: number
  fiber: number
}

interface AIMealPlan {
  mealStructure: {
    breakfast: string
    lunch: string
    dinner: string
    snacks: string
  }
  mealSuggestions: MealSuggestion[]
  snackOptions: SnackOption[]
  nutritionTargets: NutritionTargets
  bloodSugarTips: string[]
  hydration: {
    dailyWaterLiters: number
    tips: string[]
  }
  shoppingList: string[]
}

interface AIMealPlannerProps {
  preferences?: string[]
  dietaryRestrictions?: string[]
  healthGoals?: string[]
  glucoseTrends?: {
    trend?: string
    average?: number
  }
  timeframe?: string
}

export default function AIMealPlanner({
  preferences = [],
  dietaryRestrictions = [],
  healthGoals = [],
  glucoseTrends = {},
  timeframe = 'week'
}: AIMealPlannerProps) {
  const { data: session } = useSession()
  const [mealPlan, setMealPlan] = useState<AIMealPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateMealPlan = async () => {
    if (!session?.user?.id) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/meals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preferences,
          dietaryRestrictions,
          healthGoals,
          glucoseTrends,
          timeframe
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate meal plan')
      }

      const data = await response.json()
      setMealPlan(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      generateMealPlan()
    }
  }, [session, preferences, dietaryRestrictions, healthGoals, glucoseTrends, timeframe])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" />
            AI Meal Planner
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-green-600" />
            <span className="ml-2">Creating your personalized meal plan...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChefHat className="h-5 w-5" />
            AI Meal Planner
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">Unable to generate meal plan</p>
            <Button onClick={generateMealPlan}>Try Again</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!mealPlan) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Nutrition Targets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Daily Nutrition Targets
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {mealPlan.nutritionTargets.dailyCalories}
              </div>
              <div className="text-sm text-gray-600">Calories</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {mealPlan.nutritionTargets.carbs}g
              </div>
              <div className="text-sm text-gray-600">Carbs</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {mealPlan.nutritionTargets.protein}g
              </div>
              <div className="text-sm text-gray-600">Protein</div>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {mealPlan.nutritionTargets.fat}g
              </div>
              <div className="text-sm text-gray-600">Fat</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {mealPlan.nutritionTargets.fiber}g
              </div>
              <div className="text-sm text-gray-600">Fiber</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="meals" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="meals">Meal Plan</TabsTrigger>
          <TabsTrigger value="snacks">Snacks</TabsTrigger>
          <TabsTrigger value="tips">Health Tips</TabsTrigger>
          <TabsTrigger value="shopping">Shopping List</TabsTrigger>
        </TabsList>

        <TabsContent value="meals" className="space-y-4">
          {/* Meal Structure */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Daily Meal Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Breakfast</h4>
                  <p className="text-sm text-blue-700">{mealPlan.mealStructure.breakfast}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Lunch</h4>
                  <p className="text-sm text-green-700">{mealPlan.mealStructure.lunch}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">Dinner</h4>
                  <p className="text-sm text-purple-700">{mealPlan.mealStructure.dinner}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-semibold text-yellow-900 mb-2">Snacks</h4>
                  <p className="text-sm text-yellow-700">{mealPlan.mealStructure.snacks}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Meal Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mealPlan.mealSuggestions.map((meal, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{meal.name}</CardTitle>
                    <Badge variant="outline">{meal.type}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h5 className="font-medium text-sm mb-1">Ingredients:</h5>
                      <div className="flex flex-wrap gap-1">
                        {meal.ingredients.map((ingredient, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {ingredient}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="font-medium text-sm mb-1">Instructions:</h5>
                      <p className="text-sm text-gray-600">{meal.instructions}</p>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-xs font-medium">{meal.nutrition.calories}</div>
                        <div className="text-xs text-gray-500">cal</div>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-xs font-medium">{meal.nutrition.carbs}g</div>
                        <div className="text-xs text-gray-500">carbs</div>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-xs font-medium">{meal.nutrition.protein}g</div>
                        <div className="text-xs text-gray-500">protein</div>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <div className="text-xs font-medium">{meal.nutrition.fat}g</div>
                        <div className="text-xs text-gray-500">fat</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="snacks" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mealPlan.snackOptions.map((snack, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Apple className="h-5 w-5" />
                    {snack.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h5 className="font-medium text-sm mb-1">Ingredients:</h5>
                      <div className="flex flex-wrap gap-1">
                        {snack.ingredients.map((ingredient, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {ingredient}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="font-medium text-sm mb-1">Health Benefits:</h5>
                      <p className="text-sm text-gray-600">{snack.benefits}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tips" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Blood Sugar Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Blood Sugar Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mealPlan.bloodSugarTips.map((tip, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-sm text-gray-700">{tip}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Hydration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Droplets className="h-5 w-5" />
                  Hydration Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-4 bg-cyan-50 rounded-lg">
                    <div className="text-3xl font-bold text-cyan-600">
                      {mealPlan.hydration.dailyWaterLiters}L
                    </div>
                    <div className="text-sm text-gray-600">Daily Water Goal</div>
                  </div>
                  
                  <div className="space-y-2">
                    <h5 className="font-medium text-sm">Hydration Tips:</h5>
                    {mealPlan.hydration.tips.map((tip, index) => (
                      <div key={index} className="flex items-start gap-3 p-2 bg-cyan-50 rounded-lg">
                        <div className="w-2 h-2 bg-cyan-500 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-gray-700">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="shopping" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Shopping List
              </CardTitle>
              <CardDescription>
                All ingredients you'll need for your meal plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {mealPlan.shoppingList.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                    <Utensils className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={generateMealPlan} variant="outline" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Generate New Meal Plan
        </Button>
      </div>
    </div>
  )
}