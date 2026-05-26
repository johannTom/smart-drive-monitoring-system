// routes/profile.js
var express = require('express');
var router = express.Router();

var profileService = require('../services/profileService');

/**
 * GET /profile
 * Returns the driver's aggregated statistics:
 * - totalTrips
 * - totalDistanceMeters
 * - totalDurationSec
 * - averageSpeedKph
 * - averageScore
 */
router.get('/', function (req, res) {
    try {
        const profile = profileService.getProfile();
        res.json(profile);
    } catch (err) {
        console.error('Error getting profile:', err);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

module.exports = router;
