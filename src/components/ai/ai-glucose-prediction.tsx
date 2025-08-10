'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  RefreshCw,
  Activity,
  Clock,
  Target,
  Brain,
  Zap
} from 'lucide-react'
import { useSession } from 'next-auth/react'

interface GlucosePrediction {
  predictions: {
    timeframe: string
    expectedRange: {
      min: number
      max: number
      average: number
    }
    hourlyPredictions: Array<{
      hour: string
      expected: number
      risk: 'low' | 'medium' | 'high'
    }>
  }
  risks: Array<{
    type: 'hypoglycemia' | 'hyperglycemia'
    likelihood: 'low' | 'medium' | 'high'
    timeframe: string
    triggers: string[]
    recommendations: string[]
  }>
  anomalies: Array<{
    description: string
    severity: 'low' | 'medium' | 'high'
    possibleCauses: string[]
    actionRequired: boolean
  }>
  recommendations: string[]
  monitoringSchedule: Array<{
    time: string
    reason: string
    priority: 'high' | 'medium' | 'low'
  }>
}

interface AIGlucosePredictionProps {
  glucoseData?: any[]
  mealData?: any[]
  exerciseData?: any[]
  fastingData?: any[]
  timeframe?: string
}

export default function AIGlucosePrediction({
  glucoseData = [],
  mealData = [],
  exerciseData = [],
  fastingData = [],
  timeframe = '24h'
}: AIGlucosePredictionProps) {
  const { data: session } = useSession()
  const [prediction, setPrediction] = useState<GlucosePrediction | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generatePrediction = async () => {
    if (!session?.user?.id) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/ai/glucose-prediction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          glucoseData,
          mealData,
          exerciseData,
          fastingData,
          timeframe
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate glucose prediction')
      }

      const data = await response.json()
      setPrediction(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session?.user?.id && glucoseData.length > 0) {
      generatePrediction()
    }
  }, [session, glucoseData, mealData, exerciseData, fastingData, timeframe])

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case 'high': return <AlertTriangle className="h-4 w-4" />
      case 'medium': return <TrendingUp className="h-4 w-4" />
      case 'low': return <Target className="h-4 w-4" />
      default: return <Brain className="h-4 w-4" />
    }
  }

  const getGlucoseStatus = (value: number) => {
    if (value < 70) return { status: 'low', color: 'bg-blue-500' }
    if (value > 180) return { status: 'high', color: 'bg-red-500' }
    return { status: 'normal', color: 'bg-green-500' }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Glucose Prediction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-purple-600" />
            <span className="ml-2">Analyzing glucose patterns...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Glucose Prediction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Unable to generate glucose prediction. Please try again later.
              <Button variant="link" onClick={generatePrediction} className="ml-2 p-0 h-auto">
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (!prediction) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Glucose Prediction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              Log more glucose readings to enable AI-powered predictions
            </p>
            <Button onClick={generatePrediction}>Generate Prediction</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Prediction Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Glucose Prediction Overview
          </CardTitle>
          <CardDescription>
            AI-powered glucose level predictions for the next {timeframe}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-600 mb-1">Expected Range</div>
              <div className="text-2xl font-bold text-blue-900">
                {prediction.predictions.expectedRange.min} - {prediction.predictions.expectedRange.max}
              </div>
              <div className="text-xs text-blue-600">mg/dL</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-sm text-green-600 mb-1">Average Expected</div>
              <div className="text-2xl font-bold text-green-900">
                {prediction.predictions.expectedRange.average}
              </div>
              <div className="text-xs text-green-600">mg/dL</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-sm text-purple-600 mb-1">Timeframe</div>
              <div className="text-2xl font-bold text-purple-900">
                {prediction.predictions.timeframe}
              </div>
              <div className="text-xs text-purple-600">prediction window</div>
            </div>
          </div>

          {/* Hourly Predictions */}
          <div>
            <h4 className="font-medium mb-3">Hourly Predictions</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {prediction.predictions.hourlyPredictions.map((hour, index) => (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="text-sm font-medium mb-1">{hour.hour}</div>
                  <div className="text-lg font-bold mb-2">{hour.expected}</div>
                  <Badge className={`text-xs ${getRiskColor(hour.risk)}`}>
                    {getRiskIcon(hour.risk)}
                    <span className="ml-1">{hour.risk}</span>
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      {prediction.risks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {prediction.risks.map((risk, index) => (
                <Alert key={index} className={getRiskColor(risk.likelihood)}>
                  <div className="flex items-center gap-2 mb-2">
                    {getRiskIcon(risk.likelihood)}
                    <span className="font-medium">
                      {risk.type === 'hypoglycemia' ? 'Low Blood Sugar Risk' : 'High Blood Sugar Risk'}
                    </span>
                    <Badge variant="outline" className="ml-auto">
                      {risk.likelihood} likelihood
                    </Badge>
                  </div>
                  <AlertDescription>
                    <div className="space-y-2">
                      <div>
                        <strong>Timeframe:</strong> {risk.timeframe}
                      </div>
                      <div>
                        <strong>Potential Triggers:</strong> {risk.triggers.join(', ')}
                      </div>
                      <div>
                        <strong>Recommendations:</strong> {risk.recommendations.join(', ')}
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Anomalies */}
      {prediction.anomalies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Pattern Anomalies Detected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {prediction.anomalies.map((anomaly, index) => (
                <Alert key={index} className={getRiskColor(anomaly.severity)}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div className="font-medium">{anomaly.description}</div>
                      <div>
                        <strong>Possible Causes:</strong> {anomaly.possibleCauses.join(', ')}
                      </div>
                      {anomaly.actionRequired && (
                        <div className="font-medium text-red-600">
                          ⚠️ Immediate action required
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {prediction.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </div>
                <p className="text-sm text-gray-700">{recommendation}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monitoring Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recommended Monitoring Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {prediction.monitoringSchedule.map((schedule, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="text-lg font-mono">{schedule.time}</div>
                  <div className="text-sm text-gray-600">{schedule.reason}</div>
                </div>
                <Badge className={getRiskColor(schedule.priority)}>
                  {schedule.priority} priority
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={generatePrediction} variant="outline" disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Update Prediction
        </Button>
      </div>
    </div>
  )
}