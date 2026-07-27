"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { CountryMarketRates } from "@/lib/market-rates";

const COUNTRY_THEMES = [
  {
    // saffron clay
    panel: "#faf3ea",
    bar: "#c4724e",
    title: "#8f4a2e",
    name: "#2a2118",
    price: "#a85c3a",
    rule: "#e8d5c4",
  },
  {
    // highland pine
    panel: "#eef5f0",
    bar: "#2d5a3f",
    title: "#1a3a2a",
    name: "#1c2e24",
    price: "#234a36",
    rule: "#c9dccf",
  },
  {
    // mountain gold
    panel: "#faf6e9",
    bar: "#b0892e",
    title: "#6e5418",
    name: "#2c2416",
    price: "#8a6a1c",
    rule: "#e6d9b0",
  },
  {
    // indigo dusk
    panel: "#eef2f6",
    bar: "#3d5a6c",
    title: "#243843",
    name: "#1a2830",
    price: "#2d4554",
    rule: "#c5d0d8",
  },
  {
    // rosewood
    panel: "#f7efef",
    bar: "#8b4a4a",
    title: "#5c2e2e",
    name: "#2a1c1c",
    price: "#6e3838",
    rule: "#e0cccc",
  },
  {
    // tea leaf
    panel: "#f3f6ea",
    bar: "#5a6e3a",
    title: "#3a4a24",
    name: "#222818",
    price: "#45562c",
    rule: "#d4dcc0",
  },
] as const;

function themeFor(country: string, index: number) {
  const key = country.trim().toLowerCase();
  if (key.includes("india")) return COUNTRY_THEMES[0];
  if (key.includes("nepal")) return COUNTRY_THEMES[1];
  if (key.includes("bhutan")) return COUNTRY_THEMES[2];
  return COUNTRY_THEMES[index % COUNTRY_THEMES.length];
}

export function MarketRateTicker() {
  const t = useTranslations("home");
  const [countries, setCountries] = useState<CountryMarketRates[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/market-rates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.countries)) setCountries(data.countries);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (countries.length === 0) return null;

  return (
    <section
      className="relative bg-linen border-y border-sage-100"
      aria-label={t("pricesThisWeek")}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-ink text-center mb-6 sm:mb-8">
          {t("pricesThisWeek")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {countries.map((group, index) => {
            const theme = themeFor(group.country, index);
            return (
              <article
                key={group.country}
                className="relative overflow-hidden rounded-2xl shadow-[0_1px_0_rgba(26,58,42,0.06),0_12px_28px_-16px_rgba(26,58,42,0.28)] transition-transform duration-300 hover:-translate-y-0.5"
                style={{ backgroundColor: theme.panel }}
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: theme.bar }} />
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2.5 mb-4">
                    <span
                      className="inline-block h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: theme.bar }}
                      aria-hidden
                    />
                    <h3
                      className="font-heading text-lg sm:text-xl font-semibold tracking-tight"
                      style={{ color: theme.title }}
                    >
                      {group.country}
                    </h3>
                  </div>

                  <ul>
                    {group.rates.map((rate, ri) => (
                      <li
                        key={`${group.country}-${rate.name}`}
                        className="flex items-baseline justify-between gap-4 py-2.5"
                        style={{
                          borderTop: ri === 0 ? undefined : `1px solid ${theme.rule}`,
                        }}
                      >
                        <span
                          className="text-sm font-medium leading-snug"
                          style={{ color: theme.name }}
                        >
                          {rate.name}
                        </span>
                        <span
                          className="shrink-0 text-sm font-bold tabular-nums tracking-tight"
                          style={{ color: theme.price }}
                        >
                          {rate.price}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
