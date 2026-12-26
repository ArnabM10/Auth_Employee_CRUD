import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-col">
                    <div className="brand">
                        <span className="brand-logo">E</span>
                        <span className="brand-name">EmployeeHub</span>
                    </div>
                    <p className="muted">A secure employee management system with authentication and full CRUD.</p>
                </div>
            </div>
            <div className="footer-bottom">© {new Date().getFullYear()} EmployeeHub </div>
        </footer>
    );
}