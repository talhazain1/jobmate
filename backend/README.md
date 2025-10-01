# JobMate Backend API

A production-ready, universal daily assistant backend built with NestJS, TypeScript, and PostgreSQL. JobMate helps users track daily work, create notes, generate daily logs/reports, schedule tasks/events, and communicate via an AI Chat hub.

## 🚀 Features

- **Authentication**: Firebase Auth integration with email/password and social login
- **Projects**: Generic work sessions with AI Chat and Notes integration
- **AI Chat**: Central hub with tool-use capabilities for:
  - Generating Daily Logs/Reports
  - Creating/updating Schedules and Reminders
  - Adding calendar events (Google/Microsoft)
  - Reading and summarizing PDFs
- **Notes**: Voice or text notes, stored per day or per project
- **Calendar Integration**: Auto-scheduling based on chats/notes/uploads
- **Push Notifications**: Firebase FCM with friendly "Hey mate!" greetings
- **Subscriptions**: Stripe-powered billing with feature gating
- **File Storage**: S3-compatible storage with PDF parsing
- **Vector Search**: pgvector integration for semantic search

## 🏗️ Architecture

```
/apps/api/src/
├── auth/                 # Firebase authentication
├── users/               # User management
├── projects/            # Project/work session management
├── notes/               # Note creation and management
├── logs/                # Daily logs and report generation
├── ai/                  # AI chat and tool orchestration
│   ├── pdf/            # PDF ingestion pipeline
│   └── embeddings/     # pgvector integration
├── calendar/            # Calendar provider integration
├── reminders/           # Reminder management
├── notifications/       # FCM push notifications
├── uploads/             # S3 file storage
├── billing/             # Stripe subscription management
├── profile/             # User preferences
├── webhooks/            # External webhook handlers
├── tasks/               # BullMQ background jobs
└── database/            # Prisma client and migrations
```

## ��️ Tech Stack

- **Backend**: NestJS + TypeScript
- **Database**: PostgreSQL + Prisma ORM + pgvector
- **Cache/Queues**: Redis + BullMQ
- **Auth**: Firebase Admin SDK + Firebase Auth
- **AI**: OpenAI GPT-4 with function calling
- **File Storage**: S3-compatible (MinIO/AWS S3)
- **Calendar**: Google Calendar API + Microsoft Graph
- **Payments**: Stripe
- **Notifications**: Firebase FCM
- **PDF Processing**: pdf-parse
- **Documentation**: Swagger/OpenAPI

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Firebase project with Authentication enabled
- OpenAI API key
- Stripe account (for payments)

### 1. Clone and Setup

```bash
git clone <repository-url>
cd JobMate-backend
```

### 2. Environment Configuration

```bash
cp infrastructure/.env.example infrastructure/.env
```

Edit `infrastructure/.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://jobmate:password@localhost:5432/jobmate?schema=public"

# Firebase
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FCM_SERVER_KEY="your-fcm-server-key"

# AI Provider
OPENAI_API_KEY="sk-your-openai-api-key"

# Stripe
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"
STRIPE_PRICE_BASIC="price_basic_tier_id"
STRIPE_PRICE_PREMIUM="price_premium_tier_id"

# OAuth Providers
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
MICROSOFT_CLIENT_ID="your-microsoft-client-id"
MICROSOFT_CLIENT_SECRET="your-microsoft-client-secret"
```

### 3. Start Infrastructure

```bash
cd infrastructure
docker-compose up -d
```

This starts:
- PostgreSQL with pgvector extension
- Redis for caching and queues
- MinIO for S3-compatible file storage

### 4. Install Dependencies and Setup Database

```bash
cd ../apps/api
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 5. Start the API

```bash
npm run start:dev
```

The API will be available at:
- **API**: http://localhost:3000
- **Documentation**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/health

## 📚 API Documentation

### Authentication

All endpoints (except public ones) require Firebase ID token in the Authorization header:

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_ID_TOKEN" \
     http://localhost:3000/projects
```

### Key Endpoints

#### Projects
```bash
# Get all projects
GET /projects

# Create project
POST /projects
{
  "name": "My Project",
  "description": "Project description",
  "ownerId": "user-id"
}

# Get project details
GET /projects/:id
```

#### AI Chat
```bash
# Chat with AI
POST /ai/chat
{
  "messages": [
    {
      "role": "user",
      "content": "Create a reminder for tomorrow's meeting"
    }
  ],
  "projectId": "project-id",
  "toolsAllowed": ["createReminder", "createCalendarEvent"]
}
```

#### Users
```bash
# Get current user profile
GET /users/me

# Update user preferences
PATCH /users/:id
{
  "notifPrefs": {
    "push": true,
    "email": false
  }
}
```

## 🔧 Development

### Available Scripts

```bash
# Development
npm run start:dev          # Start with hot reload
npm run start:debug        # Start with debugging

# Database
npm run db:generate        # Generate Prisma client
npm run db:push           # Push schema to database
npm run db:migrate        # Run migrations
npm run db:seed           # Seed database with demo data
npm run db:studio         # Open Prisma Studio

# Testing
npm run test              # Run unit tests
npm run test:e2e          # Run end-to-end tests
npm run test:cov          # Run tests with coverage

# Code Quality
npm run lint              # Run ESLint
npm run format            # Format code with Prettier
```

### Database Management

```bash
# Create a new migration
npx prisma migrate dev --name add_new_feature

# Reset database (development only)
npx prisma migrate reset

# View database in browser
npx prisma studio
```

### Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test -- users.service.spec.ts

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e
```

## 🏗️ Production Deployment

### Environment Variables

Ensure all production environment variables are set:

```env
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_URL=redis://host:6379
S3_ENDPOINT=https://your-s3-endpoint.com
# ... other production configs
```

### Docker Deployment

```bash
# Build production image
docker build -t jobmate-api .

# Run with production config
docker run -p 3000:3000 --env-file .env.production jobmate-api
```

### Health Checks

The API provides health check endpoints:

```bash
# Basic health check
GET /health

# Detailed health check
GET /health/detailed
```

## 🔐 Security

- **Authentication**: Firebase ID token verification
- **Authorization**: Role-based access control (RBAC)
- **Data Encryption**: Sensitive fields encrypted at rest
- **Input Validation**: Comprehensive DTO validation
- **Rate Limiting**: Throttling to prevent abuse
- **CORS**: Configured for specific origins
- **Helmet**: Security headers middleware

## 📊 Monitoring

- **Logging**: Structured logging with Pino
- **Metrics**: Prometheus-compatible endpoints
- **Error Tracking**: Global exception filter
- **Request IDs**: Unique request tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style

- Use TypeScript strict mode
- Follow NestJS conventions
- Write comprehensive tests
- Document public APIs
- Use conventional commits

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check `/api/docs` endpoint
- **Issues**: Create GitHub issues for bugs/features
- **Discussions**: Use GitHub Discussions for questions

## 🎯 Roadmap

- [ ] Advanced AI tool integrations
- [ ] Real-time collaboration features
- [ ] Mobile app API optimizations
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] Enterprise features

---

**Built with ❤️ by Talha Zain**
