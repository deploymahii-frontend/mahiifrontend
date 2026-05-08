# Firebase Setup - Step-by-Step with Verification

## Quick Start (5 Minutes)

### 1️⃣ Create Firebase Project
```
1. Go to https://console.firebase.google.com
2. Click "Create a project"
3. Enter name: mahii-app
4. Click "Continue" → "Create project"
5. Wait 2-3 minutes for initialization
```

### 2️⃣ Get Firebase Configuration
```
1. Click ⚙️ → "Project settings"
2. Scroll to "Your apps"
3. Find Web app OR click </> to create one
4. COPY the firebaseConfig object
5. Save it somewhere safe
```

### 3️⃣ Enable Google Authentication
```
1. Click "Authentication" (left sidebar)
2. Click "Get started"
3. Click on "Google" provider
4. Toggle ON
5. Select project support email
6. Click "Save"
```

### 4️⃣ Add Localhost to Authorized Domains
```
1. In Authentication section, click "Settings"
2. Scroll to "Authorized domains"
3. Add these:
   - localhost
   - localhost:3000
   - 127.0.0.1
```

### 5️⃣ Update Your App Configuration
```
Option A: Use interactive script
  cd f:\New folder (2)\swaadsetu
  .\update-firebase-config.ps1

Option B: Manual update
  1. Open client/.env
  2. Update with your Firebase credentials
  3. Save file
```

### 6️⃣ Restart Development Servers
```
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend (wait for backend to start)
cd client
npm start
```

### 7️⃣ Test Authentication
```
1. Open http://localhost:3000/login/customer
2. Click "Google" button
3. Login with your Google account
4. Should redirect to homepage
5. Check browser console for errors (F12)
```

---

## Detailed Step-by-Step Guide

### Step 1: Create Firebase Project

#### 1.1 Access Firebase Console
```
URL: https://console.firebase.google.com
```

#### 1.2 Create New Project
```
Dashboard shows:
- "Create a project" button (large card)
- OR: "+ Add project" button
- Click either one
```

#### 1.3 Project Name
```
Enter: mahii-app (or your preferred name)
Next → Continue
```

#### 1.4 Google Analytics (Optional)
```
Toggle: OFF (for development)
Create project
Wait 2-3 minutes...
```

---

### Step 2: Register Web Application

#### 2.1 After Project Creation
```
You'll see: "Choose a way to get started"
Click the Web icon </> 
OR
Go to Settings → General → Add app
```

#### 2.2 App Registration
```
App nickname: mahii-web
Check: "Also set up Firebase Hosting" (optional)
Click "Register app"
```

#### 2.3 Get Configuration
```
You'll see JavaScript code like:

const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "mahii-app.firebaseapp.com",
  databaseURL: "https://mahii-app-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "mahii-app",
  storageBucket: "mahii-app.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};

⚠️ COPY AND SAVE THIS!
```

---

### Step 3: Enable Authentication

#### 3.1 Go to Authentication
```
Firebase Console → Left sidebar → "Authentication"
Click "Get started" button
```

#### 3.2 Choose Google Provider
```
Click on "Google" option
```

#### 3.3 Enable Google Sign-In
```
Toggle: ON (switch to enabled)
Project support email: (select from dropdown)
Click "Save"
```

#### 3.4 Configure Authorized Domains
```
Still in Authentication section
Click "Settings" tab
Scroll to "Authorized domains"

Add these domains:
- localhost
- localhost:3000
- 127.0.0.1

(These allow local development)
```

---

### Step 4: Update Application Configuration

#### Option A: Using Interactive Script (Easiest)

```powershell
# Open PowerShell in project directory
cd f:\New folder (2)\swaadsetu

# Run the configuration script
.\update-firebase-config.ps1

# Follow the prompts and enter your Firebase values
# The script will create/update client\.env file
```

#### Option B: Manual Update

```bash
1. Navigate to: client/.env

2. Update each line:
   REACT_APP_FIREBASE_API_KEY=YOUR_API_KEY
   REACT_APP_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
   REACT_APP_FIREBASE_DATABASE_URL=YOUR_DATABASE_URL
   REACT_APP_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
   REACT_APP_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
   REACT_APP_FIREBASE_APP_ID=YOUR_APP_ID

3. Save file (Ctrl+S)
```

---

### Step 5: Verify Configuration

Before starting your app, verify in Firebase Console:

```
Checklist:
□ Project created and visible in dashboard
□ Web app registered in project
□ Authentication → Google is Enabled
□ Authorized domains include localhost
□ You have all 7 configuration values
□ .env file updated with correct values
```

---

## Testing Firebase Integration

### Test 1: Check Configuration Load

```bash
# Open browser DevTools (F12)
# Go to Application tab → Local Storage
# You should see your Firebase configuration loaded

# If you see errors, check:
1. .env file has all values
2. React dev server restarted after updating .env
3. No typos in configuration
```

### Test 2: Test Google Login

```bash
1. Open http://localhost:3000/login/customer
2. Click "Google" button
3. Google login popup appears
4. Login with your Google account
5. Should redirect to home page
```

### Test 3: Check Server Logs

```bash
# Terminal where server is running should show:

✅ Expected success message:
"POST /api/auth/login 200"
or
"User authenticated successfully"

❌ If you see errors:
"POST /api/auth/login 400"
Check browser console (F12) for error details
```

### Test 4: Verify User Creation

```bash
# MongoDB should have created a user

1. Check server logs for MongoDB query success
2. Go to MongoDB Atlas dashboard
3. Database → swaadsetu_db → users collection
4. Should show new user with your email
```

---

## Common Issues & Solutions

### Issue 1: "Configuration Not Found" Error

**Error Message:**
```
Firebase: Error (auth/configuration-not-found)
```

