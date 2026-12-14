import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { request } from '../api'
import AssetFilters from '../components/AssetFilters'
import AssetTable from '../components/AssetTable'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'

const initialFilters = {
  category: '',
  status: '',
  assigned_employee_id: '',
  sort_by: '',
  order: 'desc',
}

export default function AssetList() {
  const [assets, setAssets] = useState([])
  const [employees, setEmployees] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [searchText, setSearchText] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [assetLoadFailed, setAssetLoadFailed] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchText])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    request('/employees', { signal: controller.signal })
      .then((data) => {
        if (active) setEmployees(data)
      })
      .catch((loadError) => {
        if (active) setError(loadError)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const params = new URLSearchParams()
    Object.entries({ ...filters, search }).forEach(([key, value]) => {
      if (value && (key !== 'order' || filters.sort_by)) params.set(key, value)
    })
    const query = params.toString()
    request(`/assets${query ? `?${query}` : ''}`, { signal: controller.signal })
      .then((data) => {
        if (active) {
          setAssets(data)
          setAssetLoadFailed(false)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError)
          setAssetLoadFailed(true)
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
          <h1 className="h2 mb-1">Assets</h1>
          <p className="text-secondary mb-0">Search and manage IT assets.</p>
        </div>
        <Link className="btn btn-primary" to="/assets/new">Add asset</Link>
      </div>
      <ErrorAlert error={error} />
      <AssetFilters employees={employees} filters={filters}
        searchText={searchText} onFilterChange={changeFilter}
        onSearchChange={changeSearch} />
      {loading ? (
        <Loading message="Loading assets…" />
      ) : assetLoadFailed ? null : assets.length === 0 ? (
        <EmptyState title="No assets found"
          message="Adjust the filters or add an asset." />
      ) : (
        <AssetTable assets={assets} />
      )}
    </>
  )
}
