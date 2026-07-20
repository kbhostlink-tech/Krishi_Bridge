"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { TrendingUp, Plus, Trash2 } from "lucide-react";

interface MarketRate {
  name: string;
  price: string;
}

export default function MarketRatesPage() {
  const { accessToken } = useAuth();
  const [rates, setRates] = useState<MarketRate[]>([]);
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
        setRates(data.rates || []);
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
    const cleaned = rates
      .map((r) => ({ name: r.name.trim(), price: r.price.trim() }))
      .filter((r) => r.name && r.price);
    if (cleaned.length === 0) {
      toast.error("Add at least one rate");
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
        body: JSON.stringify({ rates: cleaned }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to save");
        return;
      }
      setRates(cleaned);
      toast.success("Market rates saved — live on the landing ticker");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const updateRate = (index: number, field: keyof MarketRate, value: string) => {
    setRates((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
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
          Update commodity prices shown in the scrolling ticker below the home page hero.
        </p>
      </div>

      <Card className="rounded-3xl border-sage-100">
        <CardContent className="p-6 space-y-5">
          <div className="bg-sage-50 border border-sage-200 rounded-xl p-3 text-sm text-sage-700 flex items-start gap-2">
            <TrendingUp className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              These rates appear as a right-to-left scroll on the public landing page. Use a
              display string like <code className="text-xs bg-white px-1 rounded">₹1,680–₹2,100/kg</code>.
            </span>
          </div>

          <div className="space-y-3">
            {rates.map((rate, index) => (
              <div
                key={index}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
              >
                <div>
                  <Label className="text-sage-600 text-xs">Commodity</Label>
                  <Input
                    value={rate.name}
                    onChange={(e) => updateRate(index, "name", e.target.value)}
                    placeholder="Black Cardamom"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sage-600 text-xs">Price display</Label>
                  <Input
                    value={rate.price}
                    onChange={(e) => updateRate(index, "price", e.target.value)}
                    placeholder="₹1,680–₹2,100/kg"
                    className="mt-1"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="shrink-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => setRates((prev) => prev.filter((_, i) => i !== index))}
                  disabled={rates.length <= 1}
                  aria-label="Remove rate"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRates((prev) => [...prev, { name: "", price: "" }])}
              disabled={rates.length >= 30}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add commodity
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-sage-800 hover:bg-sage-900 text-white"
            >
              {saving ? "Saving…" : "Save rates"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
