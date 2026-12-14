export default function EmptyState({
  title = 'Nothing here yet',
  message = 'There are no records to display.',
}) {
  return (
    <div className="text-center border rounded bg-white py-5 px-3">
      <h2 className="h5">{title}</h2>
      <p className="text-secondary mb-0">{message}</p>
    </div>
  )
}
