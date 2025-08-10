"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useTheme } from "next-themes"
import { 
  Palette, 
  Ruler, 
  Smartphone, 
  Bell, 
  Shield, 
  Database,
  Save,
  RefreshCw
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

interface Settings {
  theme: string
  units: {
    weight: string
    glucose: string
    height: string
    temperature: string
  }
  devices: {
    glucoseMeter: boolean
    fitnessTracker: boolean
    smartScale: boolean
    healthKit: boolean
    googleFit: boolean
  }
  notifications: {
    glucoseReminders: boolean
    mealReminders: boolean
    exerciseReminders: boolean
    coachingMessages: boolean
    communityUpdates: boolean
  }
  privacy: {
    shareProgressWithCoach: boolean
    anonymizeCommunityData: boolean
    allowDataAnalysis: boolean
    shareWithHealthcare: boolean
  }
}

export default function SettingsPage() {
  const { data: session } = useSession()
  const { theme, setTheme } = useTheme()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingSettings, setIsLoadingSettings] = useState(true)
  
  // Units settings
  const [units, setUnits] = useState({
    weight: "kg",
    glucose: "mg/dL",
    height: "cm",
    temperature: "celsius"
  })
  
  // Device integrations
  const [devices, setDevices] = useState({
    glucoseMeter: false,
    fitnessTracker: false,
    smartScale: false,
    healthKit: false,
    googleFit: false
  })
  
  // Notification settings
  const [notifications, setNotifications] = useState({
    glucoseReminders: true,
    mealReminders: true,
    exerciseReminders: true,
    coachingMessages: true,
    communityUpdates: false
  })
  
  // Privacy settings
  const [privacy, setPrivacy] = useState({
    shareProgressWithCoach: true,
    anonymizeCommunityData: true,
    allowDataAnalysis: true,
    shareWithHealthcare: false
  })

  // Load settings on component mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch("/api/user/settings")
        if (response.ok) {
          const settings: Settings = await response.json()
          if (settings.theme) {
            setTheme(settings.theme)
          }
          setUnits(settings.units || units)
          setDevices(settings.devices || devices)
          setNotifications(settings.notifications || notifications)
          setPrivacy(settings.privacy || privacy)
        }
      } catch (error) {
        console.error("Error loading settings:", error)
        // Don't show error toast for unauthenticated users
      } finally {
        setIsLoadingSettings(false)
      }
    }

    loadSettings()
  }, [setTheme]) // Add setTheme to dependencies

  const handleSaveSettings = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/user/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          theme,
          units,
          devices,
          notifications,
          privacy
        }),
      })

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Please sign in to save settings")
          return
        }
        throw new Error("Failed to save settings")
      }

      toast.success("Settings saved successfully!")
    } catch (error) {
      toast.error("Failed to save settings. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Manage your preferences, device integrations, and privacy settings
        </p>
      </div>

      {false ? (
        <div className="space-y-6">
          <div className="h-8 bg-muted rounded animate-pulse"></div>
          <div className="h-64 bg-muted rounded animate-pulse"></div>
        </div>
      ) : (
        <>
          <Tabs defaultValue="appearance" className="space-y-6">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Appearance</span>
          </TabsTrigger>
          <TabsTrigger value="units" className="flex items-center gap-2">
            <Ruler className="h-4 w-4" />
            <span className="hidden sm:inline">Units</span>
          </TabsTrigger>
          <TabsTrigger value="devices" className="flex items-center gap-2">
            <Smartphone className="h-4 w-4" />
            <span className="hidden sm:inline">Devices</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Privacy</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Customize how the app looks and feels
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Theme</Label>
                  <p className="text-sm text-muted-foreground">
                    Choose your preferred theme
                  </p>
                </div>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Font Size</Label>
                <Select defaultValue="medium">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="units">
          <Card>
            <CardHeader>
              <CardTitle>Units of Measurement</CardTitle>
              <CardDescription>
                Set your preferred units for health metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Weight</Label>
                  <Select value={units.weight} onValueChange={(value) => setUnits({...units, weight: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">Kilograms (kg)</SelectItem>
                      <SelectItem value="lbs">Pounds (lbs)</SelectItem>
                      <SelectItem value="st">Stones (st)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Glucose</Label>
                  <Select value={units.glucose} onValueChange={(value) => setUnits({...units, glucose: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mg/dL">mg/dL</SelectItem>
                      <SelectItem value="mmol/L">mmol/L</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Height</Label>
                  <Select value={units.height} onValueChange={(value) => setUnits({...units, height: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cm">Centimeters (cm)</SelectItem>
                      <SelectItem value="ft">Feet & Inches</SelectItem>
                      <SelectItem value="m">Meters (m)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Temperature</Label>
                  <Select value={units.temperature} onValueChange={(value) => setUnits({...units, temperature: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="celsius">Celsius (°C)</SelectItem>
                      <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices">
          <Card>
            <CardHeader>
              <CardTitle>Device Integrations</CardTitle>
              <CardDescription>
                Connect and manage your health devices
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Glucose Meter</Label>
                    <p className="text-sm text-muted-foreground">
                      Connect Bluetooth glucose meters (Dexcom, FreeStyle Libre, etc.)
                    </p>
                  </div>
                  <Switch 
                    checked={devices.glucoseMeter}
                    onCheckedChange={(checked) => setDevices({...devices, glucoseMeter: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Fitness Tracker</Label>
                    <p className="text-sm text-muted-foreground">
                      Sync with Apple Watch, Fitbit, Garmin, and other fitness devices
                    </p>
                  </div>
                  <Switch 
                    checked={devices.fitnessTracker}
                    onCheckedChange={(checked) => setDevices({...devices, fitnessTracker: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Smart Scale</Label>
                    <p className="text-sm text-muted-foreground">
                      Connect smart scales for automatic weight and body composition tracking
                    </p>
                  </div>
                  <Switch 
                    checked={devices.smartScale}
                    onCheckedChange={(checked) => setDevices({...devices, smartScale: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Apple Health</Label>
                    <p className="text-sm text-muted-foreground">
                      Sync data with Apple Health app (iOS only)
                    </p>
                  </div>
                  <Switch 
                    checked={devices.healthKit}
                    onCheckedChange={(checked) => setDevices({...devices, healthKit: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Google Fit</Label>
                    <p className="text-sm text-muted-foreground">
                      Sync data with Google Fit (Android only)
                    </p>
                  </div>
                  <Switch 
                    checked={devices.googleFit}
                    onCheckedChange={(checked) => setDevices({...devices, googleFit: checked})}
                  />
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sync All Devices
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>
                Manage your notification preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Glucose Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Get reminded to check your glucose levels
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.glucoseReminders}
                    onCheckedChange={(checked) => setNotifications({...notifications, glucoseReminders: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Meal Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Reminders for meal logging and fasting schedules
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.mealReminders}
                    onCheckedChange={(checked) => setNotifications({...notifications, mealReminders: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Exercise Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Daily exercise and activity reminders
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.exerciseReminders}
                    onCheckedChange={(checked) => setNotifications({...notifications, exerciseReminders: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Coaching Messages</Label>
                    <p className="text-sm text-muted-foreground">
                      Notifications from your health coach
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.coachingMessages}
                    onCheckedChange={(checked) => setNotifications({...notifications, coachingMessages: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Community Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Updates from community posts and discussions
                    </p>
                  </div>
                  <Switch 
                    checked={notifications.communityUpdates}
                    onCheckedChange={(checked) => setNotifications({...notifications, communityUpdates: checked})}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle>Privacy & Data</CardTitle>
              <CardDescription>
                Control your data privacy and sharing preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Share Progress with Coach</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow your coach to view your health data and progress
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.shareProgressWithCoach}
                    onCheckedChange={(checked) => setPrivacy({...privacy, shareProgressWithCoach: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Anonymize Community Data</Label>
                    <p className="text-sm text-muted-foreground">
                      Keep your community contributions anonymous
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.anonymizeCommunityData}
                    onCheckedChange={(checked) => setPrivacy({...privacy, anonymizeCommunityData: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Allow Data Analysis</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow anonymized data usage for improving the app
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.allowDataAnalysis}
                    onCheckedChange={(checked) => setPrivacy({...privacy, allowDataAnalysis: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Share with Healthcare Providers</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow sharing data with your healthcare team
                    </p>
                  </div>
                  <Switch 
                    checked={privacy.shareWithHealthcare}
                    onCheckedChange={(checked) => setPrivacy({...privacy, shareWithHealthcare: checked})}
                  />
                </div>
              </div>

              <div className="pt-4 border-t space-y-4">
                <div className="space-y-2">
                  <Label>Data Export</Label>
                  <Button variant="outline" className="w-full">
                    <Database className="h-4 w-4 mr-2" />
                    Export My Data
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Delete Account</Label>
                  <Button variant="destructive" className="w-full">
                    Delete My Account
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-8 flex justify-end">
        <Button onClick={handleSaveSettings} disabled={isLoading}>
          {isLoading ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Settings
        </Button>
      </div>
        </>
      )}
    </div>
  )
}