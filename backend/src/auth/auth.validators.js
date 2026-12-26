/** Input validation for auth endpoints. Returns { errors, value }. */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]+$/;

// Only accept real strings: blocks NoSQL-injection payloads like { "$gt": "" }
const str = (v) => (typeof v === 'string' ? v : '');

exports.validateRegister = (body) => {
    const b = body && typeof body === 'object' ? body : {};
    const username = str(b.username).trim();
    const email = str(b.email).trim().toLowerCase();
    const password = str(b.password);
    const errors = {};

    if (!USERNAME_RE.test(username) || username.length < 3 || username.length > 20) {
        errors.username = 'Username must be 3-20 characters: letters, numbers, underscore.';
    }
    if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
    if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        // bcrypt only uses the first 72 bytes, hence the max
        errors.password = 'Password must be 8-72 characters with at least one letter and one number.';
    }
    return { errors, value: { username, email, password } };
};

exports.validateLogin = (body) => {
    const b = body && typeof body === 'object' ? body : {};
    const email = str(b.email).trim().toLowerCase();
    const password = str(b.password);
    const errors = {};
    if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
    if (!password) errors.password = 'Password is required.';
    return { errors, value: { email, password } };
};