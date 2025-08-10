"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { 
  Loader2, 
  User, 
  Heart, 
  Pill, 
  AlertTriangle, 
  CheckCircle,
  ArrowRight,
  ArrowLeft
} from "lucide-react"

interface OnboardingData {
  conditionType: string
  diagnosisDate: string
  currentMedications: string[]
  allergies: string[]
  dietaryRestrictions: string[]
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  }
  healthcareProvider: {
    name: string
    phone: string
    email: string
  }
  symptoms: string[]
}

const conditionTypes = [
  { value: "type1_diabetes", label: "Type 1 Diabetes" },
  { value: "type2_diabetes", label: "Type 2 Diabetes" },
  { value: "prediabetes", label: "Pre-diabetes" },
  { value: "obesity", label: "Obesity" }
]

const medicationOptions = [
  "Metformin", "Insulin", "GLP-1 agonists", "SGLT2 inhibitors", 
  "Sulfonylureas", "DPP-4 inhibitors", "Thiazolidinediones", "Other"
]

const allergyOptions = [
  "Penicillin", "Sulfa drugs", "NSAIDs", "Aspirin", "Codeine", 
  "Latex", "Food allergies", "Environmental allergies", "Other"
]

const dietaryRestrictionOptions = [
  "Vegetarian", "Vegan", "Gluten-free", "Dairy-free", "Low-sodium", 
  "Low-sugar", "Keto", "Low-carb", "Mediterranean", "Other"
]

const symptomOptions = [
  "Increased thirst", "Frequent urination", "Unexplained weight loss", 
  "Extreme hunger", "Fatigue", "Blurred vision", "Slow-healing sores",
  "Frequent infections", "Numbness or tingling in hands/feet", "Other"
]

