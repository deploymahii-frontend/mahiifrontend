# Firebase Setup Guide for Mahii Application

## 📋 Prerequisites
- Google Account
- Access to https://console.firebase.google.com
- Project credentials to copy and paste

## Step 1: Create a Firebase Project

### 1.1 Go to Firebase Console
1. Open https://console.firebase.google.com
2. Click **"Create a project"** or **"Add project"** button

### 1.2 Project Name
1. Enter Project Name: **mahii-app** (or similar)
2. Click **Continue**

### 1.3 Enable Google Analytics
1. You can toggle Google Analytics **ON** or **OFF** (optional)
2. Click **Create project**
3. Wait for project to initialize (2-3 minutes)

---

## Step 2: Get Firebase Configuration

Once your project is created:

### 2.1 Access Project Settings
1. Click the **⚙️ Settings icon** (top-left, next to project name)
2. Select **"Project settings"**

### 2.2 Get Your Web App Config
1. Scroll down to **"Your apps"** section
2. Look for your **Web app** (should show `</>` icon)
3. If no web app exists:
   - Click **"Web"** icon (`</>`)
   - Enter App nickname: **mahii-web**
   - Check **"Also set up Firebase Hosting"** (optional)
   - Click **"Register app"**

### 2.3 Copy Configuration
In the **"Firebase SDK snippet"** section, copy the **config object** that looks like:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.region.firebasedatabase.app",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

📝 **Save this configuration somewhere safe** - you'll need it!

---

## Step 3: Enable Authentication

### 3.1 Go to Authentication Section
1. In Firebase Console, click **"Authentication"** (left sidebar)
2. Click **"Get started"** button

### 3.2 Enable Google Sign-In
1. Click on **"Sign-in method"** tab
2. Click **"Google"** from the list
3. Toggle the **Enable** switch to **ON**
4. Set **Project support email** (required)
5. Click **"Save"**

### 3.3 Add Authorized Domain
1. Still in Authentication section, click **"Settings"** tab
2. Scroll to **"Authorized domains"**
3. Click **"Add domain"**
4. Add these domains:
   - `localhost` (for local development)
   - `localhost:3000` (React dev server)
   - `127.0.0.1` (for local testing)
5. Click **"Add"**

---

## Step 4: Enable Firestore (Optional but Recommended)

### 4.1 Create Firestore Database
1. Click **"Firestore Database"** (left sidebar)
2. Click **"Create database"**
3. Choose region: **asia-southeast1** (nearest to India/Kolhapur)
4. Select security rules: **"Start in test mode"** (for development)
5. Click **"Create"**

### 4.2 Enable Realtime Database (Optional)
1. Click **"Realtime Database"** (left sidebar)
2. Click **"Create Database"**
3. Choose region: **asia-southeast1**
4. Start mode: **"Start in test mode"**
5. Click **"Enable"**

---

## Step 5: Update Your Application

Once you have your Firebase configuration, follow the sections below to update your code.

### Your Configuration Values:
Copy and save these values:

```
API Key: _____________________
Auth Domain: _____________________
Database URL: _____________________
Project ID: _____________________
Storage Bucket: _____________________
Messaging Sender ID: _____________________
App ID: _____________________
```

---

## Step 6: Verify Firebase Project

Before updating your app, verify in Firebase Console:

- ✅ **Authentication** → "Google" shows as **Enabled**
- ✅ **Project settings** → Web app config is visible
- ✅ **Authorized domains** includes `localhost`
- ✅ **Firestore Database** (if using) is created
- ✅ All configuration values are visible

---

## Troubleshooting

### Issue: "Configuration not found" error
**Solution:** 
- Verify API Key is correct in `.env` file
- Check that `authDomain` matches your project
- Ensure Google sign-in is enabled in Firebase Console

### Issue: Google login popup doesn't appear
**Solution:**
- Check browser console for errors (Press F12)
- Verify `localhost` is in Authorized domains
- Check that Firebase SDK is loading (Network tab)

