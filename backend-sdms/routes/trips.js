// routes/trips.js
var express = require('express');
var router = express.Router();

var scoreCalculator = require('../services/scoreCalculator');
var profileService = require('../services/profileService');
var tripStore = require('../services/tripStore');

// Import Firestore helpers from firebase.js
// Use client SDK for simple operations, admin SDK for advanced operations
var { db, dbClient, dbAdmin, doc, setDoc, FieldValue } = require('../firebase');

/**
 * POST /trips
 * Creates a trip, calculates a safety score, updates profile,
 * stores in memory AND sends a copy to Firestore.
 *
 * Example JSON body:
 * {
 *   "distanceMeters": 5000,
 *   "durationSec": 900,
 *   "avgSpeedKph": 40,
 *   "maxSpeedKph": 110,
 *   "events": {
 *     "harshAccel": 2,
 *     "harshBrake": 1,
 *     "harshCorner": 0,
 *     "overspeedSec": 30
 *   },
 *   "startLocation": { "lat": 43.1, "lng": -80.2 },
 *   "endLocation":   { "lat": 43.2, "lng": -80.3 }
 * }
 */
router.post('/', async function (req, res) {
    try {
        const {
            distanceMeters,
            durationSec,
            avgSpeedKph,
            maxSpeedKph,
            events,
            startLocation,
            endLocation
        } = req.body;

        // Basic validation
        if (distanceMeters == null || durationSec == null) {
            return res.status(400).json({
                error: 'distanceMeters and durationSec are required'
            });
        }

        // Default events if not provided
        const safeEvents = events || {
            harshAccel: 0,
            harshBrake: 0,
            harshCorner: 0,
            overspeedSec: 0
        };

        // Compute score using Epic 3 logic
        const score = scoreCalculator.computeScore(
            {
                distanceMeters,
                durationSec,
                avgSpeedKph: avgSpeedKph || 0,
                maxSpeedKph: maxSpeedKph || 0
            },
            safeEvents
        );

        // Get existing trips from Firestore to ensure sequential IDs
        let existingFirestoreTrips = [];
        if (dbAdmin) {
            try {
                const snapshot = await dbAdmin.collection('trips').get();
                existingFirestoreTrips = snapshot.docs.map(doc => doc.data());
            } catch (err) {
                // If Firestore read fails, just use in-memory trips
                console.warn('Could not read trips from Firestore for ID generation:', err.message);
            }
        }

        // Generate sequential ID starting from 001
        const tripId = tripStore.getNextTripId(existingFirestoreTrips);

        const trip = {
            id: tripId,
            distanceMeters,
            durationSec,
            avgSpeedKph: avgSpeedKph || 0,
            maxSpeedKph: maxSpeedKph || 0,
            events: safeEvents,
            score: score,
            startLocation: startLocation || null,
            endLocation: endLocation || null,
            createdAt: new Date().toISOString()
        };

        // Store trip in memory
        tripStore.addTrip(trip);

        // Update driver profile with this trip
        profileService.updateProfileWithTrip(trip);

        // Save a copy of the trip in Firestore (only if Admin SDK is available)
        // Admin SDK bypasses security rules, Client SDK requires proper rules setup
        if (dbAdmin) {
            try {
                await dbAdmin.collection('trips').doc(tripId).set(trip);
                console.log('Trip saved to Firestore with id', tripId);
            } catch (err) {
                // Silently fail - Firestore is optional, trips are stored in memory
                console.warn('Failed to save trip to Firestore:', err.message);
            }
        }
        // If Admin SDK not available, skip Firestore write (no errors, trips still work in memory)

        return res.status(201).json(trip);
    } catch (err) {
        console.error('Error creating trip:', err);
        return res.status(500).json({ error: 'Failed to create trip' });
    }
});

/**
 * GET /trips
 * Returns all trips currently in memory.
 * If driverId query param is provided, returns trips from Firestore for that driver.
 * Otherwise, returns all trips from in-memory store.
 */
