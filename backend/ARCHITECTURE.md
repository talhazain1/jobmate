# JobMate Backend Architecture

## Overview

JobMate is a universal daily assistant backend built with a modular, scalable architecture. The system is designed to handle multiple concurrent users, AI-powered interactions, and real-time notifications.

## System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Mobile App    │    │   Web Client    │    │   Admin Panel   │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      Load Balancer        │
                    └─────────────┬─────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │    NestJS API Gateway     │
                    │   (Authentication,        │
                    │    Rate Limiting,         │
                    │    Request Routing)       │
                    └─────────────┬─────────────┘
                                 │
          ┌──────────────────────┼──────────────────────┐
          │                      │                      │
┌─────────▼───────┐    ┌─────────▼───────┐    ┌─────────▼───────┐
│   Core Modules  │    │   AI Services   │    │  External APIs  │
│                 │    │                 │    │                 │
│ • Users         │    │ • Chat Engine   │    │ • Firebase      │
│ • Projects      │    │ • Tool Calling  │    │ • OpenAI        │
│ • Notes         │    │ • PDF Parser    │    │ • Stripe        │
│ • Reminders     │    │ • Embeddings    │    │ • Google API    │
│ • Calendar      │    │ • RAG System    │    │ • Microsoft API │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │     Data Layer            │
                    │                           │
                    │ • PostgreSQL + Prisma     │
                    │ • Redis (Cache/Queues)    │
                    │ • S3 (File Storage)       │
                    │ • pgvector (Embeddings)   │
                    └───────────────────────────┘
```

## Module Architecture

### Core Modules

#### Authentication Module (`/auth`)
- **FirebaseStrategy**: Validates Firebase ID tokens
- **FirebaseAuthGuard**: Protects routes requiring authentication
- **Decorators**: `@Public()`, `@User()` for route protection and user injection

#### Users Module (`/users`)
- **UsersService**: CRUD operations for user management
- **UsersController**: REST endpoints for user operations
- **Features**: Profile management, preferences, subscription status

#### Projects Module (`/projects`)
- **ProjectsService**: Project lifecycle management
- **ProjectsController**: Project CRUD operations
- **Features**: Project creation, archiving, ownership validation

#### AI Module (`/ai`)
- **AiService**: Core AI orchestration and tool calling
- **AiController**: Chat endpoint with function calling
- **Features**: 
  - GPT-4 integration with system prompts
  - Tool calling for reminders, calendar events, daily logs
  - Australian-friendly personality ("Hey mate!", "G'day Mate")

## Database Schema

### Core Entities

```sql
-- Users and Authentication
User (id, email, firebaseUid, role, tier, notifPrefs, stripeCustomerId)

-- Project Management
Project (id, ownerId, name, description, archivedAt)

-- Content Management
Note (id, projectId, userId, content, type, date, tags)
DailyLog (id, projectId, date, summary, tasks, hazards, attachments)

-- Task Management
Reminder (id, projectId, userId, title, dueAt, recurrence, status)

-- Integrations
CalendarLink (id, userId, provider, refreshToken, calendarId)
Upload (id, projectId, userId, storageKey, mime, bytes, parseStatus)

-- AI and Search
Embedding (id, uploadId|noteId, vector, chunkText, chunkIndex)

-- Business Logic
Subscription (id, userId, status, tier, currentPeriodEnd, limits)
Notification (id, userId, channel, title, body, sentAt, meta)
AuditEvent (id, userId, action, entity, entityId, at, meta)
```

## Security Architecture

### Authentication Flow

1. **Client Authentication**: User authenticates with Firebase
2. **Token Validation**: API validates Firebase ID token on each request
3. **User Resolution**: Token payload mapped to internal user record
4. **Authorization**: Role-based access control (RBAC) enforced

### Data Protection

- **Encryption at Rest**: Sensitive fields (refresh tokens) encrypted
- **Input Validation**: Comprehensive DTO validation with class-validator
- **Rate Limiting**: Throttling to prevent abuse
- **CORS**: Configured for specific origins
- **Security Headers**: Helmet middleware for security headers

## Scalability Considerations

### Horizontal Scaling

- **Stateless Design**: No server-side sessions, all state in database
- **Load Balancer Ready**: Multiple API instances can run behind load balancer
- **Database Connection Pooling**: Prisma handles connection pooling
- **Redis Clustering**: Redis can be clustered for high availability

### Performance Optimizations

- **Database Indexing**: Strategic indexes on frequently queried fields
- **Caching Strategy**: Redis for session data and frequently accessed data
- **Background Jobs**: BullMQ for CPU-intensive tasks (PDF processing, AI calls)
- **Vector Search**: pgvector for efficient semantic search
