import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get("timeRange") || "7d"

    // Calculate date range based on timeRange
    const now = new Date()
    let startDate = new Date()
    
    switch (timeRange) {
      case "7d":
        startDate.setDate(now.getDate() - 7)
        break
      case "30d":
        startDate.setDate(now.getDate() - 30)
        break
      case "90d":
        startDate.setDate(now.getDate() - 90)
        break
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setDate(now.getDate() - 7)
    }

    // Get glucose readings
    const glucoseReadings = await db.glucoseReading.findMany({
      where: {
        userId: session.user.id,
        timestamp: {
          gte: startDate
        }
      },
      orderBy: {
        timestamp: "desc"
      }
    })

    // Get weight entries
    const weightEntries = await db.weightEntry.findMany({
      where: {
        userId: session.user.id,
        timestamp: {
          gte: startDate
        }
      },
      orderBy: {
        timestamp: "desc"
      }
    })

    // Get meals
    const meals = await db.meal.findMany({
      where: {
        userId: session.user.id,
        timestamp: {
          gte: startDate
        }
      },
      orderBy: {
        timestamp: "desc"
      }
    })

    // Get exercises
    const exercises = await db.exercise.findMany({
      where: {
        userId: session.user.id,
        timestamp: {
          gte: startDate
        }
      },
      orderBy: {
        timestamp: "desc"
      }
    })

    // Calculate metrics
    const glucoseMetrics = calculateGlucoseMetrics(glucoseReadings)
    const weightMetrics = calculateWeightMetrics(weightEntries)
    const nutritionMetrics = calculateNutritionMetrics(meals)
    const exerciseMetrics = calculateExerciseMetrics(exercises)

    const insights = generateInsights(glucoseMetrics, weightMetrics, nutritionMetrics, exerciseMetrics)

    return NextResponse.json({
      metrics: {
        glucose: glucoseMetrics,
        weight: weightMetrics,
        nutrition: nutritionMetrics,
        exercise: exerciseMetrics
      },
      insights
    })

  } catch (error) {
    console.error("Health analytics error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

function calculateGlucoseMetrics(readings: any[]) {
  if (readings.length === 0) {
    return {
      average: 0,
      trend: 'stable' as const,
      timeInRange: 0,
      readings: 0
    }
  }

  const values = readings.map(r => r.value)
  const average = values.reduce((sum, val) => sum + val, 0) / values.length
  
  // Calculate time in range (70-140 mg/dL)
  const inRange = readings.filter(r => r.value >= 70 && r.value <= 140).length
  const timeInRange = Math.round((inRange / readings.length) * 100)

  // Determine trend (simplified)
  const recent = values.slice(0, Math.ceil(values.length / 2))
  const older = values.slice(Math.ceil(values.length / 2))
  
  const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length
  const olderAvg = older.reduce((sum, val) => sum + val, 0) / older.length
  
  let trend: 'improving' | 'stable' | 'declining' = 'stable'
  if (Math.abs(recentAvg - olderAvg) > 5) {
    trend = recentAvg < olderAvg ? 'improving' : 'declining'
  }

  return {
    average: Math.round(average),
    trend,
    timeInRange,
    readings: readings.length
  }
}

function calculateWeightMetrics(entries: any[]) {
  if (entries.length === 0) {
    return {
      current: 0,
      change: 0,
      trend: 'stable' as const,
      goalProgress: 0
    }
  }

  const current = entries[0].weightKg
  const oldest = entries[entries.length - 1].weightKg
  const change = Math.round((current - oldest) * 10) / 10

  let trend: 'losing' | 'stable' | 'gaining' = 'stable'
  if (Math.abs(change) > 0.5) {
    trend = change < 0 ? 'losing' : 'gaining'
  }

  // Assuming target weight is 65kg (this should come from user profile)
  const targetWeight = 65
  const startWeight = oldest
  const goalProgress = Math.min(Math.max(((startWeight - current) / (startWeight - targetWeight)) * 100, 0), 100)

  return {
    current: Math.round(current * 10) / 10,
    change,
    trend,
    goalProgress: Math.round(goalProgress)
  }
}

function calculateNutritionMetrics(meals: any[]) {
  if (meals.length === 0) {
    return {
      averageCalories: 0,
      carbCompliance: 0,
      proteinIntake: 0,
      mealConsistency: 0
    }
  }

  const totalCalories = meals.reduce((sum, meal) => sum + (meal.totalCalories || 0), 0)
  const averageCalories = Math.round(totalCalories / meals.length)

  const totalCarbs = meals.reduce((sum, meal) => sum + (meal.totalCarbs || 0), 0)
  const averageCarbs = totalCarbs / meals.length
  
  // Assuming carb target is 150g per meal (this should be personalized)
  const carbTarget = 150
  const carbCompliance = Math.round(Math.min((averageCarbs / carbTarget) * 100, 100))

  const totalProtein = meals.reduce((sum, meal) => sum + (meal.totalProtein || 0), 0)
  const proteinIntake = Math.round(totalProtein / meals.length)

  // Calculate meal consistency (meals per day)
  const mealDates = [...new Set(meals.map(meal => meal.timestamp.toDateString()))]
  const totalDays = mealDates.length
  const mealConsistency = totalDays > 0 ? Math.round((meals.length / (totalDays * 3)) * 100) : 0

  return {
    averageCalories,
    carbCompliance,
    proteinIntake,
    mealConsistency
  }
}

function calculateExerciseMetrics(exercises: any[]) {
  if (exercises.length === 0) {
    return {
      weeklyMinutes: 0,
      consistency: 0,
      calorieBurn: 0,
      types: []
    }
  }

  const totalMinutes = exercises.reduce((sum, exercise) => sum + exercise.duration, 0)
  const weeklyMinutes = Math.round(totalMinutes)

  const totalCalories = exercises.reduce((sum, exercise) => sum + (exercise.caloriesBurned || 0), 0)
  const calorieBurn = Math.round(totalCalories)

  // Calculate consistency (exercise days per week)
  const exerciseDates = [...new Set(exercises.map(exercise => exercise.timestamp.toDateString()))]
  const totalDays = exerciseDates.length
  const weeks = Math.max(1, Math.ceil(totalDays / 7))
  const consistency = Math.round((totalDays / (weeks * 7)) * 100)

  const exerciseTypes = [...new Set(exercises.map(exercise => exercise.exerciseType))]

  return {
    weeklyMinutes,
    consistency,
    calorieBurn,
    types: exerciseTypes
  }
}

function generateInsights(glucose: any, weight: any, nutrition: any, exercise: any) {
  const positive: string[] = []
  const concerns: string[] = []
  const recommendations: string[] = []

  // Glucose insights
  if (glucose.timeInRange > 80) {
    positive.push("Excellent glucose control - most readings in target range")
  } else if (glucose.timeInRange > 60) {
    positive.push("Good glucose control with room for improvement")
  } else {
    concerns.push("Glucose levels frequently outside target range")
    recommendations.push("Consider adjusting meal timing and carbohydrate intake")
  }

  // Weight insights
  if (weight.trend === 'losing' && weight.change > 0) {
    positive.push("Steady weight loss progress")
  } else if (weight.trend === 'stable') {
    positive.push("Weight maintenance achieved")
  } else {
    concerns.push("Weight trending upward")
    recommendations.push("Review calorie intake and increase physical activity")
  }

  // Nutrition insights
  if (nutrition.carbCompliance > 80) {
    positive.push("Good carbohydrate management")
  } else {
    concerns.push("Carbohydrate intake frequently exceeds targets")
    recommendations.push("Focus on portion control and low-glycemic foods")
  }

  if (nutrition.proteinIntake > 100) {
    positive.push("Adequate protein intake for muscle maintenance")
  }

  // Exercise insights
  if (exercise.consistency > 80) {
    positive.push("Excellent exercise consistency")
  } else if (exercise.consistency > 60) {
    positive.push("Good exercise routine with room for improvement")
  } else {
    concerns.push("Exercise consistency needs improvement")
    recommendations.push("Aim for at least 150 minutes of moderate exercise per week")
  }

  if (exercise.weeklyMinutes > 150) {
    positive.push("Meeting weekly exercise goals")
  }

  return {
    positive,
    concerns,
    recommendations
  }
}