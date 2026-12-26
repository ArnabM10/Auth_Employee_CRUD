import { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { employeeApi } from '../services/api.js';
import { DEPARTMENT_NAMES } from '../data/departments.js';
import EmployeeTable from '../components/EmployeeTable.jsx';
import EmployeeForm from '../components/EmployeeForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Modal from '../components/Modal.jsx';
import Spinner from '../components/Spinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';

export default function Dashboard() {
    const { user } = useAuth();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('createdAt');
    const [order, setOrder] = useState('desc');
    const [deptFilter, setDeptFilter] = useState(''); // '' = all departments (filtered in the browser)

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteBusy, setDeleteBusy] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    // Wait 300ms after typing stops before calling the API
    useEffect(() => {
        const t = setTimeout(() => setSearch(searchInput), 300);
        return () => clearTimeout(t);
    }, [searchInput]);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await employeeApi.list({ search, sortBy, order });
            setEmployees(data.employees);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [search, sortBy, order]);

    useEffect(() => {
        load();
    }, [load]);

    // Department filter options: the preloaded list plus any custom departments already in the data
    const deptOptions = useMemo(() => {
        const names = new Set(DEPARTMENT_NAMES);
        employees.forEach((e) => names.add(e.department));
        return [...names].sort();
    }, [employees]);

    const visible = deptFilter ? employees.filter((e) => e.department === deptFilter) : employees;

    const stats = useMemo(() => {
        const total = employees.length;
        const departments = new Set(employees.map((e) => e.department.toLowerCase())).size;
        const avg = total ? Math.round(employees.reduce((sum, e) => sum + e.salary, 0) / total) : 0;
        return { total, departments, avg };
    }, [employees]);

    const handleSort = (key) => {
        if (key === sortBy) setOrder(order === 'asc' ? 'desc' : 'asc');
        else {
            setSortBy(key);
            setOrder('asc');
        }
    };

    const openAdd = () => {
        setEditing(null);
        setFormOpen(true);
    };
    const openEdit = (emp) => {
        setEditing(emp);
        setFormOpen(true);
    };
    const closeForm = () => setFormOpen(false);

    const handleSave = async (values) => {
        if (editing) await employeeApi.update(editing.id, values);
        else await employeeApi.create(values);
        setFormOpen(false);
        await load();
    };

    const confirmDelete = async () => {
        setDeleteBusy(true);
        setDeleteError('');
        try {
            await employeeApi.remove(deleting.id);
            setDeleting(null);
            await load();
        } catch (err) {
            setDeleteError(err.message);
        } finally {
            setDeleteBusy(false);
        }
    };

    const emptyMessage = search || deptFilter ? 'No employees match your search or filter.' : 'No employees yet. Click "Add employee" to create the first one.';

    return (
        <div className="container">
            <div className="page-head">
                <div>
                    <h1>Employee Dashboard</h1>
                    <p className="muted">Welcome back, {user.username}. Manage your team below.</p>
                </div>
                <button className="btn primary" onClick={openAdd}>
                    + Add employee
                </button>
            </div>

            <div className="stats">
                <div className="card stat">
                    <span className="stat-label">Employees</span>
                    <span className="stat-value">{loading ? '—' : stats.total}</span>
                </div>
                <div className="card stat">
                    <span className="stat-label">Departments</span>
                    <span className="stat-value">{loading ? '—' : stats.departments}</span>
                </div>
                <div className="card stat">
                    <span className="stat-label">Average salary</span>
                    <span className="stat-value">{loading ? '—' : '₹' + stats.avg.toLocaleString('en-IN')}</span>
                </div>
            </div>

            <div className="card">
                <div className="toolbar">
                    <input className="search" type="search" placeholder="Search name, department or role..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} aria-label="Search employees" />
                    <select className="filter" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} aria-label="Filter by department">
                        <option value="">All departments</option>
                        {deptOptions.map((d) => (
                            <option key={d} value={d}>
                                {d}
                            </option>
                        ))}
                    </select>

                    {/* NEW: shown only on small screens, where the table headers are hidden */}
                    <select
                        className="sort-mobile"
                        value={`${sortBy}:${order}`}
                        onChange={(e) => {
                            const [field, dir] = e.target.value.split(':');
                            setSortBy(field);
                            setOrder(dir);
                        }}
                        aria-label="Sort employees"
                    >
                        <option value="createdAt:desc">Sort: Newest added</option>
                        <option value="name:asc">Name (A to Z)</option>
                        <option value="name:desc">Name (Z to A)</option>
                        <option value="salary:desc">Salary (high to low)</option>
                        <option value="salary:asc">Salary (low to high)</option>
                        <option value="joinDate:desc">Join date (newest)</option>
                        <option value="joinDate:asc">Join date (oldest)</option>
                        <option value="department:asc">Department (A to Z)</option>
                        <option value="role:asc">Role (A to Z)</option>
                    </select>
                </div>

                <ErrorBanner message={error} onClose={() => setError('')} />

                {loading ? (
                    <Spinner label="Loading employees..." />
                ) : visible.length === 0 ? (
                    <div className="empty">
                        <div className="empty-icon">👥</div>
                        <p>{emptyMessage}</p>
                    </div>
                ) : (
                    <EmployeeTable
                        employees={visible}
                        sortBy={sortBy}
                        order={order}
                        onSort={handleSort}
                        onEdit={openEdit}
                        onDelete={(e) => {
                            setDeleteError('');
                            setDeleting(e);
                        }}
                    />
                )}
            </div>

            {formOpen && (
                <Modal title={editing ? 'Edit employee' : 'Add employee'} onClose={closeForm}>
                    <EmployeeForm employee={editing} onSubmit={handleSave} onCancel={closeForm} />
                </Modal>
            )}

            {deleting && <ConfirmDialog employee={deleting} busy={deleteBusy} error={deleteError} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
        </div>
    );
}