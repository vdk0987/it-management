import { inr } from '../format'

const moneyFields = new Set([
  'total_purchase_value',
  'monthly_expense',
  'annual_expense',
  'unused_license_cost',
])

const summaryFields = [
  ['Total assets', 'total_assets'],
  ['Assigned assets', 'assigned_assets'],
  ['Available assets', 'available_assets'],
  ['Under maintenance', 'maintenance_assets'],
  ['Total purchase value', 'total_purchase_value'],
  ['Active subscriptions', 'active_subscriptions'],
  ['Monthly expense', 'monthly_expense'],
  ['Annual expense', 'annual_expense'],
  ['Renewals in next 30 days', 'renewals_next_30_days'],
  ['Warranties expiring in 30 days', 'warranties_expiring_30_days'],
  ['Unused licenses', 'unused_licenses'],
  ['Unused license cost', 'unused_license_cost'],
]

export default function DashboardSummary({ summary }) {
  return (
    <div className="dashboard-summary row g-3 mb-4">
      {summaryFields.map(([label, key]) => (
        <div className="col-12 col-sm-6 col-xl-3" key={key}>
          <section className="summary-card card h-100">
            <div className="card-body">
              <p className="summary-label">{label}</p>
              <p className="summary-value">
                {moneyFields.has(key)
                  ? inr(Number(summary[key]))
                  : Number(summary[key]).toLocaleString('en-IN')}
              </p>
            </div>
          </section>
        </div>
      ))}
    </div>
  )
}
