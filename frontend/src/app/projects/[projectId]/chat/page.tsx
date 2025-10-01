"use client"

import { WithAuthGuard } from '@/components/WithAuthGuard'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Send, Bot, User, FileText, Calendar, Clock, Upload, Mic, MicOff } from 'lucide-react'
import { http } from '@/lib/api'

interface Project {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  metadata?: {
    type?: 'text' | 'file' | 'calendar' | 'reminder'
    fileName?: string
    eventId?: string
  }
}

function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.projectId as string
  const [project, setProject] = useState<Project | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
  const [showPdfPrompt, setShowPdfPrompt] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [pdfPrompt, setPdfPrompt] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchProject()
    fetchMessages()
  }, [projectId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchProject = async () => {
    try {
      const response = await http.get<Project>(`/projects/${projectId}`)
      setProject(response)
    } catch (error) {
      console.error('Failed to fetch project:', error)
    }
  }

  const fetchMessages = async () => {
    try {
      // Mock messages for now - in real implementation, fetch from API
      const mockMessages: ChatMessage[] = [
        {
          id: '1',
          role: 'assistant',
          content: "G'day Mate! I'm your AI assistant for this project. I can help you with notes, reminders, calendar events, and file analysis. What would you like to work on today?",
          timestamp: new Date().toISOString(),
        }
      ]
      setMessages(mockMessages)
    } catch (error) {
      console.error('Failed to fetch messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputMessage.trim() || sending) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setSending(true)

    try {
      // Convert all messages to the format expected by the API
      const apiMessages = [...messages, userMessage].map(msg => ({
        role: msg.role,
        content: msg.content
      }))

      const response = await http.post<any>('/ai/chat', {
        messages: apiMessages,
        projectId: projectId
      })

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.message || "I understand! Let me help you with that.",
        timestamp: new Date().toISOString(),
        metadata: response.metadata
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Failed to send message:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry mate, I encountered an error. Please try again.",
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setSending(false)
    }
  }

  const handleFileUpload = async (file: File, prompt?: string) => {
    try {
      setSending(true)
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('projectId', projectId)
      if (prompt) {
        formData.append('prompt', prompt)
      }

      // Show upload message immediately
      const uploadContent = prompt 
        ? `Uploaded file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)\nWith prompt: "${prompt}"`
        : `Uploaded file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`

      const fileMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: uploadContent,
        timestamp: new Date().toISOString(),
        metadata: {
          type: 'file',
          fileName: file.name
        }
      }
      setMessages(prev => [...prev, fileMessage])

      const response = await http.post<any>('/uploads', formData)
      
      // If it's a PDF, automatically ask AI to process it
      if (file.type === 'application/pdf') {
        const apiMessages = [...messages, fileMessage].map(msg => ({
          role: msg.role,
          content: msg.content
        }))

        const analysisPrompt = prompt || `Please analyze the PDF I just uploaded (${file.name}) and provide a summary of its key points, tasks, and any important information.`

        const aiResponse = await http.post<any>('/ai/chat', {
          messages: [
            ...apiMessages,
            {
              role: 'user',
              content: analysisPrompt
            }
          ],
          projectId: projectId,
          context: {
            uploadIds: [response.id]
          }
        })

        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: aiResponse.message || `I've processed your PDF "${file.name}". Here's what I found...`,
          timestamp: new Date().toISOString(),
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        // For other files, just acknowledge
        const aiMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I've received your file "${file.name}". I can help you analyze it, extract information, or summarize its contents. What would you like me to do with it?`,
          timestamp: new Date().toISOString(),
        }
        setMessages(prev => [...prev, aiMessage])
      }
    } catch (error) {
      console.error('Failed to upload file:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Sorry mate, I had trouble uploading "${file.name}". Please try again.`,
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setSending(false)
    }
  }

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Voice recording is not supported in your browser.')
        return
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      })
      
      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      })
      
      const chunks: BlobPart[] = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }
      
      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm'
        const blob = new Blob(chunks, { type: mimeType })
        
        // Only process if we have actual audio data
        if (blob.size > 0) {
          await handleVoiceUpload(blob)
        }
        
        stream.getTracks().forEach(track => track.stop())
      }

      recorder.onerror = (e) => {
        console.error('MediaRecorder error:', e)
        alert('Recording failed. Please try again.')
        setIsRecording(false)
        setMediaRecorder(null)
        stream.getTracks().forEach(track => track.stop())
      }

      recorder.start(1000) // Collect data every second
      setMediaRecorder(recorder)
      setIsRecording(true)
    } catch (error) {
      console.error('Failed to start recording:', error)
      if (error.name === 'NotAllowedError') {
        alert('Microphone access denied. Please allow microphone access and try again.')
      } else if (error.name === 'NotFoundError') {
        alert('No microphone found. Please connect a microphone and try again.')
      } else {
        alert('Could not access microphone. Please check your settings and try again.')
      }
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop()
      setIsRecording(false)
      setMediaRecorder(null)
    }
  }

  const handleVoiceUpload = async (audioBlob: Blob) => {
    try {
      setSending(true)
      
      const formData = new FormData()
      formData.append('audio', audioBlob, 'voice-note.wav')
      formData.append('projectId', projectId)

      // Show processing message
      const processingMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: 'Voice note recorded - transcribing...',
        timestamp: new Date().toISOString(),
        metadata: {
          type: 'file',
          fileName: 'voice-note.wav'
        }
      }
      setMessages(prev => [...prev, processingMessage])

      const response = await http.post<any>('/notes/voice', formData)
      
      // Update the processing message with the transcript
      const voiceMessage: ChatMessage = {
        id: processingMessage.id,
        role: 'user',
        content: `Voice note: "${response.transcript || 'Audio recorded'}"`,
        timestamp: new Date().toISOString(),
        metadata: {
          type: 'file',
          fileName: 'voice-note.wav'
        }
      }

      setMessages(prev => prev.map(msg => 
        msg.id === processingMessage.id ? voiceMessage : msg
      ))

      // Add AI response
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I've transcribed your voice note and saved it to your project. Is there anything specific you'd like me to help you with based on what you said?`,
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Failed to upload voice note:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry mate, I had trouble processing your voice note. Please try again.',
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setSending(false)
    }
  }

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
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <p className="text-gray-600">AI Chat Assistant</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => router.push(`/projects/${projectId}/notes` as any)}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FileText className="w-4 h-4" />
              Notes
            </button>
            <button
              onClick={() => router.push('/calendar' as any)}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              Calendar
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-blue-600" />
              </div>
            )}
            
            <div
              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              {message.metadata && (
                <div className="mt-2 pt-2 border-t border-gray-200">
                  {message.metadata.type === 'file' && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4" />
                      {message.metadata.fileName}
                    </div>
                  )}
                  {message.metadata.type === 'calendar' && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      Calendar event created
                    </div>
                  )}
                  {message.metadata.type === 'reminder' && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      Reminder set
                    </div>
                  )}
                </div>
              )}
            </div>

            {message.role === 'user' && (
              <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
            )}
          </div>
        ))}
        
        {sending && (
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-blue-600" />
            </div>
            <div className="bg-gray-100 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                <span className="text-gray-600">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <form onSubmit={sendMessage} className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask me anything about your project... (e.g., 'Schedule tasks for Oct 3rd')"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={sending}
            />
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  if (file.type === 'application/pdf') {
                    setPendingFile(file)
                    setShowPdfPrompt(true)
                  } else {
                    handleFileUpload(file)
                  }
                }
                // Reset the input
                e.target.value = ''
              }}
              accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex gap-2">
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`cursor-pointer transition-colors ${
                  isRecording 
                    ? 'text-red-500 hover:text-red-600' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
                title={isRecording ? 'Stop recording' : 'Start voice recording'}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <label
                htmlFor="file-upload"
                className="cursor-pointer text-gray-400 hover:text-gray-600"
                title="Upload file"
              >
                <Upload className="w-4 h-4" />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={!inputMessage.trim() || sending}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>

      {/* PDF Prompt Modal */}
      {showPdfPrompt && pendingFile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Upload PDF with Instructions</h3>
            <p className="text-gray-600 mb-4">
              You're uploading: <strong>{pendingFile.name}</strong>
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Optionally, provide specific instructions for how you'd like me to analyze this PDF:
            </p>
            <textarea
              value={pdfPrompt}
              onChange={(e) => setPdfPrompt(e.target.value)}
              placeholder="e.g., 'Schedule these tasks on October 3rd 2025' or 'Create reminders for tomorrow' or 'Extract all action items and deadlines'"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 h-24 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  handleFileUpload(pendingFile, pdfPrompt || undefined)
                  setShowPdfPrompt(false)
                  setPendingFile(null)
                  setPdfPrompt('')
                }}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Upload & Analyze
              </button>
              <button
                onClick={() => {
                  setShowPdfPrompt(false)
                  setPendingFile(null)
                  setPdfPrompt('')
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Page() {
  return (
    <WithAuthGuard>
      <ChatPage />
    </WithAuthGuard>
  )
}
