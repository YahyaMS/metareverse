"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { 
  Dumbbell, 
  Plus, 
  TrendingUp, 
  Target,
  Clock,
  Zap,
  Heart,
  Activity,
  Calendar,
  Award,
  Running,
  Bike,
  Swim,
  Yoga,
  Weight
} from 'lucide-react'

interface Exercise {
  id: string
  exerciseType: string
  duration: number
  intensity?: string
  caloriesBurned?: number
  notes?: string
  timestamp: string
}

const exerciseTypes = [
  { value: 'walking', label: 'Walking', icon: Activity, caloriesPerMinute: 4 },
  { value: 'running', label: 'Running', icon: Running, caloriesPerMinute: 10 },
  { value: 'cycling', label: 'Cycling', icon: Bike, caloriesPerMinute: 8 },
  { value: 'swimming', label: 'Swimming', icon: Swim, caloriesPerMinute: 11 },
  { value: 'yoga', label: 'Yoga', icon: Yoga, caloriesPerMinute: 3 },
  { value: 'strength_training', label: 'Strength Training', icon: Weight, caloriesPerMinute: 6 },
  { value: 'cardio', label: 'Cardio', icon: Heart, caloriesPerMinute: 7 },
  { value: 'other', label: 'Other', icon: Activity, caloriesPerMinute: 5 }
]

const intensityLevels = [
  { value: 'low', label: 'Low', color: 'bg-green-500' },
  { value: 'moderate', label: 'Moderate', color: 'bg-yellow-500' },
  { value: 'high', label: 'High', color: 'bg-red-500' }
]

