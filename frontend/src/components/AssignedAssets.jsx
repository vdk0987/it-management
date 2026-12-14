import EmptyState from './EmptyState'
import Loading from './Loading'

export default function AssignedAssets({ employee, loading, onClose }) {
  return (
    <section className="card mt-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0">Assets assigned to {employee.employee_name}</h2>
          <button
            className="btn-close"
            aria-label="Close asset details"
            onClick={onClose}
          />
        </div>
        {loading ? (
          <Loading message="Loading assigned assets…" />
        ) : employee.assets.length === 0 ? (
          <EmptyState
            title="No assigned assets"
            message="This employee has no assigned assets."
          />
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th scope="col">Asset code</th>
                  <th scope="col">Asset</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {employee.assets.map((asset) => (
                  <tr key={asset.id}>
                    <td>{asset.asset_code}</td>
                    <td>{asset.asset_name}</td>
                    <td>{asset.asset_category}</td>
                    <td>{asset.asset_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
