import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  MARKET_RATES_KEY,
  DEFAULT_COUNTRY_RATES,
  normalizeCountryRates,
} from "@/lib/market-rates";

// GET /api/market-rates — public rates by country
export async function GET() {
  try {
    const setting = await prisma.platformSettings.findUnique({
      where: { key: MARKET_RATES_KEY },
    });
    const countries = normalizeCountryRates(setting?.value);
    return NextResponse.json({ countries });
  } catch (error) {
    console.error("[MARKET_RATES_GET]", error);
    return NextResponse.json({ countries: DEFAULT_COUNTRY_RATES });
  }
}
