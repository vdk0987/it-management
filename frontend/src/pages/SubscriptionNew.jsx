import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { request } from '../api'
import { emptySubscription, validateSubscription } from '../subscriptionForm'
import ErrorAlert from '../components/ErrorAlert'
import SubscriptionForm from '../components/SubscriptionForm'
import SuccessAlert from '../components/SuccessAlert'

export default function SubscriptionNew() {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptySubscription)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [createdId, setCreatedId] = useState(null)

  function changeField(event) {
    const { name, type, checked, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function createSubscription(event) {
    event.preventDefault()
    const draft = {
      ...form,
      subscription_name: form.subscription_name.trim(),
      service_provider: form.service_provider.trim(),
      subscription_cost: form.subscription_cost.trim(),
      total_licenses: form.total_licenses.trim(),
      used_licenses: form.used_licenses.trim(),
      notes: form.notes.trim() || null,
    }
    const validationErrors = validateSubscription(draft)
    setErrors(validationErrors)
    setError(null)
    setSuccess('')
    if (Object.keys(validationErrors).length) return

    setSaving(true)
    try {
      const payload = {
        ...draft,
        total_licenses: Number(draft.total_licenses),
        used_licenses: Number(draft.used_licenses),
      }
      const subscription = await request('/subscriptions', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setCreatedId(subscription.id)
      setSuccess('Subscription created successfully.')
      setForm(emptySubscription)
    } catch (saveError) {
      setError(saveError)
      setErrors(saveError.fields || {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <h1 className="h2 mb-4">Add subscription</h1>
      <ErrorAlert error={error} />
      <SuccessAlert message={success} />
      {createdId && (
        <p>
          <Link to={`/subscriptions/${createdId}`}>View the created subscription</Link>
        </p>
      )}
      <SubscriptionForm form={form} errors={errors} saving={saving}
        submitLabel="Create subscription" onChange={changeField}
        onSubmit={createSubscription} onCancel={() => navigate('/subscriptions')} />
    </>
  )
}
