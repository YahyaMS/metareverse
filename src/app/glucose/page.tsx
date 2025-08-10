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
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Activity, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Clock,
  AlertTriangle,
  CheckCircle,
  Calendar,
  BarChart3,
  Brain,
  Home,
  User,
  Settings,
  MessageSquare,
  Target
} from 'lucide-react'
import Link from 'next/link'
import AIGlucosePrediction from '@/components/ai/ai-glucose-prediction'

interface GlucoseReading {
  id: string
  value: number
  timestamp: string
  category: string
  notes?: string
  symptoms?: string[]
  medicationTaken: boolean
}

const glucoseCategories = [
  { value: 'fasting', label: 'Fasting' },
  { value: 'pre_meal', label: 'Pre-Meal' },
  { value: 'post_meal', label: 'Post-Meal' },
  { value: 'bedtime', label: 'Bedtime' },
  { value: 'random', label: 'Random' }
]

const symptomOptions = [
  { id: 'dizziness', label: 'Dizziness' },
  { id: 'headache', label: 'Headache' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'blurred_vision', label: 'Blurred Vision' },
  { id: 'increased_thirst', label: 'Increased Thirst' },
  { id: 'frequent_urination', label: 'Frequent Urination' }
]

export default function GlucoseTracking() {
  const [readings, setReadings] = useState<GlucoseReading[]>([
    {
      id: '1',
      value: 98,
      timestamp: '2024-01-15T08:00:00Z',
      category: 'fasting',
      medicationTaken: true
    },
    {
      id: '2',
      value: 145,
      timestamp: '2024-01-15T13:30:00Z',
      category: 'post_meal',
      symptoms: ['fatigue'],
      medicationTaken: true
    },
    {
      id: '3',
      value: 112,
      timestamp: '2024-01-14T20:00:00Z',
      category: 'bedtime',
      medicationTaken: true
    }
  ])

  const [newReading, setNewReading] = useState({
    value: '',
    category: '',
    notes: '',
    symptoms: [] as string[],
    medicationTaken: false
  })

  const [showForm, setShowForm] = useState(false)

  const getGlucoseStatus = (value: number) => {
    if (value < 70) return { status: 'low', color: 'bg-blue-500', text: 'Low', icon: AlertTriangle }
    if (value > 180) return { status: 'high', color: 'bg-red-500', text: 'High', icon: AlertTriangle }
    if (value > 140) return { status: 'elevated', color: 'bg-orange-500', text: 'Elevated', icon: AlertTriangle }
    return { status: 'normal', color: 'bg-green-500', text: 'Normal', icon: CheckCircle }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newReading.value || !newReading.category) {
      return
    }

    const reading: GlucoseReading = {
      id: Date.now().toString(),
      value: parseInt(newReading.value),
      timestamp: new Date().toISOString(),
      category: newReading.category,
      notes: newReading.notes || undefined,
      symptoms: newReading.symptoms.length > 0 ? newReading.symptoms : undefined,
      medicationTaken: newReading.medicationTaken
    }

    setReadings([reading, ...readings])
    setNewReading({
      value: '',
      category: '',
      notes: '',
      symptoms: [],
      medicationTaken: false
    })
    setShowForm(false)
  }

  const handleSymptomChange = (symptomId: string, checked: boolean) => {
    if (checked) {
      setNewReading(prev => ({
        ...prev,
        symptoms: [...prev.symptoms, symptomId]
      }))
    } else {
      setNewReading(prev => ({
        ...prev,
        symptoms: prev.symptoms.filter(s => s !== symptomId)
      }))
    }
  }

  const getAverageGlucose = () => {
    if (readings.length === 0) return 0
    const sum = readings.reduce((acc, reading) => acc + reading.value, 0)
    return Math.round(sum / readings.length)
  }

  const getTrendIcon = () => {
    if (readings.length < 2) return Minus
    const recent = readings.slice(0, 7)
    if (recent.length < 2) return Minus
    
    const avgRecent = recent.slice(0, 3).reduce((acc, r) => acc + r.value, 0) / 3
    const avgEarlier = recent.slice(3).reduce((acc, r) => acc + r.value, 0) / (recent.length - 3)
    
    if (avgRecent < avgEarlier - 5) return TrendingDown
    if (avgRecent > avgEarlier + 5) return TrendingUp
    return Minus
  }

  const getReadingsByCategory = () => {
    const categories = glucoseCategories.map(cat => ({
      ...cat,
      readings: readings.filter(r => r.category === cat.value),
      average: readings.filter(r => r.category === cat.value).length > 0 
        ? Math.round(readings.filter(r => r.category === cat.value).reduce((acc, r) => acc + r.value, 0) / readings.filter(r => r.category === cat.value).length)
        : 0
    }))
    return categories
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F0F1A] via-[#121212] to-[#1a1a2e]">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Navigation Bar */}
        <nav className="flex justify-center items-center mb-8">
          <div className="flex space-x-8">
            <Link href="/" className="flex flex-col items-center space-y-1 group">
              <div className="p-3 rounded-lg bg-[#1E1E2F] group-hover:bg-[#2E2E3F] transition-colors">
                <Home className="h-5 w-5 text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors" />
              </div>
              <span className="text-xs text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors">Home</span>
            </Link>
            
            <Link href="/glucose" className="flex flex-col items-center space-y-1 group">
              <div className="p-3 rounded-lg bg-[#2E2E3F] group-hover:bg-[#3E3E4F] transition-colors border border-[#A78BFA]">
                <Activity className="h-5 w-5 text-[#A78BFA]" />
              </div>
              <span className="text-xs text-[#A78BFA] font-medium">Glucose</span>
            </Link>
            
            <Link href="/food" className="flex flex-col items-center space-y-1 group">
              <div className="p-3 rounded-lg bg-[#1E1E2F] group-hover:bg-[#2E2E3F] transition-colors">
                <Target className="h-5 w-5 text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors" />
              </div>
              <span className="text-xs text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors">Food</span>
            </Link>
            
            <Link href="/coaching" className="flex flex-col items-center space-y-1 group">
              <div className="p-3 rounded-lg bg-[#1E1E2F] group-hover:bg-[#2E2E3F] transition-colors">
                <MessageSquare className="h-5 w-5 text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors" />
              </div>
              <span className="text-xs text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors">Coaching</span>
            </Link>
            
            <Link href="/profile" className="flex flex-col items-center space-y-1 group">
              <div className="p-3 rounded-lg bg-[#1E1E2F] group-hover:bg-[#2E2E3F] transition-colors">
                <User className="h-5 w-5 text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors" />
              </div>
              <span className="text-xs text-[#B0B0B0] group-hover:text-[#A78BFA] transition-colors">Profile</span>
            </Link>
          </div>
        </nav>

        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">
            Glucose Tracking
          </h1>
          <p className="text-[#B0B0B0] text-lg">
            Monitor your blood glucose levels and track trends
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Average Glucose Card */}
          <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#B0B0B0]">Average Glucose</CardTitle>
              <BarChart3 className="h-4 w-4 text-[#A78BFA]" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline space-x-2">
                <div className="text-3xl font-bold text-[#A78BFA]">{getAverageGlucose()}</div>
                <div className="text-sm text-[#B0B0B0]">mg/dL</div>
              </div>
              <div className="flex items-center mt-2 text-xs text-[#B0B0B0]">
                {(() => {
                  const Icon = getTrendIcon()
                  return <Icon className="h-3 w-3 mr-1 text-[#A78BFA]" />
                })()}
                {readings.length >= 7 && 'Based on last 7 readings'}
              </div>
            </CardContent>
          </Card>

          {/* Latest Reading Card */}
          <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#B0B0B0]">Latest Reading</CardTitle>
              <Clock className="h-4 w-4 text-[#A78BFA]" />
            </CardHeader>
            <CardContent>
              {readings.length > 0 ? (
                <>
                  <div className="flex items-baseline space-x-2">
                    <div className="text-3xl font-bold text-[#A78BFA]">{readings[0].value}</div>
                    <div className="text-sm text-[#B0B0B0]">mg/dL</div>
                    <Badge 
                      className={`${getGlucoseStatus(readings[0].value).color} text-white text-xs border-0`}
                    >
                      {getGlucoseStatus(readings[0].value).text}
                    </Badge>
                  </div>
                  <div className="text-xs text-[#B0B0B0] mt-2">
                    {formatTimestamp(readings[0].timestamp)}
                  </div>
                </>
              ) : (
                <div className="text-[#B0B0B0]">No readings yet</div>
              )}
            </CardContent>
          </Card>

          {/* Total Readings Card */}
          <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#B0B0B0]">Total Readings</CardTitle>
              <Calendar className="h-4 w-4 text-[#A78BFA]" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#A78BFA]">{readings.length}</div>
              <div className="text-xs text-[#B0B0B0] mt-2">
                {readings.filter(r => r.medicationTaken).length} with medication
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <div className="flex justify-center mb-8">
          <Button 
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-[#A78BFA] to-[#6C63FF] hover:from-[#8B5CF6] hover:to-[#5A52D5] text-white font-bold py-3 px-8 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-[#A78BFA]/25 border-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            {showForm ? 'Cancel' : 'Add Reading'}
          </Button>
        </div>

        <Tabs defaultValue="readings" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 bg-[#1E1E2F] p-1 rounded-lg">
            <TabsTrigger value="readings" className="bg-transparent text-[#B0B0B0] data-[state=active]:bg-[#A78BFA] data-[state=active]:text-white rounded-md transition-all">
              All Readings
            </TabsTrigger>
            <TabsTrigger value="trends" className="bg-transparent text-[#B0B0B0] data-[state=active]:bg-[#A78BFA] data-[state=active]:text-white rounded-md transition-all">
              Trends
            </TabsTrigger>
            <TabsTrigger value="statistics" className="bg-transparent text-[#B0B0B0] data-[state=active]:bg-[#A78BFA] data-[state=active]:text-white rounded-md transition-all">
              Statistics
            </TabsTrigger>
            <TabsTrigger value="ai-prediction" className="bg-transparent text-[#B0B0B0] data-[state=active]:bg-[#A78BFA] data-[state=active]:text-white rounded-md transition-all">
              AI Prediction
            </TabsTrigger>
          </TabsList>

          <TabsContent value="readings" className="space-y-4">
            {/* Add Reading Form */}
            {showForm && (
              <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="text-white">Add New Glucose Reading</CardTitle>
                  <CardDescription className="text-[#B0B0B0]">Enter your blood glucose measurement</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="value" className="text-[#B0B0B0]">Glucose Value (mg/dL)</Label>
                        <Input
                          id="value"
                          type="number"
                          value={newReading.value}
                          onChange={(e) => setNewReading(prev => ({ ...prev, value: e.target.value }))}
                          placeholder="98"
                          required
                          className="bg-[#2E2E3F] border-[#3E3E4F] text-white placeholder-[#6B7280]"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category" className="text-[#B0B0B0]">Category</Label>
                        <Select value={newReading.category} onValueChange={(value) => setNewReading(prev => ({ ...prev, category: value }))}>
                          <SelectTrigger className="bg-[#2E2E3F] border-[#3E3E4F] text-white">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#2E2E3F] border-[#3E3E4F]">
                            {glucoseCategories.map(category => (
                              <SelectItem key={category.value} value={category.value} className="text-white hover:bg-[#3E3E4F]">
                                {category.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-[#B0B0B0]">Symptoms (optional)</Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                        {symptomOptions.map(symptom => (
                          <div key={symptom.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={symptom.id}
                              checked={newReading.symptoms.includes(symptom.id)}
                              onCheckedChange={(checked) => handleSymptomChange(symptom.id, checked as boolean)}
                              className="data-[state=checked]:bg-[#A78BFA] data-[state=checked]:border-[#A78BFA]"
                            />
                            <Label htmlFor={symptom.id} className="text-sm text-[#B0B0B0]">{symptom.label}</Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="notes" className="text-[#B0B0B0]">Notes (optional)</Label>
                      <Textarea
                        id="notes"
                        value={newReading.notes}
                        onChange={(e) => setNewReading(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Add any additional notes..."
                        rows={3}
                        className="bg-[#2E2E3F] border-[#3E3E4F] text-white placeholder-[#6B7280]"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="medication"
                        checked={newReading.medicationTaken}
                        onCheckedChange={(checked) => setNewReading(prev => ({ ...prev, medicationTaken: checked as boolean }))}
                        className="data-[state=checked]:bg-[#A78BFA] data-[state=checked]:border-[#A78BFA]"
                      />
                      <Label htmlFor="medication" className="text-[#B0B0B0]">Medication taken</Label>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" className="bg-gradient-to-r from-[#A78BFA] to-[#6C63FF] hover:from-[#8B5CF6] hover:to-[#5A52D5] text-white border-0">
                        Save Reading
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="bg-[#2E2E3F] border-[#3E3E4F] text-[#B0B0B0] hover:bg-[#3E3E4F] hover:text-white">
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Readings List */}
            <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
              <CardHeader>
                <CardTitle className="text-white">Recent Readings</CardTitle>
                <CardDescription className="text-[#B0B0B0]">Your latest blood glucose measurements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {readings.map((reading) => {
                    const status = getGlucoseStatus(reading.value)
                    const StatusIcon = status.icon
                    return (
                      <div key={reading.id} className="flex items-center justify-between p-4 rounded-lg bg-[#2E2E3F] border border-[#3E3E4F]">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-full ${status.color} text-white`}>
                            <StatusIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-lg text-white">{reading.value} mg/dL</span>
                              <Badge variant="outline" className="text-xs bg-[#3E3E4F] border-[#4E4E5F] text-[#B0B0B0]">
                                {glucoseCategories.find(c => c.value === reading.category)?.label}
                              </Badge>
                              {reading.medicationTaken && (
                                <Badge variant="secondary" className="text-xs bg-[#A78BFA] text-white border-0">
                                  Medicated
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-[#B0B0B0]">
                              {formatTimestamp(reading.timestamp)}
                            </div>
                            {reading.notes && (
                              <div className="text-sm text-[#B0B0B0] mt-1">
                                {reading.notes}
                              </div>
                            )}
                            {reading.symptoms && reading.symptoms.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {reading.symptoms.map(symptom => (
                                  <Badge key={symptom} variant="outline" className="text-xs bg-[#3E3E4F] border-[#4E4E5F] text-[#B0B0B0]">
                                    {symptomOptions.find(s => s.id === symptom)?.label}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge 
                            className={`${status.color} text-white text-xs border-0`}
                          >
                            {status.text}
                          </Badge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getReadingsByCategory().map(category => (
                <Card key={category.value} className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg text-white">{category.label}</CardTitle>
                    <CardDescription className="text-[#B0B0B0]">
                      {category.readings.length} reading{category.readings.length !== 1 ? 's' : ''}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {category.readings.length > 0 ? (
                      <>
                        <div className="text-2xl font-bold mb-2 text-[#A78BFA]">{category.average} mg/dL</div>
                        <div className="space-y-2">
                          {category.readings.slice(0, 3).map(reading => (
                            <div key={reading.id} className="flex justify-between text-sm">
                              <span className="text-[#B0B0B0]">{new Date(reading.timestamp).toLocaleDateString()}</span>
                              <span className="font-medium text-white">{reading.value} mg/dL</span>
                            </div>
                          ))}
                          {category.readings.length > 3 && (
                            <div className="text-xs text-[#B0B0B0]">
                              +{category.readings.length - 3} more
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="text-[#B0B0B0]">No readings in this category</div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="statistics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="text-white">Glucose Distribution</CardTitle>
                  <CardDescription className="text-[#B0B0B0]">Breakdown of your readings by status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { status: 'Normal', count: readings.filter(r => r.value >= 70 && r.value <= 140).length, color: 'bg-green-500' },
                      { status: 'Elevated', count: readings.filter(r => r.value > 140 && r.value <= 180).length, color: 'bg-orange-500' },
                      { status: 'High', count: readings.filter(r => r.value > 180).length, color: 'bg-red-500' },
                      { status: 'Low', count: readings.filter(r => r.value < 70).length, color: 'bg-blue-500' }
                    ].map(stat => (
                      <div key={stat.status} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${stat.color}`} />
                          <span className="text-[#B0B0B0]">{stat.status}</span>
                        </div>
                        <span className="font-semibold text-white">{stat.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="text-white">Medication Adherence</CardTitle>
                  <CardDescription className="text-[#B0B0B0]">Tracking medication intake with readings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[#B0B0B0]">With Medication</span>
                      <span className="font-semibold text-white">
                        {readings.filter(r => r.medicationTaken).length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#B0B0B0]">Without Medication</span>
                      <span className="font-semibold text-white">
                        {readings.filter(r => !r.medicationTaken).length}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#3E3E4F]">
                      <div className="text-sm text-[#B0B0B0]">
                        Adherence Rate: {readings.length > 0 ? Math.round((readings.filter(r => r.medicationTaken).length / readings.length) * 100) : 0}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ai-prediction" className="space-y-4">
            <Card className="bg-[#1E1E2F] border-0 rounded-xl shadow-lg">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Brain className="h-5 w-5 text-[#A78BFA]" />
                  AI Glucose Prediction
                </CardTitle>
                <CardDescription className="text-[#B0B0B0]">
                  Get personalized insights and predictions based on your glucose data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AIGlucosePrediction 
                  glucoseData={readings}
                  mealData={[]} // Would be populated from actual meal data
                  exerciseData={[]} // Would be populated from actual exercise data
                  fastingData={[]} // Would be populated from actual fasting data
                  timeframe="24h"
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}