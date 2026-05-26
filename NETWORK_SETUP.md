# Network Setup Guide - Fixing "Network request failed"

## Problem
When scanning the QR code on your phone, you get "Network request failed" because the app is trying to connect to `localhost:3000`, which on your phone refers to the phone itself, not your computer.

## Solution

### Step 1: Find Your Computer's IP Address

**Windows:**
1. Open Command Prompt (cmd)
2. Run: `ipconfig`
3. Look for "IPv4 Address" under your active network adapter
4. It will look like: `192.168.1.100` or `10.0.0.93` (similar numbers)

**Example output:**
```
Wireless LAN adapter Wi-Fi:
   IPv4 Address. . . . . . . . . . . : 192.168.1.100
```

### Step 2: Update config.js

1. Open `sdms-app/config.js`
2. Replace `localhost` with your IP address:

```javascript
export const API_BASE_URL = "http://192.168.1.100:3000";  // Use YOUR IP here
```

### Step 3: Verify Backend is Running

Make sure your backend server is running:
```bash
cd backend-sdms
npm start
```

You should see: `Listening on port 3000` or similar.

### Step 4: Check Network Connection

- ✅ Phone and computer must be on the **SAME WiFi network**
- ✅ Backend server must be running
- ✅ Windows Firewall might block port 3000 (see troubleshooting below)

### Step 5: Restart Expo

After changing `config.js`:
1. Stop Expo (Ctrl+C)
2. Restart: `npx expo start`
3. Scan QR code again

## Troubleshooting

### Still getting "Network request failed"?

1. **Check if backend is accessible:**
   - On your phone's browser, try: `http://YOUR_IP:3000/test`
   - If this doesn't work, the backend isn't reachable

2. **Windows Firewall:**
   - Windows might be blocking port 3000
   - Go to: Windows Defender Firewall → Allow an app
   - Or temporarily disable firewall to test

3. **Check IP address:**
   - Make sure you're using the IP from the WiFi adapter, not Ethernet
   - If you have multiple network adapters, use the one that's active

4. **Try different IP:**
   - Some networks use `10.0.0.x` instead of `192.168.x.x`
   - Make sure you're using the correct one

5. **Test with browser:**
   - On your phone, open browser
   - Go to: `http://YOUR_IP:3000/test`
   - If this works, the network is fine - issue is with Expo/React Native

## Quick Test

1. Find your IP: `ipconfig` → look for IPv4 Address
2. Update `sdms-app/config.js` with your IP
3. Restart Expo: `npx expo start`
4. Scan QR code again
5. Should work! ✅

## Alternative: Use Expo Tunnel (Slower but Works Everywhere)

If network issues persist, you can use Expo's tunnel:
```bash
npx expo start --tunnel
```

This is slower but works even if devices aren't on the same network.

