const mongoose = require('mongoose');
const Employee = require('./employee.model');
const asyncHandler = require('../middleware/asyncHandler').default;
const { validateEmployee } = require('./employee.validators');

// Only these fields may be used for sorting (prevents sorting by arbitrary/unsafe keys)
const SORTABLE = ['name', 'department', 'role', 'salary', 'joinDate', 'createdAt'];

// Escape user text so it is treated literally inside a regex (prevents regex injection)
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const checkId = (id, res) => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400).json({ message: 'Invalid employee id' });
        return false;
    }
    return true;
};

/** GET /api/employees?search=&sortBy=&order=asc|desc */
exports.list = asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const sortBy = SORTABLE.includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;

    const filter = { createdBy: req.user._id };
    if (search) {
        const rx = new RegExp(escapeRegex(search), 'i'); // case-insensitive "contains"
        filter.$or = [{ name: rx }, { department: rx }, { role: rx }];
    }

    const employees = await Employee.find(filter)
        .collation({ locale: 'en', strength: 2 }) // case-insensitive alphabetical sort
        .sort({ [sortBy]: order, _id: 1 }); // _id makes order stable for equal values

    res.json({ count: employees.length, employees });
});

/** POST /api/employees */
exports.create = asyncHandler(async (req, res) => {
    const { errors, value } = validateEmployee(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });
    const employee = await Employee.create({ ...value, createdBy: req.user._id });
    res.status(201).json({ employee });
});

/** PUT /api/employees/:id */
exports.update = asyncHandler(async (req, res) => {
    if (!checkId(req.params.id, res)) return;
    const { errors, value } = validateEmployee(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Validation failed', errors });

    const employee = await Employee.findOneAndUpdate({ _id: req.params.id, createdBy: req.user._id }, value, { new: true, runValidators: true });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ employee });
});

/** DELETE /api/employees/:id */
exports.remove = asyncHandler(async (req, res) => {
    if (!checkId(req.params.id, res)) return;
    const employee = await Employee.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted', id: req.params.id });
});