# SmartBase Mobile App - Quick Start Guide

## Prerequisites

1. **Backend server must be running**
2. **Expo Go app** installed on your phone (download from App Store/Play Store)

---

## Step 1: Start the Backend Server

Open a **new terminal** and run:

```bash
cd backend
npm run dev
```

The backend should start on `http://localhost:5000`

---

## Step 2: Create Test User

You need to register a test user first. You can do this in two ways:

### Option A: Using cURL (Command Line)

```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"parent@test.com\",\"password\":\"password123\",\"firstName\":\"John\",\"lastName\":\"Doe\",\"role\":\"parent\",\"schoolId\":\"school-001\",\"phoneNumber\":\"+1234567890\"}"
```

### Option B: Using Postman or Thunder Client

**POST** `http://localhost:5000/api/auth/register`

**Body (JSON):**
```json
{
  "email": "parent@test.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "parent",
  "schoolId": "school-001",
  "phoneNumber": "+1234567890"
}
```

---

## Step 3: Test Credentials

After registration, use these credentials in the mobile app:

### **Parent Account**
- **Email:** `parent@test.com`
- **Password:** `password123`

### **Student Account** (if you create one)
- **Email:** `student@test.com`
- **Password:** `password123`

### **Teacher Account** (if you create one)
- **Email:** `teacher@test.com`
- **Password:** `password123`

---

## Step 4: Update API URL in Mobile App

Before testing, update the API URL in the mobile app to match your backend:

### Edit: `mobile/src/services/api.ts`

**Line 4:** Change from `http://localhost:5000/api` to your computer's IP address:

```typescript
const API_BASE_URL = 'http://192.168.15.213:5000/api'; // Use your actual IP
```

**To find your IP address:**
- Windows: `ipconfig` (look for IPv4 Address)
- Mac/Linux: `ifconfig` or `ip addr`

### Edit: `mobile/src/services/websocket.ts`

**Line 11:** Update WebSocket URL:

```typescript
const WS_URL = `ws://192.168.15.213:5000/ws?token=${token}`;
```

---

## Step 5: Start Mobile App

```bash
cd mobile
npx expo start
```

Then:
1. **Scan the QR code** with Expo Go app on your phone
2. **Or press 'w'** to open in web browser (for testing)

---

## Step 6: Login to Mobile App

1. Open the app on your device
2. Enter the test credentials:
   - **Email:** `parent@test.com`
   - **Password:** `password123`
3. Click **Login**

---

## Troubleshooting

### "Network Error" or "Connection Failed"

**Problem:** Mobile app can't reach the backend server

**Solutions:**
1. Make sure backend is running on `http://localhost:5000`
2. Update API URL in `mobile/src/services/api.ts` to use your computer's IP
3. Make sure your phone and computer are on the **same WiFi network**
4. Disable any firewall blocking port 5000

### "Invalid email or password"

**Problem:** User doesn't exist yet

**Solution:** Register a new user using the registration API endpoint (Step 2)

### "Token verification failed"

**Problem:** JWT secret mismatch

**Solution:** Make sure backend `.env` file has `JWT_SECRET` set

---

## Complete Backend Setup

If the backend isn't configured yet:

1. **Navigate to backend:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create `.env` file:**
```env
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_PRIVATE_KEY=your-private-key
```

4. **Start server:**
```bash
npm run dev
```

---

## Testing the Full Flow

### 1. Register a Parent
```bash
POST http://localhost:5000/api/auth/register
```

### 2. Login via Mobile App
- Open app → Enter credentials → Login

### 3. Test Real-Time Features
- Backend will send notifications via WebSocket
- Mobile app will receive them instantly

### 4. Test Notifications
From backend, trigger a test notification:

```typescript
import { notificationService } from './services/notification.service';

await notificationService.sendAttendanceAlert(
  'parent-user-id',
  'school-001',
  'Student Name',
  'absent'
);
```

---

## Default Test Users (After Registration)

| Role | Email | Password |
|------|-------|----------|
| Parent | parent@test.com | password123 |
| Student | student@test.com | password123 |
| Teacher | teacher@test.com | password123 |
| Admin | admin@test.com | password123 |

**Note:** You need to register each user via the API first before they can login.

---

## Quick Commands

**Start Backend:**
```bash
cd backend && npm run dev
```

**Start Mobile:**
```bash
cd mobile && npx expo start
```

**Register User:**
```bash
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"email\":\"test@test.com\",\"password\":\"password123\",\"firstName\":\"Test\",\"lastName\":\"User\",\"role\":\"parent\",\"schoolId\":\"school-001\"}"
```

---

## Summary

✅ **Backend:** Must be running on port 5000  
✅ **User:** Must be registered via API first  
✅ **Mobile:** Update API_BASE_URL to your computer's IP  
✅ **Login:** Use registered email and password  

The system is now ready for testing!
