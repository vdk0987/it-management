export default function EmployeeTable({ employees, onEdit, onViewAssets }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle bg-white">
        <thead>
          <tr>
            <th scope="col">Employee ID</th>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Department</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td>{employee.employee_id}</td>
              <td>{employee.employee_name}</td>
              <td>{employee.email}</td>
              <td>{employee.department}</td>
              <td>{employee.employment_status}</td>
              <td className="text-nowrap">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary me-2"
                  onClick={() => onEdit(employee)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => onViewAssets(employee)}
                >
                  View assets
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
