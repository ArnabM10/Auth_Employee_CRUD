const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, trim: true, minlength: 3, maxlength: 20 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        // select:false => password hash is NOT returned by queries unless explicitly requested
        password: { type: String, required: true, select: false },
    },
    { timestamps: true }
);

// Case-insensitive unique username ("Arnab" and "arnab" count as the same)
userSchema.index({ username: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

// Never leak the hash or __v when a user is sent as JSON
userSchema.set('toJSON', {
    transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
    },
});

module.exports = mongoose.model('User', userSchema);