# JobMate - Daily Assistant Application

A comprehensive daily assistant application with AI-powered tools for project management, note-taking, scheduling, and task automation.

## 🎯 Overview

JobMate is a full-stack application that helps users manage their daily work through:
- **Projects**: Organize work by projects
- **AI Chat**: Intelligent assistant with function calling capabilities
- **Notes**: Text/voice notes with AI integration
- **Calendar & Reminders**: Smart scheduling with provider integration
- **File Processing**: PDF parsing with AI extraction
- **Daily Logs**: Automated progress tracking
- **Notifications**: Australian-style friendly notifications ("Hey mate!", "G'day Mate")

## 🏗️ Architecture

### Backend (NestJS + PostgreSQL + Prisma)
- **Auth**: Firebase Admin SDK with JWT tokens
- **Database**: PostgreSQL with Prisma ORM
- **AI**: OpenAI GPT-4 with function calling
- **Queue**: BullMQ for background processing
- **Storage**: File uploads with presigned URLs
- **Calendar**: Google Calendar & Microsoft integration
- **Notifications**: Firebase Cloud Messaging

### Frontend (Next.js 14 + TypeScript + Tailwind)
- **Auth**: Firebase Client SDK with persistence
- **UI**: Modern responsive design with shadcn/ui
- **State**: React Query for server state
- **Routing**: App Router with auth guards
- **Real-time**: WebSocket connections for notifications

## 🚀 Quick Start

### Prerequisites
```bash
- Node.js 18+
- PostgreSQL 14+
- Redis (for queues)
- Firebase project setup
- OpenAI API key
```

### Backend Setup
```bash
cd backend/apps/api

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Fill in your environment variables:
# - DATABASE_URL
# - FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, etc.
# - OPENAI_API_KEY
# - REDIS_URL

# Setup database
npx prisma migrate dev
npx prisma generate

# Start development server
npm run dev
```

### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Setup environment
cp .env.local.example .env.local
# Fill in your Firebase config:
# - NEXT_PUBLIC_FIREBASE_API_KEY
# - NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
# - etc.

