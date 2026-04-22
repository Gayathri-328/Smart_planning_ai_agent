const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback",
    proxy: true
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            // Check if user already exists
            let user = await User.findOne({ googleId: profile.id });

            if (user) {
                return done(null, user);
            }

            // If not, check if a user with the same email exists
            user = await User.findOne({ email: profile.emails[0].value });

            if (user) {
                // Update user with googleId
                user.googleId = profile.id;
                await user.save();
                return done(null, user);
            }

            // Create new user
            user = new User({
                fullName: profile.displayName,
                email: profile.emails[0].value,
                googleId: profile.id
            });

            await user.save();
            done(null, user);
        } catch (err) {
            console.error('Error in Google Strategy:', err);
            done(err, null);
        }
    }));

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});
