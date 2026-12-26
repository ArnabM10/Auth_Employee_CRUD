const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./auth.model');
const asyncHandler = require('../middleware/asyncHandler').default;
const { validateRegister, validateLogin } = require('./auth.validators');

const COOKIE_NAME = 'token';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const SALT_ROUNDS = 12;

// Used to make "unknown email" logins take as long as "wrong password" logins (anti-timing attack)
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', SALT_ROUNDS);

/** Creates a signed JWT containing only the user id (subject). Expires in 1 day. */
const signToken = (userId) => jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '1d' });

/** Cookie flags: httpOnly (JS can't read it), secure in production (HTTPS only), sameSite lax (CSRF protection). */
const cookieBase = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
});

const sendAuth = (res, status, user) => {
    res.cookie(COOKIE_NAME, signToken(user._id), { ...cookieBase(), maxAge: ONE_DAY_MS });
    res.status(status).json({ message: 'Success', user });
};

/** POST /api/auth/register */
exports.register = asyncHandler(async (req, res) => {
    const { errors, value } = validateRegister(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

    // Duplicate check (case-insensitive username via collation)
    const [emailTaken, usernameTaken] = await Promise.all([
        User.findOne({ email: value.email }),
        User.findOne({ username: value.username }).collation({ locale: 'en', strength: 2 }),
    ]);
    if (emailTaken || usernameTaken) {
        const dup = {};
        if (emailTaken) dup.email = 'This email is already registered.';
        if (usernameTaken) dup.username = 'This username is already taken.';
        return res.status(409).json({ message: 'Email or username already exists', errors: dup });
    }

    const hash = await bcrypt.hash(value.password, SALT_ROUNDS); // never store the plain password
    const user = await User.create({ username: value.username, email: value.email, password: hash });
    sendAuth(res, 201, user); // log the user in right after registering
});

/** POST /api/auth/login */
exports.login = asyncHandler(async (req, res) => {
    const { errors, value } = validateLogin(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

    // password has select:false, so we must ask for it explicitly
    const user = await User.findOne({ email: value.email }).select('+password');
    const ok = await bcrypt.compare(value.password, user ? user.password : DUMMY_HASH);

    // Same message for "no such user" and "wrong password" so attackers can't discover which emails exist
    if (!user || !ok) return res.status(401).json({ message: 'Invalid email or password.' });

    sendAuth(res, 200, user);
});

/** POST /api/auth/logout: clears the cookie (public so it works even with an expired token) */
exports.logout = (req, res) => {
    res.clearCookie(COOKIE_NAME, cookieBase());
    res.json({ message: 'Logged out' });
};

/** GET /api/auth/me (protected): lets the frontend restore the session on page refresh */
exports.me = (req, res) => res.json({ user: req.user });