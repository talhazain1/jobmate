# JobMate Authentication System

## Overview

This implementation provides a complete authentication system with:
- Firebase Auth (Google) integration
- Persistent sessions using browser local storage
- Protected routes with automatic redirects
- API client with automatic token refresh
- Backend auth guard with Firebase Admin verification

## Quick Start

### 1. Environment Setup

Make sure your `.env` files are configured:

**Frontend (.env.local):**
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

**Backend (.env):**
```
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
APP_PORT=3000
APP_FRONTEND_ORIGIN=http://localhost:3001
```

### 2. Run the Application

```bash
# Terminal 1: Start Backend
cd backend/apps/api
npm install
npm run start:dev

# Terminal 2: Start Frontend
cd frontend
npm install
npm run dev
```

### 3. Test the Auth Flow

1. Visit `http://localhost:3001`
2. Click "Continue with Google"
3. Sign in with your Google account
4. You should be redirected to `/projects`
5. Reload the page - you should stay authenticated
6. Click "Sign out" - you should be redirected to the sign-in page

## Features Implemented

### Frontend
- ✅ Firebase Auth with Google provider
- ✅ Local persistence (survives browser restarts)
- ✅ Session management with Zustand
- ✅ Protected routes with `WithAuthGuard`
- ✅ API client with automatic token refresh
- ✅ 401 retry logic with logout on failure
- ✅ User info display in navbar
- ✅ Loading states and error handling

### Backend
- ✅ Firebase Admin token verification
- ✅ Global auth guard (except public routes)
- ✅ CORS configuration for frontend
- ✅ Public health check endpoint
- ✅ User context injection

### Routes
- ✅ `/` - Sign-in page (redirects authenticated users)
- ✅ `/projects` - Protected projects list
- ✅ `/projects/[id]` - Protected project details
- ✅ `/projects/[id]/chat` - Protected AI chat
- ✅ `/projects/[id]/notes` - Protected notes
- ✅ `/projects/[id]/logs` - Protected daily logs
- ✅ `/calendar` - Protected calendar
- ✅ `/profile` - Protected user profile

## Testing

### Manual Testing
```bash
# Test health endpoint (should work without auth)
curl http://localhost:3000/health

# Test protected endpoint (should return 401)
curl http://localhost:3000/projects

# Test with valid token (replace TOKEN with actual token)
curl -H "Authorization: Bearer TOKEN" http://localhost:3000/projects
```

### Automated Testing
```bash
# Run frontend tests
cd frontend
npm test

# Run E2E tests
npm run e2e
```

## Architecture

### Session Flow
1. User signs in with Google via Firebase
2. Firebase persists auth state locally
3. Frontend subscribes to auth state changes
4. ID tokens are automatically refreshed
5. API requests include fresh tokens
6. Backend verifies tokens with Firebase Admin
7. User context is injected into requests

### Security
- No tokens stored in localStorage (only in memory)
- Automatic token refresh on 401 responses
- Stateless backend (no server-side sessions)
- CORS properly configured
- All routes protected by default

## Troubleshooting

### Common Issues

1. **CORS errors**: Check that `APP_FRONTEND_ORIGIN` matches your frontend URL
2. **Token verification fails**: Verify Firebase service account credentials
3. **Auth not persisting**: Check that Firebase persistence is set to `browserLocalPersistence`
4. **Redirect loops**: Ensure public routes are marked with `@Public()` decorator

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in your backend `.env` file.

## Next Steps

This auth system is ready for:
- Adding more OAuth providers
- Implementing role-based access control
- Adding user profile management
- Integrating with your existing API endpoints
