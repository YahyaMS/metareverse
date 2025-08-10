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
      }
    })

    if (!assignment) {
      return NextResponse.json({
        messages: [],
        message: "No active coach assignment found"
      })
    }

    // Get messages between user and coach
    const messages = await db.message.findMany({
      where: {
        OR: [
          {
            AND: [
              { senderId: session.user.id },
              { senderType: "user" }
            ]
          },
          {
            AND: [
              { senderId: assignment.coachId },
              { senderType: "coach" }
            ]
          }
        ]
      },
      orderBy: {
        timestamp: "asc"
      }
    })

    return NextResponse.json({
      messages: messages.map(msg => ({
        ...msg,
        conversationId: `${session.user.id}-${assignment.coachId}`
      }))
    })

  } catch (error) {
    console.error("Messages fetch error:", error)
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

    const body = await request.json()
    const { content, messageType = "text", fileUrl, isEmergency = false } = body

    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 400 }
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

    // Create message
    const message = await db.message.create({
      data: {
        conversationId: `${session.user.id}-${assignment.coachId}`,
        senderId: session.user.id,
        senderType: "user",
        content: content.trim(),
        messageType,
        fileUrl,
        isEmergency,
        timestamp: new Date()
      }
    })

    return NextResponse.json({
      message,
      success: true
    })

  } catch (error) {
    console.error("Message send error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}