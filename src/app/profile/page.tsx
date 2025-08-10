'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { 
  User, 
  Calendar, 
  MapPin, 
  Award, 
  TrendingUp, 
  Target, 
  Star,
  Edit,
  Share2,
  Settings,
  MessageSquare
} from 'lucide-react'
import { useSession } from 'next-auth/react'

interface UserProfile {
  id: string
  name: string
  email: string
  avatar?: string
  joinDate: string
  location?: string
  bio?: string
  stats: {
    postsCount: number
    commentsCount: number
    likesReceived: number
    helpfulCount: number
  }
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt: string
  category: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

interface Activity {
  id: string
  type: 'post' | 'comment' | 'like' | 'achievement'
  title: string
  description: string
  timestamp: string
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [recentActivity, setRecentActivity] = useState<Activity[]>([])
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockProfile: UserProfile = {
      id: 'user1',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      avatar: '/placeholder-avatar.jpg',
      joinDate: '2023-06-15T00:00:00Z',
      location: 'San Francisco, CA',
      bio: 'Health enthusiast on a journey to reverse Type 2 diabetes through lifestyle changes. Love sharing my progress and learning from others!',
      stats: {
        postsCount: 23,
        commentsCount: 156,
        likesReceived: 892,
        helpfulCount: 45
      }
    }

    const mockAchievements: Achievement[] = [
      {
        id: '1',
        title: 'First Steps',
        description: 'Complete your first health tracking entry',
        icon: '🎯',
        unlockedAt: '2023-06-15T10:30:00Z',
        category: 'Getting Started',
        rarity: 'common'
      },
      {
        id: '2',
        title: '7-Day Streak',
        description: 'Log your health data for 7 consecutive days',
        icon: '🔥',
        unlockedAt: '2023-06-22T09:15:00Z',
        category: 'Consistency',
        rarity: 'rare'
      },
      {
        id: '3',
        title: 'Community Helper',
        description: 'Receive 50 helpful votes on your comments',
        icon: '🤝',
        unlockedAt: '2023-07-10T14:20:00Z',
        category: 'Community',
        rarity: 'rare'
      },
      {
        id: '4',
        title: 'Weight Loss Warrior',
        description: 'Lose 20 pounds and maintain for 30 days',
        icon: '⚔️',
        unlockedAt: '2023-08-05T16:45:00Z',
        category: 'Health Goals',
        rarity: 'epic'
      },
      {
        id: '5',
        title: 'Fasting Master',
        description: 'Complete 30 successful fasting sessions',
        icon: '⏰',
        unlockedAt: '2023-09-12T11:30:00Z',
        category: 'Fasting',
        rarity: 'epic'
      },
      {
        id: '6',
        title: 'Inspiration Leader',
        description: 'Your success story helps 100+ community members',
        icon: '🌟',
        unlockedAt: '2023-10-01T13:15:00Z',
        category: 'Community',
        rarity: 'legendary'
      }
    ]

    const mockActivity: Activity[] = [
      {
        id: '1',
        type: 'post',
        title: 'Posted a success story',
        description: 'Lost 20 pounds in 3 months!',
        timestamp: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        type: 'achievement',
        title: 'Unlocked achievement',
        description: 'Fasting Master',
        timestamp: '2024-01-14T09:15:00Z'
      },
      {
        id: '3',
        type: 'comment',
        title: 'Commented on post',
        description: 'Great advice! I\'ll try this approach.',
        timestamp: '2024-01-13T14:20:00Z'
      },
      {
        id: '4',
        type: 'like',
        title: 'Received 50 likes',
        description: 'On your post about intermittent fasting',
        timestamp: '2024-01-12T16:45:00Z'
      }
    ]

    setUserProfile(mockProfile)
    setAchievements(mockAchievements)
    setRecentActivity(mockActivity)
  }, [])

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800'
      case 'rare': return 'bg-blue-100 text-blue-800'
      case 'epic': return 'bg-purple-100 text-purple-800'
      case 'legendary': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'post': return '📝'
      case 'comment': return '💬'
      case 'like': return '❤️'
      case 'achievement': return '🏆'
      default: return '📌'
    }
  }

  const getProgressToNextLevel = () => {
    // Mock progress calculation
    return 75 // 75% to next level
  }

  if (!userProfile) {
    return <div>Loading...</div>
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile</h1>
            <p className="text-gray-600">Your health journey and community presence</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Share Profile
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Profile Header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-6">
                <div className="relative">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={userProfile.avatar} />
                    <AvatarFallback className="text-2xl">
                      {userProfile.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold">{userProfile.name}</h2>
                    <Badge variant="secondary">Active Member</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>Joined {new Date(userProfile.joinDate).toLocaleDateString()}</span>
                    </div>
                    {userProfile.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{userProfile.location}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-700 mb-4">{userProfile.bio}</p>
                  <div className="flex gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{userProfile.stats.postsCount}</div>
                      <div className="text-sm text-gray-500">Posts</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{userProfile.stats.commentsCount}</div>
                      <div className="text-sm text-gray-500">Comments</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{userProfile.stats.likesReceived}</div>
                      <div className="text-sm text-gray-500">Likes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{userProfile.stats.helpfulCount}</div>
                      <div className="text-sm text-gray-500">Helpful</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Level Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Community Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Health Champion</span>
                  <span className="text-sm text-gray-500">Level 12</span>
                </div>
                <Progress value={getProgressToNextLevel()} className="h-2" />
                <div className="text-xs text-gray-500">
                  {getProgressToNextLevel()}% to Level 13
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Recent Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.slice(0, 3).map((achievement) => (
                  <div key={achievement.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{achievement.title}</h4>
                      <p className="text-xs text-gray-500">{achievement.description}</p>
                      <Badge className={`text-xs mt-1 ${getRarityColor(achievement.rarity)}`}>
                        {achievement.rarity}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="text-center space-y-4">
                    <div className="text-4xl">{achievement.icon}</div>
                    <div>
                      <h3 className="font-semibold">{achievement.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                    </div>
                    <div className="space-y-2">
                      <Badge className={getRarityColor(achievement.rarity)}>
                        {achievement.rarity}
                      </Badge>
                      <div className="text-xs text-gray-500">
                        {achievement.category}
                      </div>
                      <div className="text-xs text-gray-500">
                        Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    <div className="text-2xl">{getActivityIcon(activity.type)}</div>
                    <div className="flex-1">
                      <h4 className="font-medium">{activity.title}</h4>
                      <p className="text-sm text-gray-600">{activity.description}</p>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(activity.timestamp).toLocaleDateString()} at {new Date(activity.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile.stats.postsCount}</div>
                <p className="text-xs text-muted-foreground">
                  +3 this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Comments</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile.stats.commentsCount}</div>
                <p className="text-xs text-muted-foreground">
                  +12 this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Likes Received</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile.stats.likesReceived}</div>
                <p className="text-xs text-muted-foreground">
                  +89 this month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Helpful Votes</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile.stats.helpfulCount}</div>
                <p className="text-xs text-muted-foreground">
                  +5 this month
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Achievement Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Achievements Unlocked</span>
                    <span>{achievements.length}/50</span>
                  </div>
                  <Progress value={(achievements.length / 50) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Legendary Achievements</span>
                    <span>1/10</span>
                  </div>
                  <Progress value={10} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Community Impact</span>
                    <span>85%</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}