import { useState } from 'react';

const OTHER = '__other__';

/**
 * Dropdown with preloaded options plus "Other (type your own)".
 * Calls onChange(name, value) and onBlur(name). The parent keeps the real value.
 */
export default function SelectOrCustom({ label, name, value, options, error, onChange, onBlur, disabled = false, placeholder = 'Select...' }) {
    // Start in "custom" mode if the existing value is not one of the options (for example when editing)
    const [custom, setCustom] = useState(Boolean(value) && !options.includes(value));

    const handleSelect = (e) => {
        const v = e.target.value;
        if (v === OTHER) {
            setCustom(true);
            onChange(name, '');
        } else {
            setCustom(false);
            onChange(name, v);
        }
    };

    return (
        <div className={error ? 'field has-error' : 'field'}>
            <label htmlFor={name}>{label}</label>
            <select id={name} value={custom ? OTHER : value} onChange={handleSelect} onBlur={() => onBlur(name)} disabled={disabled} aria-invalid={!!error}>
                <option value="">{placeholder}</option>
                {options.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
                <option value={OTHER}>Other (type your own)</option>
            </select>
            {custom && (
                <input
                    className="custom-input"
                    type="text"
                    name={name}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    value={value}
                    onChange={(e) => onChange(name, e.target.value)}
                    onBlur={() => onBlur(name)}
                    autoFocus
                />
            )}
            {error && <small className="field-error">{error}</small>}
        </div>
    );
}