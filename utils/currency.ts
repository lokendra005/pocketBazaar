// Currency conversion utility
// FakeStore API returns prices in USD
// Converting to INR (Indian Rupees)
const USD_TO_INR_RATE = 83; // Approximate conversion rate

export const convertToRupees = (usdPrice: number): number => {
  return usdPrice * USD_TO_INR_RATE;
};

export const formatRupees = (price: number): string => {
  return `₹${convertToRupees(price).toFixed(2)}`;
};

export const formatRupeesFromINR = (inrPrice: number): string => {
  return `₹${inrPrice.toFixed(2)}`;
};


