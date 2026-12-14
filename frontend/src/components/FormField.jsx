export default function FormField({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  options,
  emptyOption,
  error,
  disabled = false,
  required = false,
  maxLength,
  min,
  step,
}) {
  const classes = options
    ? `form-select${error ? ' is-invalid' : ''}`
    : `form-control${error ? ' is-invalid' : ''}`

  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      {options ? (
        <select
          id={id}
          name={name}
          className={classes}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
        >
          {emptyOption && <option value="">{emptyOption}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          className={classes}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          maxLength={maxLength}
          min={min}
          step={step}
          aria-invalid={Boolean(error)}
        />
      )}
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  )
}
