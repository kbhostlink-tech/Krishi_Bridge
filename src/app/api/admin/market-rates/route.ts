import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, checkRole } from "@/lib/auth";
import { z } from "zod";
import { MARKET_RATES_KEY, DEFAULT_MARKET_RATES } from "@/lib/market-rates";

const rateSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.string().min(1).max(100),
});

const bodySchema = z.object({
  rates: z.array(rateSchema).min(1).max(30),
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

    const value = setting?.value as { rates?: z.infer<typeof rateSchema>[] } | null;
    const rates =
      Array.isArray(value?.rates) && value.rates.length > 0
        ? value.rates
        : DEFAULT_MARKET_RATES;

    return NextResponse.json({
      rates,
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

    const setting = await prisma.platformSettings.upsert({
      where: { key: MARKET_RATES_KEY },
      create: {
        key: MARKET_RATES_KEY,
        value: { rates: parsed.data.rates },
        updatedBy: authResult.userId,
      },
      update: {
        value: { rates: parsed.data.rates },
        updatedBy: authResult.userId,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: authResult.userId,
        action: "MARKET_RATES_UPDATED",
        entity: "PlatformSettings",
        entityId: setting.id,
        metadata: { key: MARKET_RATES_KEY, count: parsed.data.rates.length },
      },
    });

    return NextResponse.json({
      message: "Market rates updated",
      rates: parsed.data.rates,
    });
  } catch (error) {
    console.error("[ADMIN_MARKET_RATES_PUT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
