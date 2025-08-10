"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function ThemeTest() {
  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Theme Color Test</h1>
          <p className="text-lg text-muted-foreground">
            This page tests if the theme colors are working correctly
          </p>
        </div>

        {/* Background and Foreground Test */}
        <Card>
          <CardHeader>
            <CardTitle>Background & Foreground</CardTitle>
            <CardDescription>
              Testing the base background and foreground colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-background border border-border rounded-lg">
                <p className="text-foreground">This text should use the foreground color on background</p>
                <p className="text-muted-foreground mt-2">This text should use the muted foreground color</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card Colors Test */}
        <Card>
          <CardHeader>
            <CardTitle>Card Colors</CardTitle>
            <CardDescription>
              Testing card background and foreground colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-card-foreground">Card Title</CardTitle>
                  <CardDescription className="text-muted-foreground">Card Description</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-card-foreground">Card content with proper foreground color</p>
                </CardContent>
              </Card>
              
              <Card className="border border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground">Card with Border</CardTitle>
                  <CardDescription className="text-muted-foreground">Testing border color</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-card-foreground">This card has a visible border</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Primary Colors Test */}
        <Card>
          <CardHeader>
            <CardTitle>Primary Colors</CardTitle>
            <CardDescription>
              Testing primary and primary-foreground colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Primary Button
              </Button>
              <div className="flex gap-2">
                <Badge className="bg-primary text-primary-foreground">Primary Badge</Badge>
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  Secondary Badge
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Input Colors Test */}
        <Card>
          <CardHeader>
            <CardTitle>Input Colors</CardTitle>
            <CardDescription>
              Testing input and border colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="Test input"
                className="w-full p-2 border border-border bg-input text-foreground rounded-md"
              />
              <textarea 
                placeholder="Test textarea"
                className="w-full p-2 border border-border bg-input text-foreground rounded-md"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Destructive Colors Test */}
        <Card>
          <CardHeader>
            <CardTitle>Destructive Colors</CardTitle>
            <CardDescription>
              Testing destructive and destructive-foreground colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button variant="destructive" className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Destructive Button
              </Button>
              <Badge className="bg-destructive text-destructive-foreground">
                Destructive Badge
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* MetaReverse Custom Colors Test */}
        <Card>
          <CardHeader>
            <CardTitle>MetaReverse Custom Colors</CardTitle>
            <CardDescription>
              Testing custom purple theme colors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-mr-purple text-white rounded-lg text-center">
                <p>MR Purple</p>
              </div>
              <div className="p-4 bg-mr-purple-light text-mr-purple-dark rounded-lg text-center">
                <p>MR Purple Light</p>
              </div>
              <div className="p-4 bg-mr-lavender text-mr-purple-dark rounded-lg text-center">
                <p>MR Lavender</p>
              </div>
              <div className="p-4 bg-mr-green text-white rounded-lg text-center">
                <p>MR Green</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}