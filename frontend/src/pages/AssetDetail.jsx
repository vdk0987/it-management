import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { request } from '../api'
import { assetFormValues, emptyAsset, validateAsset } from '../assetForm'
import AssetActions from '../components/AssetActions'
import AssetForm from '../components/AssetForm'
import AssetOverview from '../components/AssetOverview'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'
import SuccessAlert from '../components/SuccessAlert'

export default function AssetDetail() {
  const { id } = useParams()
  const [asset, setAsset] = useState(null)
  const [employees, setEmployees] = useState([])
  const [employeesLoadFailed, setEmployeesLoadFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [employeesLoading, setEmployeesLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(emptyAsset)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    request(`/assets/${id}`, { signal: controller.signal })
      .then((data) => {
        if (active) {
          setAsset(data)
          setStatus(data.asset_status)
        }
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
  }, [id])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    request('/employees?status=Active', { signal: controller.signal })
      .then((data) => {
        if (active) setEmployees(data)
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError)
          setEmployeesLoadFailed(true)
        }
      })
      .finally(() => {
        if (active) setEmployeesLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function startEditing() {
    setForm(assetFormValues(asset))
    setErrors({})
    setError(null)
    setSuccess('')
    setEditing(true)
  }

  async function saveDetails(event) {
    event.preventDefault()
    const payload = {
      ...form,
      asset_code: form.asset_code.trim(),
      asset_name: form.asset_name.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      serial_number: form.serial_number.trim(),
      purchase_price: form.purchase_price.trim(),
      notes: form.notes.trim() || null,
    }
    const validationErrors = validateAsset(payload)
    setErrors(validationErrors)
    setError(null)
    setSuccess('')
    if (Object.keys(validationErrors).length) return

    const saved = await performAction(
      `/assets/${id}`,
      payload,
      'Asset details updated.',
      'PATCH',
    )
    if (saved) setEditing(false)
  }

  async function performAction(path, body, message, method = 'POST') {
    setSaving(true)
    setError(null)
    setSuccess('')
    try {
      const options = { method }
      if (body !== undefined) options.body = JSON.stringify(body)
      const updated = await request(path, options)
      setAsset(updated)
      setStatus(updated.asset_status)
      setSuccess(message)
      return true
    } catch (actionError) {
      setError(actionError)
      setErrors(actionError.fields || {})
      return false
    } finally {
      setSaving(false)
    }
  }

  async function submitAssign(event) {
    event.preventDefault()
    if (!employeeId) return
    const success = await performAction(
      `/assets/${id}/assign`,
      { employee_id: Number(employeeId) },
      'Asset assigned successfully.',
    )
    if (success) setEmployeeId('')
  }

  async function submitUnassign() {
    await performAction(
      `/assets/${id}/unassign`,
      undefined,
      'Asset unassigned successfully.',
    )
  }

  async function submitStatus(event) {
    event.preventDefault()
    await performAction(`/assets/${id}`, { asset_status: status },
      'Asset status updated.', 'PATCH')
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
        <h1 className="h2 mb-0">Asset details</h1>
        <Link className="btn btn-outline-secondary" to="/assets">Back to assets</Link>
      </div>
      <ErrorAlert error={error} />
      <SuccessAlert message={success} />
      {loading ? <Loading message="Loading asset…" /> : !asset ? (
        <EmptyState title="Asset unavailable" message="The asset could not be loaded." />
      ) : (
        <>
          {!editing && (
            <div className="text-end mb-3">
              <button className="btn btn-outline-primary" type="button"
                onClick={startEditing}>Edit details</button>
            </div>
          )}
          {editing && (
            <AssetForm form={form} errors={errors} saving={saving}
              submitLabel="Save details" onChange={changeField}
              onSubmit={saveDetails} onCancel={() => setEditing(false)} />
          )}
          <AssetOverview asset={asset} />
          <AssetActions asset={asset} employees={employees}
            employeeId={employeeId} status={status} saving={saving}
            employeesLoading={employeesLoading}
            employeesLoadFailed={employeesLoadFailed}
            onEmployeeChange={(event) => setEmployeeId(event.target.value)}
            onStatusChange={(event) => setStatus(event.target.value)}
            onAssign={submitAssign} onUnassign={submitUnassign}
            onStatusSave={submitStatus} />
        </>
      )}
    </>
  )
}
