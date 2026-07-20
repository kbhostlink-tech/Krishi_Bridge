import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MARKET_RATES_KEY, DEFAULT_MARKET_RATES } from "@/lib/market-rates";

// GET /api/market-rates — public rates for landing ticker
export async function GET() {
  try {
    const setting = await prisma.platformSettings.findUnique({
      where: { key: MARKET_RATES_KEY },
    });

    const value = setting?.value as { rates?: typeof DEFAULT_MARKET_RATES } | null;
    const rates =
      Array.isArray(value?.rates) && value.rates.length > 0
        ? value.rates
        : DEFAULT_MARKET_RATES;

    return NextResponse.json({ rates });
  } catch (error) {
    console.error("[MARKET_RATES_GET]", error);
    return NextResponse.json({ rates: DEFAULT_MARKET_RATES });
  }
}
