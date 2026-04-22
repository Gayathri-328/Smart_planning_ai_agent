const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        console.error('❌ No Authorization header provided');
        return res.status(401).json({ message: 'No token provided. Please login first.' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        console.error('❌ No Bearer token found');
        return res.status(401).json({ message: 'Invalid token format. Use Bearer <token>' });
    }

    try {
        // Debug log
        console.log('🔍 Verifying token with JWT_SECRET:', process.env.JWT_SECRET ? '✅ Loaded' : '❌ Missing');
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Contains userId
        console.log('✅ Token verified for user:', decoded.userId);
        next();
    } catch (err) {
        console.error('❌ Token verification error:', err.message);
        
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired. Please login again.' });
        }
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token. Please login again.' });
        }
        
        res.status(401).json({ message: 'Authentication failed: ' + err.message });
    }
};
