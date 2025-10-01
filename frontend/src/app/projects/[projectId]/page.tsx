"use client"

import { WithAuthGuard } from '@/components/WithAuthGuard'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  MessageSquare, 
  FileText, 
  Calendar, 
  Clock, 
  Users, 
  Settings,
  Plus,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Activity
} from 'lucide-react'
import { http } from '@/lib/api'

interface Note {
  id: string
  content: string
  type: 'TEXT' | 'VOICE' | 'AI'
  tags: string[]
  createdAt: string
  updatedAt: string
}

interface Project {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

interface ProjectStats {
  totalNotes: number
  totalReminders: number
  completedReminders: number
  recentActivity: number
  dailyLogs: number
}

interface RecentActivity {
  id: string
  type: 'note' | 'reminder' | 'log' | 'chat'
  title: string
  timestamp: string
  description?: string
}

function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.projectId as string
  const [project, setProject] = useState<Project | null>(null)
  const [stats, setStats] = useState<ProjectStats>({
    totalNotes: 0,
    totalReminders: 0,
    completedReminders: 0,
    recentActivity: 0,
    dailyLogs: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject()
  }, [projectId])

  const fetchProject = async () => {
    try {
      // Fetch project details
      const projectResponse = await http.get<Project>(`/projects/${projectId}` as any)
      setProject(projectResponse)

      // Fetch project statistics
      const [notesResponse, remindersResponse, logsResponse] = await Promise.all([
        http.get<Note[]>(`/notes?projectId=${projectId}` as any),
        http.get<any[]>(`/reminders?projectId=${projectId}` as any),
        http.get<any[]>(`/logs?projectId=${projectId}` as any),
      ])

      const notes = notesResponse
      const reminders = remindersResponse
      const logs = logsResponse

      setStats({
        totalNotes: notes.length,
        totalReminders: reminders.length,
        completedReminders: reminders.filter((r: any) => r.status === 'COMPLETED').length,
        recentActivity: notes.length + reminders.length + logs.length,
        dailyLogs: logs.length,
      })

      // Generate recent activity
      const activities: RecentActivity[] = [
        ...notes.slice(0, 3).map(note => ({
          id: note.id,
          type: 'note' as const,
          title: note.content.substring(0, 50) + '...',
          timestamp: note.createdAt,
          description: `Note created`
        })),
        ...reminders.slice(0, 2).map(reminder => ({
          id: reminder.id,
          type: 'reminder' as const,
          title: reminder.title || 'Reminder',
          timestamp: reminder.dueDate || reminder.createdAt,
          description: `Due: ${new Date(reminder.dueDate || reminder.createdAt).toLocaleDateString()}`
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

      setRecentActivity(activities)
    } catch (error) {
      console.error('Failed to fetch project:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      title: 'AI Chat',
      description: 'Get help from your AI assistant',
      icon: <MessageSquare className="w-6 h-6 text-blue-600" />,
      href: `/projects/${projectId}/chat`,
      color: 'bg-blue-50 hover:bg-blue-100 border-blue-200',
    },
    {
      title: 'Add Note',
      description: 'Create a new note or voice memo',
      icon: <FileText className="w-6 h-6 text-green-600" />,
      href: `/projects/${projectId}/notes`,
      color: 'bg-green-50 hover:bg-green-100 border-green-200',
    },
    {
      title: 'View Calendar',
      description: 'Check schedule and events',
      icon: <Calendar className="w-6 h-6 text-purple-600" />,
      href: '/calendar',
      color: 'bg-purple-50 hover:bg-purple-100 border-purple-200',
    },
    {
      title: 'Daily Logs',
      description: 'Review progress and activities',
      icon: <TrendingUp className="w-6 h-6 text-orange-600" />,
      href: `/projects/${projectId}/logs`,
      color: 'bg-orange-50 hover:bg-orange-100 border-orange-200',
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Project not found</h2>
        <p className="text-gray-600 mb-6">The project you're looking for doesn't exist or you don't have access to it.</p>
        <button
          onClick={() => router.push('/projects' as any)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Projects
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-gray-600 mt-2">{project.description}</p>
          )}
          <p className="text-sm text-gray-500 mt-1">
            Created {new Date(project.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => router.push(`/projects/${projectId}/chat` as any)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            Chat with AI
          </button>
          <button className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Notes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalNotes}</p>
            </div>
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Reminders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalReminders}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedReminders}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Daily Logs</p>
              <p className="text-2xl font-bold text-gray-900">{stats.dailyLogs}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Activity</p>
              <p className="text-2xl font-bold text-gray-900">{stats.recentActivity}</p>
            </div>
            <Activity className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => router.push(action.href as any)}
              className={`p-6 border rounded-lg transition-colors text-left ${action.color}`}
            >
              <div className="flex items-center gap-3 mb-3">
                {action.icon}
                <h3 className="font-semibold">{action.title}</h3>
              </div>
              <p className="text-sm text-gray-600">{action.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        <div className="bg-white rounded-lg border border-gray-200">
          {recentActivity.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="p-4 flex items-center gap-4">
                  <div className="flex-shrink-0">
                    {activity.type === 'note' && <FileText className="w-5 h-5 text-blue-600" />}
                    {activity.type === 'reminder' && <Clock className="w-5 h-5 text-orange-600" />}
                    {activity.type === 'log' && <TrendingUp className="w-5 h-5 text-purple-600" />}
                    {activity.type === 'chat' && <MessageSquare className="w-5 h-5 text-green-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.title}</p>
                    {activity.description && (
                      <p className="text-sm text-gray-500">{activity.description}</p>
                    )}
                  </div>
                  <div className="flex-shrink-0 text-sm text-gray-500">
                    {new Date(activity.timestamp).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <WithAuthGuard>
      <ProjectDetailPage />
    </WithAuthGuard>
  )
}
