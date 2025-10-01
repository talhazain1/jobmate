'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Bell, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
// Simple date utilities to avoid external dependencies
const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getTimeUntil = (date: Date) => {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (diff < 0) return 'Overdue';
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h ${minutes % 60}m`;
  return `${days}d ${hours % 24}h`;
};

interface Reminder {
  id: string;
  title: string;
  dueAt: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  project: {
    id: string;
    name: string;
  };
}

export function UpcomingReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [testingNotification, setTestingNotification] = useState<string | null>(null);

  const fetchUpcomingReminders = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/reminders/upcoming', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth-token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReminders(data);
      } else {
        console.error('Failed to fetch upcoming reminders');
      }
    } catch (error) {
      console.error('Error fetching upcoming reminders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const testReminderNotification = async (reminderId: string) => {
    setTestingNotification(reminderId);
    try {
      const response = await fetch(`/api/reminders/${reminderId}/notify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth-token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Test notification sent:', result);
        // Show success feedback
        alert('Test notification sent! Check your notification history.');
      } else {
        console.error('Failed to send test notification');
        alert('Failed to send test notification');
      }
    } catch (error) {
      console.error('Error sending test notification:', error);
      alert('Error sending test notification');
    } finally {
      setTestingNotification(null);
    }
  };

  useEffect(() => {
    fetchUpcomingReminders();
    // Refresh every 30 seconds
    const interval = setInterval(fetchUpcomingReminders, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getTimeUntilDue = (dueAt: string) => {
    const dueDate = new Date(dueAt);
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    const minutesUntil = Math.floor(diff / (1000 * 60));
    
    if (diff < 0) {
      return {
        text: `Overdue by ${getTimeUntil(now)} ago`,
        color: 'text-red-600',
        icon: <AlertCircle className="h-4 w-4 text-red-600" />
      };
    }
    
    if (minutesUntil <= 5) {
      return {
        text: `Due in ${minutesUntil} minute${minutesUntil !== 1 ? 's' : ''}`,
        color: 'text-red-600 font-semibold',
        icon: <AlertCircle className="h-4 w-4 text-red-600" />
      };
    } else if (minutesUntil <= 15) {
      return {
        text: `Due in ${minutesUntil} minutes`,
        color: 'text-orange-600',
        icon: <Clock className="h-4 w-4 text-orange-600" />
      };
    } else {
      return {
        text: `Due in ${getTimeUntil(dueDate)}`,
        color: 'text-gray-600',
        icon: <Clock className="h-4 w-4 text-gray-600" />
      };
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Upcoming Reminders (Next 24 Hours)
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Automatic push notifications will be sent when these reminders are due
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button 
              onClick={fetchUpcomingReminders} 
              disabled={isLoading}
              variant="outline"
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </Button>
          </div>

          {reminders.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No upcoming reminders in the next 24 hours</p>
              <p className="text-sm text-gray-400 mt-2">
                Create events in your calendar to see reminders here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reminders.map((reminder) => {
                const timeInfo = getTimeUntilDue(reminder.dueAt);
                const dueDate = new Date(reminder.dueAt);
                
                return (
                  <Card key={reminder.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="mt-1">
                            {timeInfo.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline" className="text-xs">
                                {reminder.project.name}
                              </Badge>
                              <Badge 
                                variant="outline" 
                                className={`text-xs ${getStatusColor(reminder.status)}`}
                              >
                                {reminder.status}
                              </Badge>
                            </div>
                            <h3 className="font-medium text-sm mb-1">
                              {reminder.title}
                            </h3>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>
                                Due: {formatDate(dueDate)} {formatTime(dueDate)}
                              </span>
                              <span className={timeInfo.color}>
                                {timeInfo.text}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => testReminderNotification(reminder.id)}
                            disabled={testingNotification === reminder.id}
                            className="text-xs"
                          >
                            {testingNotification === reminder.id ? 'Sending...' : 'Test Notify'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <Card className="mt-6 bg-green-50 border-green-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Automatic Notification System
              </h4>
              <div className="space-y-2 text-sm text-green-800">
                <p>• Push notifications are sent automatically when reminders are due</p>
                <p>• Long events (≥30 min): 15 minutes before start time</p>
                <p>• Short events (&lt;30 min): 5 minutes before start time</p>
                <p>• All notifications use Australian greetings: "Hey mate!" or "G'day Mate,"</p>
                <p>• System checks for due reminders every minute</p>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}