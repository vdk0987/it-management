import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { request } from '../api'
import AssetForm from '../components/AssetForm'
import ErrorAlert from '../components/ErrorAlert'
import SuccessAlert from '../components/SuccessAlert'
import { emptyAsset, validateAsset } from '../assetForm'

export default function AssetNew() {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyAsset)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [createdId, setCreatedId] = useState(null)

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function createAsset(event) {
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

    setSaving(true)
    try {
      const asset = await request('/assets', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setCreatedId(asset.id)
      setSuccess('Asset created successfully.')
      setForm(emptyAsset)
    } catch (saveError) {
      setError(saveError)
      setErrors(saveError.fields || {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <h1 className="h2 mb-4">Add asset</h1>
      <ErrorAlert error={error} />
      <SuccessAlert message={success} />
      {createdId && (
        <p><Link to={`/assets/${createdId}`}>View the created asset</Link></p>
      )}
      <AssetForm form={form} errors={errors} saving={saving}
        submitLabel="Create asset" onChange={changeField}
        onSubmit={createAsset} onCancel={() => navigate('/assets')} />
    </>
  )
}
