// app.js
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');

// Import routes
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const dashboardRouter = require('./routes/dashboard');
const childrenRouter = require('./routes/children');
const tripsRouter = require('./routes/trips');
const profileRouter = require('./routes/profile');

// Import Firebase (both client and admin SDK)
const { db, dbClient, dbAdmin, auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, setDoc, doc, collection, getDocs, admin } = require("./firebase.js");

const app = express();

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

// Middleware
app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/dashboard', dashboardRouter);
app.use('/children', childrenRouter);
app.use('/trips', tripsRouter);
app.use('/profile', profileRouter);

// Authentication routes
// Register new user
app.post('/register', async (req, res) => {
    const { name, email, password, role, licenseNumber, vehicleType, notificationPreference, childId } = req.body;

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const userData = {
            userId: user.uid,
            name: name || "",
            email: user.email,
            role: role || "driver",
            licenseNumber: licenseNumber || null,
            vehicleType: vehicleType || null,
            notificationPreference: notificationPreference || null,
            childId: childId || null,
            dateOfCreation: new Date()
        };

        // Save user data to Firestore (only if Admin SDK is available)
        // Admin SDK bypasses security rules, Client SDK requires proper rules setup
        if (dbAdmin) {
            try {
                await dbAdmin.collection('users').doc(user.uid).set(userData);
                console.log('User data saved to Firestore');
            } catch (firestoreError) {
                // Firestore save is optional - user is already created in Firebase Auth
                console.warn('Failed to save user data to Firestore:', firestoreError.message);
                // Continue anyway - user registration succeeded in Firebase Auth
            }
        }
        // If Admin SDK not available, skip Firestore write (no errors, user still registered in Auth)

        res.status(201).json({ message: "User registered successfully", uid: user.uid });
    } catch (error) {
        console.error("Error registering user:", error);
        res.status(500).json({ error: error.message });
    }
});

// User login
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    try {
        // Firebase sign-in
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Successful login response
        res.status(200).json({
            message: "Login successful",
            uid: user.uid,
            email: user.email
        });
    } catch (error) {
        console.error("Error logging in user:", error.code);
        if (error.code === "auth/invalid-credential" || error.code === "auth/user-not-found") {
            res.status(401).json({ error: "Invalid email or password." });
        } else {
            res.status(500).json({ error: "Internal server error." });
        }
    }
});

// Firebase Test Route (using client SDK)
app.get('/test', async (req, res) => {
    try {
        const querySnapshot = await getDocs(collection(db, "test"));
        const data = querySnapshot.docs.map(doc => doc.data());
        res.json(data);
    } catch (error) {
        console.error("Error fetching test data:", error);
        res.status(500).send("Error fetching data");
    }
});

// Firebase debug route (using admin SDK)
app.get('/api/ping-db', async (req, res) => {
    if (!dbAdmin) {
        return res.status(503).json({
            ok: false,
            error: 'Admin SDK not available. Add serviceAccountKey.json to enable this feature.',
        });
    }
    
    try {
        const ref = await dbAdmin.collection('debug').add({
            ts: admin.firestore.Timestamp.now(),
            note: 'ping from backend'
        });

        res.json({ ok: true, id: ref.id });
    } catch (err) {
        console.error('PING-DB ERROR:', err);
        res.status(500).json({
            ok: false,
            error: err.message || String(err),
        });
    }
});

// Catch 404 and forward to error handler
app.use(function (req, res, next) {
    next(createError(404));
});

// Error handler
app.use(function (err, req, res, next) {
    // Set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // Render the error page
    res.status(err.status || 500);
    res.render('error');
});

module.exports = app;
