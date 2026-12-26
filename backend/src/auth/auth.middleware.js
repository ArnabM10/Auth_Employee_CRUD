const jwt = require('jsonwebtoken');
const User = require('./auth.model');
const asyncHandler = require('../middleware/asyncHandler').default;

/**
 * protect: use on any route that needs a logged-in user.
 * Token sources (in order): "Authorization: Bearer <token>" header (handy for Postman),
 * otherwise the HttpOnly "token" cookie (used by the React app).
 * Responds 401 for missing/invalid/expired tokens or a deleted user.
 */
module.exports = asyncHandler(async (req, res, next) => {
    let token;
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) token = header.slice(7);
    else if (req.cookies && req.cookies.token) token = req.cookies.token;

    if (!token) return res.status(401).json({ message: 'Not authenticated. Please log in.' });

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token.';
        return res.status(401).json({ message });
    }

    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: 'User no longer exists.' });

    req.user = user; // available to the next handlers
    next();
});