import { useEffect, useState } from 'react'

import { request } from '../api'
import { blankEmployee, validateEmployee } from '../employeeForm'
import AssignedAssets from '../components/AssignedAssets'
import EmptyState from '../components/EmptyState'
import EmployeeForm from '../components/EmployeeForm'
import EmployeeTable from '../components/EmployeeTable'
import EmployeeToolbar from '../components/EmployeeToolbar'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'
import SuccessAlert from '../components/SuccessAlert'

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [department, setDepartment] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(blankEmployee)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [assetsLoading, setAssetsLoading] = useState(false)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const query = department.trim()
      ? `?department=${encodeURIComponent(department.trim())}`
      : ''
    request(`/employees${query}`, { signal: controller.signal })
      .then((data) => {
        if (active) setEmployees(data)
      })
      .catch((loadError) => {
        if (active) setError(loadError)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [department, reloadKey])

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
  }

  function changeDepartment(event) {
    setError(null)
    setLoading(true)
    setDepartment(event.target.value)
  }

  function openCreateForm() {
    setEditingId(null)
    setForm(blankEmployee)
    setFieldErrors({})
    setError(null)
    setSuccess('')
    setFormOpen(true)
  }

  function openEditForm(employee) {
    setEditingId(employee.id)
    setForm({
      employee_id: employee.employee_id,
      employee_name: employee.employee_name,
      email: employee.email,
      department: employee.department,
      employment_status: employee.employment_status,
    })
    setFieldErrors({})
    setError(null)
    setSuccess('')
    setFormOpen(true)
  }

  async function saveEmployee(event) {
    event.preventDefault()
    const payload = {
      ...form,
      employee_id: form.employee_id.trim(),
      employee_name: form.employee_name.trim(),
      email: form.email.trim().toLowerCase(),
      department: form.department.trim(),
    }
    const localErrors = validateEmployee(payload)
    setFieldErrors(localErrors)
    setError(null)
    setSuccess('')
    if (Object.keys(localErrors).length) return

    setSaving(true)
    try {
      await request(editingId ? `/employees/${editingId}` : '/employees', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      })
      setFormOpen(false)
      setSuccess(`Employee ${editingId ? 'updated' : 'created'} successfully.`)
      setLoading(true)
      setReloadKey((key) => key + 1)
    } catch (saveError) {
      setError(saveError)
      setFieldErrors(saveError.fields || {})
    } finally {
      setSaving(false)
    }
  }

  async function viewAssets(employee) {
    setSelectedEmployee({ ...employee, assets: [] })
    setAssetsLoading(true)
    setError(null)
    setSuccess('')
    try {
      const data = await request(`/employees/${employee.id}`)
      setSelectedEmployee(data)
      setSuccess(`Assigned assets loaded for ${employee.employee_name}.`)
    } catch (assetError) {
      setError(assetError)
      setSelectedEmployee(null)
    } finally {
      setAssetsLoading(false)
    }
  }

  return (
    <>
      <EmployeeToolbar
        department={department}
        onAdd={openCreateForm}
        onDepartmentChange={changeDepartment}
      />
      <ErrorAlert error={error} />
      <SuccessAlert message={success} />

      {formOpen && (
        <EmployeeForm
          editing={Boolean(editingId)}
          form={form}
          errors={fieldErrors}
          saving={saving}
          onChange={changeField}
          onSubmit={saveEmployee}
          onCancel={() => setFormOpen(false)}
        />
      )}

      {loading ? (
        <Loading message="Loading employees…" />
      ) : employees.length === 0 ? (
        <EmptyState
          title="No employees found"
          message="Try another department or create an employee."
        />
      ) : (
        <EmployeeTable
          employees={employees}
          onEdit={openEditForm}
          onViewAssets={viewAssets}
        />
      )}
      {selectedEmployee && (
        <AssignedAssets
          employee={selectedEmployee}
          loading={assetsLoading}
          onClose={() => setSelectedEmployee(null)}
        />
      )}
    </>
  )
}
