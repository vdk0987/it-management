export const assetCategories = [
  'Laptop',
  'Desktop',
  'Mobile Phone',
  'Monitor',
  'Networking Equipment',
  'Accessories',
  'Other',
]

export const assetStatuses = ['Available', 'Under Maintenance', 'Retired']

export const emptyAsset = {
  asset_code: '',
  asset_name: '',
  asset_category: '',
  brand: '',
  model: '',
  serial_number: '',
  purchase_date: '',
  purchase_price: '',
  warranty_expiry_date: '',
  notes: '',
}

export function assetFormValues(asset) {
  return {
    asset_code: asset.asset_code,
    asset_name: asset.asset_name,
    asset_category: asset.asset_category,
    brand: asset.brand,
    model: asset.model,
    serial_number: asset.serial_number,
    purchase_date: asset.purchase_date,
    purchase_price: String(asset.purchase_price),
    warranty_expiry_date: asset.warranty_expiry_date,
    notes: asset.notes || '',
  }
}

export function validateAsset(values) {
  const fields = {}
  const required = [
    'asset_code',
    'asset_name',
    'asset_category',
    'brand',
    'model',
    'serial_number',
    'purchase_date',
    'purchase_price',
    'warranty_expiry_date',
  ]
  required.forEach((field) => {
    if (!String(values[field] || '').trim()) {
      fields[field] = 'This field is required.'
    }
  })
  if (
    values.purchase_price &&
    (!Number.isFinite(Number(values.purchase_price)) ||
      Number(values.purchase_price) <= 0)
  ) {
    fields.purchase_price = 'Enter a price greater than zero.'
  }
  if (
    values.purchase_date &&
    values.warranty_expiry_date &&
    values.warranty_expiry_date < values.purchase_date
  ) {
    fields.warranty_expiry_date =
      'Warranty expiry must be on or after the purchase date.'
  }
  return fields
}
