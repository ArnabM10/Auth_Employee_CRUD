export default function Spinner({ label = 'Loading...', fullPage = false }) {
    return (
        <div className={fullPage ? 'spinner-wrap full' : 'spinner-wrap'} role="status" aria-live="polite">
            <div className="spinner" />
            <span>{label}</span>
        </div>
    );
}