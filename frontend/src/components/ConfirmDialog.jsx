import Modal from './Modal.jsx';
import ErrorBanner from './ErrorBanner.jsx';

/** Delete confirmation. The DELETE request only happens when the user clicks the red button. */
export default function ConfirmDialog({ employee, busy, error, onCancel, onConfirm }) {
    return (
        <Modal title="Delete employee?" onClose={busy ? () => { } : onCancel}>
            <ErrorBanner message={error} />
            <p>
                Are you sure you want to delete <strong>{employee.name}</strong>? This cannot be undone.
            </p>
            <div className="modal-actions">
                <button type="button" className="btn" onClick={onCancel} disabled={busy}>
                    Cancel
                </button>
                <button type="button" className="btn danger" onClick={onConfirm} disabled={busy}>
                    {busy ? 'Deleting...' : 'Delete'}
                </button>
            </div>
        </Modal>
    );
}