# 🚀 SmartBase - Complete Deployment Guide

## **Overview**

This guide will walk you through deploying the complete SmartBase school management platform from development to production.

**Prerequisites:**
- Node.js 20+ installed
- PostgreSQL 15+ installed
- Redis 7+ installed
- AWS Account (for S3, SES, SNS)
- Domain name (optional for white-label)

---

## **📋 Table of Contents**

1. [Local Development Setup](#local-development-setup)
2. [Environment Configuration](#environment-configuration)
3. [Database Setup](#database-setup)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Production Infrastructure](#production-infrastructure)
7. [Third-Party Integrations](#third-party-integrations)
8. [Monitoring & Maintenance](#monitoring--maintenance)
9. [Troubleshooting](#troubleshooting)

---

## **1. Local Development Setup**

### **1.1 Clone Repository**
```bash
cd C:\Users\DELL\Downloads\smartbase---school-management-system
```

### **1.2 Install Backend Dependencies**
```bash
cd backend
npm install
```

**New Dependencies Added:**
- `bull` - Job queue system
- `redis` - Redis client for sessions/caching
- `ioredis` - Alternative Redis client
- `stripe` - Payment processing
- `twilio` - SMS notifications
- `node-cron` - Scheduled tasks
- `crypto` - Encryption utilities

### **1.3 Install Frontend Dependencies**
```bash
cd ../
npm install
```

### **1.4 Verify Installation**
```bash
# Check Node version
node --version  # Should be 20+

# Check npm version
npm --version  # Should be 9+
```

---

## **2. Environment Configuration**

### **2.1 Create Backend .env File**

```bash
cd backend
Copy-Item .env.example .env  # Copy example
```

**Edit `backend/.env`:**

```env
# ===========================================
# SERVER CONFIGURATION
# ===========================================
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# ===========================================
# DATABASE CONFIGURATION (PostgreSQL)
# ===========================================
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smartbase_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# Read Replica (optional for production)
DB_READ_REPLICA_HOST=
DB_READ_REPLICA_PORT=5432

# ===========================================
# REDIS CONFIGURATION
# ===========================================
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ===========================================
# JWT & AUTHENTICATION
# ===========================================
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-this-too
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# ===========================================
# AWS CONFIGURATION
# ===========================================
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=smartbase-uploads
CDN_URL=https://your-cdn-url.cloudfront.net

# ===========================================
# EMAIL CONFIGURATION (SendGrid)
# ===========================================
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@yourdomain.com
FROM_NAME=SmartBase

# Alternative: Mailgun
MAILGUN_API_KEY=
MAILGUN_DOMAIN=

# ===========================================
# SMS CONFIGURATION (Twilio)
# ===========================================
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Alternative: AWS SNS
AWS_SNS_SMS_TOPIC_ARN=

# ===========================================
# PAYMENT GATEWAYS
# ===========================================
# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

# PayPal
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox  # or 'live' for production

# ===========================================
# OAUTH & SSO
# ===========================================
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback

# Microsoft Azure AD
MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret
MICROSOFT_TENANT_ID=your_tenant_id

# ===========================================
# MONITORING & LOGGING
# ===========================================
# Sentry (Error Tracking)
SENTRY_DSN=https://your_sentry_dsn@sentry.io/project_id

# DataDog (APM)
DATADOG_API_KEY=your_datadog_api_key
DATADOG_APP_KEY=your_datadog_app_key

# New Relic (APM)
NEW_RELIC_LICENSE_KEY=your_new_relic_key
NEW_RELIC_APP_NAME=SmartBase-Backend

# ===========================================
# FIREBASE (Push Notifications)
# ===========================================
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour_private_key_here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com

# ===========================================
# RATE LIMITING & SECURITY
# ===========================================
MAX_REQUEST_SIZE=10mb
UPLOAD_MAX_FILE_SIZE=52428800  # 50MB in bytes
SESSION_TIMEOUT=3600  # 1 hour in seconds
ENABLE_CORS=true
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# ===========================================
# FEATURE FLAGS
# ===========================================
ENABLE_AI_FEATURES=true
ENABLE_ML_PREDICTIONS=true
ENABLE_MOBILE_API=true
ENABLE_ANALYTICS=true

# ===========================================
# DEVELOPMENT TOOLS
# ===========================================
LOG_LEVEL=debug  # debug, info, warn, error
ENABLE_QUERY_LOGGING=true
ENABLE_API_DOCS=true  # Swagger/OpenAPI docs
```

### **2.2 Create Frontend .env File**

**Create `.env.local` in root:**

```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api

# Firebase (for push notifications)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your_firebase_app_id

# Stripe (for payments)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

# Google OAuth
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Feature Flags
VITE_ENABLE_AI_FEATURES=true
VITE_ENABLE_MOBILE_VIEW=true
```

---

## **3. Database Setup**

### **3.1 Install PostgreSQL (Windows)**

```powershell
# Using Chocolatey
choco install postgresql

# Or download from: https://www.postgresql.org/download/windows/
```

### **3.2 Create Database**

```powershell
# Open PowerShell as Administrator
psql -U postgres

# In psql:
CREATE DATABASE smartbase_db;
CREATE USER smartbase_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE smartbase_db TO smartbase_user;
\q
```

### **3.3 Run Migrations**

```bash
cd backend
npm run migrate

# Expected output:
# ✅ Migration 001_create_schools.ts completed
# ✅ Migration 002_create_users.ts completed
# ✅ Migration 003_create_students.ts completed
# ... (50+ migrations)
```

### **3.4 Seed Development Data (Optional)**

```bash
npm run seed

# Seeds:
# - 5 demo schools
# - 100 demo users (students, teachers, parents, admins)
# - Sample attendance records
# - Sample grades
# - Sample payments
```

---

## **4. Backend Deployment**

### **4.1 Install Redis (Windows)**

```powershell
# Using Chocolatey
choco install redis-64

# Or download from: https://redis.io/download

# Start Redis
redis-server
```

### **4.2 Build Backend**

```bash
cd backend
npm run build

# Creates dist/ folder with compiled JavaScript
```

### **4.3 Start Backend Server**

**Development:**
```bash
npm run dev

# Output:
# [INFO] Connecting to database...
# ✅ Database connection established successfully.
# [INFO] Connecting to Redis...
# ✅ Redis connected successfully.
# [INFO] Initializing queue manager...
# ✅ Queue manager initialized (8 queues).
# 🚀 Server running on http://localhost:5000
```

**Production:**
```bash
npm start
```

### **4.4 Verify Backend Health**

```bash
# Health check
curl http://localhost:5000/health

# Expected response:
# {
#   "status": "ok",
#   "timestamp": "2025-10-17T20:30:00.000Z",
#   "services": {
#     "database": "connected",
#     "redis": "connected",
#     "queues": "active"
#   }
# }
```

---

## **5. Frontend Deployment**

### **5.1 Build Frontend**

```bash
# From project root
npm run build

# Creates dist/ folder with optimized production build
```

### **5.2 Start Frontend Dev Server**

```bash
npm run dev

# Output:
# VITE v6.2.0  ready in 1234 ms
# 
# ➜  Local:   http://localhost:5173/
# ➜  Network: use --host to expose
# ➜  press h + enter to show help
```

### **5.3 Preview Production Build**

```bash
npm run preview

# Serves the production build locally
```

---

## **6. Production Infrastructure**

### **6.1 AWS Setup**

#### **6.1.1 Create S3 Bucket**

```bash
# Using AWS CLI
aws s3api create-bucket --bucket smartbase-uploads --region us-east-1

# Set bucket policy
aws s3api put-bucket-policy --bucket smartbase-uploads --policy file://bucket-policy.json

# Enable versioning
aws s3api put-bucket-versioning --bucket smartbase-uploads --versioning-configuration Status=Enabled
```

**bucket-policy.json:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowCloudFrontAccess",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::cloudfront:user/CloudFront Origin Access Identity YOUR_OAI_ID"
      },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::smartbase-uploads/*"
    }
  ]
}
```

#### **6.1.2 Create RDS PostgreSQL Instance**

```bash
aws rds create-db-instance \
  --db-instance-identifier smartbase-prod \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username smartbase_admin \
  --master-user-password YourSecurePassword123! \
  --allocated-storage 100 \
  --storage-type gp3 \
  --multi-az \
  --backup-retention-period 7 \
  --publicly-accessible false \
  --vpc-security-group-ids sg-xxxxxx
```

#### **6.1.3 Create ElastiCache Redis Cluster**

```bash
aws elasticache create-cache-cluster \
  --cache-cluster-id smartbase-redis \
  --cache-node-type cache.t3.medium \
  --engine redis \
  --engine-version 7.0 \
  --num-cache-nodes 1 \
  --security-group-ids sg-xxxxxx
```

#### **6.1.4 Setup CloudFront CDN**

```bash
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json
```

### **6.2 Docker Deployment**

#### **6.2.1 Create Dockerfile**

**backend/Dockerfile:**
```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy built files and dependencies
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

# Expose port
EXPOSE 5000

# Start server
CMD ["node", "dist/server.js"]
```

#### **6.2.2 Create docker-compose.yml**

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: smartbase_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      NODE_ENV: production
      DB_HOST: postgres
      REDIS_HOST: redis
    env_file:
      - ./backend/.env
    ports:
      - "5000:5000"
    depends_on:
      - postgres
      - redis

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

#### **6.2.3 Deploy with Docker**

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

---

## **7. Third-Party Integrations**

### **7.1 SendGrid Email Setup**

1. Create account at https://sendgrid.com
2. Generate API key: Settings → API Keys → Create API Key
3. Verify sender domain: Settings → Sender Authentication
4. Add API key to `.env`:
   ```env
   SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxx
   ```

### **7.2 Twilio SMS Setup**

1. Create account at https://twilio.com
2. Get credentials from Console Dashboard
3. Buy a phone number: Phone Numbers → Buy a Number
4. Add to `.env`:
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

### **7.3 Stripe Payment Setup**

1. Create account at https://stripe.com
2. Get API keys: Developers → API keys
3. Setup webhook:
   - Developers → Webhooks → Add endpoint
   - URL: `https://yourdomain.com/api/webhooks/stripe`
   - Events: `payment_intent.succeeded`, `payment_intent.failed`
4. Add to `.env`:
   ```env
   STRIPE_SECRET_KEY=sk_test_xxxxxxxx
   STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxx
   ```

### **7.4 Google OAuth Setup**

1. Go to Google Cloud Console
2. Create project → Enable Google+ API
3. Create OAuth credentials:
   - APIs & Services → Credentials → Create Credentials
   - OAuth 2.0 Client ID → Web application
   - Add authorized redirect URI: `http://localhost:5000/auth/google/callback`
4. Add to `.env`:
   ```env
   GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret
   ```

### **7.5 Firebase Push Notifications**

1. Create project at https://console.firebase.google.com
2. Project Settings → Service accounts → Generate new private key
3. Add to `.env`:
   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
   ```

---

## **8. Monitoring & Maintenance**

### **8.1 Setup Monitoring**

#### **Sentry Error Tracking**
```bash
npm install @sentry/node --save
```

#### **DataDog APM**
```bash
npm install dd-trace --save
```

### **8.2 Automated Backups**

**Create backup script (`backup.sh`):**
```bash
#!/bin/bash

# Database backup
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
pg_dump -U postgres smartbase_db | gzip > backups/db_${TIMESTAMP}.sql.gz

# Upload to S3
aws s3 cp backups/db_${TIMESTAMP}.sql.gz s3://smartbase-backups/

# Keep only last 30 days
find backups/ -name "db_*.sql.gz" -mtime +30 -delete
```

**Setup cron job:**
```bash
# Run daily at 2 AM
0 2 * * * /path/to/backup.sh
```

### **8.3 Health Checks**

**Create health check endpoint:**
```typescript
// backend/src/routes/health.ts
app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: await checkDatabase(),
      redis: await checkRedis(),
      queues: await checkQueues(),
    },
  };
  res.json(health);
});
```

---

## **9. Troubleshooting**

### **Common Issues:**

#### **Issue: Cannot connect to database**
```bash
# Check PostgreSQL is running
Get-Service postgresql*

# Check connection
psql -U postgres -h localhost -p 5432
```

#### **Issue: Redis connection failed**
```bash
# Check Redis is running
redis-cli ping  # Should return "PONG"

# Check port
netstat -an | findstr :6379
```

#### **Issue: Port already in use**
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process
taskkill /PID [PID_NUMBER] /F
```

#### **Issue: JWT token invalid**
- Check `JWT_SECRET` is set in `.env`
- Verify token hasn't expired
- Check system time is synchronized

---

## **🎉 Deployment Checklist**

### **Pre-Deployment:**
- [ ] All environment variables configured
- [ ] Database migrations run successfully
- [ ] Redis connected
- [ ] AWS S3 bucket created
- [ ] SendGrid/Twilio configured
- [ ] Stripe webhooks setup
- [ ] SSL certificates installed

### **Deployment:**
- [ ] Backend built and deployed
- [ ] Frontend built and deployed
- [ ] Database backup automated
- [ ] Monitoring configured
- [ ] Health checks passing
- [ ] Load testing completed

### **Post-Deployment:**
- [ ] Create first super admin account
- [ ] Create demo school
- [ ] Test all critical features
- [ ] Setup alerting
- [ ] Document known issues

---

## **🚀 Quick Start Commands**

```bash
# Install all dependencies
npm install
cd backend && npm install

# Setup environment
cp backend/.env.example backend/.env
# Edit .env with your values

# Start database and Redis
# (Ensure PostgreSQL and Redis are running)

# Run migrations
cd backend
npm run migrate

# Start backend (dev mode)
npm run dev

# In another terminal, start frontend
cd ..
npm run dev

# Access application
# Frontend: http://localhost:5173
# Backend API: http://localhost:5000
# API Docs: http://localhost:5000/api-docs (if enabled)
```

---

**Congratulations! Your SmartBase platform is now deployed! 🎓🚀**

For issues or questions, refer to the documentation or contact the development team.
