import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { request } from '../api'
import SubscriptionFilters from '../components/SubscriptionFilters'
import SubscriptionTable from '../components/SubscriptionTable'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'

const initialFilters = { status: '', category: '', billing_cycle: '' }

export default function SubscriptionList() {
  const [subscriptions, setSubscriptions] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [searchText, setSearchText] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchText])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const params = new URLSearchParams()
    Object.entries({ ...filters, search }).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    const query = params.toString()
    request(`/subscriptions${query ? `?${query}` : ''}`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (active) {
          setSubscriptions(data)
          setLoadFailed(false)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError)
          setLoadFailed(true)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [filters, search])

  function changeFilter(event) {
    const { name, value } = event.target
    setError(null)
    setLoading(true)
    setFilters((current) => ({ ...current, [name]: value }))
  }

  function changeSearch(event) {
    const value = event.target.value
    setError(null)
    setLoading(value.trim() !== search)
    setSearchText(value)
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Subscriptions</h1>
          <p className="text-secondary mb-0">
            Manage software and service subscriptions.
          </p>
        </div>
        <Link className="btn btn-primary" to="/subscriptions/new">
          Add subscription
        </Link>
      </div>
      <ErrorAlert error={error} />
      <SubscriptionFilters filters={filters} searchText={searchText}
        onFilterChange={changeFilter} onSearchChange={changeSearch} />
      {loading ? (
        <Loading message="Loading subscriptions…" />
      ) : loadFailed ? null : subscriptions.length === 0 ? (
        <EmptyState title="No subscriptions found"
          message="Adjust the filters or add a subscription." />
      ) : (
        <SubscriptionTable subscriptions={subscriptions} />
      )}
    </>
  )
}
