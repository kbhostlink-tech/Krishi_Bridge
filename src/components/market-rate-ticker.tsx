"use client";

import { useEffect, useState } from "react";

interface MarketRate {
  name: string;
  price: string;
}

export function MarketRateTicker() {
  const [rates, setRates] = useState<MarketRate[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/market-rates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.rates)) setRates(data.rates);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (rates.length === 0) return null;

  // Duplicate for seamless CSS loop (track translates -50%)
  const items = [...rates, ...rates];

  return (
    <div
      className="kb-ticker kb-fade-edges relative overflow-hidden border-y border-sage-800 bg-sage-900"
      aria-label="Live commodity market rates"
    >
      <div className="kb-ticker-track flex w-max items-center gap-0 py-2.5 sm:py-3">
        {items.map((rate, i) => (
          <span
            key={`${rate.name}-${i}`}
            className="inline-flex items-center gap-2 whitespace-nowrap px-5 sm:px-7 text-sm sm:text-[15px]"
          >
            <span className="font-semibold tracking-wide text-white">{rate.name}</span>
            <span className="text-terracotta-light font-bold tabular-nums">{rate.price}</span>
            <span className="text-white/30 select-none" aria-hidden>
              ·
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
