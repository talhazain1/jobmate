# JobMate Operations Guide

## Environment Setup

### Required Environment Variables

Copy the example environment file and configure all required variables:

```bash
cp infrastructure/.env.example infrastructure/.env
```

#### Database Configuration
```env
DATABASE_URL="postgresql://jobmate:password@localhost:5432/jobmate?schema=public"
```

#### Redis Configuration
```env
REDIS_URL="redis://localhost:6379"
```

#### Firebase Configuration
```env
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FCM_SERVER_KEY="your-fcm-server-key"
```

#### AI Provider Configuration
```env
OPENAI_API_KEY="sk-your-openai-api-key"
EMBEDDINGS_DIM=1536
```

#### Stripe Configuration
```env
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"
STRIPE_PRICE_BASIC="price_basic_tier_id"
STRIPE_PRICE_PREMIUM="price_premium_tier_id"
```

#### OAuth Provider Configuration
```env
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
MICROSOFT_CLIENT_ID="your-microsoft-client-id"
MICROSOFT_CLIENT_SECRET="your-microsoft-client-secret"
```

## Local Development Setup

### 1. Start Infrastructure Services

```bash
cd infrastructure
docker-compose up -d
```

This starts:
- PostgreSQL with pgvector extension on port 5432
- Redis on port 6379
- MinIO (S3-compatible storage) on ports 9000 (API) and 9001 (Console)

### 2. Setup Database

```bash
cd ../apps/api
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 3. Start Development Server

```bash
npm run start:dev
```

The API will be available at http://localhost:3000

## Database Operations

### Migrations

#### Create a New Migration
```bash
npx prisma migrate dev --name add_new_feature
```

#### Apply Migrations
```bash
npx prisma migrate deploy
```

#### Reset Database (Development Only)
```bash
npx prisma migrate reset
```

#### Generate Prisma Client
```bash
npx prisma generate
```

### Database Management

#### View Database in Browser
```bash
npx prisma studio
```

#### Backup Database
```bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
```

#### Restore Database
```bash
psql $DATABASE_URL < backup_file.sql
```

### Seed Data

#### Run Seed Script
```bash
npm run db:seed
```

#### Custom Seed Data
Edit `prisma/seeds.ts` to add custom seed data for development.

## Key Rotation

### Firebase Service Account Key

1. Go to Firebase Console → Project Settings → Service Accounts
2. Generate new private key
3. Update `FIREBASE_PRIVATE_KEY` environment variable
4. Restart application

### Stripe Webhook Secret

1. Go to Stripe Dashboard → Webhooks
2. Create new webhook endpoint
3. Copy webhook signing secret
4. Update `STRIPE_WEBHOOK_SECRET` environment variable
5. Restart application

### JWT Secret

1. Generate new secret:
```bash
openssl rand -base64 32
```
2. Update `JWT_SECRET` environment variable
3. Restart application

## Worker Management

### Background Job Workers

The application uses BullMQ for background job processing:

#### Start Workers
```bash
npm run start:workers
```

#### Monitor Queue Status
```bash
# Check Redis for queue information
redis-cli
> KEYS bull:*
> LLEN bull:pdf-processing:waiting
```

#### Common Job Types
- `pdf-processing`: PDF parsing and text extraction
- `ai-embeddings`: Generate embeddings for search
- `daily-reminders`: Send daily check-in notifications
- `report-generation`: Generate daily reports and PDFs

### Restarting Workers

```bash
# Graceful restart
pkill -TERM -f "node.*worker"
npm run start:workers

# Force restart
pkill -KILL -f "node.*worker"
npm run start:workers
```

## Monitoring and Health Checks

### Health Check Endpoints

#### Basic Health Check
```bash
curl http://localhost:3000/health
```

#### Detailed Health Check
```bash
curl http://localhost:3000/health/detailed
```

### Log Monitoring

#### View Application Logs
```bash
# Development
npm run start:dev

# Production
docker logs -f jobmate-api

# With log level filtering
LOG_LEVEL=debug npm run start:dev
```

#### Log Levels
- `error`: Only error messages
- `warn`: Warning and error messages
- `info`: Info, warning, and error messages (default)
- `debug`: All messages including debug information

### Performance Monitoring

#### Database Performance
```sql
-- Check slow queries
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Check connection usage
SELECT count(*) as connections, state 
FROM pg_stat_activity 
GROUP BY state;
```

#### Redis Performance
```bash
redis-cli info memory
redis-cli info stats
```

## Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check connection
psql $DATABASE_URL -c "SELECT 1;"

# Check pgvector extension
psql $DATABASE_URL -c "SELECT * FROM pg_extension WHERE extname = 'vector';"
```

