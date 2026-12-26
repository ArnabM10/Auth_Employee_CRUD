import { useTheme } from '../context/ThemeContext.jsx';

/** Round button that switches between light and dark. */
export default function ThemeToggle() {
    const { theme, toggle } = useTheme();
    const isDark = theme === 'dark';
    return (
        <button type="button" className="icon-toggle" onClick={toggle} aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} title={isDark ? 'Light theme' : 'Dark theme'}>
            {isDark ? '☀️' : '🌙'}
        </button>
    );
}