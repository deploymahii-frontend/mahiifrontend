# Firebase Configuration Files & Code Examples

## 1. Frontend Firebase Configuration

### File: `client/src/config/firebase.js`

This file is already set up correctly. It reads from environment variables:

```javascript
// Firebase configuration and utilities for Mahii App
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import {
  getDatabase,
  ref,
  set,
  push,
  onValue,
  off,
  update,
  remove,
  query,
  orderByChild,
  equalTo,
  limitToLast,
  onChildAdded,
  serverTimestamp
} from 'firebase/database';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your Firebase config (from Firebase Console)
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const database = getDatabase(app);
const auth = getAuth(app);
const firestore = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { app, database, auth, firestore, googleProvider, analytics };
```

✅ **Status:** This file is correctly configured.

---

## 2. Client Environment Variables

### File: `client/.env`

**Before (Current - BROKEN):**
```env
REACT_APP_FIREBASE_API_KEY=AIzaSyC772Vrvs3NwtnJO7m4vGBJq8cyqTH3uvY
REACT_APP_FIREBASE_AUTH_DOMAIN=mahii-98600.firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://mahii-98600-default-rtdb.asia-southeast1.firebasedatabase.app/
REACT_APP_FIREBASE_PROJECT_ID=mahii-98600
REACT_APP_FIREBASE_STORAGE_BUCKET=mahii-98600.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=468865102022
REACT_APP_FIREBASE_APP_ID=1:468865102022:web:11c25cf9837e99242227c7

REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

❌ **Issue:** Project `mahii-98600` doesn't exist (returns 404 from Firebase)

**After (FIXED - When You Create New Project):**
```env
REACT_APP_FIREBASE_API_KEY=[YOUR_NEW_API_KEY]
REACT_APP_FIREBASE_AUTH_DOMAIN=[NEW_PROJECT].firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://[NEW_PROJECT]-default-rtdb.asia-southeast1.firebasedatabase.app/
REACT_APP_FIREBASE_PROJECT_ID=[NEW_PROJECT]
REACT_APP_FIREBASE_STORAGE_BUCKET=[NEW_PROJECT].firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=[NEW_SENDER_ID]
REACT_APP_FIREBASE_APP_ID=[NEW_APP_ID]

REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
```

---

## 3. Authentication Context

### File: `client/src/contexts/AuthContext.jsx` (Google Login Function)

The Google login is already properly set up:

```javascript
const googleLogin = async (role = 'customer') => {
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    
    const result = await signInWithPopup(auth, provider);
    const firebaseUser = result.user;
    
    // Get ID token from Firebase
    const idToken = await firebaseUser.getIdToken();
    
    // Login with Firebase credentials
    return await login(firebaseUser.email, '', role, {
      firebaseUid: firebaseUser.uid,
      idToken: idToken,
      displayName: firebaseUser.displayName,
      photoUrl: firebaseUser.photoURL,
      isGoogleAuth: true
    });
  } catch (error) {
    console.error('Google login error:', error);
    toast.error(error.message || 'Google login failed');
    return { success: false, error: error.message };
  }
};
```

✅ **Status:** This is correctly implemented.

---

## 4. Backend Authentication Controller

### File: `server/controllers/authController.js` (Login Function)

The backend is updated to handle Firebase authentication:

```javascript
exports.login = async (req, res) => {
  try {
    const { email, password, role, firebaseUid, idToken, displayName, photoUrl, isGoogleAuth } = req.body;

    if (!email || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and role'
      });
    }

    // Handle Firebase Google authentication
    if (isGoogleAuth && firebaseUid) {
      let user = await User.findOne({ $or: [{ email: email.toLowerCase() }, { firebaseUid }] });

      if (!user) {
        // Create new user for Google authentication
        user = await User.create({
          name: displayName || email.split('@')[0],
          email: email.toLowerCase().trim(),
          firebaseUid: firebaseUid,
          role: role,
          isVerified: true,
          isApproved: true,
          photoUrl: photoUrl,
          authProvider: 'google'
        });
      } else {
        // Update existing user with Firebase info if not already set
        if (!user.firebaseUid) {
          user.firebaseUid = firebaseUid;
          user.photoUrl = photoUrl || user.photoUrl;
          user.authProvider = 'google';
          await user.save();
        }
      }

      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      return res.status(200).json({
        success: true,
        message: 'Google login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isApproved: user.isApproved,
          photoUrl: user.photoUrl,
          authProvider: user.authProvider
        }
      });
    }

    // Handle regular email/password authentication
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide password'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Access denied. This login is for ${role}s only.`
      });
    }

    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isApproved: user.isApproved
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
```

✅ **Status:** This is correctly updated to support Firebase.

---

## 5. User Model Schema

### File: `server/models/User.js`

The User model has been updated with Firebase fields:

```javascript
// Firebase authentication fields
firebaseUid: {
  type: String,
  unique: true,
  sparse: true, // Allows null values but ensures uniqueness when present
},
authProvider: {
  type: String,
  enum: ['local', 'google'],
  default: 'local',
},
photoUrl: {
  type: String,
  default: null,
},
```

✅ **Status:** This is correctly configured.

---

## 6. Complete Authentication Flow

### Overview

```
User Browser
    ↓
[1] User clicks "Google" button on login page
    ↓
Frontend (client/src/contexts/AuthContext.jsx)
    ↓
