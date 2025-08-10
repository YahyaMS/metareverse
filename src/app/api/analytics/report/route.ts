import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { timeRange = "7d" } = body

    // Get user data for report
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: { medicalProfile: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Calculate date range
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

    // Get health data
    const [glucoseReadings, weightEntries, meals, exercises] = await Promise.all([
      db.glucoseReading.findMany({
        where: {
          userId: session.user.id,
          timestamp: { gte: startDate }
        },
        orderBy: { timestamp: 'desc' }
      }),
      db.weightEntry.findMany({
        where: {
          userId: session.user.id,
          timestamp: { gte: startDate }
        },
        orderBy: { timestamp: 'desc' }
      }),
      db.meal.findMany({
        where: {
          userId: session.user.id,
          timestamp: { gte: startDate }
        },
        orderBy: { timestamp: 'desc' }
      }),
      db.exercise.findMany({
        where: {
          userId: session.user.id,
          timestamp: { gte: startDate }
        },
        orderBy: { timestamp: 'desc' }
      })
    ])

    // Generate report content (simplified for demo)
    const reportContent = generateReportContent({
      user,
      glucoseReadings,
      weightEntries,
      meals,
      exercises,
      timeRange,
      startDate,
      endDate: now
    })

    // In a real implementation, you would generate a PDF here
    // For demo purposes, we'll return a simple text response
    return new NextResponse(reportContent, {
      headers: {
        'Content-Type': 'text/plain',
        'Content-Disposition': `attachment; filename="health-report-${timeRange}.txt"`
      }
    })

  } catch (error) {
    console.error("Report generation error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

function generateReportContent(data: any) {
  const { user, glucoseReadings, weightEntries, meals, exercises, timeRange, startDate, endDate } = data

  let report = `METAVERSE HEALTH REPORT\n`
  report += `Generated: ${new Date().toLocaleDateString()}\n`
  report += `Report Period: ${timeRange.toUpperCase()}\n`
  report += `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}\n\n`

  report += `PATIENT INFORMATION\n`
  report += `Name: ${user.firstName} ${user.lastName}\n`
  report += `Email: ${user.email}\n`
  if (user.medicalProfile) {
    report += `Condition: ${user.medicalProfile.conditionType}\n`
    if (user.medicalProfile.diagnosisDate) {
      report += `Diagnosed: ${new Date(user.medicalProfile.diagnosisDate).toLocaleDateString()}\n`
    }
  }
  report += `\n`

  // Glucose Summary
  if (glucoseReadings.length > 0) {
    const avgGlucose = glucoseReadings.reduce((sum: number, r: any) => sum + r.value, 0) / glucoseReadings.length
    const inRange = glucoseReadings.filter((r: any) => r.value >= 70 && r.value <= 140).length
    const timeInRange = Math.round((inRange / glucoseReadings.length) * 100)

    report += `BLOOD GLUCOSE SUMMARY\n`
    report += `Total Readings: ${glucoseReadings.length}\n`
    report += `Average Glucose: ${Math.round(avgGlucose)} mg/dL\n`
    report += `Time in Range (70-140 mg/dL): ${timeInRange}%\n`
    report += `\n`

    report += `Recent Readings:\n`
    glucoseReadings.slice(0, 5).forEach((reading: any) => {
      report += `  ${new Date(reading.timestamp).toLocaleDateString()}: ${reading.value} mg/dL (${reading.category})\n`
    })
    report += `\n`
  }

  // Weight Summary
  if (weightEntries.length > 0) {
    const currentWeight = weightEntries[0].weightKg
    const startWeight = weightEntries[weightEntries.length - 1].weightKg
    const weightChange = currentWeight - startWeight

    report += `WEIGHT MANAGEMENT SUMMARY\n`
    report += `Current Weight: ${currentWeight.toFixed(1)} kg\n`
    report += `Starting Weight: ${startWeight.toFixed(1)} kg\n`
    report += `Weight Change: ${weightChange > 0 ? '+' : ''}${weightChange.toFixed(1)} kg\n`
    report += `\n`

    report += `Weight History:\n`
    weightEntries.slice(0, 5).forEach((entry: any) => {
      report += `  ${new Date(entry.timestamp).toLocaleDateString()}: ${entry.weightKg.toFixed(1)} kg\n`
    })
    report += `\n`
  }

  // Nutrition Summary
  if (meals.length > 0) {
    const totalCalories = meals.reduce((sum: number, meal: any) => sum + (meal.totalCalories || 0), 0)
    const avgCalories = Math.round(totalCalories / meals.length)
    const totalCarbs = meals.reduce((sum: number, meal: any) => sum + (meal.totalCarbs || 0), 0)
    const avgCarbs = Math.round(totalCarbs / meals.length)

    report += `NUTRITION SUMMARY\n`
    report += `Total Meals Logged: ${meals.length}\n`
    report += `Average Calories per Meal: ${avgCalories}\n`
    report += `Average Carbs per Meal: ${avgCarbs}g\n`
    report += `\n`

    report += `Recent Meals:\n`
    meals.slice(0, 5).forEach((meal: any) => {
      report += `  ${new Date(meal.timestamp).toLocaleDateString()} ${meal.mealType}: ${meal.totalCalories || 0} cal\n`
    })
    report += `\n`
  }

  // Exercise Summary
  if (exercises.length > 0) {
    const totalMinutes = exercises.reduce((sum: number, exercise: any) => sum + exercise.duration, 0)
    const totalCalories = exercises.reduce((sum: number, exercise: any) => sum + (exercise.caloriesBurned || 0), 0)

    report += `EXERCISE SUMMARY\n`
    report += `Total Workouts: ${exercises.length}\n`
    report += `Total Exercise Minutes: ${totalMinutes}\n`
    report += `Total Calories Burned: ${totalCalories}\n`
    report += `\n`

    report += `Recent Workouts:\n`
    exercises.slice(0, 5).forEach((exercise: any) => {
      report += `  ${new Date(exercise.timestamp).toLocaleDateString()}: ${exercise.exerciseType} (${exercise.duration} min)\n`
    })
    report += `\n`
  }

  report += `RECOMMENDATIONS\n`
  report += `1. Continue monitoring blood glucose levels regularly\n`
  report += `2. Maintain consistent meal timing and portion control\n`
  report += `3. Aim for at least 150 minutes of moderate exercise per week\n`
  report += `4. Stay hydrated and get adequate sleep\n`
  report += `5. Consult with your healthcare provider for personalized advice\n`
  report += `\n`

  report += `This report was generated automatically by MetaReverse.\n`
  report += `Please share this report with your healthcare provider.\n`

  return report
}