# Start development server
npm run dev
```

### Access the Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api

## 🔧 Implementation Status

### ✅ Completed Features

#### Authentication & Security
- [x] Firebase Auth integration (frontend + backend)
- [x] JWT token validation with Firebase Admin
- [x] Auth persistence (browserLocalPersistence)
- [x] Protected routes and API endpoints
- [x] User creation and management

#### Core Data Models
- [x] Prisma schema with all required models
- [x] User, Project, Note, DailyLog, Reminder models
- [x] CalendarLink, Upload, Notification models
- [x] Proper relations and constraints

#### AI Integration
- [x] OpenAI GPT-4 integration
- [x] Function calling framework
- [x] Australian greeting enforcement
- [x] System prompts and tool schemas
- [x] Basic AI chat functionality

#### API Endpoints
- [x] Health check endpoint
- [x] User management (CRUD)
- [x] Project management (CRUD)
- [x] Notes management (CRUD)
- [x] Daily logs (CRUD + generation)
- [x] Reminders (CRUD)
- [x] Basic calendar integration

### 🚧 In Progress / Needs Completion

#### AI Tools Implementation
- [ ] Complete PDF parsing with embeddings
- [ ] RAG context retrieval
- [ ] Schedule generation from notes
- [ ] Advanced AI tool orchestration

#### File Upload System
- [ ] Presigned URL generation (S3/GCS)
- [ ] Background PDF processing
- [ ] Embedding storage and retrieval
- [ ] File management UI

#### Calendar Integration
- [ ] Google Calendar OAuth flow
- [ ] Microsoft Calendar integration
- [ ] Event CRUD operations
- [ ] Calendar sync and webhooks

#### Notifications System
- [ ] FCM token management
- [ ] Push notification delivery
- [ ] Email/SMS notifications
- [ ] Notification preferences

#### Frontend Components
- [ ] AI Chat interface
- [ ] File upload components
- [ ] Calendar integration UI
- [ ] Notification management
- [ ] Voice note recording

## 📚 API Documentation

### Core Endpoints

#### Authentication
All protected endpoints require `Authorization: Bearer <firebase-jwt-token>` header.

#### Projects
```http
GET    /projects           # List user's projects
POST   /projects           # Create new project
GET    /projects/:id       # Get project details
PATCH  /projects/:id       # Update project
DELETE /projects/:id       # Delete project
```

#### AI Chat
```http
POST   /ai/chat           # Chat with AI assistant
```

**Request Body:**
```json
{
  "messages": [
    { "role": "user", "content": "Create a reminder for tomorrow at 2pm" }
  ],
  "projectId": "project-id",
  "toolsAllowed": ["createReminder", "createCalendarEvent"],
  "context": {
    "noteIds": ["note-1", "note-2"],
    "uploadIds": ["upload-1"]
  }
}
```

**Response:**
```json
{
  "message": "Too easy! I'll create that reminder for you.",
  "toolResults": [
    {
      "tool": "createReminder",
      "result": { "id": "reminder-id", "title": "...", "dueAt": "..." }
    }
  ],
  "createdEntities": {
    "reminder": { "id": "reminder-id", "..." }
  },
  "usage": { "totalTokens": 150 }
}
```

#### Notes
```http
GET    /notes             # List notes (with filters)
POST   /notes             # Create note
PATCH  /notes/:id         # Update note
DELETE /notes/:id         # Delete note
```

#### Daily Logs
```http
GET    /logs              # List daily logs
POST   /logs              # Create daily log
POST   /logs/generate     # Generate from notes
GET    /logs/:id/export   # Export as PDF
```

#### File Uploads
```http
POST   /uploads/presign   # Get presigned upload URL
POST   /uploads/finalize  # Finalize upload & trigger processing
GET    /uploads/:id       # Get upload status
```

#### Calendar
```http
GET    /calendar/connect/:provider    # Get OAuth URL
POST   /calendar/callback/:provider  # Handle OAuth callback
GET    /calendar/events              # List events
POST   /calendar/events              # Create event
PATCH  /calendar/events/:id          # Update event
DELETE /calendar/events/:id          # Delete event
```

## 🧪 Testing

### Smoke Test cURL Commands

```bash
# 1. Health Check
curl http://localhost:3000/health

# 2. Create Project (requires auth token)
curl -X POST http://localhost:3000/projects \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Project", "description": "Testing the API"}'

# 3. AI Chat - Create Reminder
curl -X POST http://localhost:3000/ai/chat \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "Create a reminder to review project tomorrow at 2pm"}],
    "projectId": "YOUR_PROJECT_ID",
    "toolsAllowed": ["createReminder"]
  }'

# 4. Upload Presign
curl -X POST http://localhost:3000/uploads/presign \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "document.pdf",
    "contentType": "application/pdf",
    "projectId": "YOUR_PROJECT_ID"
  }'

# 5. Create Calendar Event
curl -X POST http://localhost:3000/calendar/events \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Meeting",
    "start": "2024-01-15T14:00:00Z",
    "end": "2024-01-15T15:00:00Z",
    "description": "Weekly team sync"
  }'
```

## 🎨 Frontend Features

### Routing Structure
```
/                          # Landing/Dashboard
/projects                  # Project list
/projects/[id]             # Project detail
/projects/[id]/chat        # AI Chat interface
/projects/[id]/notes       # Notes management
/projects/[id]/logs        # Daily logs
/calendar                  # Calendar integration
/profile                   # User profile & settings
```

### Key Components
- **AI Chat Interface**: Real-time chat with tool execution
- **Notes Editor**: Rich text with voice recording
- **File Upload**: Drag & drop with progress
- **Calendar View**: Integrated calendar with events
- **Notification Center**: Real-time notifications

## 🔒 Security Features

- **Firebase Authentication**: Secure user management
- **JWT Validation**: Server-side token verification
- **RBAC**: Project-based access control
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: API endpoint protection
- **CORS Configuration**: Secure cross-origin requests

## 📱 Notification System

All notifications follow the Australian greeting pattern:
- **Push**: "Hey mate! Your reminder is due soon"
- **Email**: "G'day Mate, here's your daily summary"
- **SMS**: "Hey mate! New calendar event scheduled"

This is enforced at the service level and tested via unit tests.

## 🚀 Deployment

### Backend Deployment
```bash
# Build
npm run build

