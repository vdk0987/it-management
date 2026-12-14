import { assetStatuses } from '../assetForm'
import FormField from './FormField'

export default function AssetActions({
  asset,
  employees,
  employeeId,
  status,
  saving,
  employeesLoading,
  employeesLoadFailed,
  onEmployeeChange,
  onStatusChange,
  onAssign,
  onUnassign,
  onStatusSave,
}) {
  const assigned = asset.asset_status === 'Assigned'
  const canAssign = asset.asset_status === 'Available'
  const employeeOptions = employees.map((employee) => ({
    value: String(employee.id),
    label: `${employee.employee_name} (${employee.employee_id})`,
  }))

  return (
    <section className="card mb-4">
      <div className="card-body">
        <h2 className="h5">Asset actions</h2>
        {assigned ? (
          <div className="mb-3">
            <p className="text-secondary">
              Unassign the asset before changing its status.
            </p>
            <button type="button" className="btn btn-outline-danger"
              disabled={saving} onClick={onUnassign}>
              {saving ? 'Saving…' : 'Unassign'}
            </button>
          </div>
        ) : (
          <form className="mb-3" onSubmit={onStatusSave}>
            <div className="row align-items-end">
              <div className="col-md-5">
                <FormField id="asset_status" name="asset_status" label="Status"
                  value={status} options={assetStatuses.map((value) => ({
                    value,
                    label: value,
                  }))} onChange={onStatusChange} />
              </div>
              <div className="col-md-4 mb-3">
                <button type="submit" className="btn btn-outline-primary"
                  disabled={saving || status === asset.asset_status}>
                  Update status
                </button>
              </div>
            </div>
          </form>
        )}
        {canAssign ? (
          <form className="row align-items-end" onSubmit={onAssign}>
            <div className="col-md-6">
              <FormField id="active_employee" name="employee_id"
                label="Assign to active employee" value={employeeId}
                options={employeeOptions} emptyOption="Choose an employee"
                required onChange={onEmployeeChange} />
            </div>
            <div className="col-md-4 mb-3">
              <button type="submit" className="btn btn-primary"
                disabled={saving || employeesLoading || !employeeId}>
                {employeesLoading ? 'Loading employees…' : 'Assign'}
              </button>
            </div>
            {employees.length === 0 && !employeesLoading && !employeesLoadFailed && (
              <p className="text-secondary">No active employees are available.</p>
            )}
          </form>
        ) : !assigned && (
          <p className="text-secondary mb-0">
            Only available assets can be assigned.
          </p>
        )}
      </div>
    </section>
  )
}
