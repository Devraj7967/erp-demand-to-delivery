const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

export const formatCurrency = (value = 0) => {
  const numericValue = Number(value || 0);
  return inrFormatter.format(Number.isNaN(numericValue) ? 0 : numericValue);
};

export default formatCurrency;
