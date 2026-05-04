// Realistic mock data for SERVPRO Chicago-suburb locations
// Based on typical local emergency restoration service benchmarks

import { KPIMetrics, Campaign, TrendPoint } from "./types";
import { computeHealth } from "./thresholds";

interface MockAccountData {
  metrics: KPIMetrics;
  campaigns: Campaign[];
  trend: TrendPoint[];
}

const BASE: Record<string, KPIMetrics> = {
  "6143156419": { // Arlington Heights — decent performer
    clicks: 342, impressions: 5210, cost: 7662,
    ctr: 0.066, cpc: 22.40, conversions: 28,
    conversionRate: 0.082, costPerConversion: 273, roas: 3.2,
    impressionShare: 0.58,
  },
  "7632789831": { // Elmhurst — leaky account (low CTR, high CPC, poor conv)
    clicks: 198, impressions: 4890, cost: 6237,
    ctr: 0.040, cpc: 31.50, conversions: 12,
    conversionRate: 0.061, costPerConversion: 520, roas: 1.8,
    impressionShare: 0.42,
  },
  "6605815791": { // La Grange Park — best performer
    clicks: 445, impressions: 6120, cost: 8411,
    ctr: 0.073, cpc: 18.90, conversions: 41,
    conversionRate: 0.092, costPerConversion: 205, roas: 4.1,
    impressionShare: 0.71,
  },
  "9657301243": { // Lombard / Addison — mid performer, budget leakage
    clicks: 267, impressions: 5780, cost: 7663,
    ctr: 0.046, cpc: 28.70, conversions: 19,
    conversionRate: 0.071, costPerConversion: 403, roas: 2.4,
    impressionShare: 0.48,
  },
};

const CAMPAIGNS: Record<string, Omit<Campaign, "health">[]> = {
  "6143156419": [
    {
      id: "c-ah-1", name: "Water Damage - Emergency", status: "ENABLED",
      metrics: { clicks: 182, impressions: 2400, cost: 3640, ctr: 0.076, cpc: 20.0, conversions: 18, conversionRate: 0.099, costPerConversion: 202, roas: 4.0, impressionShare: 0.65 },
    },
    {
      id: "c-ah-2", name: "Fire & Smoke Restoration", status: "ENABLED",
      metrics: { clicks: 98, impressions: 1850, cost: 2450, ctr: 0.053, cpc: 25.0, conversions: 7, conversionRate: 0.071, costPerConversion: 350, roas: 2.5, impressionShare: 0.52 },
    },
    {
      id: "c-ah-3", name: "Mold Remediation", status: "PAUSED",
      metrics: { clicks: 62, impressions: 960, cost: 1572, ctr: 0.065, cpc: 25.4, conversions: 3, conversionRate: 0.048, costPerConversion: 524, roas: 1.7, impressionShare: 0.41 },
    },
  ],
  "7632789831": [
    {
      id: "c-el-1", name: "Water Damage - Emergency", status: "ENABLED",
      metrics: { clicks: 90, impressions: 2100, cost: 2880, ctr: 0.043, cpc: 32.0, conversions: 5, conversionRate: 0.056, costPerConversion: 576, roas: 1.5, impressionShare: 0.38 },
    },
    {
      id: "c-el-2", name: "24/7 Restoration Services", status: "ENABLED",
      metrics: { clicks: 72, impressions: 1560, cost: 2250, ctr: 0.046, cpc: 31.3, conversions: 4, conversionRate: 0.056, costPerConversion: 563, roas: 1.6, impressionShare: 0.36 },
    },
    {
      id: "c-el-3", name: "Brand - SERVPRO Elmhurst", status: "ENABLED",
      metrics: { clicks: 36, impressions: 1230, cost: 1107, ctr: 0.029, cpc: 30.8, conversions: 3, conversionRate: 0.083, costPerConversion: 369, roas: 2.2, impressionShare: 0.55 },
    },
  ],
  "6605815791": [
    {
      id: "c-lg-1", name: "Water Damage - Emergency", status: "ENABLED",
      metrics: { clicks: 220, impressions: 2890, cost: 3960, ctr: 0.076, cpc: 18.0, conversions: 22, conversionRate: 0.100, costPerConversion: 180, roas: 4.8, impressionShare: 0.76 },
    },
    {
      id: "c-lg-2", name: "Storm & Flood Response", status: "ENABLED",
      metrics: { clicks: 145, impressions: 2010, cost: 2755, ctr: 0.072, cpc: 19.0, conversions: 14, conversionRate: 0.097, costPerConversion: 197, roas: 4.1, impressionShare: 0.69 },
    },
    {
      id: "c-lg-3", name: "Mold Remediation", status: "ENABLED",
      metrics: { clicks: 80, impressions: 1220, cost: 1696, ctr: 0.066, cpc: 21.2, conversions: 5, conversionRate: 0.063, costPerConversion: 339, roas: 2.5, impressionShare: 0.58 },
    },
  ],
  "9657301243": [
    {
      id: "c-lb-1", name: "Water Damage - Emergency", status: "ENABLED",
      metrics: { clicks: 130, impressions: 2700, cost: 3770, ctr: 0.048, cpc: 29.0, conversions: 10, conversionRate: 0.077, costPerConversion: 377, roas: 2.3, impressionShare: 0.50 },
    },
    {
      id: "c-lb-2", name: "Commercial Restoration", status: "ENABLED",
      metrics: { clicks: 88, impressions: 2100, cost: 2552, ctr: 0.042, cpc: 29.0, conversions: 6, conversionRate: 0.068, costPerConversion: 425, roas: 2.1, impressionShare: 0.44 },
    },
    {
      id: "c-lb-3", name: "Fire & Smoke - Addison", status: "PAUSED",
      metrics: { clicks: 49, impressions: 980, cost: 1341, ctr: 0.050, cpc: 27.4, conversions: 3, conversionRate: 0.061, costPerConversion: 447, roas: 1.9, impressionShare: 0.42 },
    },
  ],
};

function makeTrend(base: KPIMetrics, days = 30): TrendPoint[] {
  const points: TrendPoint[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const jitter = () => 0.7 + Math.random() * 0.6;
    points.push({
      date: d.toISOString().slice(0, 10),
      clicks: Math.round((base.clicks / days) * jitter()),
      cost: Math.round((base.cost / days) * jitter() * 100) / 100,
      conversions: Math.round((base.conversions / days) * jitter()),
    });
  }
  return points;
}

export function getMockData(
  accountId: string,
  _dateRange: string
): MockAccountData {
  const metrics = BASE[accountId] ?? BASE["6605815791"];
  const rawCampaigns = CAMPAIGNS[accountId] ?? CAMPAIGNS["6605815791"];

  const campaigns: Campaign[] = rawCampaigns.map((c) => ({
    ...c,
    health: computeHealth(c.metrics),
  }));

  return {
    metrics,
    campaigns,
    trend: makeTrend(metrics),
  };
}
