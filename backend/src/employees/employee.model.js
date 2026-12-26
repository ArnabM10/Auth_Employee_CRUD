const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
    {
        name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 80 },
        department: { type: String, required: [true, 'Department is required'], trim: true, minlength: 2, maxlength: 60 },
        role: { type: String, required: [true, 'Role is required'], trim: true, minlength: 2, maxlength: 60 },
        salary: { type: Number, required: [true, 'Salary is required'], min: [0, 'Salary cannot be negative'] },
        joinDate: { type: Date, required: [true, 'Join date is required'] },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    },
    { timestamps: true } // adds createdAt and updatedAt
);

// Speeds up sorting/searching on common fields
employeeSchema.index({ name: 1 });
employeeSchema.index({ department: 1 });

employeeSchema.set('toJSON', {
    transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    },
});

module.exports = mongoose.model('Employee', employeeSchema);