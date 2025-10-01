import { UpcomingReminders } from '@/components/reminders/UpcomingReminders';

export default function RemindersPage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Reminders & Notifications</h1>
        <p className="text-muted-foreground mt-2">
          Manage your upcoming reminders and test the notification system
        </p>
      </div>
      
      <UpcomingReminders />
    </div>
  );
}