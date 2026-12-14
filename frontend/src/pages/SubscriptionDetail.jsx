import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { request } from '../api'
import {
  emptySubscription,
  subscriptionFormValues,
  validateSubscription,
} from '../subscriptionForm'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'
import SubscriptionForm from '../components/SubscriptionForm'
import SubscriptionOverview from '../components/SubscriptionOverview'
import SuccessAlert from '../components/SuccessAlert'

export default function SubscriptionDetail() {
  const { id } = useParams()
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(emptySubscription)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [confirmRenewal, setConfirmRenewal] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    request(`/subscriptions/${id}`, { signal: controller.signal })
      .then((data) => {
        if (active) setSubscription(data)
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

  function changeField(event) {
    const { name, type, checked, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function startEditing() {
    setForm(subscriptionFormValues(subscription))
    setErrors({})
    setError(null)
    setSuccess('')
    setConfirmRenewal(false)
    setEditing(true)
  }

  async function saveSubscription(event) {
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
      const updated = await request(`/subscriptions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      setSubscription(updated)
      setEditing(false)
      setSuccess('Subscription updated successfully.')
    } catch (saveError) {
      setError(saveError)
      setErrors(saveError.fields || {})
    } finally {
      setSaving(false)
    }
  }

  async function renewSubscription() {
    setSaving(true)
    setError(null)
    setSuccess('')
    try {
      const renewed = await request(`/subscriptions/${id}/renew`, {
        method: 'POST',
      })
      setSubscription(renewed)
      setConfirmRenewal(false)
      setSuccess('Subscription renewed successfully.')
    } catch (renewError) {
      setError(renewError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
        <h1 className="h2 mb-0">
          {subscription?.subscription_name || 'Subscription details'}
        </h1>
        <Link className="btn btn-outline-secondary" to="/subscriptions">
          Back to subscriptions
        </Link>
      </div>
      <ErrorAlert error={error} />
      <SuccessAlert message={success} />
      {loading ? <Loading message="Loading subscription…" /> : !subscription ? (
        <EmptyState title="Subscription unavailable"
          message="The subscription could not be loaded." />
      ) : (
        <>
          <div className="d-flex flex-wrap gap-2 mb-3">
            {!editing && (
              <button type="button" className="btn btn-outline-primary"
                onClick={startEditing}>Edit subscription</button>
            )}
            {subscription.subscription_status === 'Active' && !editing && !confirmRenewal && (
              <button type="button" className="btn btn-primary"
                disabled={saving} onClick={() => setConfirmRenewal(true)}>
                Renew
              </button>
            )}
          </div>
          {confirmRenewal && !editing && subscription.subscription_status === 'Active' && (
            <section className="alert alert-warning" role="alert"
              aria-labelledby="renew-confirm-title">
              <h2 className="h5" id="renew-confirm-title">Confirm renewal</h2>
              <p>
                Renew this subscription for one {subscription.billing_cycle.toLowerCase()}
                billing cycle? The next renewal date will move forward.
              </p>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-primary"
                  disabled={saving} onClick={renewSubscription}>
                  {saving ? 'Renewing…' : 'Confirm renewal'}
                </button>
                <button type="button" className="btn btn-outline-secondary"
                  disabled={saving} onClick={() => setConfirmRenewal(false)}>
                  Cancel
                </button>
              </div>
            </section>
          )}
          {editing && (
            <SubscriptionForm form={form} errors={errors} saving={saving}
              submitLabel="Save subscription" onChange={changeField}
              onSubmit={saveSubscription} onCancel={() => setEditing(false)} />
          )}
          <SubscriptionOverview subscription={subscription} />
        </>
      )}
    </>
  )
}