export default function ExerciseTracking() {
  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: '1',
      exerciseType: 'walking',
      duration: 30,
      intensity: 'moderate',
      caloriesBurned: 120,
      timestamp: '2024-01-15T08:00:00Z',
      notes: 'Morning walk in the park'
    },
    {
      id: '2',
      exerciseType: 'strength_training',
      duration: 45,
      intensity: 'high',
      caloriesBurned: 270,
      timestamp: '2024-01-14T18:00:00Z',
      notes: 'Upper body workout'
    },
    {
      id: '3',
      exerciseType: 'yoga',
      duration: 20,
      intensity: 'low',
      caloriesBurned: 60,
      timestamp: '2024-01-14T07:00:00Z'
    },
    {
      id: '4',
      exerciseType: 'running',
      duration: 25,
      intensity: 'moderate',
      caloriesBurned: 250,
      timestamp: '2024-01-13T19:00:00Z'
    }
  ])

  const [newExercise, setNewExercise] = useState({
    exerciseType: '',
    duration: '',
    intensity: '',
    caloriesBurned: '',
    notes: ''
  })

  const [showForm, setShowForm] = useState(false)
  const [weeklyGoal, setWeeklyGoal] = useState(150) // minutes

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const getExerciseIcon = (type: string) => {
    const exercise = exerciseTypes.find(e => e.value === type)
    return exercise?.icon || Activity
  }

  const getExerciseLabel = (type: string) => {
    const exercise = exerciseTypes.find(e => e.value === type)
    return exercise?.label || type
  }

  const calculateCalories = (type: string, duration: number, intensity?: string) => {
    const exercise = exerciseTypes.find(e => e.value === type)
    if (!exercise) return 0
    
    let baseCalories = exercise.caloriesPerMinute * duration
    
    // Adjust for intensity
    if (intensity === 'low') baseCalories *= 0.8
    if (intensity === 'high') baseCalories *= 1.3
    
    return Math.round(baseCalories)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newExercise.exerciseType || !newExercise.duration) {
      return
    }

    const duration = parseInt(newExercise.duration)
    const caloriesBurned = newExercise.caloriesBurned 
      ? parseInt(newExercise.caloriesBurned)
      : calculateCalories(newExercise.exerciseType, duration, newExercise.intensity)

    const exercise: Exercise = {
      id: Date.now().toString(),
      exerciseType: newExercise.exerciseType,
      duration: duration,
      intensity: newExercise.intensity || undefined,
      caloriesBurned: caloriesBurned,
      timestamp: new Date().toISOString(),
      notes: newExercise.notes || undefined
    }

    setExercises([exercise, ...exercises])
    setNewExercise({
      exerciseType: '',
      duration: '',
      intensity: '',
      caloriesBurned: '',
      notes: ''
    })
    setShowForm(false)
  }

  const getWeeklyStats = () => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    
    const weeklyExercises = exercises.filter(exercise => new Date(exercise.timestamp) >= oneWeekAgo)
    
    const totalDuration = weeklyExercises.reduce((sum, exercise) => sum + exercise.duration, 0)
    const totalCalories = weeklyExercises.reduce((sum, exercise) => sum + (exercise.caloriesBurned || 0), 0)
    const exerciseTypes = [...new Set(weeklyExercises.map(exercise => exercise.exerciseType))]
    
    return {
      totalDuration,
      totalCalories,
      exerciseTypes,
      exerciseCount: weeklyExercises.length,
      goalProgress: Math.min((totalDuration / weeklyGoal) * 100, 100)
    }
  }

  const getTodayStats = () => {
    const today = new Date().toDateString()
    const todayExercises = exercises.filter(exercise => new Date(exercise.timestamp).toDateString() === today)
    
    return {
      duration: todayExercises.reduce((sum, exercise) => sum + exercise.duration, 0),
      calories: todayExercises.reduce((sum, exercise) => sum + (exercise.caloriesBurned || 0), 0),
      count: todayExercises.length
    }
  }

  const getExerciseDistribution = () => {
    const distribution = exerciseTypes.map(type => ({
      ...type,
      count: exercises.filter(e => e.exerciseType === type.value).length,
      totalDuration: exercises.filter(e => e.exerciseType === type.value).reduce((sum, e) => sum + e.duration, 0)
    }))
    
    return distribution.filter(item => item.count > 0)
  }

  const weeklyStats = getWeeklyStats()
  const todayStats = getTodayStats()
  const exerciseDistribution = getExerciseDistribution()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Exercise Tracking
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Monitor your workouts and track fitness progress
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-2" />
            {showForm ? 'Cancel' : 'Log Exercise'}
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Activity</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{todayStats.duration}</div>
                <div className="text-sm text-muted-foreground">minutes</div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                {todayStats.count} workout{todayStats.count !== 1 ? 's' : ''} • {todayStats.calories} cal
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Weekly Goal</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{weeklyStats.totalDuration}</div>
                <div className="text-sm text-muted-foreground">/ {weeklyGoal} min</div>
              </div>
              <Progress value={weeklyStats.goalProgress} className="mt-2 h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                {weeklyStats.goalProgress.toFixed(0)}% complete
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Calories Burned</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{weeklyStats.totalCalories}</div>
                <div className="text-sm text-muted-foreground">calories</div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                This week
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Workouts</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{weeklyStats.exerciseCount}</div>
                <div className="text-sm text-muted-foreground">sessions</div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                {weeklyStats.exerciseTypes.length} different types
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="log" className="space-y-4">
          <TabsList>
            <TabsTrigger value="log">Exercise Log</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="log" className="space-y-4">
            {/* Add Exercise Form */}
            {showForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Log New Exercise</CardTitle>
                  <CardDescription>Record your workout details</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="exerciseType">Exercise Type</Label>
                        <Select value={newExercise.exerciseType} onValueChange={(value) => setNewExercise(prev => ({ ...prev, exerciseType: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select exercise type" />
                          </SelectTrigger>
                          <SelectContent>
                            {exerciseTypes.map(type => (
                              <SelectItem key={type.value} value={type.value}>
                                <div className="flex items-center gap-2">
                                  <type.icon className="h-4 w-4" />
                                  {type.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input
                          id="duration"
                          type="number"
                          value={newExercise.duration}
                          onChange={(e) => setNewExercise(prev => ({ ...prev, duration: e.target.value }))}
                          placeholder="30"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="intensity">Intensity (optional)</Label>
                        <Select value={newExercise.intensity} onValueChange={(value) => setNewExercise(prev => ({ ...prev, intensity: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select intensity" />
                          </SelectTrigger>
                          <SelectContent>
                            {intensityLevels.map(level => (
                              <SelectItem key={level.value} value={level.value}>
                                {level.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="calories">Calories Burned (optional)</Label>
                        <Input
                          id="calories"
                          type="number"
                          value={newExercise.caloriesBurned}
                          onChange={(e) => setNewExercise(prev => ({ ...prev, caloriesBurned: e.target.value }))}
                          placeholder="Auto-calculated"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="notes">Notes (optional)</Label>
                      <Textarea
                        id="notes"
                        value={newExercise.notes}
                        onChange={(e) => setNewExercise(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Add any notes about your workout..."
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit">Save Exercise</Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Today's Exercises */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Workouts</CardTitle>
                <CardDescription>Your exercise activities for today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {exercises
                    .filter(exercise => new Date(exercise.timestamp).toDateString() === new Date().toDateString())
                    .map(exercise => {
                      const ExerciseIcon = getExerciseIcon(exercise.exerciseType)
                      const intensityInfo = exercise.intensity ? intensityLevels.find(i => i.value === exercise.intensity) : null
                      
                      return (
                        <div key={exercise.id} className="flex items-center justify-between p-4 rounded-lg border">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600">
                              <ExerciseIcon className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-lg">{getExerciseLabel(exercise.exerciseType)}</span>
                                {intensityInfo && (
                                  <Badge variant="outline" className={`${intensityInfo.color} text-white text-xs`}>
                                    {intensityInfo.label}
                                  </Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {exercise.duration} minutes • {exercise.caloriesBurned} calories burned
                              </div>
                              {exercise.notes && (
                                <div className="text-sm text-muted-foreground mt-1">
                                  {exercise.notes}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">
                              {new Date(exercise.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  {exercises.filter(exercise => new Date(exercise.timestamp).toDateString() === new Date().toDateString()).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No exercises logged today. Start your fitness journey!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Exercise History</CardTitle>
                <CardDescription>Your complete workout history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {exercises.map(exercise => {
                    const ExerciseIcon = getExerciseIcon(exercise.exerciseType)
                    const intensityInfo = exercise.intensity ? intensityLevels.find(i => i.value === exercise.intensity) : null
                    
                    return (
                      <div key={exercise.id} className="flex items-center justify-between p-4 rounded-lg border">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600">
                            <ExerciseIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{getExerciseLabel(exercise.exerciseType)}</span>
                              {intensityInfo && (
                                <Badge variant="outline" className={`${intensityInfo.color} text-white text-xs`}>
                                  {intensityInfo.label}
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {exercise.duration} minutes • {exercise.caloriesBurned} calories burned
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {formatTimestamp(exercise.timestamp)}
                            </div>
                            {exercise.notes && (
                              <div className="text-sm text-muted-foreground mt-1">
                                {exercise.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  {exercises.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No exercises logged yet. Start tracking your workouts!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Exercise Distribution</CardTitle>
                  <CardDescription>Breakdown by exercise type</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {exerciseDistribution.map(item => (
                      <div key={item.value} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{item.count} sessions</div>
                          <div className="text-sm text-muted-foreground">{item.totalDuration} min</div>
                        </div>
                      </div>
                    ))}
                    {exerciseDistribution.length === 0 && (
                      <div className="text-muted-foreground">No exercise data available</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Weekly Progress</CardTitle>
                  <CardDescription>Your exercise consistency</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Duration</span>
                      <span className="font-semibold">{weeklyStats.totalDuration} minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Calories Burned</span>
                      <span className="font-semibold">{weeklyStats.totalCalories}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Workouts Completed</span>
                      <span className="font-semibold">{weeklyStats.exerciseCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Weekly Goal</span>
                      <span className="font-semibold">{weeklyGoal} minutes</span>
                    </div>
                    <div className="pt-2 border-t">
                      <Progress value={weeklyStats.goalProgress} className="h-2" />
                      <div className="text-sm text-muted-foreground mt-1">
                        {weeklyStats.goalProgress.toFixed(0)}% of weekly goal
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Exercise Trends</CardTitle>
                <CardDescription>Your activity patterns over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{todayStats.duration}</div>
                      <div className="text-sm text-muted-foreground">Minutes today</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{Math.round(weeklyStats.totalDuration / 7)}</div>
                      <div className="text-sm text-muted-foreground">Daily average</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{weeklyStats.exerciseTypes.length}</div>
                      <div className="text-sm text-muted-foreground">Exercise types</div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-2">Most Frequent Exercises</h4>
                    <div className="space-y-2">
                      {exerciseDistribution
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 3)
                        .map(item => (
                          <div key={item.value} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <item.icon className="h-4 w-4" />
                              <span>{item.label}</span>
                            </div>
                            <Badge variant="outline">{item.count} times</Badge>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}