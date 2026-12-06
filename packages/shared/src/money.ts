const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Formats whole rupees, e.g. 1500 -> "₹1,500". */
export function formatInr(amount: number): string {
  return inrFormatter.format(amount);
}

export interface PriceRange {
  min: number;
  max: number;
}

export function isPriceInRange(price: number, range: PriceRange): boolean {
  return price >= range.min && price <= range.max;
}
