import FormField from './FormField'

const statusOptions = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
]

export default function EmployeeForm({
  editing,
  form,
  errors,
  saving,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="card mb-4" aria-labelledby="employee-form-title">
      <div className="card-body">
        <h2 className="h5" id="employee-form-title">
          {editing ? 'Edit employee' : 'Create employee'}
        </h2>
        <form onSubmit={onSubmit}>
          <div className="row">
            <div className="col-md-6">
              <FormField
                id="employee_id"
                name="employee_id"
                label="Employee ID"
                value={form.employee_id}
                maxLength={30}
                required
                error={errors.employee_id}
                onChange={onChange}
              />
              <FormField
                id="employee_name"
                name="employee_name"
                label="Name"
                value={form.employee_name}
                maxLength={120}
                required
                error={errors.employee_name}
                onChange={onChange}
              />
              <FormField
                id="email"
                name="email"
                label="Email"
                type="email"
                value={form.email}
                maxLength={255}
                required
                error={errors.email}
                onChange={onChange}
              />
            </div>
            <div className="col-md-6">
              <FormField
                id="department"
                name="department"
                label="Department"
                value={form.department}
                maxLength={80}
                required
                error={errors.department}
                onChange={onChange}
              />
              <FormField
                id="employment_status"
                name="employment_status"
                label="Status"
                value={form.employment_status}
                options={statusOptions}
                error={errors.employment_status}
                onChange={onChange}
              />
            </div>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save employee'}
            </button>
            <button
              className="btn btn-outline-secondary"
              type="button"
              disabled={saving}
              onClick={onCancel}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
