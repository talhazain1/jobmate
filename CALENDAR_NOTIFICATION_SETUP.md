# Calendar Push Notifications Setup & Testing Guide

## Overview
Your calendar system now has automatic push notifications for reminders! When calendar events have reminders, the system will automatically send push notifications at the appropriate time.

## How It Works

### Automatic Notification System
- **Background Service**: Checks for due reminders every minute
- **Smart Timing**: 
  - Long events (≥30 minutes): 15 minutes before start time
  - Short events (<30 minutes): 5 minutes before start time
- **Australian Greetings**: All notifications use "Hey mate!" or "G'day Mate," format
- **Duplicate Prevention**: Won't send multiple notifications for the same reminder

### Notification Types
1. **Event Created**: When a calendar event is successfully created
2. **Reminder Due**: When it's time for the event to start
3. **Schedule Import**: When a PDF schedule is imported successfully

## Testing the System

### 1. View Upcoming Reminders
Visit: `http://localhost:3001/reminders`

This page shows:
- All reminders due in the next 24 hours
- Time until each reminder is due
- Test notification buttons
- Real-time status updates

### 2. Test Immediate Notifications
1. Go to the reminders page
2. Click "Test Notify" on any reminder
3. Check your notification history at `/notifications`

### 3. Create Test Reminders
1. Import a schedule with events starting soon
2. Or create manual reminders via the API:

```bash
curl -X POST http://localhost:3000/api/reminders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Meeting",
    "dueAt": "2025-09-30T22:30:00Z",
    "projectId": "YOUR_PROJECT_ID"
  }'
```

### 4. Monitor Background Service
Check the backend logs for:
```
[ReminderNotificationsService] Checking for due reminders...
[ReminderNotificationsService] Found X unnotified due reminders
[ReminderNotificationsService] Sent reminder notification for: Test Meeting
```

## API Endpoints

### Get Upcoming Reminders
```
GET /api/reminders/upcoming
Authorization: Bearer TOKEN
```

### Send Test Notification
```
POST /api/reminders/{id}/notify
Authorization: Bearer TOKEN
```

### View Notification History
```
GET /api/notifications/recent
Authorization: Bearer TOKEN
```

### Demo All Notification Types
```
POST /api/notifications/demo/schedule
Authorization: Bearer TOKEN
```

## Notification Examples

### Event Created
```
Title: Hey mate! "Daily Stand-up Meeting" is on your schedule at 9:30 AM.
Body: Team sync meeting - Tap to view details
```

### Long Event Reminder (15min before)
```
Title: G'day Mate, "Work on Feature Development" starts at 10:00 AM — time to roll.
Body: Your 2-hour coding session is about to begin
```

### Short Event Reminder (5min before)
```
Title: Hey mate! "Short Break" starts at 3:00 PM — time to roll.
Body: Take a quick 15-minute break
```

## Configuration

### Firebase Setup
Ensure your Firebase configuration is correct in:
- `backend/apps/api/.env`
- `frontend/.env.local`

Required Firebase settings:
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account-email
FIREBASE_PRIVATE_KEY=your-private-key
```

### Scheduling Service
The background service runs automatically when the app starts. It's configured in:
- `ReminderNotificationsService` with `@Cron(CronExpression.EVERY_MINUTE)`
- Enabled via `ScheduleModule.forRoot()` in `app.module.ts`

## Troubleshooting

### No Notifications Received
1. Check if user has FCM token stored
2. Verify Firebase configuration
3. Check backend logs for errors
4. Ensure reminders have `status: 'PENDING'`

### Duplicate Notifications
The system prevents duplicates by:
- Checking if notification already exists for reminder ID
- Only processing reminders with `PENDING` status

### Timing Issues
- Service checks every minute
- Notifications sent for reminders due in the last minute
- Use "Test Notify" button for immediate testing

## Next Steps

### Production Considerations
1. **FCM Token Management**: Store user FCM tokens properly
2. **Error Handling**: Add retry logic for failed notifications
3. **Scaling**: Consider using Redis for notification tracking
4. **User Preferences**: Allow users to customize notification timing
5. **Rich Notifications**: Add action buttons (Mark Complete, Snooze)

### Enhanced Features
1. **Snooze Functionality**: Allow users to delay reminders
2. **Custom Timing**: Let users set custom reminder times
3. **Notification Channels**: Different sounds/priorities for different event types
4. **Batch Notifications**: Group multiple reminders into one notification

## Testing Checklist

- [ ] Background service starts automatically
- [ ] Upcoming reminders page loads correctly
- [ ] Test notifications work via button clicks
- [ ] Automatic notifications sent for due reminders
- [ ] Australian greeting format enforced
- [ ] No duplicate notifications sent
- [ ] Notification history tracked correctly
- [ ] Different timing for long vs short events
- [ ] Error handling works for invalid reminders

Your calendar notification system is now fully functional! 🔔