"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { 
  Target, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Calendar,
  Scale,
  Activity,
  Camera,
  Ruler
} from 'lucide-react'

interface WeightEntry {
  id: string
  weightKg: number
  bodyFatPercentage?: number
  timestamp: string
  notes?: string
  photoUrl?: string
}

export default function WeightTracking() {
  const [entries, setEntries] = useState<WeightEntry[]>([
    {
      id: '1',
      weightKg: 68.5,
      timestamp: '2024-01-15T08:00:00Z',
      notes: 'Morning weight'
    },
    {
      id: '2',
      weightKg: 68.8,
      timestamp: '2024-01-14T08:00:00Z',
      bodyFatPercentage: 24.5
    },
    {
      id: '3',
      weightKg: 69.0,
      timestamp: '2024-01-13T08:00:00Z'
    },
    {
      id: '4',
      weightKg: 69.2,
      timestamp: '2024-01-12T08:00:00Z'
    },
    {
      id: '5',
      weightKg: 69.5,
      timestamp: '2024-01-11T08:00:00Z',
      notes: 'Starting weight'
    }
  ])

  const [newEntry, setNewEntry] = useState({
    weightKg: '',
    bodyFatPercentage: '',
    notes: '',
    photoUrl: ''
  })

  const [showForm, setShowForm] = useState(false)
  const [targetWeight, setTargetWeight] = useState(65)
  const [heightCm, setHeightCm] = useState(165)

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newEntry.weightKg) {
      return
    }

    const entry: WeightEntry = {
      id: Date.now().toString(),
      weightKg: parseFloat(newEntry.weightKg),
      timestamp: new Date().toISOString(),
      bodyFatPercentage: newEntry.bodyFatPercentage ? parseFloat(newEntry.bodyFatPercentage) : undefined,
      notes: newEntry.notes || undefined,
      photoUrl: newEntry.photoUrl || undefined
    }

    setEntries([entry, ...entries])
    setNewEntry({
      weightKg: '',
      bodyFatPercentage: '',
      notes: '',
      photoUrl: ''
    })
    setShowForm(false)
  }

  const getCurrentWeight = () => {
    return entries.length > 0 ? entries[0].weightKg : 0
  }

  const getWeightLoss = () => {
    if (entries.length < 2) return 0
    const startWeight = entries[entries.length - 1].weightKg
    const currentWeight = getCurrentWeight()
    return startWeight - currentWeight
  }

  const getBMI = (weightKg: number) => {
    if (!heightCm) return 0
    const heightM = heightCm / 100
    return weightKg / (heightM * heightM)
  }

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'bg-blue-500', status: 'low' }
    if (bmi < 25) return { category: 'Normal', color: 'bg-green-500', status: 'normal' }
    if (bmi < 30) return { category: 'Overweight', color: 'bg-orange-500', status: 'warning' }
    return { category: 'Obese', color: 'bg-red-500', status: 'high' }
  }

  const getWeightTrend = () => {
    if (entries.length < 2) return 'stable'
    
    const recent = entries.slice(0, 3)
    const older = entries.slice(3, 6)
    
    if (recent.length < 2 || older.length < 1) return 'stable'
    
    const recentAvg = recent.reduce((sum, entry) => sum + entry.weightKg, 0) / recent.length
    const olderAvg = older.reduce((sum, entry) => sum + entry.weightKg, 0) / older.length
    
    if (recentAvg < olderAvg - 0.5) return 'down'
    if (recentAvg > olderAvg + 0.5) return 'up'
    return 'stable'
  }

  const getProgressPercentage = () => {
    if (entries.length === 0) return 0
    const startWeight = entries[entries.length - 1].weightKg
    const currentWeight = getCurrentWeight()
    const totalLoss = startWeight - targetWeight
    const currentLoss = startWeight - currentWeight
    
    if (totalLoss <= 0) return 100
    return Math.min((currentLoss / totalLoss) * 100, 100)
  }

  const getWeeklyAverage = () => {
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    
    const weeklyEntries = entries.filter(entry => new Date(entry.timestamp) >= oneWeekAgo)
    if (weeklyEntries.length === 0) return 0
    
    return weeklyEntries.reduce((sum, entry) => sum + entry.weightKg, 0) / weeklyEntries.length
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Weight Tracking
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Monitor your weight progress and BMI trends
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4 mr-2" />
            {showForm ? 'Cancel' : 'Log Weight'}
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Weight</CardTitle>
              <Scale className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{getCurrentWeight().toFixed(1)}</div>
                <div className="text-sm text-muted-foreground">kg</div>
              </div>
              <div className="flex items-center mt-2 text-xs text-muted-foreground">
                {getWeightTrend() === 'down' && <TrendingDown className="h-3 w-3 mr-1 text-green-500" />}
                {getWeightTrend() === 'up' && <TrendingUp className="h-3 w-3 mr-1 text-red-500" />}
                {getWeightTrend() === 'stable' && <Minus className="h-3 w-3 mr-1" />}
                {getWeightTrend() === 'down' ? 'Losing weight' : getWeightTrend() === 'up' ? 'Gaining weight' : 'Stable'}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">BMI</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {getCurrentWeight() > 0 ? (
                <>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-2xl font-bold">{getBMI(getCurrentWeight()).toFixed(1)}</div>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`${getBMICategory(getBMI(getCurrentWeight())).color} text-white text-xs mt-2`}
                  >
                    {getBMICategory(getBMI(getCurrentWeight())).category}
                  </Badge>
                </>
              ) : (
                <div className="text-muted-foreground">No weight data</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Weight Loss</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{getWeightLoss().toFixed(1)}</div>
                <div className="text-sm text-muted-foreground">kg</div>
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                From {entries.length > 0 ? entries[entries.length - 1].weightKg.toFixed(1) : 0} kg
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Goal Progress</CardTitle>
              <Ruler className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-2xl font-bold">{getProgressPercentage().toFixed(0)}</div>
                <div className="text-sm text-muted-foreground">%</div>
              </div>
              <Progress value={getProgressPercentage()} className="mt-2 h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                Target: {targetWeight} kg
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="entries" className="space-y-4">
          <TabsList>
            <TabsTrigger value="entries">Weight Entries</TabsTrigger>
            <TabsTrigger value="trends">Trends & Analysis</TabsTrigger>
            <TabsTrigger value="goals">Goals & Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="entries" className="space-y-4">
            {/* Add Weight Form */}
            {showForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Log New Weight Entry</CardTitle>
                  <CardDescription>Record your current weight and optional measurements</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="weight">Weight (kg)</Label>
                        <Input
                          id="weight"
                          type="number"
                          step="0.1"
                          value={newEntry.weightKg}
                          onChange={(e) => setNewEntry(prev => ({ ...prev, weightKg: e.target.value }))}
                          placeholder="68.5"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="bodyFat">Body Fat % (optional)</Label>
                        <Input
                          id="bodyFat"
                          type="number"
                          step="0.1"
                          value={newEntry.bodyFatPercentage}
                          onChange={(e) => setNewEntry(prev => ({ ...prev, bodyFatPercentage: e.target.value }))}
                          placeholder="24.5"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="notes">Notes (optional)</Label>
                      <Textarea
                        id="notes"
                        value={newEntry.notes}
                        onChange={(e) => setNewEntry(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Add any notes about this measurement..."
                        rows={3}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit">Save Entry</Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Weight Entries List */}
            <Card>
              <CardHeader>
                <CardTitle>Weight History</CardTitle>
                <CardDescription>Your weight tracking entries over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {entries.map((entry, index) => (
                    <div key={entry.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600">
                          <Scale className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-lg">{entry.weightKg.toFixed(1)} kg</span>
                            {entry.bodyFatPercentage && (
                              <Badge variant="outline" className="text-xs">
                                {entry.bodyFatPercentage}% body fat
                              </Badge>
                            )}
                            {index === 0 && (
                              <Badge variant="secondary" className="text-xs">
                                Latest
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatTimestamp(entry.timestamp)}
                          </div>
                          {entry.notes && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {entry.notes}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {index < entries.length - 1 && (
                          <div className="text-sm">
                            <span className={entries[index + 1].weightKg > entry.weightKg ? 'text-green-600' : 'text-red-600'}>
                              {entries[index + 1].weightKg > entry.weightKg ? '-' : '+'}
                              {Math.abs(entries[index + 1].weightKg - entry.weightKg).toFixed(1)} kg
                            </span>
                          </div>
                        )}
                        {getCurrentWeight() > 0 && (
                          <Badge 
                            variant="outline" 
                            className={`${getBMICategory(getBMI(entry.weightKg)).color} text-white text-xs mt-1`}
                          >
                            {getBMICategory(getBMI(entry.weightKg)).category}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                  {entries.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No weight entries yet. Click "Log Weight" to get started.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Weight Trend Analysis</CardTitle>
                  <CardDescription>Overview of your weight changes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Starting Weight</span>
                      <span className="font-semibold">
                        {entries.length > 0 ? entries[entries.length - 1].weightKg.toFixed(1) : '0'} kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Current Weight</span>
                      <span className="font-semibold">{getCurrentWeight().toFixed(1)} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Change</span>
                      <span className={`font-semibold ${getWeightLoss() > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {getWeightLoss() > 0 ? '-' : '+'}{Math.abs(getWeightLoss()).toFixed(1)} kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Weekly Average</span>
                      <span className="font-semibold">{getWeeklyAverage().toFixed(1)} kg</span>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="text-sm text-muted-foreground">
                        Trend: {getWeightTrend() === 'down' ? 'Weight loss' : getWeightTrend() === 'up' ? 'Weight gain' : 'Stable'}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>BMI Analysis</CardTitle>
                  <CardDescription>Your Body Mass Index over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Current BMI</span>
                      <span className="font-semibold">
                        {getCurrentWeight() > 0 ? getBMI(getCurrentWeight()).toFixed(1) : '0'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>BMI Category</span>
                      <Badge 
                        variant="outline" 
                        className={`${getCurrentWeight() > 0 ? getBMICategory(getBMI(getCurrentWeight())).color : 'bg-gray-500'} text-white text-xs`}
                      >
                        {getCurrentWeight() > 0 ? getBMICategory(getBMI(getCurrentWeight())).category : 'Unknown'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Height</span>
                      <span className="font-semibold">{heightCm} cm</span>
                    </div>
                    <div className="pt-2 border-t">
                      <div className="text-sm text-muted-foreground">
                        BMI ranges: Underweight (&lt;18.5), Normal (18.5-24.9), Overweight (25-29.9), Obese (≥30)
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Weight Progress Chart</CardTitle>
                <CardDescription>Visual representation of your weight journey</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {entries.slice().reverse().map((entry, index) => (
                    <div key={entry.id} className="flex items-center gap-4">
                      <div className="w-20 text-sm text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div 
                            className="h-2 bg-blue-500 rounded-full" 
                            style={{ width: `${(entry.weightKg / 100) * 100}%` }}
                          />
                          <span className="text-sm font-medium">{entry.weightKg.toFixed(1)} kg</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="goals" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Weight Goals</CardTitle>
                  <CardDescription>Set and track your weight loss targets</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="targetWeight">Target Weight (kg)</Label>
                      <Input
                        id="targetWeight"
                        type="number"
                        step="0.1"
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="height">Height (cm)</Label>
                      <Input
                        id="height"
                        type="number"
                        value={heightCm}
                        onChange={(e) => setHeightCm(parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="pt-2 border-t">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Weight to Goal</span>
                          <span className="font-semibold">
                            {(getCurrentWeight() - targetWeight).toFixed(1)} kg
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Goal BMI</span>
                          <span className="font-semibold">
                            {heightCm > 0 ? (targetWeight / Math.pow(heightCm / 100, 2)).toFixed(1) : '0'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Progress Summary</CardTitle>
                  <CardDescription>Your weight loss journey statistics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Entries</span>
                      <span className="font-semibold">{entries.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Days Tracked</span>
                      <span className="font-semibold">
                        {entries.length > 0 ? Math.ceil((new Date(entries[0].timestamp).getTime() - new Date(entries[entries.length - 1].timestamp).getTime()) / (1000 * 60 * 60 * 24)) + 1 : 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Weekly Loss</span>
                      <span className="font-semibold">
                        {entries.length >= 7 ? (getWeightLoss() / (entries.length / 7)).toFixed(2) : '0'} kg/week
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated Time to Goal</span>
                      <span className="font-semibold">
                        {getWeightLoss() > 0 && entries.length >= 7 ? 
                          Math.ceil((getCurrentWeight() - targetWeight) / (getWeightLoss() / (entries.length / 7))) : 
                          'N/A'
                        } weeks
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}