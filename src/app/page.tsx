"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Activity, 
  Apple, 
  Dumbbell, 
  Heart, 
  MessageSquare, 
  Plus, 
  TrendingUp, 
  Users,
  Clock,
  Target,
  ArrowRight,
  Brain
} from 'lucide-react'
import Link from 'next/link'
import AIInsights from '@/components/ai/ai-insights'
import AIChatbot from '@/components/ai/ai-chatbot'

export default function Dashboard() {
  const [userName, setUserName] = useState('Sarah')
  const [dailyStats, setDailyStats] = useState({
    glucose: { current: 98, target: 100, unit: 'mg/dL', trend: 'stable' },
    weight: { current: 68.5, target: 65, unit: 'kg', trend: 'down' },
    steps: { current: 8432, target: 10000, unit: 'steps', trend: 'up' },
    calories: { current: 1450, target: 1800, unit: 'cal', trend: 'normal' }
  })

  const [recentActivities, setRecentActivities] = useState([
    { type: 'glucose', value: 98, time: '2 hours ago', status: 'normal' },
    { type: 'meal', value: 'Lunch', time: '3 hours ago', status: 'logged' },
    { type: 'exercise', value: 'Walking', time: '5 hours ago', status: 'completed' },
    { type: 'weight', value: '68.5 kg', time: 'Today', status: 'logged' }
  ])

  const [coachMessages, setCoachMessages] = useState([
    { name: 'Dr. Michael Chen', message: 'Great progress on your glucose levels this week!', time: '1 hour ago', unread: true },
    { name: 'Dr. Michael Chen', message: 'Let\'s adjust your meal plan for better results', time: 'Yesterday', unread: false }
  ])

  const getGlucoseStatus = (value: number) => {
    if (value < 70) return { status: 'low', color: 'bg-mr-purple', text: 'Low' }
    if (value > 140) return { status: 'high', color: 'bg-red-500', text: 'High' }
    return { status: 'normal', color: 'bg-green-500', text: 'Normal' }
  }

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Good morning, {userName}! 👋
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Here's your health overview for today
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/coaching">
              <Button variant="outline" size="sm">
                <MessageSquare className="w-4 h-4 mr-2" />
                Messages
                {coachMessages.some(m => m.unread) && (
                  <Badge variant="destructive" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                    {coachMessages.filter(m => m.unread).length}
                  </Badge>
                )}
              </Button>
            </Link>
            <Button size="sm" asChild>
              <Link href="/glucose">
                <Plus className="w-4 h-4 mr-2" />
                Log Data
              </Link>
            </Button>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Glucose Card */}
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full" asChild>
            <Link href="/glucose">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Blood Glucose</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-2xl font-bold">{dailyStats.glucose.current}</div>
                    <div className="text-sm text-muted-foreground">{dailyStats.glucose.unit}</div>
                    <Badge 
                      variant="secondary" 
                      className={`${getGlucoseStatus(dailyStats.glucose.current).color} text-white text-xs`}
                    >
                      {getGlucoseStatus(dailyStats.glucose.current).text}
                    </Badge>
                  </div>
                  <div className="flex items-center mt-2 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Target: {dailyStats.glucose.target} {dailyStats.glucose.unit}
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Weight Card */}
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full" asChild>
            <Link href="/weight">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Weight</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-2xl font-bold">{dailyStats.weight.current}</div>
                    <div className="text-sm text-muted-foreground">{dailyStats.weight.unit}</div>
                    <Badge variant="outline" className="text-xs">
                      -2.5 kg
                    </Badge>
                  </div>
                  <div className="flex items-center mt-2 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Target: {dailyStats.weight.target} {dailyStats.weight.unit}
                  </div>
                  <Progress 
                    value={getProgressPercentage(dailyStats.weight.current, dailyStats.weight.target)} 
                    className="mt-2 h-2"
                  />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Steps Card */}
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full" asChild>
            <Link href="/exercise">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Daily Steps</CardTitle>
                <Dumbbell className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-2xl font-bold">{dailyStats.steps.current.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">{dailyStats.steps.unit}</div>
                  </div>
                  <div className="flex items-center mt-2 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Target: {dailyStats.steps.target.toLocaleString()} {dailyStats.steps.unit}
                  </div>
                  <Progress 
                    value={getProgressPercentage(dailyStats.steps.current, dailyStats.steps.target)} 
                    className="mt-2 h-2"
                  />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Calories Card */}
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full" asChild>
            <Link href="/food">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Calories</CardTitle>
                <Apple className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-2xl font-bold">{dailyStats.calories.current}</div>
                    <div className="text-sm text-muted-foreground">{dailyStats.calories.unit}</div>
                  </div>
                  <div className="flex items-center mt-2 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Target: {dailyStats.calories.target} {dailyStats.calories.unit}
                  </div>
                  <Progress 
                    value={getProgressPercentage(dailyStats.calories.current, dailyStats.calories.target)} 
                    className="mt-2 h-2"
                  />
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
          {/* AI Insights */}
          <div className="xl:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Health Insights
                </CardTitle>
                <CardDescription>
                  Personalized analysis and recommendations powered by AI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AIInsights 
                  healthData={{
                    glucoseReadings: [{ value: 98 }, { value: 102 }, { value: 95 }],
                    avgGlucose: 98,
                    weightTrend: 'down',
                    recentMeals: [{ type: 'lunch' }, { type: 'breakfast' }],
                    exerciseSessions: [{ type: 'walking' }],
                    fastingSessions: [{ type: '16:8', completed: true }]
                  }}
                  userGoals={['Lower blood sugar', 'Lose weight', 'Improve energy levels']}
                  timeframe="week"
                />
              </CardContent>
            </Card>
          </div>

          {/* Coach Messages */}
          <div className="xl:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Coach Messages
                </CardTitle>
                <CardDescription>Messages from your health coach</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {coachMessages.map((message, index) => (
                    <div key={index} className="p-3 rounded-lg border bg-muted/50 hover:bg-muted transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-sm">{message.name}</div>
                        {message.unread && (
                          <Badge variant="destructive" className="h-2 w-2 p-0 rounded-full" />
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">{message.message}</div>
                      <div className="text-xs text-muted-foreground">{message.time}</div>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-4" asChild>
                  <Link href="/coaching">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    View All Messages
                    <ArrowRight className="w-4 h-4 ml-auto" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
          {/* Recent Activities */}
          <div className="xl:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Activities
                </CardTitle>
                <CardDescription>Your latest health tracking entries</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          activity.type === 'glucose' ? 'bg-mr-purple/10 text-mr-purple' :
                          activity.type === 'meal' ? 'bg-green-100 text-green-600' :
                          activity.type === 'exercise' ? 'bg-orange-100 text-orange-600' :
                          'bg-purple-100 text-purple-600'
                        }`}>
                          {activity.type === 'glucose' && <Activity className="h-4 w-4" />}
                          {activity.type === 'meal' && <Apple className="h-4 w-4" />}
                          {activity.type === 'exercise' && <Dumbbell className="h-4 w-4" />}
                          {activity.type === 'weight' && <Target className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-medium">{activity.value}</div>
                          <div className="text-sm text-muted-foreground">{activity.time}</div>
                        </div>
                      </div>
                      <Badge variant={activity.status === 'normal' || activity.status === 'logged' || activity.status === 'completed' ? 'secondary' : 'destructive'}>
                        {activity.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Assistant */}
          <div className="xl:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Assistant
                </CardTitle>
                <CardDescription>Get instant health guidance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-mr-lavender rounded-lg">
                    <p className="text-sm text-mr-purple-dark mb-3">
                      Your AI health coach is ready to help! Ask questions about diet, exercise, fasting, or get personalized advice.
                    </p>
                    <Button size="sm" className="w-full bg-mr-purple hover:bg-mr-purple-dark" onClick={() => window.location.reload()}>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Start Chat
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Quick Questions:</h4>
                    <div className="space-y-1">
                      <button className="text-xs text-mr-purple hover:text-mr-purple-dark text-left w-full">
                        What should I eat for stable blood sugar?
                      </button>
                      <button className="text-xs text-mr-purple hover:text-mr-purple-dark text-left w-full">
                        Best exercises for weight loss?
                      </button>
                      <button className="text-xs text-mr-purple hover:text-mr-purple-dark text-left w-full">
                        How to start intermittent fasting?
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Log your health data quickly</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" className="h-20 flex-col hover:bg-mr-purple/10 hover:border-mr-purple transition-colors" asChild>
                <Link href="/glucose">
                  <Activity className="h-6 w-6 mb-2" />
                  Log Glucose
                </Link>
              </Button>
              <Button variant="outline" className="h-20 flex-col hover:bg-green-50 hover:border-green-200 transition-colors" asChild>
                <Link href="/food">
                  <Apple className="h-6 w-6 mb-2" />
                  Log Meal
                </Link>
              </Button>
              <Button variant="outline" className="h-20 flex-col hover:bg-orange-50 hover:border-orange-200 transition-colors" asChild>
                <Link href="/exercise">
                  <Dumbbell className="h-6 w-6 mb-2" />
                  Log Exercise
                </Link>
              </Button>
              <Button variant="outline" className="h-20 flex-col hover:bg-purple-50 hover:border-purple-200 transition-colors" asChild>
                <Link href="/weight">
                  <Target className="h-6 w-6 mb-2" />
                  Log Weight
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Chatbot */}
      <AIChatbot 
        userContext={{
          name: userName,
          condition: 'Type 2 Diabetes',
          goals: ['Lower blood sugar', 'Lose weight', 'Improve energy levels'],
          weight: 68.5,
          targetWeight: 65,
          recentGlucose: [{ value: 98 }, { value: 102 }, { value: 95 }],
          recentMeals: [{ type: 'lunch' }, { type: 'breakfast' }],
          recentExercise: [{ type: 'walking' }],
          recentFasting: [{ type: '16:8', completed: true }]
        }}
      />
    </div>
  )
}