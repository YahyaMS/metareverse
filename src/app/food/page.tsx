"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { 
  Apple, 
  Plus, 
  Camera, 
  Search,
  Utensils,
  Calculator,
  TrendingUp,
  Target,
  Clock,
  Zap,
  Wheat,
  Beef,
  Milk,
  Carrot,
  ChefHat,
  Brain
} from 'lucide-react'
import AIMealPlanner from '@/components/ai/ai-meal-planner'

interface FoodItem {
  name: string
  quantity: number
  unit: string
  carbs: number
  calories: number
  protein: number
  fat: number
  fiber: number
}

interface Meal {
  id: string
  mealType: string
  timestamp: string
  foods: FoodItem[]
  totalCarbs: number
  totalCalories: number
  totalProtein: number
  totalFat: number
  photoUrl?: string
  notes?: string
}

const mealTypes = [
  { value: 'breakfast', label: 'Breakfast', icon: Utensils },
  { value: 'lunch', label: 'Lunch', icon: Utensils },
  { value: 'dinner', label: 'Dinner', icon: Utensils },
  { value: 'snack', label: 'Snack', icon: Apple }
]

const foodDatabase = [
  { name: 'Brown Rice', unit: 'cup', carbs: 45, calories: 216, protein: 5, fat: 1.8, fiber: 3.5 },
  { name: 'Grilled Chicken Breast', unit: '100g', carbs: 0, calories: 165, protein: 31, fat: 3.6, fiber: 0 },
  { name: 'Broccoli', unit: 'cup', carbs: 6, calories: 25, protein: 3, fat: 0.3, fiber: 2.4 },
  { name: 'Whole Wheat Bread', unit: 'slice', carbs: 12, calories: 80, protein: 4, fat: 1, fiber: 2 },
  { name: 'Greek Yogurt', unit: 'cup', carbs: 9, calories: 130, protein: 20, fat: 0, fiber: 0 },
  { name: 'Almonds', unit: 'oz', carbs: 6, calories: 164, protein: 6, fat: 14, fiber: 3.5 },
  { name: 'Salmon', unit: '100g', carbs: 0, calories: 208, protein: 20, fat: 13, fiber: 0 },
  { name: 'Sweet Potato', unit: 'medium', carbs: 24, calories: 103, protein: 2.3, fat: 0.2, fiber: 3.8 },
  { name: 'Avocado', unit: 'half', carbs: 9, calories: 160, protein: 2, fat: 15, fiber: 7 },
  { name: 'Spinach', unit: 'cup', carbs: 1.1, calories: 7, protein: 0.9, fat: 0.1, fiber: 0.7 }
]

