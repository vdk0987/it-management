const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export function inr(value) {
  return inrFormatter.format(Number(value))
}
