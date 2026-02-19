import './Input.css'

function Input({
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    error,
    helperText,
    icon: Icon,
    required = false,
    disabled = false,
    className = '',
    ...props
}) {
    return (
        <div className={`input-group ${className}`}>
            {label && (
                <label className="input-label">
                    {label}
                    {required && <span className="input-required">*</span>}
                </label>
            )}
            <div className={`input-wrapper ${error ? 'input-error' : ''} ${disabled ? 'input-disabled' : ''}`}>
                {Icon && <Icon className="input-icon" size={18} />}
                <input
                    type={type}
                    className="input-field"
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    required={required}
                    {...props}
                />
            </div>
            {(error || helperText) && (
                <p className={`input-helper ${error ? 'input-helper-error' : ''}`}>
                    {error || helperText}
                </p>
            )}
        </div>
    )
}

function Select({
    label,
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    error,
    required = false,
    disabled = false,
    className = '',
    ...props
}) {
    return (
        <div className={`input-group ${className}`}>
            {label && (
                <label className="input-label">
                    {label}
                    {required && <span className="input-required">*</span>}
                </label>
            )}
            <div className={`input-wrapper select-wrapper ${error ? 'input-error' : ''} ${disabled ? 'input-disabled' : ''}`}>
                <select
                    className="input-field select-field"
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    required={required}
                    {...props}
                >
                    <option value="">{placeholder}</option>
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>
            {error && <p className="input-helper input-helper-error">{error}</p>}
        </div>
    )
}

function Textarea({
    label,
    placeholder,
    value,
    onChange,
    error,
    rows = 4,
    required = false,
    disabled = false,
    className = '',
    ...props
}) {
    return (
        <div className={`input-group ${className}`}>
            {label && (
                <label className="input-label">
                    {label}
                    {required && <span className="input-required">*</span>}
                </label>
            )}
            <div className={`input-wrapper ${error ? 'input-error' : ''} ${disabled ? 'input-disabled' : ''}`}>
                <textarea
                    className="input-field textarea-field"
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    required={required}
                    rows={rows}
                    {...props}
                />
            </div>
            {error && <p className="input-helper input-helper-error">{error}</p>}
        </div>
    )
}

export { Input, Select, Textarea }
export default Input
