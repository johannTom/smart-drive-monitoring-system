// services/tripStore.js

// Simple in-memory store for trips.
// Later you can replace this with Firestore reads if you want.

let trips = [];

/**
 * Add a new trip to the store.
 */
function addTrip(trip) {
    trips.push(trip);
}

/**
 * Get all trips.
 */
function getTrips() {
    return trips;
}

/**
 * Clear all trips (not used right now, but handy for tests).
 */
function clearTrips() {
    trips = [];
}

/**
 * Get the next sequential trip ID (001, 002, 003, etc.)
 * Checks both in-memory trips and optionally Firestore
 */
function getNextTripId(existingTripsFromFirestore = []) {
    // Combine in-memory trips with Firestore trips
    const allTrips = [...trips, ...existingTripsFromFirestore];
    
    if (allTrips.length === 0) {
        return '001'; // Start from 001
    }
    
    // Find the highest numeric ID
    let maxId = 0;
    for (const trip of allTrips) {
        // Try to parse the ID as a number
        const numericId = parseInt(trip.id, 10);
        if (!isNaN(numericId) && numericId > maxId) {
            maxId = numericId;
        }
    }
    
    // Increment and format with leading zeros (3 digits)
    const nextId = maxId + 1;
    return String(nextId).padStart(3, '0'); // "001", "002", "003", etc.
}

module.exports = {
    addTrip,
    getTrips,
    clearTrips,
    getNextTripId
};