export default function FoodLogging() {
  const [meals, setMeals] = useState<Meal[]>([
    {
      id: '1',
      mealType: 'breakfast',
      timestamp: '2024-01-15T08:00:00Z',
      foods: [
        { name: 'Greek Yogurt', quantity: 1, unit: 'cup', carbs: 9, calories: 130, protein: 20, fat: 0, fiber: 0 },
        { name: 'Almonds', quantity: 1, unit: 'oz', carbs: 6, calories: 164, protein: 6, fat: 14, fiber: 3.5 }
      ],
      totalCarbs: 15,
      totalCalories: 294,
      totalProtein: 26,
      totalFat: 14,
      notes: 'Healthy breakfast with protein'
    },
    {
      id: '2',
      mealType: 'lunch',
      timestamp: '2024-01-15T12:30:00Z',
      foods: [
        { name: 'Grilled Chicken Breast', quantity: 150, unit: 'g', carbs: 0, calories: 247.5, protein: 46.5, fat: 5.4, fiber: 0 },
        { name: 'Brown Rice', quantity: 1, unit: 'cup', carbs: 45, calories: 216, protein: 5, fat: 1.8, fiber: 3.5 },
        { name: 'Broccoli', quantity: 1, unit: 'cup', carbs: 6, calories: 25, protein: 3, fat: 0.3, fiber: 2.4 }
      ],
      totalCarbs: 51,
      totalCalories: 488.5,
      totalProtein: 54.5,
      totalFat: 7.5
    }
  ])

  const [newMeal, setNewMeal] = useState({
    mealType: '',
    foods: [] as FoodItem[],
    notes: '',
    photoUrl: ''
  })

  const [currentFood, setCurrentFood] = useState({
    name: '',
    quantity: '',
    unit: '',
    carbs: '',
    calories: '',
    protein: '',
    fat: '',
    fiber: ''
  })

  const [showForm, setShowForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [dailyTargets, setDailyTargets] = useState({
    calories: 2000,
    carbs: 250,
    protein: 150,
    fat: 65
  })

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const getDailyTotals = () => {
    const today = new Date().toDateString()
    const todayMeals = meals.filter(meal => new Date(meal.timestamp).toDateString() === today)
    
    return todayMeals.reduce((totals, meal) => ({
      calories: totals.calories + meal.totalCalories,
      carbs: totals.carbs + meal.totalCarbs,
      protein: totals.protein + meal.totalProtein,
      fat: totals.fat + meal.totalFat
    }), { calories: 0, carbs: 0, protein: 0, fat: 0 })
  }

  const addFoodToMeal = () => {
    if (!currentFood.name || !currentFood.quantity || !currentFood.unit) return

    const food: FoodItem = {
      name: currentFood.name,
      quantity: parseFloat(currentFood.quantity),
      unit: currentFood.unit,
      carbs: parseFloat(currentFood.carbs) || 0,
      calories: parseFloat(currentFood.calories) || 0,
      protein: parseFloat(currentFood.protein) || 0,
      fat: parseFloat(currentFood.fat) || 0,
      fiber: parseFloat(currentFood.fiber) || 0
    }

    setNewMeal(prev => ({
      ...prev,
      foods: [...prev.foods, food]
    }))

    setCurrentFood({
      name: '',
      quantity: '',
      unit: '',
      carbs: '',
      calories: '',
      protein: '',
      fat: '',
      fiber: ''
    })
  }

  const removeFoodFromMeal = (index: number) => {
    setNewMeal(prev => ({
      ...prev,
      foods: prev.foods.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newMeal.mealType || newMeal.foods.length === 0) {
      return
    }

    const totals = newMeal.foods.reduce((acc, food) => ({
      carbs: acc.carbs + food.carbs,
      calories: acc.calories + food.calories,
      protein: acc.protein + food.protein,
      fat: acc.fat + food.fat
    }), { carbs: 0, calories: 0, protein: 0, fat: 0 })

    const meal: Meal = {
      id: Date.now().toString(),
      mealType: newMeal.mealType,
      timestamp: new Date().toISOString(),
      foods: newMeal.foods,
      totalCarbs: totals.carbs,
      totalCalories: totals.calories,
      totalProtein: totals.protein,
      totalFat: totals.fat,
      notes: newMeal.notes || undefined,
      photoUrl: newMeal.photoUrl || undefined
    }

    setMeals([meal, ...meals])
    setNewMeal({
      mealType: '',
      foods: [],
      notes: '',
      photoUrl: ''
    })
    setShowForm(false)
  }

  const selectFoodFromDatabase = (food: typeof foodDatabase[0]) => {
    setCurrentFood({
      name: food.name,
      quantity: '1',
      unit: food.unit,
      carbs: food.carbs.toString(),
      calories: food.calories.toString(),
      protein: food.protein.toString(),
      fat: food.fat.toString(),
      fiber: food.fiber.toString()
    })
  }

  const filteredFoods = foodDatabase.filter(food =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const dailyTotals = getDailyTotals()
  const progressPercentages = {
    calories: Math.min((dailyTotals.calories / dailyTargets.calories) * 100, 100),
    carbs: Math.min((dailyTotals.carbs / dailyTargets.carbs) * 100, 100),
    protein: Math.min((dailyTotals.protein / dailyTargets.protein) * 100, 100),
    fat: Math.min((dailyTotals.fat / dailyTargets.fat) * 100, 100)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Food Logging
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Track your meals and monitor nutritional intake
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-2" />
            {showForm ? 'Cancel' : 'Log Meal'}
          </Button>
        </div>

        {/* Daily Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Calories</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{dailyTotals.calories}</div>
                <div className="text-sm text-muted-foreground">/ {dailyTargets.calories}</div>
              </div>
              <Progress value={progressPercentages.calories} className="mt-2 h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                {progressPercentages.calories.toFixed(0)}% of daily goal
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Carbs</CardTitle>
              <Wheat className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{dailyTotals.carbs}g</div>
                <div className="text-sm text-muted-foreground">/ {dailyTargets.carbs}g</div>
              </div>
              <Progress value={progressPercentages.carbs} className="mt-2 h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                {progressPercentages.carbs.toFixed(0)}% of daily goal
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Protein</CardTitle>
              <Beef className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{dailyTotals.protein}g</div>
                <div className="text-sm text-muted-foreground">/ {dailyTargets.protein}g</div>
              </div>
              <Progress value={progressPercentages.protein} className="mt-2 h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                {progressPercentages.protein.toFixed(0)}% of daily goal
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fat</CardTitle>
              <Milk className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{dailyTotals.fat}g</div>
                <div className="text-sm text-muted-foreground">/ {dailyTargets.fat}g</div>
              </div>
              <Progress value={progressPercentages.fat} className="mt-2 h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                {progressPercentages.fat.toFixed(0)}% of daily goal
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="meals" className="space-y-4">
          <TabsList>
            <TabsTrigger value="meals">Today's Meals</TabsTrigger>
            <TabsTrigger value="diary">Food Diary</TabsTrigger>
            <TabsTrigger value="analysis">Nutrition Analysis</TabsTrigger>
            <TabsTrigger value="ai-meal-planner">AI Meal Planner</TabsTrigger>
          </TabsList>

          <TabsContent value="meals" className="space-y-4">
            {/* Add Meal Form */}
            {showForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Log New Meal</CardTitle>
                  <CardDescription>Add foods and track your nutritional intake</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <Label htmlFor="mealType">Meal Type</Label>
                      <Select value={newMeal.mealType} onValueChange={(value) => setNewMeal(prev => ({ ...prev, mealType: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select meal type" />
                        </SelectTrigger>
                        <SelectContent>
                          {mealTypes.map(type => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Add Foods</Label>
                      <div className="space-y-4">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Input
                              placeholder="Search foods..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                            />
                          </div>
                        </div>

                        {searchTerm && (
                          <Card>
                            <CardContent className="p-4">
                              <div className="space-y-2 max-h-40 overflow-y-auto">
                                {filteredFoods.map(food => (
                                  <div
                                    key={food.name}
                                    className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                                    onClick={() => selectFoodFromDatabase(food)}
                                  >
                                    <div>
                                      <div className="font-medium">{food.name}</div>
                                      <div className="text-sm text-muted-foreground">
                                        {food.calories} cal per {food.unit}
                                      </div>
                                    </div>
                                    <Button type="button" variant="outline" size="sm">
                                      Add
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="foodName">Food Name</Label>
                            <Input
                              id="foodName"
                              value={currentFood.name}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Enter food name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="quantity">Quantity</Label>
                            <Input
                              id="quantity"
                              type="number"
                              step="0.1"
                              value={currentFood.quantity}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, quantity: e.target.value }))}
                              placeholder="1"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="unit">Unit</Label>
                            <Input
                              id="unit"
                              value={currentFood.unit}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, unit: e.target.value }))}
                              placeholder="cup, piece, oz"
                            />
                          </div>
                          <div>
                            <Label htmlFor="calories">Calories</Label>
                            <Input
                              id="calories"
                              type="number"
                              value={currentFood.calories}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, calories: e.target.value }))}
                              placeholder="0"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="carbs">Carbs (g)</Label>
                            <Input
                              id="carbs"
                              type="number"
                              step="0.1"
                              value={currentFood.carbs}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, carbs: e.target.value }))}
                              placeholder="0"
                            />
                          </div>
                          <div>
                            <Label htmlFor="protein">Protein (g)</Label>
                            <Input
                              id="protein"
                              type="number"
                              step="0.1"
                              value={currentFood.protein}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, protein: e.target.value }))}
                              placeholder="0"
                            />
                          </div>
                          <div>
                            <Label htmlFor="fat">Fat (g)</Label>
                            <Input
                              id="fat"
                              type="number"
                              step="0.1"
                              value={currentFood.fat}
                              onChange={(e) => setCurrentFood(prev => ({ ...prev, fat: e.target.value }))}
                              placeholder="0"
                            />
                          </div>
                        </div>

                        <Button type="button" onClick={addFoodToMeal} disabled={!currentFood.name || !currentFood.quantity}>
                          <Plus className="w-4 h-4 mr-2" />
                          Add Food to Meal
                        </Button>
                      </div>
                    </div>

                    {newMeal.foods.length > 0 && (
                      <div>
                        <Label>Foods in Meal</Label>
                        <div className="space-y-2 mt-2">
                          {newMeal.foods.map((food, index) => (
                            <div key={index} className="flex items-center justify-between p-3 border rounded">
                              <div>
                                <div className="font-medium">{food.quantity} {food.unit} {food.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {food.calories} cal • {food.carbs}g carbs • {food.protein}g protein • {food.fat}g fat
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => removeFoodFromMeal(index)}
                              >
                                Remove
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <Label htmlFor="notes">Notes (optional)</Label>
                      <Textarea
                        id="notes"
                        value={newMeal.notes}
                        onChange={(e) => setNewMeal(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Add any notes about this meal..."
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={!newMeal.mealType || newMeal.foods.length === 0}>
                        Save Meal
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Today's Meals */}
            <div className="space-y-4">
              {mealTypes.map(mealType => {
                const mealTypeMeals = meals.filter(meal => 
                  meal.mealType === mealType.value && 
                  new Date(meal.timestamp).toDateString() === new Date().toDateString()
                )

                return (
                  <Card key={mealType.value}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <mealType.icon className="h-5 w-5" />
                        {mealType.label}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {mealTypeMeals.length > 0 ? (
                        <div className="space-y-4">
                          {mealTypeMeals.map(meal => (
                            <div key={meal.id} className="border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <div className="text-sm text-muted-foreground">
                                    {formatTimestamp(meal.timestamp)}
                                  </div>
                                  <div className="flex gap-2 mt-2">
                                    <Badge variant="outline">{meal.totalCalories} cal</Badge>
                                    <Badge variant="outline">{meal.totalCarbs}g carbs</Badge>
                                    <Badge variant="outline">{meal.totalProtein}g protein</Badge>
                                    <Badge variant="outline">{meal.totalFat}g fat</Badge>
                                  </div>
                                </div>
                              </div>
                              <div className="space-y-2">
                                {meal.foods.map((food, index) => (
                                  <div key={index} className="flex justify-between text-sm">
                                    <span>{food.quantity} {food.unit} {food.name}</span>
                                    <span className="text-muted-foreground">{food.calories} cal</span>
                                  </div>
                                ))}
                              </div>
                              {meal.notes && (
                                <div className="mt-2 text-sm text-muted-foreground">
                                  {meal.notes}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No {mealType.label.toLowerCase()} logged today
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="diary" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Food Diary</CardTitle>
                <CardDescription>Your complete meal history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {meals.map(meal => {
                    const mealTypeInfo = mealTypes.find(t => t.value === meal.mealType)
                    const MealIcon = mealTypeInfo?.icon || Utensils
                    
                    return (
                      <div key={meal.id} className="border rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <MealIcon className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{mealTypeInfo?.label}</div>
                            <div className="text-sm text-muted-foreground">
                              {formatTimestamp(meal.timestamp)}
                            </div>
                          </div>
                          <div className="ml-auto flex gap-2">
                            <Badge variant="outline">{meal.totalCalories} cal</Badge>
                            <Badge variant="outline">{meal.totalCarbs}g carbs</Badge>
                          </div>
                        </div>
                        <div className="space-y-1">
                          {meal.foods.map((food, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span>{food.quantity} {food.unit} {food.name}</span>
                              <span className="text-muted-foreground">{food.calories} cal</span>
                            </div>
                          ))}
                        </div>
                        {meal.notes && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            {meal.notes}
                          </div>
                        )}
                      </div>
                    )
                  })}
                  {meals.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No meals logged yet. Start tracking your nutrition!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Macronutrient Breakdown</CardTitle>
                  <CardDescription>Distribution of calories by macronutrient</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Carbs</span>
                        <span>{((dailyTotals.carbs * 4) / Math.max(dailyTotals.calories, 1) * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={(dailyTotals.carbs * 4) / Math.max(dailyTotals.calories, 1) * 100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Protein</span>
                        <span>{((dailyTotals.protein * 4) / Math.max(dailyTotals.calories, 1) * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={(dailyTotals.protein * 4) / Math.max(dailyTotals.calories, 1) * 100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Fat</span>
                        <span>{((dailyTotals.fat * 9) / Math.max(dailyTotals.calories, 1) * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={(dailyTotals.fat * 9) / Math.max(dailyTotals.calories, 1) * 100} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Nutrition Goals</CardTitle>
                  <CardDescription>Your daily targets and progress</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Calories</span>
                      <span className="font-semibold">{dailyTotals.calories} / {dailyTargets.calories}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Carbs</span>
                      <span className="font-semibold">{dailyTotals.carbs}g / {dailyTargets.carbs}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Protein</span>
                      <span className="font-semibold">{dailyTotals.protein}g / {dailyTargets.protein}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fat</span>
                      <span className="font-semibold">{dailyTotals.fat}g / {dailyTargets.fat}g</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Meal Patterns</CardTitle>
                <CardDescription>Your eating habits and patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {mealTypes.map(mealType => {
                    const mealCount = meals.filter(meal => meal.mealType === mealType.value).length
                    const avgCalories = mealCount > 0 
                      ? meals.filter(meal => meal.mealType === mealType.value).reduce((sum, meal) => sum + meal.totalCalories, 0) / mealCount
                      : 0
                    
                    return (
                      <div key={mealType.value} className="text-center">
                        <mealType.icon className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <div className="font-medium">{mealType.label}</div>
                        <div className="text-sm text-muted-foreground">{mealCount} meals</div>
                        <div className="text-sm font-medium">{avgCalories.toFixed(0)} cal avg</div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai-meal-planner" className="space-y-4">
            <AIMealPlanner 
              preferences={['Mediterranean', 'Low-carb']}
              dietaryRestrictions={['None']}
              healthGoals={['Lower blood sugar', 'Lose weight']}
              glucoseTrends={{
                trend: 'stable',
                average: 98
              }}
              timeframe="week"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}