import { NotificationDemo } from '@/components/notifications/NotificationDemo';

export default function NotificationsPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <p className="text-muted-foreground mt-2">
          View your notification history and test the notification system
        </p>
      </div>
      
      <NotificationDemo />
    </div>
  );
}