# Database migration
npx prisma migrate deploy

# Start production server
npm run start:prod
```

### Frontend Deployment
```bash
# Build
npm run build

# Start production server
npm start
```

### Environment Variables

#### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@host:5432/jobmate
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=sk-...
FIREBASE_PROJECT_ID=your-project
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-...@your-project.iam.gserviceaccount.com
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-secret
APP_BASE_URL=http://localhost:3000
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_APP_ID=1:123:web:abc
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 🧠 RAG Pipeline Quickstart

### Overview
The RAG (Retrieval-Augmented Generation) pipeline enables the AI to access and reference your stored content (notes, PDFs, daily logs) for contextual responses.

### Quick Demo Flow

1. **Start Services**
```bash
# Terminal 1: Backend
cd backend/apps/api
npm run start:dev

# Terminal 2: Frontend  
cd frontend
npm run dev

# Terminal 3: Redis (for queues)
redis-server
```

2. **Upload Sample PDF**
```bash
# Get presigned URL
curl -X POST http://localhost:3000/uploads/presign \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "project-spec.pdf",
    "contentType": "application/pdf", 
    "projectId": "YOUR_PROJECT_ID"
  }'

# Upload file to returned presigned URL (browser or curl)
# Then finalize to trigger parsing
curl -X POST http://localhost:3000/uploads/finalize \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "uploadKey": "RETURNED_UPLOAD_KEY",
    "projectId": "YOUR_PROJECT_ID"
  }'
```

3. **Create Voice Note**
```bash
# Record audio and upload
curl -X POST http://localhost:3000/notes/voice \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "audio=@recording.wav" \
  -F "projectId=YOUR_PROJECT_ID" \
  -F "tags=meeting,requirements"
```

4. **Ask AI to Extract Tasks**
```bash
curl -X POST http://localhost:3000/ai/chat \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Extract action items from my uploaded documents and voice notes, then create reminders for next week"}
    ],
    "projectId": "YOUR_PROJECT_ID",
    "toolsAllowed": ["parsePdf", "summarizeNotes", "createReminder"],
    "context": {
      "dateRange": {"from": "2024-01-01", "to": "2024-01-31"}
    }
  }'
```

5. **Verify Push Notifications**
```bash
# Test notification with greeting enforcement
curl -X POST http://localhost:3000/notifications/test \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Your tasks are ready for review",
    "body": "Check out the extracted action items from your documents"
  }'
```

### Expected Results

- **PDF Processing**: Text extracted, chunked, and embedded for semantic search
- **Voice Transcription**: Audio converted to text and stored as searchable note
- **AI Context**: Relevant content retrieved and used to inform AI responses
- **Task Extraction**: Structured action items identified and converted to reminders
- **Notifications**: Push messages sent with enforced Australian greetings

### RAG Architecture

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Content   │───▶│   Chunking   │───▶│ Embeddings  │
│ (PDF/Notes) │    │ & Processing │    │  (OpenAI)   │
└─────────────┘    └──────────────┘    └─────────────┘
                                              │
                                              ▼
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│ AI Response │◀───│   Context    │◀───│  pgvector   │
│   (GPT-4)   │    │  Assembly    │    │  Database   │
└─────────────┘    └──────────────┘    └─────────────┘
```

### Troubleshooting

