# Auth System Test Checklist

## Frontend Tests

### 1. Basic Auth Flow
- [ ] Visit `/` - should show sign-in form
- [ ] Sign in with Google - should redirect to `/projects`
- [ ] Reload page - should stay on `/projects` (persistent auth)
- [ ] Click logout - should redirect to `/` and clear session

### 2. Route Protection
- [ ] Visit `/projects` without auth - should redirect to `/`
- [ ] Visit `/calendar` without auth - should redirect to `/`
- [ ] Visit `/profile` without auth - should redirect to `/`
- [ ] Visit `/projects/123/chat` without auth - should redirect to `/`

### 3. Session Persistence
- [ ] Sign in, close browser, reopen - should still be authenticated
- [ ] Sign in, restart computer - should still be authenticated (until logout)

## Backend Tests

### 1. Auth Guard
- [ ] Request to `/health` without token - should return 200 (public)
- [ ] Request to `/projects` without token - should return 401
- [ ] Request to `/projects` with invalid token - should return 401
- [ ] Request to `/projects` with valid token - should return 200

### 2. CORS
- [ ] Frontend can make requests to backend
- [ ] Authorization header is accepted
- [ ] Preflight requests work

## Manual Test Commands

```bash
# Start backend
cd backend/apps/api
npm run start:dev

# Start frontend (in another terminal)
cd frontend
npm run dev

# Test health endpoint
curl http://localhost:3000/health

# Test protected endpoint (should fail)
curl http://localhost:3000/projects

# Test with valid token (replace TOKEN with actual token)
curl -H "Authorization: Bearer TOKEN" http://localhost:3000/projects
```
