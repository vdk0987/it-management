import {
  billingCycles,
  subscriptionCategories,
  subscriptionStatuses,
} from '../subscriptionForm'
import FormField from './FormField'

const asOptions = (values) => values.map((value) => ({ value, label: value }))

export default function SubscriptionForm({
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
              <FormField id="subscription_name" name="subscription_name"
                label="Subscription name" value={form.subscription_name}
                maxLength={120} required error={errors.subscription_name}
                onChange={onChange} />
              <FormField id="service_provider" name="service_provider"
                label="Service provider" value={form.service_provider}
                maxLength={120} required error={errors.service_provider}
                onChange={onChange} />
              <FormField id="subscription_category" name="subscription_category"
                label="Category" value={form.subscription_category}
                options={asOptions(subscriptionCategories)}
                emptyOption="Choose a category" required
                error={errors.subscription_category} onChange={onChange} />
              <FormField id="subscription_cost" name="subscription_cost"
                label="Cost per billing cycle" type="number"
                value={form.subscription_cost} min="0.01" step="0.01" required
                error={errors.subscription_cost} onChange={onChange} />
              <FormField id="billing_cycle" name="billing_cycle"
                label="Billing cycle" value={form.billing_cycle}
                options={asOptions(billingCycles)} emptyOption="Choose a cycle"
                required error={errors.billing_cycle} onChange={onChange} />
              <FormField id="subscription_status" name="subscription_status"
                label="Status" value={form.subscription_status}
                options={asOptions(subscriptionStatuses)} required
                error={errors.subscription_status} onChange={onChange} />
            </div>
            <div className="col-md-6">
              <FormField id="subscription_start_date" name="subscription_start_date"
                label="Start date" type="date"
                value={form.subscription_start_date} required
                error={errors.subscription_start_date} onChange={onChange} />
              <FormField id="next_renewal_date" name="next_renewal_date"
                label="Next renewal date" type="date"
                value={form.next_renewal_date} required
                error={errors.next_renewal_date} onChange={onChange} />
              <FormField id="total_licenses" name="total_licenses"
                label="Total licenses" type="number" min="1" step="1"
                value={form.total_licenses}
                required error={errors.total_licenses} onChange={onChange} />
              <FormField id="used_licenses" name="used_licenses"
                label="Used licenses" type="number" min="0" step="1"
                value={form.used_licenses}
                required error={errors.used_licenses} onChange={onChange} />
              <div className="form-check mb-3">
                <input id="auto_renewal" name="auto_renewal" type="checkbox"
                  className="form-check-input" checked={form.auto_renewal}
                  onChange={onChange} />
                <label className="form-check-label" htmlFor="auto_renewal">
                  Auto renewal
                </label>
              </div>
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="subscription-notes">Notes</label>
            <textarea id="subscription-notes" name="notes" className="form-control"
              value={form.notes} onChange={onChange} />
            {errors.notes && (
              <div className="text-danger small">{errors.notes}</div>
            )}
          </div>
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : submitLabel}
            </button>
            <button type="button" className="btn btn-outline-secondary"
              disabled={saving} onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