**Causes & Solutions:**
```
1. ❌ API Key is wrong
   ✅ Copy exact value from Firebase console

2. ❌ AuthDomain is wrong format
   ✅ Should be: project-name.firebaseapp.com

3. ❌ Google auth not enabled
   ✅ Go to Authentication → ensure Google is ON

4. ❌ localhost not in authorized domains
   ✅ Add localhost to authorized domains list

5. ❌ .env file not updated
   ✅ Update client/.env and restart React app
```

### Issue 2: Google Login Button Doesn't Work

**Causes & Solutions:**
```
1. ❌ Firebase SDK not loading
   ✅ Check Network tab (F12) - should see firebase imports

2. ❌ Auth disabled in Firebase
   ✅ Enable Google auth in Firebase console

3. ❌ Popup blocked by browser
   ✅ Check browser popup settings

4. ❌ React app not restarted after .env update
   ✅ Stop npm start and restart
```

### Issue 3: "Invalid API Key" Error

**Causes & Solutions:**
```
1. ❌ API Key copied incorrectly
   ✅ Copy from Firebase console again

2. ❌ Spaces or extra characters
   ✅ Remove any spaces or newlines

3. ❌ .env not being read
   ✅ Restart React app: npm start
```

### Issue 4: "CORS Error" When Logging In

**Error:**
```
Access to XMLHttpRequest from origin 'http://localhost:3000' 
has been blocked by CORS policy
```

**Solutions:**
```
1. ✅ Update server CORS settings
   Location: server/server.js
   Add: origin: 'http://localhost:3000'

2. ✅ Add localhost to authorized domains
   Firebase → Authentication → Settings

3. ✅ Restart both servers
```

### Issue 5: User Not Created in MongoDB

**Problem:**
```
Google login works but user not in MongoDB
```

**Solutions:**
```
1. ✅ Check server logs for errors
   Look for auth error messages

2. ✅ Verify backend API is running
   Test: curl http://localhost:5000/health

3. ✅ Check MongoDB connection
   Server should show: "MongoDB: connected"

4. ✅ Check response from /api/auth/login
   Open DevTools Network tab
   See what response you're getting
```

---

## Environment Variables Explained

```env
# Your unique Firebase API Key
REACT_APP_FIREBASE_API_KEY=AIzaSyC772Vrvs3NwtnJO7m4vGBJq8cyqTH3uvY

# Your Firebase project authentication domain
REACT_APP_FIREBASE_AUTH_DOMAIN=mahii-98600.firebaseapp.com

# Your real-time database URL
REACT_APP_FIREBASE_DATABASE_URL=https://mahii-98600-default-rtdb.asia-southeast1.firebasedatabase.app

# Your Firebase project ID (same as in authDomain)
REACT_APP_FIREBASE_PROJECT_ID=mahii-98600

# Your Firebase storage bucket
REACT_APP_FIREBASE_STORAGE_BUCKET=mahii-98600.firebasestorage.app

# Firebase messaging sender ID
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=468865102022

# Your Firebase app ID
REACT_APP_FIREBASE_APP_ID=1:468865102022:web:11c25cf9837e99242227c7

# Your backend API URL
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Security Notes

⚠️ **Important:**
```
1. Never commit .env file to Git
   ✅ Already in .gitignore

2. API Keys are exposed in client-side code
   ✅ This is expected with Firebase
   ✅ Use Firestore security rules for protection

3. Never share your .env file
   ✅ Keep it local only

4. For production deployment
   ✅ Use environment variable management
   ✅ Don't hardcode secrets
   ✅ Use Firebase security rules
```

---

## After Successful Setup

### Next Configurations:

1. **Setup Firestore (Optional but recommended)**
   ```
   Firebase → Firestore Database → Create Database
   Region: asia-southeast1
   Mode: Test mode (for development)
   ```

2. **Setup Security Rules**
   ```
   Firestore → Rules
   Configure access control for collections
   ```

3. **Enable Email Verification**
   ```
   Authentication → Email templates
   Customize welcome email
   ```

4. **Add User Profile Photo**
   ```
   Firebase → Storage
   Create bucket for profile images
   ```

---

## Verification Checklist

After completing setup, verify:

```
Firebase Console:
  ✅ Project created and visible
  ✅ Web app registered
  ✅ API Key visible in settings
  ✅ Google authentication enabled
  ✅ localhost in authorized domains

Application:
  ✅ .env file updated with all values
  ✅ No .env errors on save
  ✅ React app restarted (npm start)
  ✅ Backend server running (npm start in server)
  ✅ Both servers show no errors

Testing:
  ✅ http://localhost:3000/login/customer loads
  ✅ Google button visible and clickable
  ✅ Google login popup appears
  ✅ After login redirects to home
  ✅ No console errors (F12)
  ✅ User created in MongoDB

Optional but Good:
  ✅ Firestore database created
  ✅ Security rules configured
  ✅ Real-time features tested
```

---

## Support

If you still have issues:

1. Check browser console (F12) for specific errors
2. Check server logs for backend errors
3. Check Firebase console for configuration issues
4. Read the error message carefully - it usually tells you what's wrong
5. Common fixes: restart servers, clear browser cache, update .env

**Resources:**
- Firebase Docs: https://firebase.google.com/docs
- Authentication Guide: https://firebase.google.com/docs/auth/web/google-signin
- Troubleshooting: https://firebase.google.com/support/troubleshoot

---

## Next Actions

Once Firebase is working:

1. ✅ Test end-to-end authentication
2. ✅ Test real-time location updates
3. ✅ Test shop listing updates
4. ✅ Test order creation and updates
5. ✅ Test chat functionality (if real-time)

Good luck! 🚀
