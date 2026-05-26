// config.js
// Backend URL for SDMS
// 
// IMPORTANT: When scanning QR code on a physical device, you MUST use your computer's IP address!
// 
// To find your IP address:
//   Windows: Open Command Prompt and run: ipconfig
//   Look for "IPv4 Address" under your active network adapter (usually starts with 192.168.x.x or 10.0.x.x)
//
// For different environments:
//   - iOS Simulator: http://localhost:3000
//   - Android Emulator: http://10.0.2.2:3000
//   - Physical Device (QR code): http://YOUR_COMPUTER_IP:3000 (e.g., http://192.168.1.100:3000)
//
// Make sure:
//   1. Backend is running (npm start in backend-sdms)
//   2. Phone and computer are on the SAME WiFi network
//   3. Windows Firewall allows connections on port 3000

// TODO: Replace with your computer's IP address when testing on physical device
// Find it by running: ipconfig in Command Prompt
export const API_BASE_URL = "http://localhost:3000";  // Change to your emulator or device-accessible backend URL
