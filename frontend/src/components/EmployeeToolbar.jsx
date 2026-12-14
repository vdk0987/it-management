import FormField from './FormField'

export default function EmployeeToolbar({
  department,
  onAdd,
  onDepartmentChange,
}) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h1 className="h2 mb-1">Employees</h1>
        <p className="text-secondary mb-0">
          Manage employees and assigned assets.
        </p>
      </div>
      <button className="btn btn-primary" type="button" onClick={onAdd}>
        Add employee
      </button>
      <div className="w-100 col-sm-6 col-md-4">
        <FormField
          id="department-filter"
          name="department"
          label="Filter by department"
          value={department}
          onChange={onDepartmentChange}
        />
      </div>
    </div>
  )
}
