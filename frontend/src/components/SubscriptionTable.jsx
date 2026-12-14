import { Link } from 'react-router-dom'

import { inr } from '../format'

export default function SubscriptionTable({ subscriptions }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle bg-white">
        <thead>
          <tr>
            <th>Name</th>
            <th>Provider</th>
            <th>Category</th>
            <th>Cost</th>
            <th>Cycle</th>
            <th>Renewal date</th>
            <th>Utilization</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((subscription) => (
            <tr key={subscription.id}>
              <td>
                <Link to={`/subscriptions/${subscription.id}`}>
                  {subscription.subscription_name}
                </Link>
              </td>
              <td>{subscription.service_provider}</td>
              <td>{subscription.subscription_category}</td>
              <td>{inr(subscription.subscription_cost)}</td>
              <td>{subscription.billing_cycle}</td>
              <td>{subscription.next_renewal_date}</td>
              <td>
                {Number(subscription.license_utilization).toFixed(1)}%
                {subscription.low_utilization && (
                  <span className="badge bg-warning text-dark ms-2">
                    Low utilization
                  </span>
                )}
              </td>
              <td>{subscription.subscription_status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
