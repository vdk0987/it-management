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

const statusColors = ['#4a9ee4', '#38b99a', '#8276cf', '#e1b45c', '#ec7d75']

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
        <section className="dashboard-chart-card card h-100">
          <div className="card-body">
            <div className="dashboard-chart-heading">
              <div>
                <span className="dashboard-chart-kicker">Subscriptions</span>
                <h2>Monthly expenses by category</h2>
              </div>
              <span className="dashboard-chart-value">
                {inr(Number(expenses.monthly_total))}
              </span>
            </div>
            {expenseData.length === 0 ? (
              <EmptyState title="No expense data"
                message="There are no subscription expenses to chart." />
            ) : (
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={expenseData} margin={{ top: 12, right: 12, bottom: 2 }}>
                  <CartesianGrid stroke="#edf0f2" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false}
                    tick={{ fill: '#929ba5', fontSize: 11 }} />
                  <YAxis tickFormatter={(value) => inr(value)} axisLine={false}
                    tickLine={false} tick={{ fill: '#929ba5', fontSize: 10 }} />
                  <Tooltip formatter={(value) => inr(value)} />
                  <Bar dataKey="monthly" name="Monthly expense" fill="#4a9ee4"
                    radius={[7, 7, 0, 0]} maxBarSize={54} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>
      <div className="col-lg-5">
        <section className="dashboard-chart-card card h-100">
          <div className="card-body">
            <div className="dashboard-chart-heading">
              <div>
                <span className="dashboard-chart-kicker">Inventory</span>
                <h2>Assets by status</h2>
              </div>
            </div>
            {statusData.length === 0 ? (
              <EmptyState title="No asset data"
                message="There are no assets to chart." />
            ) : (
              <ResponsiveContainer width="100%" height={290}>
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="name"
                    innerRadius={62} outerRadius={94} paddingAngle={3}
                    stroke="none" isAnimationActive={false}>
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
