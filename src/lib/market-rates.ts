export const MARKET_RATES_KEY = "landing_market_rates";

export type MarketRateItem = { name: string; price: string };
export type CountryMarketRates = { country: string; rates: MarketRateItem[] };

export const DEFAULT_COUNTRY_RATES: CountryMarketRates[] = [
  {
    country: "India",
    rates: [
      { name: "Black Cardamom", price: "₹1,680–₹2,100/kg" },
      { name: "Orthodox Tea", price: "₹720–₹1,040/kg" },
      { name: "Black Tea", price: "₹380–₹560/kg" },
    ],
  },
  {
    country: "Nepal",
    rates: [
      { name: "Black Cardamom", price: "NPR 2,800–3,500/kg" },
      { name: "Orthodox Tea", price: "NPR 1,200–1,700/kg" },
    ],
  },
  {
    country: "Bhutan",
    rates: [
      { name: "Black Cardamom", price: "BTN 1,900–2,400/kg" },
    ],
  },
];

/** Accept new `{ countries }` shape or migrate old flat `{ rates }` */
export function normalizeCountryRates(value: unknown): CountryMarketRates[] {
  if (!value || typeof value !== "object") return DEFAULT_COUNTRY_RATES;
  const v = value as { countries?: unknown; rates?: unknown };

  if (Array.isArray(v.countries) && v.countries.length > 0) {
    return v.countries
      .filter(
        (c): c is CountryMarketRates =>
          !!c &&
          typeof c === "object" &&
          typeof (c as CountryMarketRates).country === "string" &&
          Array.isArray((c as CountryMarketRates).rates)
      )
      .map((c) => ({
        country: c.country.trim(),
        rates: c.rates
          .filter((r) => r && typeof r.name === "string" && typeof r.price === "string")
          .map((r) => ({ name: r.name.trim(), price: r.price.trim() }))
          .filter((r) => r.name && r.price),
      }))
      .filter((c) => c.country && c.rates.length > 0);
  }

  // Legacy flat list → keep India rates, fill in other default countries
  if (Array.isArray(v.rates) && v.rates.length > 0) {
    const rates = (v.rates as MarketRateItem[])
      .filter((r) => r && typeof r.name === "string" && typeof r.price === "string")
      .map((r) => ({ name: r.name.trim(), price: r.price.trim() }))
      .filter((r) => r.name && r.price);
    if (rates.length > 0) {
      return [
        { country: "India", rates },
        ...DEFAULT_COUNTRY_RATES.filter((c) => c.country !== "India"),
      ];
    }
  }

  return DEFAULT_COUNTRY_RATES;
}
