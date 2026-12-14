import {
  billingCycles,
  subscriptionCategories,
  subscriptionStatuses,
} from '../subscriptionForm'
import FormField from './FormField'

const asOptions = (values) => values.map((value) => ({ value, label: value }))

export default function SubscriptionFilters({
  filters,
  searchText,
  onFilterChange,
  onSearchChange,
}) {
  return (
    <div className="row g-3 align-items-end mb-4">
      <div className="col-md-4">
        <FormField id="subscription-search" name="search" label="Search"
          value={searchText} onChange={onSearchChange} />
      </div>
      <div className="col-md-3">
        <FormField id="subscription-status-filter" name="status" label="Status"
          value={filters.status} options={asOptions(subscriptionStatuses)}
          emptyOption="All statuses" onChange={onFilterChange} />
      </div>
      <div className="col-md-3">
        <FormField id="subscription-category-filter" name="category"
          label="Category" value={filters.category}
          options={asOptions(subscriptionCategories)}
          emptyOption="All categories" onChange={onFilterChange} />
      </div>
      <div className="col-md-2">
        <FormField id="subscription-cycle-filter" name="billing_cycle"
          label="Billing cycle" value={filters.billing_cycle}
          options={asOptions(billingCycles)} emptyOption="All cycles"
          onChange={onFilterChange} />
      </div>
    </div>
  )
}
