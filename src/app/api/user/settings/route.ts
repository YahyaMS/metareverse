import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { theme, units, devices, notifications, privacy } = body

    // Find the user
    const user = await db.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Update or create user settings
    const settings = await db.userSettings.upsert({
      where: { userId: user.id },
      update: {
        theme,
        units: JSON.stringify(units),
        devices: JSON.stringify(devices),
        notifications: JSON.stringify(notifications),
        privacy: JSON.stringify(privacy),
        updatedAt: new Date()
      },
      create: {
        userId: user.id,
        theme,
        units: JSON.stringify(units),
        devices: JSON.stringify(devices),
        notifications: JSON.stringify(notifications),
        privacy: JSON.stringify(privacy),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    })

    return NextResponse.json({ 
      message: "Settings saved successfully",
      settings 
    })
  } catch (error) {
    console.error("Error saving settings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find the user
    const user = await db.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get user settings
    const settings = await db.userSettings.findUnique({
      where: { userId: user.id }
    })

    // Return default settings if none exist
    if (!settings) {
      const defaultSettings = {
        theme: "system",
        units: {
          weight: "kg",
          glucose: "mg/dL",
          height: "cm",
          temperature: "celsius"
        },
        devices: {
          glucoseMeter: false,
          fitnessTracker: false,
          smartScale: false,
          healthKit: false,
          googleFit: false
        },
        notifications: {
          glucoseReminders: true,
          mealReminders: true,
          exerciseReminders: true,
          coachingMessages: true,
          communityUpdates: false
        },
        privacy: {
          shareProgressWithCoach: true,
          anonymizeCommunityData: true,
          allowDataAnalysis: true,
          shareWithHealthcare: false
        }
      }

      return NextResponse.json(defaultSettings)
    }

    // Parse JSON fields
    const parsedSettings = {
      theme: settings.theme,
      units: settings.units ? JSON.parse(settings.units) : undefined,
      devices: settings.devices ? JSON.parse(settings.devices) : undefined,
      notifications: settings.notifications ? JSON.parse(settings.notifications) : undefined,
      privacy: settings.privacy ? JSON.parse(settings.privacy) : undefined,
    }

    return NextResponse.json(parsedSettings)
  } catch (error) {
    console.error("Error fetching settings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}