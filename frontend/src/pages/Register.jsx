import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import { ApiError } from '../services/api.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

function validate(v) {
    const e = {};
    if (!USERNAME_RE.test(v.username.trim())) e.username = '3-20 characters: letters, numbers, underscore.';
    if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
    if (v.password.length < 8 || !/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) {
        e.password = 'At least 8 characters with a letter and a number.';
    }
    if (v.confirm !== v.password) e.confirm = 'Passwords do not match.';
    return e;
}

export default function Register() {
    const { user, register } = useAuth();
    const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
    const [errors, setErrors] = useState({});
    const [banner, setBanner] = useState('');
    const [submitting, setSubmitting] = useState(false);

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
            await register({ username: values.username.trim(), email: values.email.trim(), password: values.password });
        } catch (err) {
            setBanner(err.message); // e.g. "Email or username already exists" (409)
            if (err instanceof ApiError && Object.keys(err.errors).length) setErrors(err.errors);
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="card auth-card" onSubmit={handleSubmit} noValidate>
                <h1>Create account</h1>
                <p className="muted">Register to access the Employee Dashboard.</p>
                <ErrorBanner message={banner} onClose={() => setBanner('')} />
                <FormField label="Username" name="username" autoComplete="username" value={values.username} error={errors.username} onChange={handleChange} onBlur={handleBlur} />
                <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={handleChange} onBlur={handleBlur} />
                <FormField label="Password" name="password" type="password" autoComplete="new-password" value={values.password} error={errors.password} onChange={handleChange} onBlur={handleBlur} />
                <FormField label="Confirm password" name="confirm" type="password" autoComplete="new-password" value={values.confirm} error={errors.confirm} onChange={handleChange} onBlur={handleBlur} />
                <button className="btn primary block" type="submit" disabled={submitting}>
                    {submitting ? 'Creating account...' : 'Register'}
                </button>
                <p className="muted center">
                    Already registered? <Link to="/login">Log in</Link>
                </p>
            </form>
        </div>
    );
}