#### Redis Connection Issues
```bash
# Check if Redis is running
docker ps | grep redis

# Test connection
redis-cli ping
```

#### Firebase Authentication Issues
```bash
# Verify Firebase configuration
node -e "
const admin = require('firebase-admin');
const serviceAccount = require('./path/to/serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
console.log('Firebase initialized successfully');
"
```

#### AI Service Issues
```bash
# Test OpenAI API key
curl -H "Authorization: Bearer $OPENAI_API_KEY" \
     https://api.openai.com/v1/models
```

### Error Logs

#### Application Errors
```bash
# View recent errors
grep "ERROR" logs/app.log | tail -20

# View specific error patterns
grep "Firebase" logs/app.log
grep "Database" logs/app.log
```

#### Database Errors
```bash
# Check PostgreSQL logs
docker logs jobmate-postgres | grep ERROR

# Check for deadlocks
grep "deadlock" /var/log/postgresql/postgresql.log
```

## Production Deployment

### Environment Preparation

1. **Set Production Environment Variables**
```env
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-host:5432/jobmate
REDIS_URL=redis://prod-redis:6379
S3_ENDPOINT=https://your-s3-endpoint.com
# ... other production configs
```

2. **Database Setup**
```bash
npx prisma migrate deploy
npx prisma generate
```

3. **Build Application**
```bash
npm run build
```

### Docker Deployment

```bash
# Build production image
docker build -t jobmate-api:latest .

# Run with production config
docker run -d \
  --name jobmate-api \
  -p 3000:3000 \
  --env-file .env.production \
  jobmate-api:latest
```

### Health Monitoring

#### Setup Health Check Monitoring
```bash
# Add to monitoring system (e.g., Prometheus)
curl -f http://localhost:3000/health/detailed || alert
```

#### Database Monitoring
```bash
# Monitor database connections
watch -n 5 "psql $DATABASE_URL -c 'SELECT count(*) FROM pg_stat_activity;'"
```

## Backup and Recovery

### Database Backups

#### Automated Daily Backup
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL | gzip > "backup_${DATE}.sql.gz"
aws s3 cp "backup_${DATE}.sql.gz" s3://jobmate-backups/
```

#### Restore from Backup
```bash
# Download backup
aws s3 cp s3://jobmate-backups/backup_20240115_120000.sql.gz .

# Restore database
gunzip -c backup_20240115_120000.sql.gz | psql $DATABASE_URL
```

### File Storage Backups

#### S3 Backup Strategy
```bash
# Enable S3 versioning
aws s3api put-bucket-versioning \
  --bucket jobmate-uploads \
  --versioning-configuration Status=Enabled

# Setup cross-region replication
aws s3api put-bucket-replication \
  --bucket jobmate-uploads \
  --replication-configuration file://replication.json
```

## Security Operations

### SSL/TLS Certificate Management

#### Let's Encrypt Certificate
```bash
# Install certbot
sudo apt install certbot

# Generate certificate
sudo certbot certonly --standalone -d api.jobmate.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Security Monitoring

#### Failed Authentication Attempts
```bash
# Monitor failed logins
grep "Unauthorized" logs/app.log | tail -20

# Check for suspicious activity
grep "Firebase.*invalid" logs/app.log
```

#### Rate Limiting Monitoring
```bash
# Check rate limit hits
grep "Too Many Requests" logs/app.log
```

## Scaling Operations

### Horizontal Scaling

#### Load Balancer Configuration
```nginx
# nginx.conf
upstream jobmate_api {
    server api1:3000;
    server api2:3000;
    server api3:3000;
}

server {
    listen 80;
    location / {
        proxy_pass http://jobmate_api;
    }
}
```

#### Database Scaling
```bash
# Setup read replicas
# Update DATABASE_URL for read operations
DATABASE_READ_URL=postgresql://readonly:pass@replica:5432/jobmate
```

### Performance Tuning

#### Database Optimization
```sql
-- Add indexes for frequently queried fields
CREATE INDEX CONCURRENTLY idx_notes_project_date ON notes(project_id, date);
CREATE INDEX CONCURRENTLY idx_reminders_user_due ON reminders(user_id, due_at);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM notes WHERE project_id = 'proj_123';
```

#### Redis Optimization
```bash
# Configure Redis for production
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```
