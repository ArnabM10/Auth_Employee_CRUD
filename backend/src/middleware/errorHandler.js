/** Central error handler: always responds with JSON { message, errors? }. */
// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
    // Mongoose schema validation failed
    if (err.name === 'ValidationError') {
        const errors = {};
        Object.values(err.errors).forEach((e) => (errors[e.path] = e.message));
        return res.status(400).json({ message: 'Validation failed', errors });
    }
    // Invalid ObjectId format etc.
    if (err.name === 'CastError') {
        return res.status(400).json({ message: `Invalid value for ${err.path}` });
    }
    // Unique index violation (race condition safety net for register)
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || 'field';
        return res.status(409).json({ message: `${field} already exists`, errors: { [field]: `This ${field} is already taken.` } });
    }
    // Malformed JSON in request body
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Malformed JSON body' });
    }

    console.error(err); // log details server-side only
    res.status(500).json({ message: 'Internal server error' });
};