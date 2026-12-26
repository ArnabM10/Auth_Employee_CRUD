import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

/** Wraps every page with the navbar and footer. */
export default function Layout({ children }) {
    return (
        <div className="app-shell">
            <Navbar />
            <main className="main">{children}</main>
            <Footer />
        </div>
    );
}