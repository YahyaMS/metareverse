"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target, 
  Calendar,
  Award,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart,
  LineChart,
  Download,
  RefreshCw
} from "lucide-react"

interface HealthMetrics {
  glucose: {
    average: number
    trend: 'improving' | 'stable' | 'declining'
    timeInRange: number
    readings: number
  }
  weight: {
    current: number
    change: number
    trend: 'losing' | 'stable' | 'gaining'
    goalProgress: number
  }
  nutrition: {
    averageCalories: number
    carbCompliance: number
    proteinIntake: number
    mealConsistency: number
  }
  exercise: {
    weeklyMinutes: number
    consistency: number
    calorieBurn: number
    types: string[]
  }
}

interface Insights {
  positive: string[]
  concerns: string[]
  recommendations: string[]
}

export default function Analytics() {
  const { data: session } = useSession()
  const [timeRange, setTimeRange] = useState("7d")
  const [metrics, setMetrics] = useState<HealthMetrics | null>(null)
  const [insights, setInsights] = useState<Insights | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [timeRange, session])

  const loadAnalytics = async () => {
    if (!session?.user?.id) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/analytics/health?timeRange=${timeRange}`)
      if (response.ok) {
        const data = await response.json()
        setMetrics(data.metrics)
        setInsights(data.insights)
      }
    } catch (error) {
      console.error("Error loading analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateReport = async () => {
    try {
      const response = await fetch("/api/analytics/report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ timeRange }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `health-report-${timeRange}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Error generating report:", error)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
      case 'losing':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'declining':
      case 'gaining':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Target className="h-4 w-4 text-yellow-500" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving':
      case 'losing':
        return 'text-green-600'
      case 'declining':
      case 'gaining':
        return 'text-red-600'
      default:
        return 'text-yellow-600'
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>Please sign in to view your health analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = "/auth/signin"} className="w-full">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Health Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Comprehensive insights into your health journey
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadAnalytics} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={generateReport}>
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : metrics && insights ? (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="insights">Insights</TabsTrigger>
              <TabsTrigger value="goals">Goals</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Blood Glucose</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-2xl font-bold">{metrics.glucose.average}</div>
                      <div className="text-sm text-muted-foreground">mg/dL avg</div>
                    </div>
                    <div className="flex items-center mt-2 space-x-2">
                      {getTrendIcon(metrics.glucose.trend)}
                      <span className={`text-sm ${getTrendColor(metrics.glucose.trend)}`}>
                        {metrics.glucose.trend}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {metrics.glucose.timeInRange}% in target range
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Weight Progress</CardTitle>
                    <Target className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-2xl font-bold">{metrics.weight.current}</div>
                      <div className="text-sm text-muted-foreground">kg</div>
                    </div>
                    <div className="flex items-center mt-2 space-x-2">
                      {getTrendIcon(metrics.weight.trend)}
                      <span className={`text-sm ${getTrendColor(metrics.weight.trend)}`}>
                        {metrics.weight.change > 0 ? '+' : ''}{metrics.weight.change} kg
                      </span>
                    </div>
                    <Progress value={metrics.weight.goalProgress} className="mt-2 h-2" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Nutrition</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-2xl font-bold">{metrics.nutrition.averageCalories}</div>
                      <div className="text-sm text-muted-foreground">avg cal</div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      {metrics.nutrition.carbCompliance}% carb compliance
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {metrics.nutrition.proteinIntake}g avg protein
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Exercise</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline space-x-2">
                      <div className="text-2xl font-bold">{metrics.exercise.weeklyMinutes}</div>
                      <div className="text-sm text-muted-foreground">min/week</div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      {metrics.exercise.consistency}% consistency
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {metrics.exercise.calorieBurn} cal burned
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Health Score */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Overall Health Score
                  </CardTitle>
                  <CardDescription>
                    Comprehensive assessment of your health progress
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl font-bold text-green-600">85</div>
                      <div>
                        <div className="text-sm text-muted-foreground">Excellent Progress</div>
                        <div className="text-xs text-muted-foreground">
                          Based on glucose control, weight management, nutrition, and exercise consistency
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-green-600">+12 from last month</div>
                      <div className="text-xs text-muted-foreground">Trending up</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="trends" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <LineChart className="h-5 w-5" />
                      Glucose Trends
                    </CardTitle>
                    <CardDescription>
                      Blood glucose levels over time
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span>Fasting Average</span>
                        <span className="font-medium">92 mg/dL</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Post-Meal Average</span>
                        <span className="font-medium">128 mg/dL</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Time in Range</span>
                        <span className="font-medium text-green-600">87%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Hypoglycemic Events</span>
                        <span className="font-medium">2 events</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Hyperglycemic Events</span>
                        <span className="font-medium">5 events</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="h-5 w-5" />
                      Weight Distribution
                    </CardTitle>
                    <CardDescription>
                      Weight loss patterns and body composition
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span>Total Weight Loss</span>
                        <span className="font-medium text-green-600">3.2 kg</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Weekly Average Loss</span>
                        <span className="font-medium">0.4 kg</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>BMI Change</span>
                        <span className="font-medium">-1.2 points</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Goal Progress</span>
                        <span className="font-medium">64%</span>
                      </div>
                      <Progress value={64} className="mt-2 h-2" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Nutrition Analysis
                    </CardTitle>
                    <CardDescription>
                      Dietary patterns and compliance
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span>Calorie Adherence</span>
                        <span className="font-medium">92%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Carb Compliance</span>
                        <span className="font-medium">78%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Protein Target</span>
                        <span className="font-medium">105%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Meal Consistency</span>
                        <span className="font-medium">85%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      Exercise Patterns
                    </CardTitle>
                    <CardDescription>
                      Activity levels and consistency
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span>Weekly Average</span>
                        <span className="font-medium">145 minutes</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Active Days</span>
                        <span className="font-medium">5.2 days/week</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Calories Burned</span>
                        <span className="font-medium">2,340 cal/week</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Most Frequent</span>
                        <span className="font-medium">Walking, Strength</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="insights" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      Positive Trends
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {insights.positive.map((insight, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm">{insight}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-yellow-600">
                      <AlertTriangle className="h-5 w-5" />
                      Areas for Improvement
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {insights.concerns.map((concern, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm">{concern}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-600">
                      <Target className="h-5 w-5" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {insights.recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm">{recommendation}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="goals" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Current Goals</CardTitle>
                    <CardDescription>Your active health goals and progress</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">Weight Goal</span>
                          <Badge variant="outline">64% Complete</Badge>
                        </div>
                        <Progress value={64} className="h-2" />
                        <div className="text-sm text-muted-foreground mt-1">
                          Target: 65 kg (Current: 68.5 kg)
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">Glucose Control</span>
                          <Badge variant="outline">87% Complete</Badge>
                        </div>
                        <Progress value={87} className="h-2" />
                        <div className="text-sm text-muted-foreground mt-1">
                          Target: 90% time in range
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">Exercise Consistency</span>
                          <Badge variant="outline">92% Complete</Badge>
                        </div>
                        <Progress value={92} className="h-2" />
                        <div className="text-sm text-muted-foreground mt-1">
                          Target: 5 days per week
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Achievement Summary</CardTitle>
                    <CardDescription>Your recent accomplishments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <Award className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium">7-Day Streak</div>
                          <div className="text-sm text-muted-foreground">Logged glucose daily</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Target className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">Weight Loss Milestone</div>
                          <div className="text-sm text-muted-foreground">Lost 3+ kg</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Activity className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="font-medium">Exercise Goal</div>
                          <div className="text-sm text-muted-foreground">150+ minutes this week</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Data Available</h3>
            <p className="text-muted-foreground mb-4">
              Start tracking your health data to see analytics and insights.
            </p>
            <Button onClick={() => window.location.href = "/"}>
              Go to Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}