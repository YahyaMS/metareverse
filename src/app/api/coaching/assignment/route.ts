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

    // Get user's coach assignment
    const assignment = await db.coachAssignment.findFirst({
      where: {
        userId: session.user.id,
        status: "active"
      },
      include: {
        coach: true
      }
    })

    if (!assignment) {
      return NextResponse.json({
        coach: null,
        message: "No active coach assignment found"
      })
    }

    return NextResponse.json({
      coach: assignment.coach,
      assignment: assignment
    })

  } catch (error) {
    console.error("Coach assignment fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // For demo purposes, assign a random coach
    // In a real app, this would use a matching algorithm
    const availableCoaches = await db.coach.findMany({
      where: {
        isActive: true,
        assignments: {
          none: {
            status: "active"
          }
        }
      }
    })

    if (availableCoaches.length === 0) {
      return NextResponse.json(
        { error: "No available coaches at the moment" },
        { status: 400 }
      )
    }

    // Simple random assignment for demo
    const randomCoach = availableCoaches[Math.floor(Math.random() * availableCoaches.length)]

    // Check if user already has an assignment
    const existingAssignment = await db.coachAssignment.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (existingAssignment) {
      // Update existing assignment
      const updatedAssignment = await db.coachAssignment.update({
        where: {
          id: existingAssignment.id
        },
        data: {
          coachId: randomCoach.id,
          status: "active",
          assignedDate: new Date()
        },
        include: {
          coach: true
        }
      })

      return NextResponse.json({
        coach: updatedAssignment.coach,
        assignment: updatedAssignment
      })
    } else {
      // Create new assignment
      const newAssignment = await db.coachAssignment.create({
        data: {
          userId: session.user.id,
          coachId: randomCoach.id,
          status: "active",
          assignedDate: new Date()
        },
        include: {
          coach: true
        }
      })

      return NextResponse.json({
        coach: newAssignment.coach,
        assignment: newAssignment
      })
    }

  } catch (error) {
    console.error("Coach assignment error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}