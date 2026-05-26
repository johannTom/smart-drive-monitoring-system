# Firestore Setup Guide - Store Data in Firebase

To store your data in Firestore, you need to set up the **Firebase Admin SDK** with a service account key. This bypasses security rules and allows your backend to write data.

## Option 1: Use Admin SDK (Recommended - Most Secure)

### Step 1: Get Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **smart-drive-monitoring-system**
3. Click the **gear icon** ⚙️ next to "Project Overview"
4. Select **"Project settings"**
5. Go to the **"Service accounts"** tab
6. Click **"Generate new private key"** button
7. A JSON file will download - this is your service account key

### Step 2: Add Service Account Key to Backend

1. Rename the downloaded file to: `serviceAccountKey.json`
2. Move it to: `backend-sdms/serviceAccountKey.json`
3. **IMPORTANT**: Make sure it's in `.gitignore` (already added)

### Step 3: Restart Backend

```bash
cd backend-sdms
npm start
```

You should see:
```
Firebase Admin SDK initialized successfully
```

### Step 4: Test It

Create a trip in your app - you should see:
```
Trip saved to Firestore with id [timestamp]
```

✅ **Done!** Your data will now be stored in Firestore.

---

## Option 2: Update Firestore Security Rules (Alternative)

If you prefer not to use Admin SDK, you can update Firestore security rules to allow writes.

### Step 1: Go to Firestore Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click **"Firestore Database"** in the left menu
4. Go to the **"Rules"** tab

### Step 2: Update Rules

Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all reads and writes (for development)
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Warning**: These rules allow anyone to read/write. Only use for development!

### Step 3: Publish Rules

Click **"Publish"** button

### Step 4: Update Code to Use Client SDK

I'll need to update the code to use Client SDK again if you choose this option.

---

## Which Option Should You Choose?

**Option 1 (Admin SDK)** - ✅ Recommended
- More secure (bypasses rules, server-side only)
- No security rules needed
- Better for production
- Service account key stays on server (never exposed to clients)

**Option 2 (Security Rules)** - ⚠️ Development Only
- Easier to set up (just update rules)
- Less secure (rules apply to all clients)
- Good for quick testing
- Not recommended for production

---

## Need Help?

If you choose Option 1, I can help you:
1. Verify the service account key is in the right place
2. Test that it's working
3. Check for any errors

Just let me know when you've downloaded the service account key!

