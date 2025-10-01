'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Calendar, Clock, CheckCircle, AlertCircle, Smartphone } from 'lucide-react';

interface DemoNotification {
  type: string;
  title: string;
  body?: string;
  time?: string;
  icon?: React.ReactNode;
  priority?: 'high' | 'medium' | 'low';
}

export function NotificationDemo() {
  const [notifications, setNotifications] = useState<DemoNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const demoNotifications: DemoNotification[] = [
    {
      type: 'Event Created',
      title: 'Hey mate! "Daily Stand-up Meeting" is on your schedule at 9:30 AM.',
      body: 'Team sync meeting - Tap to view details',
      time: '2 minutes ago',
      icon: <Calendar className="h-4 w-4" />,
      priority: 'medium'
    },
    {
      type: 'Long Event Reminder (15min before)',
      title: 'G\'day Mate, "Work on Feature Development" starts at 10:00 AM — time to roll.',
      body: 'Your 2-hour coding session is about to begin',
      time: '15 minutes ago',
      icon: <Clock className="h-4 w-4" />,
      priority: 'high'
    },
    {
      type: 'Short Event Reminder (5min before)',
      title: 'Hey mate! "Short Break" starts at 3:00 PM — time to roll.',
      body: 'Take a quick 15-minute break',
      time: '1 hour ago',
      icon: <AlertCircle className="h-4 w-4" />,
      priority: 'medium'
    },
    {
      type: 'Schedule Import Success',
      title: 'G\'day Mate, your schedule has been imported successfully!',
      body: 'Created 9 reminders and 9 calendar events from your PDF',
      time: '2 hours ago',
      icon: <CheckCircle className="h-4 w-4" />,
      priority: 'low'
    },
    {
      type: 'Calendar Connection Reminder',
      title: 'Hey mate! Connect your calendar to sync events automatically.',
      body: 'Your events are saved locally. Connect Google Calendar for full sync.',
      time: '1 day ago',
      icon: <Calendar className="h-4 w-4" />,
      priority: 'low'
    }
  ];

  const sendDemoNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/notifications/demo/schedule', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth-token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        setNotifications(demoNotifications);
        console.log('Demo notifications sent:', result);
      } else {
        console.error('Failed to send demo notifications');
      }
    } catch (error) {
      console.error('Error sending demo notifications:', error);
      // Show demo notifications anyway for UI demonstration
      setNotifications(demoNotifications);
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification System Demo
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            See how users receive notifications with mandatory Australian greetings
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button 
              onClick={sendDemoNotifications} 
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Smartphone className="h-4 w-4" />
              {isLoading ? 'Sending...' : 'Send Demo Notifications'}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setNotifications(demoNotifications)}
            >
              Show UI Demo
            </Button>
          </div>

          {notifications.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Notification Examples</h3>
              <div className="space-y-3">
                {notifications.map((notification, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="mt-1">
                            {notification.icon}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                {notification.type}
                              </Badge>
                              {notification.priority && (
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${getPriorityColor(notification.priority)}`}
                                >
                                  {notification.priority}
                                </Badge>
                              )}
                            </div>
                            <p className="font-medium text-sm mb-1">
                              {notification.title}
                            </p>
                            {notification.body && (
                              <p className="text-sm text-muted-foreground">
                                {notification.body}
                              </p>
                            )}
                          </div>
                        </div>
                        {notification.time && (
                          <span className="text-xs text-muted-foreground">
                            {notification.time}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <Card className="mt-6 bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Australian Greeting Enforcement</h4>
              <p className="text-sm text-blue-800 mb-3">
                All notifications are automatically prefixed with Australian greetings:
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span><strong>"Hey mate!"</strong> - Used for general notifications</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span><strong>"G'day Mate,"</strong> - Used for important updates</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}