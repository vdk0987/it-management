import { BrowserRouter, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import AssetDetail from './pages/AssetDetail'
import AssetList from './pages/AssetList'
import AssetNew from './pages/AssetNew'
import Employees from './pages/Employees'
import SubscriptionDetail from './pages/SubscriptionDetail'
import SubscriptionList from './pages/SubscriptionList'
import SubscriptionNew from './pages/SubscriptionNew'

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
          <Route path="/assets" element={<AssetList />} />
          <Route path="/assets/new" element={<AssetNew />} />
          <Route path="/assets/:id" element={<AssetDetail />} />
          <Route path="/subscriptions" element={<SubscriptionList />} />
          <Route path="/subscriptions/new" element={<SubscriptionNew />} />
          <Route path="/subscriptions/:id" element={<SubscriptionDetail />} />
          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
