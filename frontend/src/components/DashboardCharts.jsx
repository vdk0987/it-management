import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { inr } from '../format'
import EmptyState from './EmptyState'

const statusColors = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1']

export default function DashboardCharts({ expenses, distribution }) {
  const expenseData = expenses.by_category.map((item) => ({
    ...item,
    monthly: Number(item.monthly),
  }))
  const statusData = distribution.by_status.map((item) => ({
    ...item,
    count: Number(item.count),
  }))

  return (
    <div className="row g-4 mb-4">
      <div className="col-lg-7">
        <section className="card h-100">
          <div className="card-body">
            <h2 className="h5">Monthly expenses by category</h2>
            {expenseData.length === 0 ? (
              <EmptyState title="No expense data"
                message="There are no subscription expenses to chart." />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={expenseData} margin={{ top: 16, right: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => inr(value)} />
                  <Tooltip formatter={(value) => inr(value)} />
                  <Bar dataKey="monthly" name="Monthly expense" fill="#0d6efd" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
      <div className="col-lg-5">
        <section className="card h-100">
          <div className="card-body">
            <h2 className="h5">Assets by status</h2>
            {statusData.length === 0 ? (
              <EmptyState title="No asset data"
                message="There are no assets to chart." />
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="name"
                    outerRadius={100} label>
                    {statusData.map((item, index) => (
                      <Cell key={item.name}
                        fill={statusColors[index % statusColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
