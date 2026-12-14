import { assetCategories, assetStatuses } from '../assetForm'
import FormField from './FormField'

const options = (values) => values.map((value) => ({ value, label: value }))

export default function AssetFilters({
  employees,
  filters,
  searchText,
  onFilterChange,
  onSearchChange,
}) {
  return (
    <div className="row g-3 align-items-end mb-4">
      <div className="col-md-3">
        <FormField id="asset-search" name="search" label="Search"
          value={searchText} onChange={onSearchChange} />
      </div>
      <div className="col-md-2">
        <FormField id="asset-category-filter" name="category" label="Category"
          value={filters.category} options={options(assetCategories)}
          emptyOption="All categories" onChange={onFilterChange} />
      </div>
      <div className="col-md-2">
        <FormField id="asset-status-filter" name="status" label="Status"
          value={filters.status} options={options(assetStatuses.concat('Assigned'))}
          emptyOption="All statuses" onChange={onFilterChange} />
      </div>
      <div className="col-md-2">
        <FormField id="asset-employee-filter" name="assigned_employee_id"
          label="Employee" value={filters.assigned_employee_id}
          options={employees.map((employee) => ({
            value: String(employee.id),
            label: employee.employee_name,
          }))} emptyOption="All employees" onChange={onFilterChange} />
      </div>
      <div className="col-md-2">
        <FormField id="asset-sort" name="sort_by" label="Sort by"
          value={filters.sort_by} options={[
            { value: 'purchase_price', label: 'Price' },
            { value: 'purchase_date', label: 'Purchase date' },
          ]} emptyOption="Default order" onChange={onFilterChange} />
      </div>
      <div className="col-md-1">
        <FormField id="asset-order" name="order" label="Order"
          value={filters.order} options={[
            { value: 'asc', label: 'Ascending' },
            { value: 'desc', label: 'Descending' },
          ]} disabled={!filters.sort_by} onChange={onFilterChange} />
      </div>
    </div>
  )
}
