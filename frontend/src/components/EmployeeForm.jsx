import { useState } from 'react';
import FormField from './FormField.jsx';
import SelectOrCustom from './SelectOrCustom.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import { ApiError } from '../services/api.js';
import { DEPARTMENTS, DEPARTMENT_NAMES, ALL_ROLES } from '../data/departments.js';

/** Client-side validation */
function validate(v) {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';
    if (v.department.trim().length < 2) e.department = 'Choose or enter a department.';
    if (v.role.trim().length < 2) e.role = 'Choose or enter a role.';
    if (v.salary === '' || Number.isNaN(Number(v.salary)) || Number(v.salary) < 0) e.salary = 'Enter a valid salary (0 or more).';
    if (!v.joinDate) e.joinDate = 'Select a join date.';
    return e;
}

/**
 * Used for BOTH add and edit. When `employee` is passed, fields are pre-filled.
 * `onSubmit(values)` must return a promise; the parent closes the modal on success.
 */
export default function EmployeeForm({ employee, onSubmit, onCancel }) {
    const [values, setValues] = useState({
        name: employee?.name ?? '',
        department: employee?.department ?? '',
        role: employee?.role ?? '',
        salary: employee?.salary ?? '',
        joinDate: employee?.joinDate ? employee.joinDate.slice(0, 10) : '',
    });
    const [errors, setErrors] = useState({});
    const [banner, setBanner] = useState('');
    const [saving, setSaving] = useState(false);

    // Single place that updates a field. Used by the inputs and both dropdowns.
    const setField = (name, value) => {
        setValues((v) => {
            const next = { ...v, [name]: value };
            // Changing department clears a role that does not belong to the new department
            if (name === 'department' && DEPARTMENTS[value] && !DEPARTMENTS[value].includes(v.role)) next.role = '';
            return next;
        });
        setErrors((er) => ({ ...er, [name]: undefined }));
    };

    const handleChange = (e) => setField(e.target.name, e.target.value);
    const validateField = (name) => setErrors((er) => ({ ...er, [name]: validate(values)[name] }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        const found = validate(values);
        setErrors(found);
        if (Object.keys(found).length) return;

        setSaving(true);
        setBanner('');
        try {
            await onSubmit({ ...values, salary: Number(values.salary) });
        } catch (err) {
            if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
            setBanner(err.message);
            setSaving(false);
        }
    };

    // Roles shown depend on the department (all roles if the department is custom or not chosen yet)
    const roleOptions = DEPARTMENTS[values.department] || ALL_ROLES;

    return (
        <form onSubmit={handleSubmit} noValidate>
            <ErrorBanner message={banner} onClose={() => setBanner('')} />

            <FormField label="Full name" name="name" value={values.name} error={errors.name} onChange={handleChange} onBlur={(e) => validateField(e.target.name)} />

            <div className="grid-2">
                <SelectOrCustom label="Department" name="department" value={values.department} options={DEPARTMENT_NAMES} error={errors.department} onChange={setField} onBlur={validateField} />
                {/* key makes the role dropdown reset whenever the department changes */}
                <SelectOrCustom
                    key={values.department}
                    label="Role"
                    name="role"
                    value={values.role}
                    options={roleOptions}
                    error={errors.role}
                    onChange={setField}
                    onBlur={validateField}
                    disabled={!values.department}
                    placeholder={values.department ? 'Select...' : 'Choose a department first'}
                />
            </div>

            <div className="grid-2">
                <FormField label="Salary (₹)" name="salary" type="number" min="0" step="any" value={values.salary} error={errors.salary} onChange={handleChange} onBlur={(e) => validateField(e.target.name)} />
                <FormField label="Join date" name="joinDate" type="date" value={values.joinDate} error={errors.joinDate} onChange={handleChange} onBlur={(e) => validateField(e.target.name)} />
            </div>

            <div className="modal-actions">
                <button type="button" className="btn" onClick={onCancel} disabled={saving}>
                    Cancel
                </button>
                <button type="submit" className="btn primary" disabled={saving}>
                    {saving ? 'Saving...' : employee ? 'Save changes' : 'Add employee'}
                </button>
            </div>
        </form>
    );
}