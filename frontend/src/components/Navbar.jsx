import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="brand">
                    <span className="brand-logo">E</span>
                    <span className="brand-name">EmployeeHub</span>
                </Link>

                <nav className="nav-links">
                    {user ? (
                        <>
                            <NavLink to="/" end>
                                Dashboard
                            </NavLink>
                            <div className="user-chip" title={user.email}>
                                <span className="avatar">{user.username.charAt(0).toUpperCase()}</span>
                                <span className="user-name">{user.username}</span>
                            </div>
                            <ThemeToggle />
                            <button type="button" className="btn" onClick={logout}>
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login">Login</NavLink>
                            <ThemeToggle />
                            <Link to="/register" className="btn primary">
                                Register
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}