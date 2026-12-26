import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { ApiError } from '../services/api.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v) {
    const e = {};
    if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
    if (!v.password) e.password = 'Password is required.';
    return e;
}

export default function Login() {
    const { user, login } = useAuth();
    const [values, setValues] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [banner, setBanner] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Already logged in (or just logged in): go straight to the dashboard
    if (user) return <Navigate to="/" replace />;

    const handleChange = (e) => {
        setValues({ ...values, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: undefined });
    };
    const handleBlur = (e) => setErrors({ ...errors, [e.target.name]: validate(values)[e.target.name] });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const found = validate(values);
        setErrors(found);
        if (Object.keys(found).length) return;

        setSubmitting(true);
        setBanner('');
        try {
            await login({ email: values.email.trim(), password: values.password });
        } catch (err) {
            setBanner(err.message); // e.g. "Invalid email or password."
            if (err instanceof ApiError && err.errors) setErrors(err.errors);
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="card auth-card" onSubmit={handleSubmit} noValidate>
                <h1>Welcome back</h1>
                <p className="muted">Log in to manage employees.</p>
                <ErrorBanner message={banner} onClose={() => setBanner('')} />
                <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={handleChange} onBlur={handleBlur} />
                <FormField label="Password" name="password" type="password" autoComplete="current-password" value={values.password} error={errors.password} onChange={handleChange} onBlur={handleBlur} />
                <button className="btn primary block" type="submit" disabled={submitting}>
                    {submitting ? 'Logging in...' : 'Log in'}
                </button>
                <p className="muted center">
                    No account? <Link to="/register">Register</Link>
                </p>
            </form>
        </div>
    );
}