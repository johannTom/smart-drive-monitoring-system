// services/profileService.js

// Simple in-memory driver profile for now.
// Later, you can replace this with a real database (Firestore, etc.)
let profile = {
    totalTrips: 0,
    totalDistanceMeters: 0,
    totalDurationSec: 0,
    totalScore: 0,          // sum of all valid scores
    scoredTripCount: 0      // how many trips had a non-null score
};

/**
 * Update the driver profile with a new trip.
 * trip = {
 *   distanceMeters,
 *   durationSec,
 *   score
 * }
 */
function updateProfileWithTrip(trip) {
    const distance = trip.distanceMeters || 0;
    const duration = trip.durationSec || 0;
    const score = trip.score;

    profile.totalTrips += 1;
    profile.totalDistanceMeters += distance;
    profile.totalDurationSec += duration;

    // Always include score in average calculation (scores are now always generated)
    if (score !== null && score !== undefined) {
        profile.totalScore += score;
        profile.scoredTripCount += 1;
    } else {
        // If somehow score is missing, use a default (shouldn't happen now)
        profile.totalScore += 100; // Default perfect score
        profile.scoredTripCount += 1;
    }
}

/**
 * Get a read-only view of the current profile with averages.
 */
function getProfile() {
    const avgScore =
        profile.scoredTripCount > 0
            ? profile.totalScore / profile.scoredTripCount
            : null;

    const avgSpeedKph =
        profile.totalDurationSec > 0
            ? (profile.totalDistanceMeters / profile.totalDurationSec) * 3.6
            : null;

    return {
        totalTrips: profile.totalTrips,
        totalDistanceMeters: profile.totalDistanceMeters,
        totalDurationSec: profile.totalDurationSec,
        averageSpeedKph: avgSpeedKph,
        averageScore: avgScore
    };
}

module.exports = {
    updateProfileWithTrip,
    getProfile
};
