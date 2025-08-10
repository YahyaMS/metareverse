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

    const { message, conversationHistory, userContext } = await request.json()

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    // Build conversation context
    const context = `
You are MetaReverse AI, an expert health coach specializing in diabetes and obesity management. 
You provide personalized, evidence-based guidance to help users achieve their health goals.

User Context:
- Name: ${userContext.name || 'User'}
- Health Condition: ${userContext.condition || 'Not specified'}
- Primary Goals: ${userContext.goals?.join(', ') || 'General health improvement'}
- Current Weight: ${userContext.weight ? `${userContext.weight} kg` : 'Not logged'}
- Target Weight: ${userContext.targetWeight ? `${userContext.targetWeight} kg` : 'Not set'}

Recent Activity:
- Glucose Readings: ${userContext.recentGlucose?.length || 0} in the last 7 days
- Meals Logged: ${userContext.recentMeals?.length || 0} in the last 7 days
- Exercise Sessions: ${userContext.recentExercise?.length || 0} in the last 7 days
- Fasting Sessions: ${userContext.recentFasting?.length || 0} completed

Guidelines:
1. Be supportive, encouraging, and motivational
2. Provide evidence-based health advice
3. Focus on lifestyle interventions (diet, exercise, fasting)
4. Avoid making medical diagnoses or prescribing medications
5. Encourage users to consult healthcare providers for medical concerns
6. Keep responses concise and actionable
7. Use simple, clear language
8. Personalize advice based on the user's context and goals
9. Suggest specific actions when appropriate
10. Celebrate progress and achievements

Conversation History:
${conversationHistory.map((msg: any) => `${msg.role}: ${msg.content}`).join('\n')}
`

    const systemPrompt = `${context}

Current user message: "${message}"

Provide a helpful, personalized response that addresses the user's question or concern while considering their health context and goals.`
    
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: message
        }
      ],
      temperature: 0.7,
      max_tokens: 800
    })

    const responseContent = completion.choices[0]?.message?.content
    
    if (!responseContent) {
      throw new Error('No response from AI')
    }

    return NextResponse.json({
      response: responseContent,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('AI chat error:', error)
    return NextResponse.json(
      { error: 'Failed to generate AI response' },
      { status: 500 }
    )
  }
}