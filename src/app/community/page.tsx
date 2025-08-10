'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { MessageCircle, Heart, Users, Trophy, Plus, Search, Filter, Flag, MoreHorizontal } from 'lucide-react'
import { useSession } from 'next-auth/react'

interface CommunityPost {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  title?: string
  content: string
  type: 'general' | 'success_story' | 'question' | 'challenge'
  likes: number
  comments: number
  views: number
  createdAt: string
  isLiked: boolean
  tags?: string[]
}

interface CommunityGroup {
  id: string
  name: string
  description: string
  memberCount: number
  isPrivate: boolean
  imageUrl?: string
  isMember: boolean
  tags?: string[]
}

export default function CommunityPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [groups, setGroups] = useState<CommunityGroup[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [showCreatePost, setShowCreatePost] = useState(false)
  const [newPostContent, setNewPostContent] = useState('')
  const [newPostTitle, setNewPostTitle] = useState('')
  const [newPostType, setNewPostType] = useState<'general' | 'success_story' | 'question' | 'challenge'>('general')
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportingPostId, setReportingPostId] = useState<string | null>(null)
  const [reportReason, setReportReason] = useState('')

  // Simulated data - replace with actual API calls
  useEffect(() => {
    const mockPosts: CommunityPost[] = [
      {
        id: '1',
        userId: 'user1',
        userName: 'Sarah Johnson',
        userAvatar: '/placeholder-avatar.jpg',
        title: 'Lost 20 pounds in 3 months!',
        content: 'I wanted to share my success story. Through consistent fasting and exercise, I\'ve managed to lose 20 pounds and my blood sugar levels are now in the normal range. The key was consistency and finding a routine that worked for me.',
        type: 'success_story',
        likes: 45,
        comments: 12,
        views: 234,
        createdAt: '2024-01-15T10:30:00Z',
        isLiked: false,
        tags: ['weight-loss', 'success', 'motivation']
      },
      {
        id: '2',
        userId: 'user2',
        userName: 'Mike Chen',
        content: 'Has anyone tried the 18:6 fasting method? I\'m considering switching from 16:8 and would love to hear about your experiences.',
        type: 'question',
        likes: 8,
        comments: 15,
        views: 89,
        createdAt: '2024-01-14T15:45:00Z',
        isLiked: true,
        tags: ['fasting', 'question', '18:6']
      },
      {
        id: '3',
        userId: 'user3',
        userName: 'Emily Rodriguez',
        title: '30-Day Exercise Challenge',
        content: 'Starting a 30-day exercise challenge! Who wants to join me? We\'ll support each other and share our progress daily. Let\'s do this together! 💪',
        type: 'challenge',
        likes: 67,
        comments: 34,
        views: 456,
        createdAt: '2024-01-13T09:00:00Z',
        isLiked: true,
        tags: ['challenge', 'exercise', 'community']
      }
    ]

    const mockGroups: CommunityGroup[] = [
      {
        id: '1',
        name: 'Type 2 Diabetes Warriors',
        description: 'A supportive community for those managing Type 2 diabetes through lifestyle changes',
        memberCount: 1234,
        isPrivate: false,
        imageUrl: '/placeholder-group.jpg',
        isMember: true,
        tags: ['diabetes', 'support', 'type2']
      },
      {
        id: '2',
        name: 'Intermittent Fasting Beginners',
        description: 'Learn the basics of intermittent fasting and share your journey with others',
        memberCount: 856,
        isPrivate: false,
        imageUrl: '/placeholder-group.jpg',
        isMember: false,
        tags: ['fasting', 'beginners', 'weight-loss']
      },
      {
        id: '3',
        name: 'Weight Loss Success Stories',
        description: 'Share your success stories and get inspired by others\' achievements',
        memberCount: 2341,
        isPrivate: false,
        imageUrl: '/placeholder-group.jpg',
        isMember: true,
        tags: ['success', 'weight-loss', 'motivation']
      }
    ]

    setPosts(mockPosts)
    setGroups(mockGroups)
  }, [])

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.isLiked ? post.likes - 1 : post.likes + 1, isLiked: !post.isLiked }
        : post
    ))
  }

  const handleCreatePost = () => {
    if (newPostContent.trim()) {
      const newPost: CommunityPost = {
        id: Date.now().toString(),
        userId: session?.user?.id || 'current-user',
        userName: session?.user?.name || 'Current User',
        title: newPostTitle || undefined,
        content: newPostContent,
        type: newPostType,
        likes: 0,
        comments: 0,
        views: 0,
        createdAt: new Date().toISOString(),
        isLiked: false
      }
      setPosts([newPost, ...posts])
      setNewPostContent('')
      setNewPostTitle('')
      setShowCreatePost(false)
    }
  }

  const handleJoinGroup = (groupId: string) => {
    setGroups(groups.map(group => 
      group.id === groupId 
        ? { ...group, isMember: !group.isMember, memberCount: group.isMember ? group.memberCount - 1 : group.memberCount + 1 }
        : group
    ))
  }

  const handleReportPost = (postId: string) => {
    setReportingPostId(postId)
    setShowReportModal(true)
  }

  const submitReport = () => {
    if (reportingPostId && reportReason.trim()) {
      // In a real app, this would send the report to the backend
      console.log(`Report submitted for post ${reportingPostId}: ${reportReason}`)
      setShowReportModal(false)
      setReportingPostId(null)
      setReportReason('')
      alert('Report submitted successfully. Thank you for helping keep our community safe.')
    }
  }

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (post.title && post.title.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = selectedType === 'all' || post.type === selectedType
    return matchesSearch && matchesType
  })

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'success_story': return 'bg-green-100 text-green-800'
      case 'question': return 'bg-blue-100 text-blue-800'
      case 'challenge': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPostTypeLabel = (type: string) => {
    switch (type) {
      case 'success_story': return 'Success Story'
      case 'question': return 'Question'
      case 'challenge': return 'Challenge'
      default: return 'General'
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Community</h1>
        <p className="text-gray-600">Connect with others on their health journey</p>
      </div>

      <Tabs defaultValue="posts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="posts">Community Posts</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">All Types</option>
                <option value="general">General</option>
                <option value="success_story">Success Stories</option>
                <option value="question">Questions</option>
                <option value="challenge">Challenges</option>
              </select>
              <Button onClick={() => setShowCreatePost(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Post
              </Button>
            </div>
          </div>

          {/* Create Post Modal */}
          {showCreatePost && (
            <Card>
              <CardHeader>
                <CardTitle>Create New Post</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Post Type</label>
                  <select
                    value={newPostType}
                    onChange={(e) => setNewPostType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="general">General</option>
                    <option value="success_story">Success Story</option>
                    <option value="question">Question</option>
                    <option value="challenge">Challenge</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Title (optional)</label>
                  <Input
                    placeholder="Add a title..."
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Content</label>
                  <Textarea
                    placeholder="What's on your mind?"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreatePost}>Post</Button>
                  <Button variant="outline" onClick={() => setShowCreatePost(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Posts List */}
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarImage src={post.userAvatar} />
                      <AvatarFallback>
                        {post.userName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{post.userName}</h3>
                        <Badge className={getPostTypeColor(post.type)}>
                          {getPostTypeLabel(post.type)}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {post.title && (
                        <h4 className="font-medium text-lg mb-2">{post.title}</h4>
                      )}
                      <p className="text-gray-700 mb-4">{post.content}</p>
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex gap-2 mb-4">
                          {post.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <button
                          onClick={() => handleLikePost(post.id)}
                          className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                        >
                          <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                          <span>{post.likes}</span>
                        </button>
                        <button className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                          <MessageCircle className="h-4 w-4" />
                          <span>{post.comments}</span>
                        </button>
                        <span>{post.views} views</span>
                        <div className="ml-auto">
                          <div className="relative">
                            <button 
                              className="p-1 hover:text-gray-700 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                const menu = document.getElementById(`menu-${post.id}`)
                                menu?.classList.toggle('hidden')
                              }}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                            <div 
                              id={`menu-${post.id}`}
                              className="hidden absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10"
                            >
                              <button
                                onClick={() => handleReportPost(post.id)}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
                              >
                                <Flag className="h-4 w-4" />
                                Report Post
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="groups" className="space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Groups Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGroups.map((group) => (
              <Card key={group.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{group.name}</h3>
                      <p className="text-sm text-gray-500">{group.memberCount} members</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{group.description}</p>
                  {group.tags && group.tags.length > 0 && (
                    <div className="flex gap-1 mb-4 flex-wrap">
                      {group.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <Button
                    onClick={() => handleJoinGroup(group.id)}
                    variant={group.isMember ? "outline" : "default"}
                    className="w-full"
                  >
                    {group.isMember ? 'Leave Group' : 'Join Group'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Create Group Button */}
          <Card className="border-dashed">
            <CardContent className="p-6 text-center">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Create Your Own Group</h3>
              <p className="text-sm text-gray-600 mb-4">
                Start a community around a specific topic or goal
              </p>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Create Group
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-red-600" />
                Report Post
              </CardTitle>
              <CardDescription>
                Help us keep the community safe by reporting inappropriate content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Reason for reporting</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select a reason</option>
                  <option value="spam">Spam or misleading content</option>
                  <option value="harassment">Harassment or bullying</option>
                  <option value="inappropriate">Inappropriate content</option>
                  <option value="misinformation">Health misinformation</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={submitReport} disabled={!reportReason.trim()}>
                  Submit Report
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowReportModal(false)
                    setReportingPostId(null)
                    setReportReason('')
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}