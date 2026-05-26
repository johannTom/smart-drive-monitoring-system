# Smart Drive Monitoring System

Smart Drive Monitoring System is a team-based mobile and backend application built to support driver monitoring, trip history, child profile management, and parent-facing dashboard workflows. The project combines a React Native mobile client with an Express backend and Firebase services.

This repository is presented as a portfolio-ready snapshot of the final academic project, with the code organized so a recruiter or developer can understand the architecture quickly.

## What The Project Does

- lets users register and log in with Firebase Authentication
- stores user and trip data with Firestore
- supports parent and driver style workflows
- records and retrieves trip information
- provides profile, dashboard, and child-management endpoints
- separates the mobile client from the backend API for cleaner development

## Tech Stack

- React Native
- Expo Router
- TypeScript
- JavaScript
- Node.js
- Express
- Firebase Authentication
- Firestore

## Repository Structure

```text
smart-drive-monitoring-system/
|-- backend-sdms/   Express backend, Firebase integration, routes, services
|-- sdms-app/       Expo / React Native mobile application
|-- README.md
```

## Main Application Areas

### Mobile App

The mobile app lives in `sdms-app/` and includes:

- tab-based navigation with Expo Router
- dashboard screens
- trip views
- child management screens
- shared UI components and theme helpers

### Backend

The backend lives in `backend-sdms/` and includes:

- authentication routes
- trip routes
- child-management routes
- profile routes
- dashboard routes
- Firebase client and optional admin SDK integration

## Backend Route Overview

From `backend-sdms/app.js`, the main route groups are:

- `POST /register`
- `POST /login`
- `GET /test`
- `GET /api/ping-db`
- `/dashboard`
- `/children`
- `/trips`
- `/profile`
- `/users`

These are split into route files inside `backend-sdms/routes/`.

## Prerequisites

Install these before running the project:

- Node.js 18+ recommended
- npm
- Expo Go app on a phone, or an Android/iOS simulator
- a Firebase project if you want to fully run auth and data features

## Setup Instructions

### 1. Clone The Repository

```bash
git clone https://github.com/johannTom/smart-drive-monitoring-system.git
cd smart-drive-monitoring-system
```

### 2. Install Backend Dependencies

```bash
cd backend-sdms
npm install
```

### 3. Install Mobile Dependencies

Open a second terminal:

```bash
cd sdms-app
npm install
```

## Firebase Configuration

The backend already contains a Firebase client configuration in `backend-sdms/firebase.js`, and the mobile client talks to the backend instead of talking directly to Firebase for most workflows.

Important notes:

- `backend-sdms/firebase.js` includes Firebase client setup for authentication
- the backend optionally supports Firebase Admin SDK features
- Admin SDK features only activate when `serviceAccountKey.json` exists locally

Do **not** commit a real `serviceAccountKey.json` file to GitHub.

If you want to enable admin-backed Firestore writes locally:

1. create or download a Firebase service account key from your Firebase console
2. save it as:

```text
backend-sdms/serviceAccountKey.json
```

3. restart the backend

If that file is missing, the backend still runs, but admin-only features are skipped gracefully.

## Configuring The Mobile App Base URL

The mobile client reads its backend URL from:

```text
sdms-app/config.js
```

Current default:

```js
export const API_BASE_URL = "http://localhost:3000";
```

Update this depending on how you run the app:

- iOS simulator: `http://localhost:3000`
- Android emulator: usually `http://10.0.2.2:3000`
- physical device: `http://YOUR_COMPUTER_IP:3000`

If using a physical device:

1. connect the phone and computer to the same Wi-Fi
2. find your local IP with `ipconfig`
3. replace the base URL in `sdms-app/config.js`

## Running The Backend

From `backend-sdms/`:

```bash
npm start
```

The backend uses the Express `bin/www` startup script and listens on port `3000` unless changed in the environment.

## Running The Mobile App

From `sdms-app/`:

```bash
npm start
```

Useful script commands:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

## Typical Local Development Workflow

1. start the backend from `backend-sdms`
2. confirm the backend responds on port `3000`
3. update `sdms-app/config.js` if needed
4. start the Expo app from `sdms-app`
5. open the app in Expo Go, emulator, or simulator

## Key Files To Review

If you are reviewing the project quickly, start here:

- `backend-sdms/app.js`
- `backend-sdms/firebase.js`
- `backend-sdms/routes/trips.js`
- `backend-sdms/routes/dashboard.js`
- `backend-sdms/services/scoreCalculator.js`
- `sdms-app/api.js`
- `sdms-app/config.js`
- `sdms-app/app/(tabs)/dashboard.tsx`
- `sdms-app/app/(tabs)/children.tsx`

## Known Notes

- this is a final project snapshot, not a production deployment
- Firebase configuration is included for development context
- some docs in the repo describe setup and Firestore fixes from the project phase
- the repository is best read as a full-stack academic product build rather than a polished production release

## Why This Project Matters In My Portfolio

This is one of the strongest examples of my ability to work across:

- mobile development
- backend APIs
- authentication
- cloud-connected data
- team-based project delivery
- user-facing dashboard and workflow design