router.get('/', async function (req, res) {
    try {
        const { driverId } = req.query;

        // If driverId is provided, try to fetch from Firestore (admin SDK)
        if (driverId && dbAdmin) {
            try {
                const snap = await dbAdmin.collection('trips').where('driverId', '==', driverId).get();
                const trips = [];
                snap.forEach((doc) => {
                    trips.push({ id: doc.id, ...doc.data() });
                });
                return res.json(trips);
            } catch (err) {
                console.error('Error fetching trips from Firestore:', err);
                // Fall through to in-memory store
            }
        }

        // Default: return trips from in-memory store
        const trips = tripStore.getTrips();
        res.json(trips);
    } catch (err) {
        console.error('Error getting trips:', err);
        res.status(500).json({ error: 'Failed to get trips' });
    }
});

/**
 * POST /trips/start
 * Starts a new trip tracking session (for real-time tracking)
 */
router.post('/start', async (req, res) => {
    try {
        const { driverId } = req.body;
        if (!driverId) {
            return res.status(400).json({ error: 'driverId is required' });
        }

        if (!dbAdmin) {
            return res.status(503).json({ error: 'Admin SDK not available. Add serviceAccountKey.json to enable this feature.' });
        }

        const tripRef = dbAdmin.collection('trips').doc();
        const tripId = tripRef.id;

        await tripRef.set({
            driverId,
            startTime: FieldValue.serverTimestamp(),
            endTime: null,
            status: 'ongoing',
            distanceKm: null,
            startAddress: null,
            endAddress: null,
        });

        res.status(201).json({ tripId });
    } catch (err) {
        console.error('startTrip error:', err);
        res.status(500).json({ error: 'Failed to start trip' });
    }
});

/**
 * POST /trips/:tripId/data
 * Adds a data point to an ongoing trip
 */
router.post('/:tripId/data', async (req, res) => {
    try {
        const { tripId } = req.params;
        const { lat, lon, speed, acceleration } = req.body;

        if (lat == null || lon == null) {
            return res.status(400).json({ error: 'lat and lon are required' });
        }

        if (!dbAdmin) {
            return res.status(503).json({ error: 'Admin SDK not available. Add serviceAccountKey.json to enable this feature.' });
        }

        const tripRef = dbAdmin.collection('trips').doc(tripId);
        const tripSnap = await tripRef.get();
        if (!tripSnap.exists) {
            return res.status(404).json({ error: 'Trip not found' });
        }

        await tripRef.collection('data').add({
            lat,
            lon,
            speed: speed ?? null,
            acceleration: acceleration ?? null,
            timestamp: FieldValue.serverTimestamp(),
        });

        res.status(201).json({ success: true });
    } catch (err) {
        console.error('addTripDataPoint error:', err);
        res.status(500).json({ error: 'Failed to add trip data point' });
    }
});

/**
 * POST /trips/:tripId/stop
 * Stops an ongoing trip
 */
router.post('/:tripId/stop', async (req, res) => {
    try {
        const { tripId } = req.params;

        if (!dbAdmin) {
            return res.status(503).json({ error: 'Admin SDK not available. Add serviceAccountKey.json to enable this feature.' });
        }

        const tripRef = dbAdmin.collection('trips').doc(tripId);
        const tripSnap = await tripRef.get();
        if (!tripSnap.exists) {
            return res.status(404).json({ error: 'Trip not found' });
        }

        await tripRef.update({
            endTime: FieldValue.serverTimestamp(),
            status: 'completed',
        });

        res.json({ success: true });
    } catch (err) {
        console.error('stopTrip error:', err);
        res.status(500).json({ error: 'Failed to stop trip' });
    }
});

/**
 * GET /trips/:tripId
 * Gets detailed trip information including data points
 */
router.get('/:tripId', async (req, res) => {
    try {
        const { tripId } = req.params;

        if (!dbAdmin) {
            return res.status(503).json({ error: 'Admin SDK not available. Add serviceAccountKey.json to enable this feature.' });
        }

        const tripRef = dbAdmin.collection('trips').doc(tripId);
        const tripSnap = await tripRef.get();
        if (!tripSnap.exists) {
            return res.status(404).json({ error: 'Trip not found' });
        }

        const trip = { id: tripSnap.id, ...tripSnap.data() };

        const dataSnap = await tripRef
            .collection('data')
            .orderBy('timestamp', 'asc')
            .get();

        const points = [];
        dataSnap.forEach((doc) => points.push(doc.data()));

        res.json({ trip, points });
    } catch (err) {
        console.error('getTripDetails error:', err);
        res.status(500).json({ error: 'Failed to load trip details' });
    }
});

module.exports = router;
