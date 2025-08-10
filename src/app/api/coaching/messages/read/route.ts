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

    // Get user's coach assignment
    const assignment = await db.coachAssignment.findFirst({
      where: {
        userId: session.user.id,
        status: "active"
      }
    })

    if (!assignment) {
      return NextResponse.json(
        { error: "No active coach assignment found" },
        { status: 400 }
      )
    }

    // Mark all unread messages from coach as read
    const updatedMessages = await db.message.updateMany({
      where: {
        senderId: assignment.coachId,
        senderType: "coach",
        readAt: null
      },
      data: {
        readAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      messagesUpdated: updatedMessages.count
    })

  } catch (error) {
    console.error("Mark messages read error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}