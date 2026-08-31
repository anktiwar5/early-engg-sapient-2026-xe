// The only place a ₹ sign or a decimal point appears. Takes a rupee amount as the
// backend stores it and formats it for display.
export function formatInr(rupees: number): string {
  return `₹${rupees.toFixed(2)}`;
}
