import { inr } from '../format'
import EmptyState from './EmptyState'

function TableSection({ title, emptyMessage, headers, children, empty }) {
  return (
    <section className="dashboard-table-card card mb-4">
      <div className="card-body">
        <h2 className="h5">{title}</h2>
        {empty ? (
          <EmptyState message={emptyMessage} />
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle mb-0">
              <thead>
                <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
              </thead>
              <tbody>{children}</tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default function DashboardTables({
  renewals,
  warranties,
  lowUtilization,
}) {
  return (
    <>
      <TableSection title="Upcoming renewals" emptyMessage="No upcoming renewals."
        headers={['Subscription', 'Provider', 'Renewal date', 'Cycle', 'Cost']}
        empty={renewals.length === 0}>
        {renewals.map((item) => (
          <tr key={item.id}>
            <td>{item.subscription_name}</td>
            <td>{item.service_provider}</td>
            <td>{item.next_renewal_date}</td>
            <td>{item.billing_cycle}</td>
            <td>{inr(Number(item.subscription_cost))}</td>
          </tr>
        ))}
      </TableSection>
      <TableSection title="Warranties expiring soon"
        emptyMessage="No warranties are expiring soon."
        headers={['Asset', 'Asset code', 'Category', 'Expiry date', 'Status']}
        empty={warranties.length === 0}>
        {warranties.map((item) => (
          <tr key={item.id}>
            <td>{item.asset_name}</td>
            <td>{item.asset_code}</td>
            <td>{item.asset_category}</td>
            <td>{item.warranty_expiry_date}</td>
            <td>{item.asset_status}</td>
          </tr>
        ))}
      </TableSection>
      <TableSection title="Low-utilization subscriptions"
        emptyMessage="No active subscriptions have low utilization."
        headers={['Subscription', 'Provider', 'Utilization', 'Unused licenses', 'Unused cost']}
        empty={lowUtilization.length === 0}>
        {lowUtilization.map((item) => (
          <tr key={item.id}>
            <td>{item.subscription_name}</td>
            <td>{item.service_provider}</td>
            <td>
              <span className="badge bg-warning text-dark">
                {Number(item.license_utilization).toFixed(1)}%
              </span>
            </td>
            <td>{item.unused_licenses}</td>
            <td>{inr(Number(item.unused_license_cost))}</td>
          </tr>
        ))}
      </TableSection>
    </>
  )
}
