# Complete Calendar Setup Guide

## ✅ What I've Fixed:
1. **Calendar Controller** - Fixed user ID references (`user.uid` → `user.dbUser.id`)
2. **Frontend Calendar Page** - Added Google Calendar connection UI
3. **OAuth Callback** - Created `/oauth/google/callback` page
4. **Calendar Service** - Added graceful error handling
5. **AI Service** - Better calendar event creation feedback

## 🔧 Required Environment Variables

Add these to your `backend/apps/api/.env` file:

```env
# Google Calendar API
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
APP_BASE_URL=http://localhost:3001
```

## 📋 Google Cloud Console Setup

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Enable Google Calendar API**:
   - APIs & Services → Library
   - Search "Google Calendar API" → Enable

3. **Create OAuth 2.0 Credentials**:
   - APIs & Services → Credentials
   - Create Credentials → OAuth 2.0 Client IDs
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3001/oauth/google/callback`

4. **Copy the Client ID and Secret** to your `.env` file

## 🚀 How to Connect Calendar

1. **Go to** `http://localhost:3000/calendar`
2. **Click "Connect Google Calendar"**
3. **Authorize the app** in Google
4. **You'll be redirected back** with success message

## 🧪 Test Calendar Integration

After connecting, try these in AI chat:

```
"Schedule a meeting tomorrow from 2 PM to 3 PM titled 'Project Review'"
```

**Expected Flow:**
1. AI: "Should I create this calendar event for you?"
2. You: "yes"
3. AI: Creates event in Google Calendar + shows confirmation

## 📊 Current Status

- ✅ Google Calendar API integration ready
- ✅ OAuth flow implemented
- ✅ Frontend calendar connection UI
- ✅ AI chat calendar creation
- ✅ Error handling and fallbacks
- ❌ Need Google API credentials in `.env`

## 🔍 Troubleshooting

**If calendar connection fails:**
1. Check `.env` variables are set
2. Verify Google Cloud Console setup
3. Check redirect URI matches exactly
4. Look at browser console for errors

**If AI calendar creation fails:**
- Will show: "Event details saved locally! To sync with your Google Calendar, visit the Calendar page to connect your account."
- This is expected behavior when not connected

Once you add the Google API credentials, everything should work perfectly!