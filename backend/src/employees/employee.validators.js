/** Validates an employee payload. Returns { errors, value } with cleaned values. */
module.exports.validateEmployee = (body) => {
    const b = body && typeof body === 'object' ? body : {};
    const errors = {};

    const name = typeof b.name === 'string' ? b.name.trim() : '';
    const department = typeof b.department === 'string' ? b.department.trim() : '';
    const role = typeof b.role === 'string' ? b.role.trim() : '';

    if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2-80 characters.';
    if (department.length < 2 || department.length > 60) errors.department = 'Department must be 2-60 characters.';
    if (role.length < 2 || role.length > 60) errors.role = 'Role must be 2-60 characters.';

    // Accept numbers or numeric strings, reject everything else
    const salary = typeof b.salary === 'string' && b.salary.trim() !== '' ? Number(b.salary) : b.salary;
    if (typeof salary !== 'number' || !Number.isFinite(salary) || salary < 0 || salary > 1e9) {
        errors.salary = 'Salary must be a number between 0 and 1,000,000,000.';
    }

    const joinDate = new Date(b.joinDate);
    if (!b.joinDate || Number.isNaN(joinDate.getTime())) errors.joinDate = 'Enter a valid join date.';

    return { errors, value: { name, department, role, salary, joinDate } };
};