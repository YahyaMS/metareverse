"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Send, 
  MessageSquare, 
  User, 
  Clock, 
  CheckCircle, 
  CheckCheck,
  AlertTriangle,
  Video,
  Phone,
  Paperclip,
  MoreVertical
} from "lucide-react"

interface Message {
  id: string
  conversationId: string
  senderId: string
  senderType: "user" | "coach"
  content: string
  messageType: "text" | "image" | "audio" | "file"
  fileUrl?: string
  timestamp: Date
  readAt?: Date
  isEmergency: boolean
}

interface Coach {
  id: string
  firstName: string
  lastName: string
  email: string
  specializations: string[]
  rating: number
  maxPatients: number
  timezone: string
  isActive: boolean
}

export default function Coaching() {
  const { data: session } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [coach, setCoach] = useState<Coach | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load coach assignment
    loadCoachAssignment()
    // Load messages
    loadMessages()
  }, [session])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadCoachAssignment = async () => {
    try {
      const response = await fetch("/api/coaching/assignment")
      if (response.ok) {
        const data = await response.json()
        setCoach(data.coach)
      }
    } catch (error) {
      console.error("Error loading coach assignment:", error)
    }
  }

  const loadMessages = async () => {
    try {
      const response = await fetch("/api/coaching/messages")
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })))
      }
    } catch (error) {
      console.error("Error loading messages:", error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !session?.user?.id) return

    setIsLoading(true)
    try {
      const response = await fetch("/api/coaching/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newMessage.trim(),
          messageType: "text",
          isEmergency: false
        }),
      })

      if (response.ok) {
        const message = await response.json()
        setMessages(prev => [...prev, {
          ...message,
          timestamp: new Date(message.timestamp)
        }])
        setNewMessage("")
        
        // Mark as read
        await markMessagesAsRead()
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const markMessagesAsRead = async () => {
    try {
      await fetch("/api/coaching/messages/read", {
        method: "POST",
      })
    } catch (error) {
      console.error("Error marking messages as read:", error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (date: Date) => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString()
    }
  }

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {}
    
    messages.forEach(message => {
      const dateKey = formatDate(message.timestamp)
      if (!groups[dateKey]) {
        groups[dateKey] = []
      }
      groups[dateKey].push(message)
    })
    
    return groups
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>Please sign in to access coaching features</CardDescription>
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

  const messageGroups = groupMessagesByDate(messages)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl h-screen flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Health Coaching
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Connect with your personal health coach
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Video className="w-4 h-4 mr-2" />
              Video Call
            </Button>
            <Button variant="outline" size="sm">
              <Phone className="w-4 h-4 mr-2" />
              Call
            </Button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
          {/* Coach Info Panel */}
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Your Coach
                </CardTitle>
              </CardHeader>
              <CardContent>
                {coach ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={`/api/placeholder/avatar/${coach.id}`} />
                        <AvatarFallback>
                          {coach.firstName[0]}{coach.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {coach.firstName} {coach.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Health Coach
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Rating</span>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">{coach.rating}</span>
                          <span className="text-muted-foreground">⭐</span>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Specializations</span>
                        <span className="text-right text-xs">
                          {coach.specializations.join(", ")}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Timezone</span>
                        <span>{coach.timezone}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Patient Load</span>
                        <span>{coach.maxPatients} max</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t space-y-2">
                      <Button variant="outline" className="w-full" size="sm">
                        <Video className="w-4 h-4 mr-2" />
                        Schedule Session
                      </Button>
                      <Button variant="outline" className="w-full" size="sm">
                        <Clock className="w-4 h-4 mr-2" />
                        View Availability
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                    <h3 className="font-medium mb-2">No Coach Assigned</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      You don't have a health coach assigned yet.
                    </p>
                    <Button size="sm">Get Matched with Coach</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Messages Panel */}
          <div className="lg:col-span-3 flex flex-col">
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Messages
                </CardTitle>
                <CardDescription>
                  Chat with your health coach
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages Area */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {Object.entries(messageGroups).map(([date, dateMessages]) => (
                      <div key={date}>
                        <div className="text-center text-sm text-muted-foreground mb-3">
                          {date}
                        </div>
                        {dateMessages.map((message) => {
                          const isCurrentUser = message.senderId === session.user?.id
                          
                          return (
                            <div
                              key={message.id}
                              className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-4`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                  isCurrentUser
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-muted'
                                }`}
                              >
                                <div className="text-sm">{message.content}</div>
                                <div className={`text-xs mt-1 ${
                                  isCurrentUser ? 'text-blue-100' : 'text-muted-foreground'
                                }`}>
                                  {formatTimestamp(message.timestamp)}
                                  {isCurrentUser && message.readAt && (
                                    <CheckCheck className="inline w-3 h-3 ml-1" />
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ))}
                    
                    {isTyping && (
                      <div className="flex justify-start mb-4">
                        <div className="bg-muted px-4 py-2 rounded-lg">
                          <div className="text-sm text-muted-foreground">Coach is typing...</div>
                        </div>
                      </div>
                    )}
                    
                    {messages.length === 0 && (
                      <div className="text-center py-8">
                        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-medium mb-2">No Messages Yet</h3>
                        <p className="text-sm text-muted-foreground">
                          Start a conversation with your health coach
                        </p>
                      </div>
                    )}
                  </div>
                  <div ref={messagesEndRef} />
                </ScrollArea>

                {/* Message Input */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Type your message..."
                        className="min-h-[60px] resize-none"
                        disabled={!coach || isLoading}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        disabled={!coach}
                      >
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Button
                        onClick={sendMessage}
                        disabled={!newMessage.trim() || !coach || isLoading}
                        size="icon"
                      >
                        {isLoading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}