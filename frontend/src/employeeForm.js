export const blankEmployee = {
  employee_id: '',
  employee_name: '',
  email: '',
  department: '',
  employment_status: 'Active',
}

const requiredFields = ['employee_id', 'employee_name', 'email', 'department']

export function validateEmployee(values) {
  const fields = {}
  requiredFields.forEach((field) => {
    if (!values[field].trim()) fields[field] = 'This field is required.'
  })
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    fields.email = 'Enter a valid email address.'
  }
  return fields
}
