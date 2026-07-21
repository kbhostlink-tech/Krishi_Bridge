import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, checkRole } from "@/lib/auth";
import { z } from "zod";
import { MARKET_RATES_KEY, normalizeCountryRates } from "@/lib/market-rates";

const rateSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.string().min(1).max(100),
});

const countrySchema = z.object({
  country: z.string().min(1).max(100),
  rates: z.array(rateSchema).min(1).max(30),
});

const bodySchema = z.object({
  countries: z.array(countrySchema).min(1).max(20),
});

// GET /api/admin/market-rates
export async function GET(req: NextRequest) {
  const authResult = await requireAuth(req);
  if (authResult instanceof NextResponse) return authResult;

  const roleCheck = checkRole(authResult, ["ADMIN"]);
  if (roleCheck) return roleCheck;

  try {
    const setting = await prisma.platformSettings.findUnique({
      where: { key: MARKET_RATES_KEY },
    });

    return NextResponse.json({
      countries: normalizeCountryRates(setting?.value),
      updatedAt: setting?.updatedAt || null,
    });
  } catch (error) {
    console.error("[ADMIN_MARKET_RATES_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT /api/admin/market-rates
export async function PUT(req: NextRequest) {
  const authResult = await requireAuth(req);
  if (authResult instanceof NextResponse) return authResult;

  const roleCheck = checkRole(authResult, ["ADMIN"]);
  if (roleCheck) return roleCheck;

  try {
    const body = await req.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const countries = parsed.data.countries.map((c) => ({
      country: c.country.trim(),
      rates: c.rates.map((r) => ({ name: r.name.trim(), price: r.price.trim() })),
    }));

    const setting = await prisma.platformSettings.upsert({
      where: { key: MARKET_RATES_KEY },
      create: {
        key: MARKET_RATES_KEY,
        value: { countries },
        updatedBy: authResult.userId,
      },
      update: {
        value: { countries },
        updatedBy: authResult.userId,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: authResult.userId,
        action: "MARKET_RATES_UPDATED",
        entity: "PlatformSettings",
        entityId: setting.id,
        metadata: { key: MARKET_RATES_KEY, countries: countries.length },
      },
    });

    return NextResponse.json({ message: "Market rates updated", countries });
  } catch (error) {
    console.error("[ADMIN_MARKET_RATES_PUT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
