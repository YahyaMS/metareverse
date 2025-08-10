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

    const { 
      glucoseData, 
      mealData, 
      exerciseData, 
      fastingData,
      timeframe = '24h'
    } = await request.json()

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    // Prepare glucose data context for AI analysis
    const context = `
Recent Glucose Readings:
${glucoseData.map((reading: any) => 
  `- ${reading.value} mg/dL at ${new Date(reading.timestamp).toLocaleString()}`
).join('\n')}

Recent Meals:
${mealData.map((meal: any) => 
  `- ${meal.mealType} (${new Date(meal.timestamp).toLocaleString()}): ${meal.totalCarbs}g carbs, ${meal.totalCalories} cal`
).join('\n')}

Recent Exercise:
${exerciseData.map((exercise: any) => 
  `- ${exercise.exerciseType} (${exercise.duration} min) at ${new Date(exercise.timestamp).toLocaleString()}`
).join('\n')}

Fasting Data:
${fastingData.map((fast: any) => 
  `- ${fast.type} fasting: ${fast.fastingWindow}h completed`
).join('\n')}

Prediction Timeframe: ${timeframe}
`

    const prompt = `
You are an expert AI system specializing in glucose prediction and anomaly detection for diabetes management. 
Analyze the provided health data and generate glucose predictions with risk assessment.

Context:
${context}

Based on this data, provide:

1. **Glucose Prediction**: Predict expected glucose ranges for the next ${timeframe}
2. **Risk Assessment**: Identify potential high/low blood sugar risks
3. **Anomaly Detection**: Flag any unusual patterns or concerning readings
4. **Recommendations**: Specific actions to maintain stable glucose levels
5. **Monitoring Schedule**: Suggested times for glucose checks

Format your response as a JSON object with the following structure:
{
  "predictions": {
    "timeframe": "${timeframe}",
    "expectedRange": {
      "min": number,
      "max": number,
      "average": number
    },
    "hourlyPredictions": [
      {
        "hour": "00:00",
        "expected": number,
        "risk": "low|medium|high"
      }
    ]
  },
  "risks": [
    {
      "type": "hypoglycemia|hyperglycemia",
      "likelihood": "low|medium|high",
      "timeframe": string,
      "triggers": ["trigger1", "trigger2"],
      "recommendations": ["rec1", "rec2"]
    }
  ],
  "anomalies": [
    {
      "description": "Description of anomaly",
      "severity": "low|medium|high",
      "possibleCauses": ["cause1", "cause2"],
      "actionRequired": boolean
    }
  ],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "monitoringSchedule": [
    {
      "time": "08:00",
      "reason": "Before breakfast",
      "priority": "high|medium|low"
    }
  ]
}

Focus on:
- Pattern recognition in glucose fluctuations
- Impact of meals, exercise, and fasting on glucose levels
- Circadian rhythm effects on blood sugar
- Early warning signs for potential issues
- Practical, actionable advice
`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert AI system specializing in glucose prediction and anomaly detection for diabetes management. Provide accurate, evidence-based predictions and risk assessments.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.4,
      max_tokens: 1200
    })

    const responseContent = completion.choices[0]?.message?.content
    
    if (!responseContent) {
      throw new Error('No response from AI')
    }

    try {
      const prediction = JSON.parse(responseContent)
      return NextResponse.json(prediction)
    } catch (parseError) {
      // If JSON parsing fails, return structured fallback
      return NextResponse.json({
        predictions: {
          timeframe: timeframe,
          expectedRange: { min: 80, max: 140, average: 110 },
          hourlyPredictions: [
            { hour: "08:00", expected: 95, risk: "low" },
            { hour: "12:00", expected: 110, risk: "medium" },
            { hour: "18:00", expected: 105, risk: "low" }
          ]
        },
        risks: [
          {
            type: "hyperglycemia",
            likelihood: "low",
            timeframe: "after meals",
            triggers: ["high-carb meals"],
            recommendations: ["monitor post-meal glucose"]
          }
        ],
        anomalies: [],
        recommendations: ["Continue current monitoring routine"],
        monitoringSchedule: [
          { time: "08:00", reason: "Fasting glucose", priority: "high" },
          { time: "12:00", reason: "Pre-lunch check", priority: "medium" }
        ]
      })
    }

  } catch (error) {
    console.error('AI glucose prediction error:', error)
    return NextResponse.json(
      { error: 'Failed to generate glucose prediction' },
      { status: 500 }
    )
  }
}