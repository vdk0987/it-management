export default function ErrorAlert({ error }) {
  if (!error) return null
  const fields = Object.entries(error.fields || {})

  return (
    <div className="alert alert-danger" role="alert">
      <div>{error.message || 'The request could not be completed.'}</div>
      {fields.length > 0 && (
        <ul className="mb-0 mt-2">
          {fields.map(([field, message]) => (
            <li key={field}>
              {field}: {message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
