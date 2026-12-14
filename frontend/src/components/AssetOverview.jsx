import { inr } from '../format'

export default function AssetOverview({ asset }) {
  const fields = [
    ['ID', asset.id],
    ['Asset code', asset.asset_code],
    ['Asset name', asset.asset_name],
    ['Category', asset.asset_category],
    ['Brand', asset.brand],
    ['Model', asset.model],
    ['Serial number', asset.serial_number],
    ['Purchase date', asset.purchase_date],
    ['Purchase price', inr(asset.purchase_price)],
    ['Warranty expiry date', asset.warranty_expiry_date],
    ['Status', asset.asset_status],
    ['Assigned employee ID', asset.assigned_employee_id],
    ['Assigned employee', asset.assigned_employee?.employee_name],
    ['Notes', asset.notes],
    ['Created at', asset.created_at],
    ['Updated at', asset.updated_at],
  ]

  return (
    <section className="card mb-4">
      <div className="card-body">
        <h2 className="h5">Asset fields</h2>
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
  )
}
