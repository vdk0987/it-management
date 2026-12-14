import { Link } from 'react-router-dom'

import { inr } from '../format'

export default function AssetTable({ assets }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle bg-white">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Brand</th>
            <th>Price</th>
            <th>Assignee</th>
            <th>Warranty</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>{asset.id}</td>
              <td><Link to={`/assets/${asset.id}`}>{asset.asset_name}</Link></td>
              <td>{asset.asset_category}</td>
              <td>{asset.brand}</td>
              <td>{inr(asset.purchase_price)}</td>
              <td>{asset.assigned_employee?.employee_name || 'Unassigned'}</td>
              <td>{asset.warranty_expiry_date}</td>
              <td>{asset.asset_status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
