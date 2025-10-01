"use client"

import { WithAuthGuard } from '@/components/WithAuthGuard'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Plus, Mic, MicOff, Search, Filter, FileText, Calendar, Clock } from 'lucide-react'
import { http } from '@/lib/api'

interface Project {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

interface Note {
  id: string
  content: string
  type: 'TEXT' | 'VOICE' | 'AI'
  tags: string[]
  createdAt: string
  updatedAt: string
}

function NotesPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.projectId as string
  const [project, setProject] = useState<Project | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newNote, setNewNote] = useState<{ content: string; tags: string[]; type: 'TEXT' | 'VOICE' | 'AI' }>({ 
    content: '', 
    tags: [], 
    type: 'TEXT' 
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [isRecording, setIsRecording] = useState(false)
  const mediaRecorder = useRef<MediaRecorder | null>(null)
  const audioChunks = useRef<Blob[]>([])

  useEffect(() => {
    fetchProject()
    fetchNotes()
  }, [projectId])

  const fetchProject = async () => {
    try {
      const response = await http.get<Project>(`/projects/${projectId}`)
      setProject(response)
    } catch (error) {
      console.error('Failed to fetch project:', error)
    }
  }

  const fetchNotes = async () => {
    try {
      const response = await http.get<Note[]>(`/notes?projectId=${projectId}`)
      setNotes(response)
    } catch (error) {
      console.error('Failed to fetch notes:', error)
    } finally {
      setLoading(false)
    }
  }

  const createNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNote.content.trim()) return

    try {
      const response = await http.post<Note>('/notes', {
        projectId,
        content: newNote.content,
        type: newNote.type,
        tags: newNote.tags,
      })
      setNotes([response, ...notes])
      setNewNote({ content: '', tags: [], type: 'TEXT' })
      setShowCreateForm(false)
    } catch (error) {
      console.error('Failed to create note:', error)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorder.current = new MediaRecorder(stream)
      audioChunks.current = []

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data)
      }

      mediaRecorder.current.onstop = () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' })
        // Here you would typically convert speech to text
        // For now, we'll just show a placeholder
        setNewNote(prev => ({
          ...prev,
          content: prev.content + '\n[Voice recording - would be transcribed to text]',
          type: 'VOICE'
        }))
      }

      mediaRecorder.current.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Failed to start recording:', error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop()
      setIsRecording(false)
    }
  }

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesFilter = filterType === 'all' || note.type === filterType
    return matchesSearch && matchesFilter
  })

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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-gray-600">Project Notes</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Types</option>
          <option value="TEXT">Text</option>
          <option value="VOICE">Voice</option>
          <option value="AI">AI Generated</option>
        </select>
      </div>

      {/* Create Note Form */}
      {showCreateForm && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Create New Note</h3>
          <form onSubmit={createNote} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Note Content
              </label>
              <textarea
                value={newNote.content}
                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Write your note here..."
                rows={4}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={newNote.tags.join(', ')}
                onChange={(e) => setNewNote({ ...newNote, tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean) })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="meeting, important, follow-up"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="text"
                  name="type"
                  value="TEXT"
                  checked={newNote.type === 'TEXT'}
                  onChange={(e) => setNewNote({ ...newNote, type: e.target.value as 'TEXT' | 'VOICE' | 'AI' })}
                />
                <label htmlFor="text" className="text-sm">Text</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="voice"
                  name="type"
                  value="VOICE"
                  checked={newNote.type === 'VOICE'}
                  onChange={(e) => setNewNote({ ...newNote, type: e.target.value as 'TEXT' | 'VOICE' | 'AI' })}
                />
                <label htmlFor="voice" className="text-sm">Voice</label>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Note
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  isRecording 
                    ? 'bg-red-600 text-white hover:bg-red-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {isRecording ? 'Stop Recording' : 'Voice Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notes List */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <FileText className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No notes yet</h3>
          <p className="text-gray-500 mb-6">Create your first note to get started</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Your First Note
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotes.map((note) => (
            <div key={note.id} className="bg-white border rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {note.type === 'TEXT' && <FileText className="w-4 h-4 text-blue-600" />}
                  {note.type === 'VOICE' && <Mic className="w-4 h-4 text-green-600" />}
                  {note.type === 'AI' && <Calendar className="w-4 h-4 text-purple-600" />}
                  <span className="text-sm font-medium text-gray-600 capitalize">{note.type.toLowerCase()}</span>
                </div>
                <span className="text-sm text-gray-500">
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-gray-900 mb-3 whitespace-pre-wrap">{note.content}</p>
              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {note.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Page() {
  return (
    <WithAuthGuard>
      <NotesPage />
    </WithAuthGuard>
  )
}
