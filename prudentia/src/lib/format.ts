const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const centsDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Format a USD amount, rounded to whole dollars by default. */
export function formatUSD(value: number, options: { showCents?: boolean } = {}): string {
  return (options.showCents ? centsDollars : wholeDollars).format(value)
}
