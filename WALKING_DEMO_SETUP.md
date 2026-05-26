# Walking Demo Setup ✅

The app has been adjusted for walking demonstrations instead of driving!

## What Changed

### 1. **Scoring Mechanism** (`backend-sdms/services/scoreCalculator.js`)
   - ✅ Minimum trip distance: **50m** (was 500m) - perfect for walking
   - ✅ Minimum trip duration: **30 seconds** (was 60s) - shorter walks work
   - ✅ Speed thresholds adjusted for walking:
     - Safe walking speed: up to **8 km/h**
     - Running penalty starts at **10 km/h**
     - Max penalty at **15+ km/h** (sprinting)

### 2. **Data Generation** (`sdms-app/app/(tabs)/index.tsx`)
   - ✅ Walking speed simulation: **1.4 m/s average** (5 km/h)
   - ✅ Realistic variation: 0.8-2.0 m/s (3-7 km/h range)
   - ✅ Random events for demo:
     - Sudden starts (harsh acceleration): 20% chance
     - Sudden stops (harsh braking): 15% chance
     - Sharp turns: 10% chance
     - Running too fast: detected if speed > 8 km/h

### 3. **UI Updates**
   - ✅ "Driver Dashboard" → **"Activity Dashboard"**
   - ✅ "Start Trip" → **"Start Activity"**
   - ✅ "Stop Trip" → **"Stop Activity"**
   - ✅ "Recent Trips" → **"Recent Activities"**
   - ✅ "km Driven" → **"km Traveled"**

## How It Works Now

### Walking Speed Simulation:
- **Average speed**: ~5 km/h (normal walking pace)
- **Distance calculation**: Based on realistic walking speed
- **Speed range**: 3-7 km/h (walking), up to 10+ km/h (running)

### Scoring for Walking:
- **Short walks** (30+ seconds, 50+ meters) are scored
- **Penalties**:
  - Sudden stops: -2.5 points each
  - Sudden starts: -1.5 points each
  - Sharp turns: -1.5 points each
  - Running too fast: -0.2 points per second over 10 km/h

### Demo Tips:
1. **Start Activity** - Begin walking
2. **Walk normally** - App tracks distance and speed
3. **Try variations**:
   - Walk slowly → Good score
   - Walk normally → Good score
   - Run/jog → Lower score (overspeed penalty)
   - Stop suddenly → Lower score (harsh brake)
   - Start quickly → Lower score (harsh accel)
4. **Stop Activity** - See your score!

## Example Scores

- **Perfect walk** (smooth, steady pace): **95-100**
- **Normal walk** (some variation): **85-95**
- **Walking with stops/starts**: **75-85**
- **Running/jogging**: **60-75**
- **Erratic movement**: **50-70**

## Perfect for School Demo! 🎓

- ✅ Works with short walks (30+ seconds)
- ✅ Realistic walking speeds (3-7 km/h)
- ✅ Shows scoring variations
- ✅ Professional UI
- ✅ Easy to demonstrate

Just walk around the classroom/hallway and the app will track it!