[2] Firebase.signInWithPopup()
    ↓
[3] Google OAuth confirmation
    ↓
[4] User logs in with Google
    ↓
Frontend receives:
    - firebaseUid
    - email
    - displayName
    - photoUrl
    - idToken
    ↓
[5] POST /api/auth/login with Firebase data
    ↓
Backend (server/controllers/authController.js)
    ↓
[6] Check if user exists in MongoDB
    ↓
    ├─ NEW USER: Create in MongoDB
    └─ EXISTING: Update with Firebase info
    ↓
[7] Generate JWT token
    ↓
[8] Return token + user data
    ↓
Frontend receives token
    ↓
[9] Save token to localStorage
    ↓
[10] Redirect to homepage
    ↓
✅ Authenticated!
```

---

## 7. Testing Firebase Configuration

### Quick Test Script

Create `test-firebase.js` in client folder:

```javascript
// test-firebase.js
// Quick test to verify Firebase is configured correctly

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
};

console.log('🔍 Firebase Configuration Test\n');
console.log('API Key:', firebaseConfig.apiKey ? '✅ Set' : '❌ Missing');
console.log('Auth Domain:', firebaseConfig.authDomain ? '✅ Set' : '❌ Missing');
console.log('Project ID:', firebaseConfig.projectId ? '✅ Set' : '❌ Missing');

if (firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId) {
  console.log('\n✅ All required Firebase variables are set!');
} else {
  console.log('\n❌ Some Firebase variables are missing!');
  console.log('\nUpdate client/.env with your Firebase credentials');
}
```

**Run test:**
```bash
cd client
node test-firebase.js
```

---

## 8. Verification Commands

### Verify .env File
```bash
# Show Firebase configuration
cat client/.env | grep FIREBASE

# Should output all 7 Firebase variables
```

### Verify Backend Startup
```bash
# Should see these messages:
# 🚀 Server running on port 5000
# 🗄️ Database: Configured
# 🔌 Socket.IO: Enabled
# ❤️ Health check: http://localhost:5000/health
```

### Verify Frontend Connection
```bash
# Open browser DevTools (F12)
# Network tab
# Should see successful requests to:
# - identitytoolkit.googleapis.com (Firebase Auth)
# - firestore.googleapis.com (if using Firestore)
```

---

## 9. Environment Variables Mapping

| Variable | Source | Where to Find |
|----------|--------|---------------|
| `REACT_APP_FIREBASE_API_KEY` | Firebase | Project Settings → Web app → apiKey |
| `REACT_APP_FIREBASE_AUTH_DOMAIN` | Firebase | Project Settings → Web app → authDomain |
| `REACT_APP_FIREBASE_DATABASE_URL` | Firebase | Project Settings → Web app → databaseURL |
| `REACT_APP_FIREBASE_PROJECT_ID` | Firebase | Project Settings → Web app → projectId |
| `REACT_APP_FIREBASE_STORAGE_BUCKET` | Firebase | Project Settings → Web app → storageBucket |
| `REACT_APP_FIREBASE_MESSAGING_SENDER_ID` | Firebase | Project Settings → Web app → messagingSenderId |
| `REACT_APP_FIREBASE_APP_ID` | Firebase | Project Settings → Web app → appId |

---

## 10. Server Environment Variables

### File: `server/.env`

Already configured for MongoDB and Auth:

```env
PORT=5000
MONGODB_URI=mongodb+srv://[user]:[pass]@swaadsetu-cluster.9ex5rfs.mongodb.net/swaadsetu_db
JWT_SECRET=your_jwt_secret_here
CLIENT_URL=http://localhost:3000
```

✅ **Status:** No Firebase credentials needed on backend (uses client-provided tokens)

---

## Troubleshooting Summary

| Problem | Solution |
|---------|----------|
| "Configuration not found" | Create new Firebase project, update .env |
| Google button doesn't work | Enable Google auth in Firebase, restart React |
| Can't login | Verify localStorage has token, check server logs |
| User not created | Check MongoDB connection, verify backend running |
| CORS error | Add localhost to authorized domains |
| Blank environment values | Copy from Firebase console to .env |

---

## Production Deployment Notes

When deploying to production:

```javascript
// 1. Update API URL
REACT_APP_API_URL=https://api.yourdomaincom/api

// 2. Update Firebase authorized domains
// Go to Firebase → Authentication → Settings
// Add: yourdomaim.com

// 3. Update CORS in server
origin: ['https://yourdomain.com', 'http://localhost:3000']

// 4. Enable production security rules
// Firebase → Firestore/Database → Rules
// Restrict access appropriately
```

---

## Summary

✅ **Current Status:**
- Frontend Firebase config: Correctly set up
- Backend auth controller: Updated for Firebase
- User model: Has Firebase fields
- Auth flow: Implemented end-to-end

❌ **What's Broken:**
- Firebase project `mahii-98600` doesn't exist
- Google authentication not working due to missing project

🔧 **What You Need To Do:**
1. Create new Firebase project
2. Update client/.env with new credentials
3. Enable Google auth in Firebase console
4. Add localhost to authorized domains
5. Restart development servers
6. Test Google login

✨ **After Setup:**
- Real-time authentication will work
- User will be created automatically
- Full end-to-end flow will function

---

For step-by-step instructions, see: `FIREBASE_SETUP_DETAILED.md`
