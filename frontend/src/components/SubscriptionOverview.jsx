import { inr } from '../format'

export default function SubscriptionOverview({ subscription }) {
  const fields = [
    ['ID', subscription.id],
    ['Name', subscription.subscription_name],
    ['Service provider', subscription.service_provider],
    ['Category', subscription.subscription_category],
    ['Subscription cost', inr(subscription.subscription_cost)],
    ['Billing cycle', subscription.billing_cycle],
    ['Start date', subscription.subscription_start_date],
    ['Next renewal date', subscription.next_renewal_date],
    ['Total licenses', subscription.total_licenses],
    ['Used licenses', subscription.used_licenses],
    ['Status', subscription.subscription_status],
    ['Auto renewal', subscription.auto_renewal ? 'Yes' : 'No'],
    ['Notes', subscription.notes],
    ['Created at', subscription.created_at],
    ['Updated at', subscription.updated_at],
  ]
  const computed = [
    ['Monthly equivalent', inr(subscription.monthly_equivalent)],
    ['Annual equivalent', inr(subscription.annual_equivalent)],
    [
      'License utilization',
      `${Number(subscription.license_utilization).toFixed(1)}%`,
    ],
    ['Unused licenses', subscription.unused_licenses],
    ['Unused license cost', inr(subscription.unused_license_cost)],
    ['Low utilization', subscription.low_utilization ? 'Yes' : 'No'],
  ]

  return (
    <>
      <section className="card mb-4">
        <div className="card-body">
          <h2 className="h5">Subscription fields</h2>
          <dl className="row mb-0">
            {fields.map(([label, value]) => (
              <div className="col-md-6" key={label}>
                <dt>{label}</dt>
                <dd>{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="card mb-4">
        <div className="card-body">
          <h2 className="h5">Computed values</h2>
          <dl className="row mb-0">
            {computed.map(([label, value]) => (
              <div className="col-md-4" key={label}>
                <dt>{label}</dt>
                <dd>
                  {value}
                  {label === 'Low utilization' && subscription.low_utilization && (
                    <span className="badge bg-warning text-dark ms-2">
                      Below 50%
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
