import { useEffect, useState } from 'react'

import { request } from '../api'
import DashboardCharts from '../components/DashboardCharts'
import DashboardSummary from '../components/DashboardSummary'
import DashboardTables from '../components/DashboardTables'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    Promise.all([
      request('/dashboard/summary', { signal: controller.signal }),
      request('/dashboard/expenses', { signal: controller.signal }),
      request('/dashboard/asset-distribution', { signal: controller.signal }),
      request('/dashboard/upcoming-renewals', { signal: controller.signal }),
      request('/dashboard/warranty-expiring', { signal: controller.signal }),
      request('/subscriptions?status=Active', { signal: controller.signal }),
    ])
      .then(([summary, expenses, distribution, renewals, warranties, activeSubs]) => {
        if (active) {
          setData({
            summary,
            expenses,
            distribution,
            renewals,
            warranties,
            lowUtilization: activeSubs.filter((item) => item.low_utilization),
          })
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
  }, [])

  return (
    <>
      <div className="page-heading mb-4">
        <span className="dashboard-chart-kicker">Your workspace at a glance</span>
        <h1 className="h2 mb-2">Dashboard</h1>
        <p className="text-secondary mb-0">
          A clear view of your assets, subscriptions, and upcoming renewals.
        </p>
      </div>
      <ErrorAlert error={error} />
      {loading ? (
        <Loading message="Loading dashboard…" />
      ) : !data ? null : (
        <>
          <DashboardSummary summary={data.summary} />
          <DashboardCharts expenses={data.expenses}
            distribution={data.distribution} />
          <DashboardTables renewals={data.renewals}
            warranties={data.warranties}
            lowUtilization={data.lowUtilization} />
        </>
      )}
    </>
  )
}
