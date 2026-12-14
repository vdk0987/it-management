import { assetCategories } from '../assetForm'
import FormField from './FormField'

const categoryOptions = assetCategories.map((value) => ({ value, label: value }))

export default function AssetForm({
  form,
  errors,
  saving,
  submitLabel,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="card mb-4">
      <div className="card-body">
        <form onSubmit={onSubmit}>
          <div className="row">
            <div className="col-md-6">
              <FormField id="asset_code" name="asset_code" label="Asset code"
                value={form.asset_code} maxLength={30} required
                error={errors.asset_code} onChange={onChange} />
              <FormField id="asset_name" name="asset_name" label="Asset name"
                value={form.asset_name} maxLength={120} required
                error={errors.asset_name} onChange={onChange} />
              <FormField id="asset_category" name="asset_category" label="Category"
                value={form.asset_category} options={categoryOptions}
                emptyOption="Choose a category" required
                error={errors.asset_category} onChange={onChange} />
              <FormField id="brand" name="brand" label="Brand"
                value={form.brand} maxLength={80} required
                error={errors.brand} onChange={onChange} />
              <FormField id="model" name="model" label="Model"
                value={form.model} maxLength={80} required
                error={errors.model} onChange={onChange} />
            </div>
            <div className="col-md-6">
              <FormField id="serial_number" name="serial_number" label="Serial number"
                value={form.serial_number} maxLength={80} required
                error={errors.serial_number} onChange={onChange} />
              <FormField id="purchase_date" name="purchase_date" label="Purchase date"
                type="date" value={form.purchase_date} required
                error={errors.purchase_date} onChange={onChange} />
              <FormField id="purchase_price" name="purchase_price" label="Purchase price"
                type="number" value={form.purchase_price} required
                error={errors.purchase_price} onChange={onChange} />
              <FormField id="warranty_expiry_date" name="warranty_expiry_date"
                label="Warranty expiry date" type="date"
                value={form.warranty_expiry_date} required
                error={errors.warranty_expiry_date} onChange={onChange} />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" className="form-control"
              value={form.notes} onChange={onChange} />
            {errors.notes && <div className="text-danger small">{errors.notes}</div>}
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : submitLabel}
            </button>
            <button className="btn btn-outline-secondary" type="button"
              disabled={saving} onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
