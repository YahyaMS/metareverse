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
    const {
      conditionType,
      diagnosisDate,
      currentMedications,
      allergies,
      dietaryRestrictions,
      emergencyContact,
      healthcareProvider,
      symptoms
    } = body

    // Create or update medical profile
    const medicalProfile = await db.medicalProfile.upsert({
      where: {
        userId: session.user.id
      },
      update: {
        conditionType,
        diagnosisDate: diagnosisDate ? new Date(diagnosisDate) : null,
        currentMedications: JSON.stringify(currentMedications || []),
        allergies: JSON.stringify(allergies || []),
        dietaryRestrictions: JSON.stringify(dietaryRestrictions || []),
        emergencyContact: JSON.stringify(emergencyContact || {}),
        healthcareProvider: JSON.stringify(healthcareProvider || {}),
      },
      create: {
        userId: session.user.id,
        conditionType,
        diagnosisDate: diagnosisDate ? new Date(diagnosisDate) : null,
        currentMedications: JSON.stringify(currentMedications || []),
        allergies: JSON.stringify(allergies || []),
        dietaryRestrictions: JSON.stringify(dietaryRestrictions || []),
        emergencyContact: JSON.stringify(emergencyContact || {}),
        healthcareProvider: JSON.stringify(healthcareProvider || {}),
      }
    })

    return NextResponse.json({
      message: "Medical profile saved successfully",
      medicalProfile
    })

  } catch (error) {
    console.error("Medical profile save error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const medicalProfile = await db.medicalProfile.findUnique({
      where: {
        userId: session.user.id
      }
    })

    if (!medicalProfile) {
      return NextResponse.json(
        { error: "Medical profile not found" },
        { status: 404 }
      )
    }

    // Parse JSON fields
    const parsedProfile = {
      ...medicalProfile,
      currentMedications: JSON.parse(medicalProfile.currentMedications || "[]"),
      allergies: JSON.parse(medicalProfile.allergies || "[]"),
      dietaryRestrictions: JSON.parse(medicalProfile.dietaryRestrictions || "[]"),
      emergencyContact: JSON.parse(medicalProfile.emergencyContact || "{}"),
      healthcareProvider: JSON.parse(medicalProfile.healthcareProvider || "{}"),
    }

    return NextResponse.json({
      medicalProfile: parsedProfile
    })

  } catch (error) {
    console.error("Medical profile fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}