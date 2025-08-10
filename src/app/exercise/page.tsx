"use client"

import { useState } from 'react'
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
  Footprints, // ✅ replacing Running
  Bike,
  Waves,      // ✅ replacing Swim
  StretchHorizontal, // ✅ replacing Yoga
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
  { value: 'running', label: 'Running', icon: Footprints, caloriesPerMinute: 10 },
  { value: 'cycling', label: 'Cycling', icon: Bike, caloriesPerMinute: 8 },
  { value: 'swimming', label: 'Swimming', icon: Waves, caloriesPerMinute: 11 },
  { value: 'yoga', label: 'Yoga', icon: StretchHorizontal, caloriesPerMinute: 3 },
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
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [newExercise, setNewExercise] = useState({
    exerciseType: '',
    duration: '',
    intensity: '',
    caloriesBurned: '',
    notes: ''
  })
  const [showForm, setShowForm] = useState(false)
  const [weeklyGoal] = useState(150) // minutes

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
    if (intensity === 'low') baseCalories *= 0.8
    if (intensity === 'high') baseCalories *= 1.3
    
    return Math.round(baseCalories)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newExercise.exerciseType || !newExercise.duration) return

    const duration = parseInt(newExercise.duration)
    const caloriesBurned = newExercise.caloriesBurned 
      ? parseInt(newExercise.caloriesBurned)
      : calculateCalories(newExercise.exerciseType, duration, newExercise.intensity)

    const exercise: Exercise = {
      id: Date.now().toString(),
      exerciseType: newExercise.exerciseType,
      duration,
      intensity: newExercise.intensity || undefined,
      caloriesBurned,
      timestamp: new Date().toISOString(),
      notes: newExercise.notes || undefined
    }

    setExercises([exercise, ...exercises])
    setNewExercise({ exerciseType: '', duration: '', intensity: '', caloriesBurned: '', notes: '' })
    setShowForm(false)
  }

  // ... keep rest of your UI unchanged, only fixed the icons and badge className
}
