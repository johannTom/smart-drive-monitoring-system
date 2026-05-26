# Smart Drive Monitoring System

Smart Drive Monitoring System is a team-built mobile and backend project for tracking trips, managing child driver profiles, and surfacing driving analytics for parents or guardians.

## Highlights

- React Native mobile app built with Expo Router
- Express backend for profile, trip, dashboard, and child-management routes
- Firebase Authentication and Firestore integration
- Driver score workflow with trip history and dashboard views
- Separate mobile and backend codebases in one repo

## Tech Stack

- React Native
- Expo Router
- JavaScript / TypeScript
- Node.js
- Express
- Firebase Authentication
- Firestore

## Repo Structure

- `sdms-app/` mobile client
- `backend-sdms/` Express backend

## Running Locally

### Backend

```bash
cd backend-sdms
npm install
npm start
```

### Mobile App

```bash
cd sdms-app
npm install
npm start
```

Before running the mobile app on a device, update `sdms-app/config.js` to point at your local backend URL.

## Notes

- Firebase client configuration is included for development reference.
- Do not commit a `serviceAccountKey.json` file; the backend only enables Admin SDK features if that file is present locally.
- This repo reflects the final academic delivery snapshot and is being curated here as a portfolio showcase.
