// services/scoreCalculator.js

/**
 * Compute a safety score for a trip (optimized for walking/demo).
 * Always generates a score regardless of trip length.
 *
 * summary = {
 *   distanceMeters: number,
 *   durationSec: number,
 *   avgSpeedKph?: number,
 *   maxSpeedKph?: number
 * }
 *
 * events = {
 *   harshAccel: number,    // Sudden speed increases (walking)
 *   harshBrake: number,    // Sudden stops (walking)
 *   harshCorner: number,   // Sharp turns (walking)
 *   overspeedSec: number   // Running too fast (walking)
 * }
 *
 * Returns: number between 0 and 100 (always returns a score).
 */
function computeScore(summary, events) {
    const distance = summary.distanceMeters || 0;
    const duration = summary.durationSec || 0;
    const maxSpeedKph = summary.maxSpeedKph || 0;

    // Always generate a score, even for very short trips
    // For very short trips, we'll use a base score that accounts for limited data
    const harshAccel = events.harshAccel || 0;
    const harshBrake = events.harshBrake || 0;
    const harshCorner = events.harshCorner || 0;
    const overspeedSec = events.overspeedSec || 0;

    // Start from 100 and subtract penalties
    let base = 100;

    // Penalty weights adjusted for walking:
    const P_brake = Math.min(25, 2.5 * harshBrake);      // up to -25 (sudden stops)
    const P_accel = Math.min(15, 1.5 * harshAccel);      // up to -15 (sudden starts)
    const P_corner = Math.min(15, 1.5 * harshCorner);     // up to -15 (sharp turns)
    const P_overspeed = Math.min(25, overspeedSec / 5);     // up to -25 (running too fast, adjusted for walking)
    
    // Speed penalty adjusted for walking: max safe walking speed ~8 km/h
    // Penalty starts at 10 km/h (running), max penalty at 15+ km/h
    const P_speedingM = Math.min(10, Math.max(0, (maxSpeedKph - 10)) / 0.5); // up to -10

    const totalPenalty = P_brake + P_accel + P_corner + P_overspeed + P_speedingM;

    let score = base - totalPenalty;
    
    // For very short trips, apply a small penalty for limited data
    // This ensures even very short trips get a score, but slightly lower
    if (distance < 50 || duration < 30) {
        score = score * 0.95; // 5% reduction for very short trips
    }

    if (score < 0) score = 0;
    if (score > 100) score = 100;

    return Math.round(score * 10) / 10; // Round to 1 decimal place
}

module.exports = {
    computeScore
};
