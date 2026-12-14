import { BrowserRouter, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import Employees from './pages/Employees'

function Placeholder({ title }) {
  return (
    <section className="bg-white border rounded p-4">
      <h1 className="h2">{title}</h1>
      <p className="text-secondary mb-0">This section will be available soon.</p>
    </section>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Placeholder title="Dashboard" />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/assets" element={<Placeholder title="Assets" />} />
          <Route path="/assets/new" element={<Placeholder title="New asset" />} />
          <Route path="/assets/:id" element={<Placeholder title="Asset details" />} />
          <Route path="/subscriptions" element={<Placeholder title="Subscriptions" />} />
          <Route
            path="/subscriptions/new"
            element={<Placeholder title="New subscription" />}
          />
          <Route
            path="/subscriptions/:id"
            element={<Placeholder title="Subscription details" />}
          />
          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