**PDF Not Processing?**
- Check upload status: `GET /uploads/:id`
- Verify Redis is running for background jobs
- Check logs for parsing errors

**Voice Notes Not Transcribing?**
- Ensure OpenAI API key is configured
- Verify audio format (wav, mp3, webm supported)
- Check file size limits

**RAG Context Not Working?**
- Verify embeddings are created: Check `embeddings` table
- Ensure projectId matches between content and queries
- Check date range filters in context

**Notifications Not Greeting Properly?**
- Run unit tests: `npm test notifications.service.spec.ts`
- Test endpoint: `POST /notifications/test`
- Verify regex pattern: `^(Hey mate!|G'day Mate,)\s`

## 📅 Import a Schedule PDF

JobMate can automatically parse PDF schedules and create calendar events with reminders.

### How It Works

1. **Upload PDF**: Upload a PDF containing a schedule with time blocks
2. **AI Parsing**: Deterministic parser + LLM fallback extracts events
3. **Preview & Edit**: Review parsed events in an editable table
4. **Create Events**: Generate calendar events and smart reminders
5. **Notifications**: Get Australian-style push notifications

### Supported Schedule Formats

The parser handles various time formats:
```
09:00 AM – 09:30 AM    Check emails and messages
9:30am-10am            Daily stand-up meeting  
15:00–16:30           Work on feature development
12:00 PM – 01:00 PM   Lunch break
```

Section headers are recognized for tagging:
```
⏰ Morning
⏰ Midday  
⏰ Afternoon
⏰ End of Day
```

### API Endpoints

```http
# Upload with schedule flag
POST /uploads/finalize
{
  "uploadKey": "...",
  "projectId": "...", 
  "isSchedule": true,
  "scheduleDate": "2025-09-26",
  "tz": "America/New_York"
}

# Get parsed preview
GET /schedule/preview?uploadId=...

# Commit events and reminders
POST /schedule/commit
{
  "uploadId": "...",
  "projectId": "...",
  "blocks": [
    {
      "title": "Meeting",
      "description": "Team sync",
      "startsAt": "2025-09-26T09:00:00Z",
      "endsAt": "2025-09-26T10:00:00Z",
      "tags": ["Morning"]
    }
  ]
}
```

### AI Chat Integration

Use the AI assistant to import schedules:

```bash
curl -X POST http://localhost:3000/ai/chat \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Import the schedule from my uploaded PDF"}
    ],
    "projectId": "YOUR_PROJECT_ID",
    "toolsAllowed": ["importScheduleFromPdf"]
  }'
```

### Smart Reminders

Reminders are automatically calculated:
- **≥30 minute events**: 15 minutes before start
- **<30 minute events**: 5 minutes before start

### Notifications

All schedule notifications use the required Australian greetings:
- **Event Created**: "Hey mate! 'Meeting' is on your schedule at 9:00 AM."
- **Reminder Due**: "G'day Mate, 'Meeting' starts at 9:00 AM — time to roll."

### Testing

Run the complete test suite:
```bash
# Backend unit tests
cd backend/apps/api
npm test schedule

# Frontend integration test  
cd frontend
npx playwright test schedule-import.spec.ts
```

### Golden Test Sample

The parser is tested against this sample schedule:
```
⏰ Morning  
09:00 AM – 09:30 AM 
Check emails and messages 
Review pull requests and updates from the team 
Stand-up meeting prep  

09:30 AM – 10:00 AM 
Daily stand-up meeting with the team  

10:00 AM – 12:00 PM 
Work on assigned feature development
Fix UI bugs from the backlog  

⏰ Midday  
12:00 PM – 01:00 PM 
Lunch break  
```

Expected output: 9+ parsed events with correct times, tags, and reminder calculations.

## 📄 License

MIT License - see LICENSE file for details.

---

**Note**: This application enforces Australian-friendly notifications and maintains an industry-agnostic approach. All AI interactions include the characteristic "Hey mate!" or "G'day Mate" greetings as specified in the requirements. 