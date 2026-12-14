export const subscriptionCategories = [
  'Productivity Software',
  'Cloud Infrastructure',
  'Artificial Intelligence',
  'Developer Tools',
  'Security',
  'Domain and Hosting',
  'Communication',
  'Other',
]

export const billingCycles = ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly']
export const subscriptionStatuses = ['Active', 'Expired', 'Cancelled']

export const emptySubscription = {
  subscription_name: '',
  service_provider: '',
  subscription_category: '',
  subscription_cost: '',
  billing_cycle: '',
  subscription_start_date: '',
  next_renewal_date: '',
  total_licenses: '',
  used_licenses: '0',
  subscription_status: 'Active',
  auto_renewal: false,
  notes: '',
}

export function subscriptionFormValues(subscription) {
  return {
    subscription_name: subscription.subscription_name,
    service_provider: subscription.service_provider,
    subscription_category: subscription.subscription_category,
    subscription_cost: String(subscription.subscription_cost),
    billing_cycle: subscription.billing_cycle,
    subscription_start_date: subscription.subscription_start_date,
    next_renewal_date: subscription.next_renewal_date,
    total_licenses: String(subscription.total_licenses),
    used_licenses: String(subscription.used_licenses),
    subscription_status: subscription.subscription_status,
    auto_renewal: subscription.auto_renewal,
    notes: subscription.notes || '',
  }
}

export function validateSubscription(values) {
  const errors = {}
  const required = [
    'subscription_name',
    'service_provider',
    'subscription_category',
    'subscription_cost',
    'billing_cycle',
    'subscription_start_date',
    'next_renewal_date',
    'total_licenses',
    'used_licenses',
    'subscription_status',
  ]
  required.forEach((field) => {
    if (!String(values[field] ?? '').trim()) {
      errors[field] = 'This field is required.'
    }
  })

  const cost = Number(values.subscription_cost)
  if (values.subscription_cost && (!Number.isFinite(cost) || cost <= 0)) {
    errors.subscription_cost = 'Enter a cost greater than zero.'
  }
  const total = Number(values.total_licenses)
  const used = Number(values.used_licenses)
  if (values.total_licenses && (!Number.isInteger(total) || total <= 0)) {
    errors.total_licenses = 'Enter a positive whole number.'
  }
  if (values.used_licenses && (!Number.isInteger(used) || used < 0)) {
    errors.used_licenses = 'Enter a non-negative whole number.'
  }
  if (
    Number.isInteger(total) &&
    Number.isInteger(used) &&
    used > total
  ) {
    errors.used_licenses = 'Used licenses cannot exceed total licenses.'
  }
  if (
    values.subscription_start_date &&
    values.next_renewal_date &&
    values.next_renewal_date < values.subscription_start_date
  ) {
    errors.next_renewal_date =
      'Renewal date must be on or after the start date.'
  }
  return errors
}
