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

    const { healthData, userGoals, timeframe } = await request.json()

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    // Prepare health data context for AI analysis
    const context = `
User Health Data:
- Recent Glucose Readings: ${healthData.glucoseReadings?.length || 0} readings
- Average Glucose: ${healthData.avgGlucose || 'N/A'} mg/dL
- Weight Trend: ${healthData.weightTrend || 'stable'}
- Recent Meals: ${healthData.recentMeals?.length || 0} logged
- Exercise Sessions: ${healthData.exerciseSessions?.length || 0} this week
- Fasting Sessions: ${healthData.fastingSessions?.length || 0} completed

User Goals:
${userGoals.map((goal: string) => `- ${goal}`).join('\n')}

Timeframe: ${timeframe}
`

    const prompt = `
You are an expert AI health coach specializing in diabetes and obesity management. 
Analyze the provided health data and generate personalized insights and recommendations.

Context:
${context}

Based on this data, provide:

1. **Health Insights**: 3-5 key observations about the user's health patterns and progress
2. **Personalized Recommendations**: Specific, actionable advice tailored to their goals
3. **Risk Assessment**: Identify any potential health risks or areas needing attention
4. **Motivational Message**: An encouraging message to keep the user engaged
5. **Next Steps**: 2-3 concrete actions the user should take in the next ${timeframe}

Format your response as a JSON object with the following structure:
{
  "insights": ["insight1", "insight2", "insight3"],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "risks": ["risk1", "risk2"],
  "motivation": "motivational message",
  "nextSteps": ["step1", "step2", "step3"],
  "priority": "high|medium|low"
}

Keep the advice practical, evidence-based, and specific to diabetes/obesity management.
Avoid medical diagnoses and focus on lifestyle interventions.
`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert AI health coach specializing in diabetes and obesity management. Provide evidence-based, personalized health insights and recommendations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    const responseContent = completion.choices[0]?.message?.content
    
    if (!responseContent) {
      throw new Error('No response from AI')
    }

    try {
      const insights = JSON.parse(responseContent)
      return NextResponse.json(insights)
    } catch (parseError) {
      // If JSON parsing fails, return the raw content
      return NextResponse.json({
        rawResponse: responseContent,
        insights: ['AI analysis completed'],
        recommendations: ['Review your health data regularly'],
        risks: ['Continue monitoring your health metrics'],
        motivation: 'Keep up the great work on your health journey!',
        nextSteps: ['Log your next meal', 'Check your glucose levels'],
        priority: 'medium'
      })
    }

  } catch (error) {
    console.error('AI insights error:', error)
    return NextResponse.json(
      { error: 'Failed to generate AI insights' },
      { status: 500 }
    )
  }
}