### Issue: "Invalid API Key"
**Solution:**
- Regenerate API Key in Firebase Console
- Update `.env` file with new key
- Restart React dev server (`npm start`)

### Issue: Localhost origin error
**Solution:**
- Add `http://localhost:3000` to Authorized domains
- Add `http://localhost:5000` to backend CORS settings
- Restart development servers

---

## Configuration Files to Update

Once you have your Firebase config, update these files:

### 1. `client/.env`
```env
REACT_APP_FIREBASE_API_KEY=YOUR_API_KEY
REACT_APP_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
REACT_APP_FIREBASE_DATABASE_URL=YOUR_DATABASE_URL
REACT_APP_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
REACT_APP_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
REACT_APP_FIREBASE_APP_ID=YOUR_APP_ID
```

### 2. Backend Configuration (Optional)
If using Firebase Admin SDK on backend:

```javascript
// server/config/firebase-admin.js
const admin = require('firebase-admin');

const serviceAccount = {
  type: "service_account",
  project_id: "YOUR_PROJECT_ID",
  private_key_id: "YOUR_PRIVATE_KEY_ID",
  private_key: "YOUR_PRIVATE_KEY",
  client_email: "YOUR_SERVICE_ACCOUNT_EMAIL",
  client_id: "YOUR_CLIENT_ID",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "YOUR_CERT_URL"
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: "YOUR_PROJECT_ID"
});

module.exports = admin;
```

---

## Testing Firebase Integration

After setup, test these:

### 1. Test Google Login
```bash
# In browser console (F12)
1. Open http://localhost:3000/login/customer
2. Click "Google" button
3. Should open Google login popup
4. After login, should redirect to homepage
```

### 2. Test Real-time Features
```bash
# Check browser console for errors
1. Open http://localhost:3000 in two tabs
2. Make changes in one tab
3. Should see real-time updates in second tab
```

### 3. Check Server Logs
```bash
# Server should show successful auth requests
1. Open terminal where server is running
2. Login with Google
3. Should see successful authentication message
```

---

## Next Steps After Setup

1. **Test OAuth Flow**
   - Login with Google account
   - Verify user is created in MongoDB
   - Check authentication token is saved

2. **Test Real-time Updates**
   - Open app in multiple tabs
   - Make changes and verify sync

3. **Enable Email Verification**
   - In Firebase → Authentication → Email templates
   - Customize verification email

4. **Setup User Profiles**
   - Create default profile on first login
   - Store user data in MongoDB

5. **Enable Additional Providers** (Optional)
   - GitHub, Facebook, Twitter, etc.

---

## Security Best Practices

1. **Never commit API Keys**
   - Keep keys in `.env` files only
   - Add `.env` to `.gitignore`

2. **Use Environment Variables**
   - `REACT_APP_*` for client
   - Environment secrets for server

3. **Setup Firestore Security Rules**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid} {
         allow read, write: if request.auth.uid == uid;
       }
     }
   }
   ```

4. **Setup Realtime Database Rules**
   ```json
   {
     "rules": {
       ".read": "auth != null",
       ".write": "auth != null"
     }
   }
   ```

---

## Support Resources

- 📚 Firebase Docs: https://firebase.google.com/docs
- 🔐 Authentication: https://firebase.google.com/docs/auth
- 🗄️ Firestore: https://firebase.google.com/docs/firestore
- 🔄 Realtime DB: https://firebase.google.com/docs/database
- ❓ FAQ: https://firebase.google.com/support

---

## Checklist

After completing all steps, verify:

- [ ] Firebase project created at console.firebase.google.com
- [ ] Web app registered in Firebase
- [ ] Configuration copied and saved
- [ ] Google authentication enabled
- [ ] Localhost added to authorized domains
- [ ] Firestore database created (optional)
- [ ] `.env` file updated with new configuration
- [ ] React app restarted (`npm start`)
- [ ] Backend server restarted (`npm start` in server folder)
- [ ] Google login tested successfully
- [ ] User authentication working end-to-end

---

**Note:** This setup uses test mode for development. Before deploying to production, implement proper security rules and authentication flows.
