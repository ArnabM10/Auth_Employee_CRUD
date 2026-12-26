const COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'department', label: 'Department' },
    { key: 'role', label: 'Role' },
    { key: 'salary', label: 'Salary' },
    { key: 'joinDate', label: 'Join date' },
];

const formatSalary = (n) => '₹' + Number(n).toLocaleString('en-IN');
const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/**
 * Desktop: a normal table. On small screens the CSS turns each row into a card
 * and uses the data-label attributes as the field names.
 */
export default function EmployeeTable({ employees, sortBy, order, onSort, onEdit, onDelete }) {
    return (
        <div className="table-wrap">
            <table className="responsive-table">
                <thead>
                    <tr>
                        {COLUMNS.map((c) => (
                            <th key={c.key} onClick={() => onSort(c.key)} className="sortable" aria-sort={sortBy === c.key ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
                                {c.label} {sortBy === c.key ? (order === 'asc' ? '▲' : '▼') : ''}
                            </th>
                        ))}
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map((emp) => (
                        <tr key={emp.id}>
                            <td data-label="Name" className="strong">{emp.name}</td>
                            <td data-label="Department"><span className="pill">{emp.department}</span></td>
                            <td data-label="Role">{emp.role}</td>
                            <td data-label="Salary">{formatSalary(emp.salary)}</td>
                            <td data-label="Join date">{formatDate(emp.joinDate)}</td>
                            <td className="actions">
                                <button type="button" className="btn small" onClick={() => onEdit(emp)}>
                                    Edit
                                </button>
                                <button type="button" className="btn small danger" onClick={() => onDelete(emp)}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}