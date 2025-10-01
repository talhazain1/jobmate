# Google Calendar API Setup

## 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google Calendar API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"

## 2. Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Configure OAuth consent screen if prompted
4. Application type: "Web application"
5. Add authorized redirect URIs:
   - `http://localhost:3000/oauth/google/callback`
   - `https://yourdomain.com/oauth/google/callback` (for production)

## 3. Environment Variables

Add these to your `.env` file:

```env
# Google Calendar API
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/google/callback
```

## 4. Test Calendar Connection

1. Go to `/calendar` in your app
2. Click "Connect Google Calendar"
3. Authorize the app
4. Try creating calendar events through chat

## 5. Current Status

- ✅ Calendar service implemented
- ✅ OAuth flow ready
- ❌ Google API credentials needed
- ✅ Graceful fallback when no calendar connected

## Alternative: Mock Calendar

For testing without Google API, the system will:
- Save event details locally
- Show confirmation messages
- Suggest connecting calendar for sync