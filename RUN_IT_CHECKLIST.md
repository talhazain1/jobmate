# 🚀 RAG AI Chat Pipeline - Run It Checklist

## Prerequisites ✅
- [ ] Node.js 18+ installed
- [ ] PostgreSQL 14+ running
- [ ] Redis server running
- [ ] Firebase project configured
- [ ] OpenAI API key obtained

## Environment Setup ⚙️

### Backend Environment
- [ ] Copy `backend/apps/api/.env.example` to `.env`
- [ ] Set `DATABASE_URL` (PostgreSQL connection)
- [ ] Set `OPENAI_API_KEY` (OpenAI API key)
- [ ] Set Firebase credentials:
  - [ ] `FIREBASE_PROJECT_ID`
  - [ ] `FIREBASE_PRIVATE_KEY`
  - [ ] `FIREBASE_CLIENT_EMAIL`
- [ ] Set `REDIS_URL` (default: redis://localhost:6379)

### Frontend Environment  
- [ ] Copy `frontend/.env.local.example` to `.env.local`
- [ ] Set Firebase config:
  - [ ] `NEXT_PUBLIC_FIREBASE_API_KEY`
  - [ ] `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
  - [ ] `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
  - [ ] `NEXT_PUBLIC_FIREBASE_APP_ID`
- [ ] Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000`

## Database Setup 🗄️
```bash
cd backend/apps/api
npm install
npx prisma generate
npx prisma db push  # or npx prisma migrate dev
```

## Start Services 🏃‍♂️

### Terminal 1: Redis
```bash
redis-server
```

### Terminal 2: Backend API
```bash
cd backend/apps/api
npm run start:dev
# Should start on http://localhost:3000
```

### Terminal 3: Frontend
```bash
cd frontend  
npm install
npm run dev
# Should start on http://localhost:3001
```

## Verification Tests 🧪

### 1. Health Check
```bash
curl http://localhost:3000/health
# Expected: {"status": "ok", ...}
```

### 2. Create User & Project
- [ ] Visit http://localhost:3001
- [ ] Sign up/login with Firebase Auth
- [ ] Create a new project
- [ ] Note the project ID from URL

### 3. Test AI Chat
```bash
curl -X POST http://localhost:3000/ai/chat \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Create a note saying hello world"}],
    "projectId": "YOUR_PROJECT_ID",
    "toolsAllowed": ["generateNote"]
  }'
# Expected: AI creates note and returns noteId
```

### 4. Test Voice Notes
- [ ] Use frontend to record a voice note
- [ ] Verify transcription appears
- [ ] Check note is created in database

### 5. Test PDF Upload
```bash
# Get presigned URL
curl -X POST http://localhost:3000/uploads/presign \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"filename": "test.pdf", "contentType": "application/pdf", "projectId": "YOUR_PROJECT_ID"}'

# Upload file then finalize
curl -X POST http://localhost:3000/uploads/finalize \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"uploadKey": "RETURNED_KEY", "projectId": "YOUR_PROJECT_ID"}'
```

### 6. Test Notification Greeting
```bash
curl -X POST http://localhost:3000/notifications/test \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test notification", "body": "Testing greeting enforcement"}'
# Expected: Title prefixed with "Hey mate!" or "G'day Mate,"
```

### 7. Test RAG Context
```bash
curl -X POST http://localhost:3000/ai/chat \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "What have I been working on recently?"}],
    "projectId": "YOUR_PROJECT_ID",
    "toolsAllowed": ["summarizeNotes"]
  }'
# Expected: AI summarizes recent notes and activities
```

## Success Criteria ✨

### Core Functionality
- [ ] ✅ User authentication works (Firebase)
- [ ] ✅ Projects can be created and managed
- [ ] ✅ AI chat responds with Australian greetings
- [ ] ✅ Notes are created and embedded for RAG
- [ ] ✅ Voice notes are transcribed correctly
- [ ] ✅ PDF uploads are parsed and embedded
- [ ] ✅ Reminders are created via AI tools
- [ ] ✅ Calendar events can be scheduled
- [ ] ✅ Notifications enforce greeting style

### RAG Pipeline
- [ ] ✅ Content ingestion (notes, PDFs, logs)
- [ ] ✅ Embedding generation (OpenAI)
- [ ] ✅ Semantic retrieval (pgvector)
- [ ] ✅ Context assembly for AI
- [ ] ✅ Function calling tools work
- [ ] ✅ Australian greeting enforcement

### Performance
- [ ] ✅ API responses under 2 seconds
- [ ] ✅ File uploads process in background
- [ ] ✅ Database queries are optimized
- [ ] ✅ Error handling is graceful

## Troubleshooting 🔧

### Common Issues

**"Database connection failed"**
- Check PostgreSQL is running
- Verify DATABASE_URL format
- Run `npx prisma db push`

**"OpenAI API error"**
- Verify OPENAI_API_KEY is set
- Check API key has sufficient credits
- Ensure key has access to GPT-4 and embeddings

**"Firebase auth failed"**
- Check Firebase project configuration
- Verify all Firebase env vars are set
- Ensure Firebase Admin SDK is properly configured

**"Redis connection failed"**
- Start Redis server: `redis-server`
- Check REDIS_URL configuration
- Verify Redis is accessible

**"Voice transcription not working"**
- Check OpenAI API key permissions
- Verify audio file format (wav, mp3, webm)
- Check file size limits

**"RAG context not retrieved"**
- Verify embeddings table has data
- Check projectId matches between content and queries
- Ensure pgvector extension is installed

### Debug Commands

```bash
# Check database connection
npx prisma db pull

# View embeddings
npx prisma studio
# Navigate to embeddings table

# Check Redis
redis-cli ping

# View logs
tail -f backend/apps/api/startup.log

# Test notification regex
npm test -- notifications.service.spec.ts
```

## Next Steps 🎯

After successful setup:

1. **Explore AI Tools**: Try different function combinations
2. **Upload Real Content**: Test with actual PDFs and voice notes  
3. **Calendar Integration**: Connect Google/Microsoft calendars
4. **Notification Setup**: Configure FCM for push notifications
5. **Performance Tuning**: Optimize embeddings and queries
6. **Frontend Polish**: Enhance UI components and user experience

## Support 💬

If you encounter issues:
1. Check the troubleshooting section above
2. Review logs in `backend/apps/api/startup.log`
3. Verify all environment variables are set correctly
4. Test individual components using the verification tests
5. Check the AI_PROMPTS.md file for function schemas

---

**Remember**: All notifications must start with "Hey mate!" or "G'day Mate," - this is enforced and tested! 🇦🇺