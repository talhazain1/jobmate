"use client"

import { WithAuthGuard } from '@/components/WithAuthGuard'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, MapPin, Users } from 'lucide-react'
import { http } from '@/lib/api'

interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  description?: string
  location?: string
  attendees?: string[]
}

interface Reminder {
  id: string
  title: string
  dueAt: string
  projectId: string
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED'
}

function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [calendarConnected, setCalendarConnected] = useState(false)
  const [connectingCalendar, setConnectingCalendar] = useState(false)
  const [newEvent, setNewEvent] = useState({
    title: '',
    start: '',
    end: '',
    description: '',
    location: '',
  })

  useEffect(() => {
    fetchCalendarData()
  }, [currentDate])

  const fetchCalendarData = async () => {
    try {
      // Check if calendar is connected
      try {
        const eventsResponse = await http.get('/calendar/events')
        // Ensure eventsResponse is an array
        setEvents(Array.isArray(eventsResponse) ? eventsResponse : [])
        setCalendarConnected(true)
      } catch (error: any) {
        console.log('Calendar events error:', error)
        if (error.response?.status === 404 || 
            error.response?.data?.message?.includes('No calendar connected') ||
            error.message?.includes('No calendar connected')) {
          setCalendarConnected(false)
          setEvents([])
        } else {
          console.error('Unexpected calendar error:', error)
          setCalendarConnected(false)
          setEvents([])
        }
      }
      
      // Fetch reminders
      try {
        const remindersResponse = await http.get<Reminder[]>('/reminders')
        // Ensure remindersResponse is an array
        setReminders(Array.isArray(remindersResponse) ? remindersResponse : [])
      } catch (error) {
        console.error('Failed to fetch reminders:', error)
        setReminders([])
      }
    } catch (error) {
      console.error('Failed to fetch calendar data:', error)
    } finally {
      setLoading(false)
    }
  }

  const connectGoogleCalendar = async () => {
    try {
      setConnectingCalendar(true)
      const response = await http.get('/calendar/auth-url?provider=GOOGLE')
      console.log('Auth URL response:', response)
      
      // Handle the response properly
      const authUrl = response.authUrl || response.url || response
      if (typeof authUrl === 'string') {
        window.location.href = authUrl
      } else {
        console.error('Invalid auth URL response:', response)
        alert('Failed to get authorization URL. Please try again.')
      }
    } catch (error) {
      console.error('Failed to get calendar auth URL:', error)
      alert('Failed to connect calendar. Please try again.')
    } finally {
      setConnectingCalendar(false)
    }
  }

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newEvent.title.trim() || !newEvent.start || !newEvent.end) return

    try {
      // Use AI to create calendar event
      const response = await http.post('/ai/chat', {
        messages: [{
          role: 'user',
          content: `Create a calendar event: "${newEvent.title}" from ${newEvent.start} to ${newEvent.end}. Description: ${newEvent.description}. Location: ${newEvent.location}`
        }],
        toolsAllowed: ['createCalendarEvent'],
      })
      
      await fetchCalendarData()
      setNewEvent({ title: '', start: '', end: '', description: '', location: '' })
      setShowCreateForm(false)
    } catch (error) {
      console.error('Failed to create event:', error)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()

    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null)
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }

  const getEventsForDate = (date: Date | null) => {
    if (!date) return []
    
    const dateStr = date.toDateString()
    return events.filter(event => 
      new Date(event.start).toDateString() === dateStr
    )
  }

  const getRemindersForDate = (date: Date | null) => {
    if (!date) return []
    
    const dateStr = date.toDateString()
    return reminders.filter(reminder => 
      new Date(reminder.dueAt).toDateString() === dateStr &&
      reminder.status === 'PENDING'
    )
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const days = getDaysInMonth(currentDate)
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Calendar</h1>
          <p className="text-gray-600">Manage your schedule with AI assistance</p>
        </div>
        <div className="flex gap-3">
          {!calendarConnected && (
            <button
              onClick={connectGoogleCalendar}
              disabled={connectingCalendar}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <CalendarIcon className="w-4 h-4" />
              {connectingCalendar ? 'Connecting...' : 'Connect Google Calendar'}
            </button>
          )}
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Event
          </button>
        </div>
      </div>

      {/* Calendar Connection Status */}
      {!calendarConnected && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-5 h-5 text-yellow-600" />
            <div>
              <h3 className="font-medium text-yellow-800">Google Calendar Not Connected</h3>
              <p className="text-sm text-yellow-700">
                Connect your Google Calendar to sync events created through AI chat and enable full calendar functionality.
              </p>
            </div>
            <button
              onClick={connectGoogleCalendar}
              disabled={connectingCalendar}
              className="ml-auto bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50"
            >
              {connectingCalendar ? 'Connecting...' : 'Connect Now'}
            </button>
          </div>
        </div>
      )}

      {calendarConnected && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-5 h-5 text-green-600" />
            <div>
              <h3 className="font-medium text-green-800">Google Calendar Connected</h3>
              <p className="text-sm text-green-700">
                Your calendar is synced! Events created through AI chat will appear in your Google Calendar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Create Event Form */}
      {showCreateForm && (
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Create New Event</h3>
          <form onSubmit={createEvent} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Title
                </label>
                <input
                  type="text"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter event title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter location"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time
                </label>
                <input
                  type="datetime-local"
                  value={newEvent.start}
                  onChange={(e) => setNewEvent({ ...newEvent, start: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Time
                </label>
                <input
                  type="datetime-local"
                  value={newEvent.end}
                  onChange={(e) => setNewEvent({ ...newEvent, end: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Event description"
                rows={3}
              />
            </div>
            
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Event
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white border rounded-lg shadow-sm">
        {/* Calendar Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <h2 className="text-xl font-semibold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Day Names */}
        <div className="grid grid-cols-7 border-b">
          {dayNames.map(day => (
            <div key={day} className="p-3 text-center font-medium text-gray-700 border-r last:border-r-0">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const dayEvents = getEventsForDate(day)
            const dayReminders = getRemindersForDate(day)
            const isToday = day && day.toDateString() === new Date().toDateString()
            
            return (
              <div
                key={index}
                className={`min-h-[120px] p-2 border-r border-b last:border-r-0 ${
                  !day ? 'bg-gray-50' : ''
                } ${isToday ? 'bg-blue-50' : ''}`}
              >
                {day && (
                  <>
                    <div className={`text-sm font-medium mb-2 ${
                      isToday ? 'text-blue-600' : 'text-gray-900'
                    }`}>
                      {day.getDate()}
                    </div>
                    
                    {/* Events */}
                    {dayEvents.map(event => (
                      <div
                        key={event.id}
                        className="bg-blue-100 text-blue-800 text-xs p-1 rounded mb-1 truncate"
                        title={event.title}
                      >
                        <div className="flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" />
                          {event.title}
                        </div>
                      </div>
                    ))}
                    
                    {/* Reminders */}
                    {dayReminders.map(reminder => (
                      <div
                        key={reminder.id}
                        className="bg-yellow-100 text-yellow-800 text-xs p-1 rounded mb-1 truncate"
                        title={reminder.title}
                      >
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {reminder.title}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Upcoming Events & Reminders</h3>
        
        <div className="space-y-3">
          {events.slice(0, 5).map(event => (
            <div key={event.id} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <CalendarIcon className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <h4 className="font-medium text-blue-900">{event.title}</h4>
                <p className="text-sm text-blue-700">
                  {new Date(event.start).toLocaleDateString()} at{' '}
                  {new Date(event.start).toLocaleTimeString()}
                </p>
                {event.location && (
                  <p className="text-sm text-blue-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {event.location}
                  </p>
                )}
              </div>
            </div>
          ))}
          
          {reminders.filter(r => r.status === 'PENDING').slice(0, 5).map(reminder => (
            <div key={reminder.id} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div className="flex-1">
                <h4 className="font-medium text-yellow-900">{reminder.title}</h4>
                <p className="text-sm text-yellow-700">
                  Due: {new Date(reminder.dueAt).toLocaleDateString()} at{' '}
                  {new Date(reminder.dueAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        {events.length === 0 && reminders.length === 0 && (
          <p className="text-gray-500 text-center py-8">
            No upcoming events or reminders. Create some to get started!
          </p>
        )}
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <WithAuthGuard>
      <CalendarPage />
    </WithAuthGuard>
  )
}
