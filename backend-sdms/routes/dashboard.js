// Child Driving Dashboard Route
// Handles displaying driving statistics, trip summaries, and safety scores

const express = require('express');
const router = express.Router();

// Shared in-memory data with children.js
// Access the children array from global scope (set in children.js)
global.children = global.children || [
  { id: 1, name: 'Alice', age: 17, parentId: 1 },
  { id: 2, name: 'Bob', age: 18, parentId: 1 }
];

// Mock data for driving trips - in production, this would come from a database
global.drivingTrips = global.drivingTrips || [
  {
    id: 1,
    childId: 1,
    date: '2025-11-10',
    startTime: '08:30 AM',
    endTime: '09:15 AM',
    duration: '45 min',
    distance: '12.5 km',
    averageSpeed: '45 km/h',
    maxSpeed: '65 km/h',
    route: 'Home to School',
    safetyScore: 85,
    events: {
      hardBraking: 2,
      rapidAcceleration: 1,
      speeding: 0,
      phoneUsage: 0
    }
  },
  {
    id: 2,
    childId: 1,
    date: '2025-11-09',
    startTime: '03:30 PM',
    endTime: '04:00 PM',
    duration: '30 min',
    distance: '8.2 km',
    averageSpeed: '40 km/h',
    maxSpeed: '55 km/h',
    route: 'School to Home',
    safetyScore: 92,
    events: {
      hardBraking: 0,
      rapidAcceleration: 0,
      speeding: 0,
      phoneUsage: 0
    }
  },
  {
    id: 3,
    childId: 2,
    date: '2025-11-10',
    startTime: '02:00 PM',
    endTime: '02:45 PM',
    duration: '45 min',
    distance: '15.3 km',
    averageSpeed: '50 km/h',
    maxSpeed: '75 km/h',
    route: 'Home to Mall',
    safetyScore: 78,
    events: {
      hardBraking: 3,
      rapidAcceleration: 2,
      speeding: 1,
      phoneUsage: 0
    }
  }
];

// GET dashboard page for a specific child
router.get('/:childId', (req, res) => {
  const childId = parseInt(req.params.childId);
  
  // Get child info from shared children array
  const child = global.children.find(c => c.id === childId);
  
  if (!child) {
    return res.render('dashboard', {
      childId,
      childName: 'Unknown',
      trips: [],
      stats: null,
      message: 'Child not found'
    });
  }
  
  // Filter trips for the specific child
  const childTrips = global.drivingTrips.filter(trip => trip.childId === childId);
  
  if (childTrips.length === 0) {
    return res.render('dashboard', {
      childId,
      childName: child.name,
      trips: [],
      stats: null,
      message: 'No driving data available for this child'
    });
  }
  
  // Calculate statistics
  const totalTrips = childTrips.length;
  const totalDistance = childTrips.reduce((sum, trip) => sum + parseFloat(trip.distance), 0);
  const averageScore = Math.round(
    childTrips.reduce((sum, trip) => sum + trip.safetyScore, 0) / totalTrips
  );
  
  const totalEvents = childTrips.reduce((acc, trip) => ({
    hardBraking: acc.hardBraking + trip.events.hardBraking,
    rapidAcceleration: acc.rapidAcceleration + trip.events.rapidAcceleration,
    speeding: acc.speeding + trip.events.speeding,
    phoneUsage: acc.phoneUsage + trip.events.phoneUsage
  }), { hardBraking: 0, rapidAcceleration: 0, speeding: 0, phoneUsage: 0 });
  
  const stats = {
    totalTrips,
    totalDistance: totalDistance.toFixed(1),
    averageScore,
    totalEvents,
    scoreColor: averageScore >= 90 ? 'green' : averageScore >= 75 ? 'yellow' : 'red'
  };
  
  res.render('dashboard', {
    childId,
    childName: child.name,
    trips: childTrips,
    stats
  });
});

// GET API endpoint for trip data (for AJAX requests)
router.get('/api/:childId/trips', (req, res) => {
  const childId = parseInt(req.params.childId);
  const childTrips = global.drivingTrips.filter(trip => trip.childId === childId);
  res.json(childTrips);
});

// POST new trip data
router.post('/api/trips', (req, res) => {
  const { childId, date, startTime, endTime, duration, distance, 
          averageSpeed, maxSpeed, route, safetyScore, events } = req.body;
  
  if (!childId || !date || !safetyScore) {
    return res.status(400).json({ 
      message: 'childId, date, and safetyScore are required' 
    });
  }
  
  // Check if child exists
  const child = global.children.find(c => c.id === parseInt(childId));
  if (!child) {
    return res.status(404).json({ message: 'Child not found' });
  }
  
  const newTrip = {
    id: global.drivingTrips.length + 1,
    childId: parseInt(childId),
    date,
    startTime,
    endTime,
    duration,
    distance,
    averageSpeed,
    maxSpeed,
    route,
    safetyScore: parseInt(safetyScore),
    events: events || { hardBraking: 0, rapidAcceleration: 0, speeding: 0, phoneUsage: 0 }
  };
  
  global.drivingTrips.push(newTrip);
  res.status(201).json({ message: 'Trip added successfully', trip: newTrip });
});

module.exports = router;
