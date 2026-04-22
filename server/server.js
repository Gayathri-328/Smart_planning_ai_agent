const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '.env') });

const session = require('express-session');
const passport = require('passport');
require('./config/passport');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'smart_planner_secret',
    resave: false,
    saveUninitialized: false
}));

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// MongoDB Connection
console.log('Attempting to connect to MongoDB...');
console.log('URI from .env:', process.env.MONGODB_URI ? 'Successfully loaded' : 'NOT FOUND ❌');

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB ✅'))
    .catch(err => {
        console.error('MongoDB connection error ❌:');
        console.error(err.message);
    });

// Routes
const authRoutes = require('./routes/auth');
const planRoutes = require('./routes/plans');
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);

app.get('/', (req, res) => {
    res.send('SmartPlan AI Server is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} 🚀`);
});
