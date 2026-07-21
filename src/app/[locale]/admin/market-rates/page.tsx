"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Globe, Plus, Trash2 } from "lucide-react";
import type { CountryMarketRates, MarketRateItem } from "@/lib/market-rates";

const emptyCountry = (): CountryMarketRates => ({
  country: "",
  rates: [{ name: "", price: "" }],
});

export default function MarketRatesPage() {
  const { accessToken } = useAuth();
  const [countries, setCountries] = useState<CountryMarketRates[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchRates = useCallback(async () => {
    if (!accessToken) return;
    try {
      const res = await fetch("/api/admin/market-rates", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCountries(data.countries?.length ? data.countries : [emptyCountry()]);
      }
    } catch {
      toast.error("Failed to load market rates");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const handleSave = async () => {
    if (!accessToken) return;
    const cleaned = countries
      .map((c) => ({
        country: c.country.trim(),
        rates: c.rates
          .map((r) => ({ name: r.name.trim(), price: r.price.trim() }))
          .filter((r) => r.name && r.price),
      }))
      .filter((c) => c.country && c.rates.length > 0);

    if (cleaned.length === 0) {
      toast.error("Add at least one country with rates");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/market-rates", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ countries: cleaned }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to save");
        return;
      }
      setCountries(cleaned);
      toast.success("Market rates saved — live on the landing page");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const updateCountryName = (ci: number, value: string) => {
    setCountries((prev) => prev.map((c, i) => (i === ci ? { ...c, country: value } : c)));
  };

  const updateRate = (ci: number, ri: number, field: keyof MarketRateItem, value: string) => {
    setCountries((prev) =>
      prev.map((c, i) =>
        i !== ci
          ? c
          : {
              ...c,
              rates: c.rates.map((r, j) => (j === ri ? { ...r, [field]: value } : r)),
            }
      )
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading text-sage-900 text-2xl font-bold">Market Rates</h1>
        <Card className="rounded-3xl border-sage-100 animate-pulse">
          <CardContent className="p-8">
            <div className="h-40 bg-sage-100 rounded-xl" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-sage-900 text-2xl font-bold">Market Rates</h1>
        <p className="text-sage-500 text-sm mt-0.5">
          Set commodity prices per country. Each country shows as its own block below the home hero.
        </p>
      </div>

      <div className="bg-sage-50 border border-sage-200 rounded-xl p-3 text-sm text-sage-700 flex items-start gap-2">
        <Globe className="w-4 h-4 mt-0.5 shrink-0" />
        <span>
          Add a country, then list commodities and price strings (e.g.{" "}
          <code className="text-xs bg-white px-1 rounded">₹1,680–₹2,100/kg</code>).
        </span>
      </div>

      {countries.map((group, ci) => (
        <Card key={ci} className="rounded-3xl border-sage-100">
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <Label className="text-sage-600 text-xs">Country</Label>
                <Input
                  value={group.country}
                  onChange={(e) => updateCountryName(ci, e.target.value)}
                  placeholder="India"
                  className="mt-1 font-semibold"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => setCountries((prev) => prev.filter((_, i) => i !== ci))}
                disabled={countries.length <= 1}
                aria-label="Remove country"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-3 border-t border-sage-100 pt-4">
              {group.rates.map((rate, ri) => (
                <div
                  key={ri}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
                >
                  <div>
                    <Label className="text-sage-600 text-xs">Commodity</Label>
                    <Input
                      value={rate.name}
                      onChange={(e) => updateRate(ci, ri, "name", e.target.value)}
                      placeholder="Black Cardamom"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sage-600 text-xs">Price display</Label>
                    <Input
                      value={rate.price}
                      onChange={(e) => updateRate(ci, ri, "price", e.target.value)}
                      placeholder="₹1,680–₹2,100/kg"
                      className="mt-1"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() =>
                      setCountries((prev) =>
                        prev.map((c, i) =>
                          i !== ci
                            ? c
                            : { ...c, rates: c.rates.filter((_, j) => j !== ri) }
                        )
                      )
                    }
                    disabled={group.rates.length <= 1}
                    aria-label="Remove rate"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setCountries((prev) =>
                  prev.map((c, i) =>
                    i !== ci ? c : { ...c, rates: [...c.rates, { name: "", price: "" }] }
                  )
                )
              }
              disabled={group.rates.length >= 30}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add commodity
            </Button>
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => setCountries((prev) => [...prev, emptyCountry()])}
          disabled={countries.length >= 20}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add country
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-sage-800 hover:bg-sage-900 text-white"
        >
          {saving ? "Saving…" : "Save rates"}
        </Button>
      </div>
    </div>
  );
}