export default function Onboarding() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    conditionType: "",
    diagnosisDate: "",
    currentMedications: [],
    allergies: [],
    dietaryRestrictions: [],
    emergencyContact: {
      name: "",
      relationship: "",
      phone: ""
    },
    healthcareProvider: {
      name: "",
      phone: "",
      email: ""
    },
    symptoms: []
  })

  const totalSteps = 4

  const updateOnboardingData = (field: keyof OnboardingData, value: any) => {
    setOnboardingData(prev => ({ ...prev, [field]: value }))
  }

  const handleCheckboxChange = (
    field: keyof OnboardingData, 
    value: string, 
    checked: boolean
  ) => {
    const currentArray = onboardingData[field] as string[]
    if (checked) {
      updateOnboardingData(field, [...currentArray, value])
    } else {
      updateOnboardingData(field, currentArray.filter(item => item !== value))
    }
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/user/medical-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(onboardingData),
      })

      if (response.ok) {
        // Update session to reflect that user has medical profile
        await update({ hasMedicalProfile: true })
        router.push("/")
      } else {
        const data = await response.json()
        setError(data.error || "Failed to save medical profile")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const isStepComplete = (step: number) => {
    switch (step) {
      case 1:
        return onboardingData.conditionType && onboardingData.diagnosisDate
      case 2:
        return true // Medications and allergies are optional
      case 3:
        return onboardingData.emergencyContact.name && onboardingData.emergencyContact.phone
      case 4:
        return true // Symptoms are optional
      default:
        return false
    }
  }

  if (!session) {
    return <div>Please sign in first...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Complete Your Health Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Help us personalize your health tracking experience
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium">Step {currentStep} of {totalSteps}</span>
            <span className="text-sm text-muted-foreground">
              {Math.round((currentStep / totalSteps) * 100)}% Complete
            </span>
          </div>
          <Progress value={(currentStep / totalSteps) * 100} className="h-2" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {currentStep === 1 && <User className="h-5 w-5" />}
              {currentStep === 2 && <Pill className="h-5 w-5" />}
              {currentStep === 3 && <AlertTriangle className="h-5 w-5" />}
              {currentStep === 4 && <Heart className="h-5 w-5" />}
              Step {currentStep}: {currentStep === 1 && "Health Condition"}
              {currentStep === 2 && "Medications & Allergies"}
              {currentStep === 3 && "Emergency Information"}
              {currentStep === 4 && "Current Symptoms"}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && "Tell us about your primary health condition"}
              {currentStep === 2 && "List your current medications and any allergies"}
              {currentStep === 3 && "Provide emergency contact and healthcare provider information"}
              {currentStep === 4 && "Share any current symptoms you're experiencing"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Step 1: Health Condition */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Primary Health Condition</Label>
                  <Select 
                    value={onboardingData.conditionType} 
                    onValueChange={(value) => updateOnboardingData("conditionType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your primary condition" />
                    </SelectTrigger>
                    <SelectContent>
                      {conditionTypes.map(condition => (
                        <SelectItem key={condition.value} value={condition.value}>
                          {condition.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Date of Diagnosis</Label>
                  <Input
                    type="date"
                    value={onboardingData.diagnosisDate}
                    onChange={(e) => updateOnboardingData("diagnosisDate", e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Medications & Allergies */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label>Current Medications</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {medicationOptions.map(medication => (
                      <div key={medication} className="flex items-center space-x-2">
                        <Checkbox
                          id={`med-${medication}`}
                          checked={onboardingData.currentMedications.includes(medication)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange("currentMedications", medication, checked as boolean)
                          }
                        />
                        <Label htmlFor={`med-${medication}`} className="text-sm">
                          {medication}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Allergies</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {allergyOptions.map(allergy => (
                      <div key={allergy} className="flex items-center space-x-2">
                        <Checkbox
                          id={`allergy-${allergy}`}
                          checked={onboardingData.allergies.includes(allergy)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange("allergies", allergy, checked as boolean)
                          }
                        />
                        <Label htmlFor={`allergy-${allergy}`} className="text-sm">
                          {allergy}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Dietary Restrictions</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {dietaryRestrictionOptions.map(restriction => (
                      <div key={restriction} className="flex items-center space-x-2">
                        <Checkbox
                          id={`diet-${restriction}`}
                          checked={onboardingData.dietaryRestrictions.includes(restriction)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange("dietaryRestrictions", restriction, checked as boolean)
                          }
                        />
                        <Label htmlFor={`diet-${restriction}`} className="text-sm">
                          {restriction}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Emergency Information */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-base font-medium">Emergency Contact</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="emergencyName">Full Name</Label>
                      <Input
                        id="emergencyName"
                        value={onboardingData.emergencyContact.name}
                        onChange={(e) => updateOnboardingData("emergencyContact", {
                          ...onboardingData.emergencyContact,
                          name: e.target.value
                        })}
                        placeholder="Emergency contact name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emergencyRelationship">Relationship</Label>
                      <Input
                        id="emergencyRelationship"
                        value={onboardingData.emergencyContact.relationship}
                        onChange={(e) => updateOnboardingData("emergencyContact", {
                          ...onboardingData.emergencyContact,
                          relationship: e.target.value
                        })}
                        placeholder="Spouse, parent, friend, etc."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyPhone">Phone Number</Label>
                    <Input
                      id="emergencyPhone"
                      type="tel"
                      value={onboardingData.emergencyContact.phone}
                      onChange={(e) => updateOnboardingData("emergencyContact", {
                        ...onboardingData.emergencyContact,
                        phone: e.target.value
                      })}
                      placeholder="Emergency contact phone"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <Label className="text-base font-medium">Healthcare Provider</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="providerName">Provider Name</Label>
                      <Input
                        id="providerName"
                        value={onboardingData.healthcareProvider.name}
                        onChange={(e) => updateOnboardingData("healthcareProvider", {
                          ...onboardingData.healthcareProvider,
                          name: e.target.value
                        })}
                        placeholder="Doctor or clinic name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="providerPhone">Phone</Label>
                      <Input
                        id="providerPhone"
                        type="tel"
                        value={onboardingData.healthcareProvider.phone}
                        onChange={(e) => updateOnboardingData("healthcareProvider", {
                          ...onboardingData.healthcareProvider,
                          phone: e.target.value
                        })}
                        placeholder="Provider phone number"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="providerEmail">Email</Label>
                    <Input
                      id="providerEmail"
                      type="email"
                      value={onboardingData.healthcareProvider.email}
                      onChange={(e) => updateOnboardingData("healthcareProvider", {
                        ...onboardingData.healthcareProvider,
                        email: e.target.value
                      })}
                      placeholder="Provider email address"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Current Symptoms */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label>Current Symptoms (select all that apply)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {symptomOptions.map(symptom => (
                      <div key={symptom} className="flex items-center space-x-2">
                        <Checkbox
                          id={`symptom-${symptom}`}
                          checked={onboardingData.symptoms.includes(symptom)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange("symptoms", symptom, checked as boolean)
                          }
                        />
                        <Label htmlFor={`symptom-${symptom}`} className="text-sm">
                          {symptom}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">
                        Profile Complete!
                      </h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        Thank you for providing your health information. This will help us personalize 
                        your experience and provide better health insights and recommendations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              <div className="flex gap-2">
                {currentStep < totalSteps ? (
                  <Button
                    onClick={nextStep}
                    disabled={!isStepComplete(currentStep)}
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving Profile...
                      </>
                    ) : (
                      "Complete Setup"
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}