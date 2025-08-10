'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Clock, Calendar, Target, TrendingUp, Award, AlertTriangle } from 'lucide-react'
import { useSession } from 'next-auth/react'

interface FastingSession {
  id: string
  startTime: string
  endTime?: string
  fastingWindow: number
  type: string
  completed: boolean
  notes?: string
}

interface FastingStats {
  currentStreak: number
  longestStreak: number
  totalSessions: number
  averageDuration: number
  thisWeek: number
  thisMonth: number
}

export default function FastingPage() {
  const { data: session } = useSession()
  const [activeSession, setActiveSession] = useState<FastingSession | null>(null)
  const [fastingHistory, setFastingHistory] = useState<FastingSession[]>([])
  const [stats, setStats] = useState<FastingStats>({
    currentStreak: 0,
    longestStreak: 0,
    totalSessions: 0,
    averageDuration: 0,
    thisWeek: 0,
    thisMonth: 0
  })
  const [selectedType, setSelectedType] = useState('16:8')
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)

  // Simulated data - replace with actual API calls
  useEffect(() => {
    // Mock data for demonstration
    const mockHistory: FastingSession[] = [
      {
        id: '1',
        startTime: '2024-01-15T20:00:00Z',
        endTime: '2024-01-16T12:00:00Z',
        fastingWindow: 16,
        type: '16:8',
        completed: true,
        notes: 'Felt great, energy levels stable'
      },
      {
        id: '2',
        startTime: '2024-01-14T20:00:00Z',
        endTime: '2024-01-15T12:00:00Z',
        fastingWindow: 16,
        type: '16:8',
        completed: true
      },
      {
        id: '3',
        startTime: '2024-01-13T18:00:00Z',
        endTime: '2024-01-14T12:00:00Z',
        fastingWindow: 18,
        type: '18:6',
        completed: true,
        notes: 'Challenging but rewarding'
      }
    ]

    setFastingHistory(mockHistory)
    setStats({
      currentStreak: 3,
      longestStreak: 7,
      totalSessions: 25,
      averageDuration: 16.2,
      thisWeek: 3,
      thisMonth: 12
    })
  }, [])

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isTimerRunning && activeSession) {
      interval = setInterval(() => {
        const now = new Date().getTime()
        const start = new Date(activeSession.startTime).getTime()
        const elapsed = Math.floor((now - start) / 1000 / 60) // minutes
        setTimeElapsed(elapsed)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isTimerRunning, activeSession])

  const startFasting = () => {
    const newSession: FastingSession = {
      id: Date.now().toString(),
      startTime: new Date().toISOString(),
      fastingWindow: parseInt(selectedType.split(':')[0]),
      type: selectedType,
      completed: false
    }
    setActiveSession(newSession)
    setIsTimerRunning(true)
    setTimeElapsed(0)
  }

  const endFasting = () => {
    if (activeSession) {
      const completedSession = {
        ...activeSession,
        endTime: new Date().toISOString(),
        completed: true,
        fastingWindow: Math.floor(timeElapsed / 60)
      }
      setFastingHistory([completedSession, ...fastingHistory])
      setActiveSession(null)
      setIsTimerRunning(false)
      setTimeElapsed(0)
    }
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
  }

  const getProgressPercentage = () => {
    if (!activeSession) return 0
    const targetMinutes = activeSession.fastingWindow * 60
    return Math.min((timeElapsed / targetMinutes) * 100, 100)
  }

  const getFastingTypeDescription = (type: string) => {
    switch (type) {
      case '16:8':
        return '16 hours fasting, 8 hours eating window'
      case '18:6':
        return '18 hours fasting, 6 hours eating window'
      case '20:4':
        return '20 hours fasting, 4 hours eating window'
      case 'custom':
        return 'Custom fasting window'
      default:
        return 'Intermittent fasting'
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Intermittent Fasting</h1>
        <p className="text-gray-600">Track your fasting sessions and monitor your progress</p>
      </div>

      <Tabs defaultValue="timer" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timer">Fasting Timer</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="timer" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Timer Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Fasting Timer
                </CardTitle>
                <CardDescription>
                  {activeSession ? 'Fasting in progress' : 'Start a new fasting session'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {activeSession ? (
                  <div className="text-center space-y-4">
                    <div className="text-4xl font-bold text-blue-600">
                      {formatTime(timeElapsed)}
                    </div>
                    <div className="text-sm text-gray-500">
                      Target: {activeSession.fastingWindow} hours
                    </div>
                    <Progress value={getProgressPercentage()} className="h-2" />
                    <div className="text-xs text-gray-500">
                      {getProgressPercentage().toFixed(1)}% complete
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button onClick={endFasting} variant="outline">
                        End Fast
                      </Button>
                      <Button
                        onClick={() => setIsTimerRunning(!isTimerRunning)}
                        variant="secondary"
                      >
                        {isTimerRunning ? 'Pause' : 'Resume'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Select Fasting Type
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {['16:8', '18:6', '20:4', 'custom'].map((type) => (
                          <Button
                            key={type}
                            variant={selectedType === type ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedType(type)}
                            className="justify-start"
                          >
                            {type}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      {getFastingTypeDescription(selectedType)}
                    </div>
                    <Button onClick={startFasting} className="w-full">
                      Start Fasting
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tips Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Fasting Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Stay hydrated by drinking plenty of water</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Listen to your body and break your fast if you feel unwell</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Start with shorter fasting periods and gradually increase</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Break your fast with a balanced meal, not heavy foods</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Monitor your glucose levels during fasting periods</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Fasting History
              </CardTitle>
              <CardDescription>
                Your recent fasting sessions and progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {fastingHistory.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-sm">
                        <div className="font-medium">
                          {new Date(session.startTime).toLocaleDateString()}
                        </div>
                        <div className="text-gray-500">
                          {session.type} • {session.fastingWindow} hours
                        </div>
                      </div>
                      {session.notes && (
                        <div className="text-sm text-gray-600 max-w-xs truncate">
                          {session.notes}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={session.completed ? 'default' : 'secondary'}>
                        {session.completed ? 'Completed' : 'In Progress'}
                      </Badge>
                      <div className="text-sm text-gray-500">
                        {Math.floor(
                          (new Date(session.endTime || new Date()).getTime() -
                            new Date(session.startTime).getTime()) /
                            (1000 * 60 * 60)
                        )}h
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.currentStreak} days</div>
                <p className="text-xs text-muted-foreground">
                  Keep going! You're doing great.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Longest Streak</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.longestStreak} days</div>
                <p className="text-xs text-muted-foreground">
                  Your personal best
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalSessions}</div>
                <p className="text-xs text-muted-foreground">
                  All completed sessions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Duration</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.averageDuration}h</div>
                <p className="text-xs text-muted-foreground">
                  Per session average
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Week</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.thisWeek}</div>
                <p className="text-xs text-muted-foreground">
                  Sessions this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Month</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.thisMonth}</div>
                <p className="text-xs text-muted-foreground">
                  Sessions this month
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}