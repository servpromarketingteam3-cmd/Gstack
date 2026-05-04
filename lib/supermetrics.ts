// Supermetrics Data API client
// Docs: https://hub.supermetrics.com/developer/api
// Auth: API key from https://hub.supermetrics.com/api-keys

import { KPIMetrics, Campaign, TrendPoint } from "./types";
import { computeHealth } from "./thresholds";
import { getMockData } from "./mockData";

const API_URL = "https://api.supermetrics.com/enterprise/v2/query/data/json";

const KPI_FIELDS = [
  "Clicks",
  "Impressions",
  "Cost_usd",
  "Ctr",
  "CPC",
  "Conversions",
  "ConversionRate",
  "CostPerConversion",
  "ROAS",
  "ImpressionShare",
];

const CAMPAIGN_FIELDS = [
  "CampaignID",
  "Campaignname",
  "Campaignstatus",
  "Clicks",
  "Impressions",
  "Cost_usd",
  "Ctr",
  "CPC",
  "Conversions",
  "ConversionRate",
  "CostPerConversion",
  "ROAS",
  "ImpressionShare",
];

const TREND_FIELDS = ["Date", "Clicks", "Cost_usd", "Conversions"];

interface RawRow {
  [key: string]: string | number;
}

async function query(
  dsAccounts: string[],
  fields: string[],
  dateRange: string
): Promise<RawRow[]> {
  const apiKey = process.env.SUPERMETRICS_API_KEY;
  if (!apiKey) throw new Error("SUPERMETRICS_API_KEY not set");

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      ds_id: "AW",
      ds_accounts: dsAccounts,
      fields,
      settings: { date_range_type: dateRange },
    }),
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`Supermetrics API ${res.status}: ${await res.text()}`);
  }

  const json = await res.json();

  // Handle async job pattern
  if (json.schedule_id) {
    return pollJob(json.schedule_id, apiKey, fields);
  }

  return buildRows(json.data?.rows ?? [], json.data?.columns ?? fields);
}

async function pollJob(
  scheduleId: string,
  apiKey: string,
  fields: string[]
): Promise<RawRow[]> {
  for (let i = 0; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const res = await fetch(`${API_URL}?schedule_id=${scheduleId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const json = await res.json();
    if (json.success && json.data?.rows) {
      return buildRows(json.data.rows, json.data.columns ?? fields);
    }
  }
  throw new Error("Supermetrics query timed out");
}

function buildRows(
  rows: (string | number)[][],
  columns: string[]
): RawRow[] {
  return rows.map((row) => {
    const obj: RawRow = {};
    columns.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

function parseMetrics(row: RawRow): KPIMetrics {
  const n = (key: string) => Number(row[key]) || 0;
  return {
    clicks: n("Clicks"),
    impressions: n("Impressions"),
    cost: n("Cost_usd"),
    ctr: n("Ctr"),
    cpc: n("CPC"),
    conversions: n("Conversions"),
    conversionRate: n("ConversionRate"),
    costPerConversion: n("CostPerConversion"),
    roas: n("ROAS"),
    impressionShare: n("ImpressionShare"),
  };
}

export async function fetchAccountKPIs(
  accountId: string,
  dateRange: string
): Promise<{ metrics: KPIMetrics; trend: TrendPoint[] }> {
  if (process.env.USE_MOCK_DATA === "true") {
    return getMockData(accountId, dateRange);
  }

  const [kpiRows, trendRows] = await Promise.all([
    query([accountId], KPI_FIELDS, dateRange),
    query([accountId], TREND_FIELDS, dateRange),
  ]);

  const metrics = kpiRows.length
    ? parseMetrics(kpiRows[0])
    : zeroMetrics();

  const trend: TrendPoint[] = trendRows.map((r) => ({
    date: String(r["Date"]),
    clicks: Number(r["Clicks"]) || 0,
    cost: Number(r["Cost_usd"]) || 0,
    conversions: Number(r["Conversions"]) || 0,
  }));

  return { metrics, trend };
}

export async function fetchCampaigns(
  accountId: string,
  dateRange: string
): Promise<Campaign[]> {
  if (process.env.USE_MOCK_DATA === "true") {
    const mock = getMockData(accountId, dateRange);
    return mock.campaigns;
  }

  const rows = await query([accountId], CAMPAIGN_FIELDS, dateRange);
  return rows
    .filter((r) => String(r["Campaignstatus"]) !== "REMOVED")
    .map((r) => {
      const metrics = parseMetrics(r);
      return {
        id: String(r["CampaignID"]),
        name: String(r["Campaignname"]),
        status: String(r["Campaignstatus"]) as Campaign["status"],
        metrics,
        health: computeHealth(metrics),
      };
    });
}

function zeroMetrics(): KPIMetrics {
  return {
    clicks: 0, impressions: 0, cost: 0, ctr: 0, cpc: 0,
    conversions: 0, conversionRate: 0, costPerConversion: 0,
    roas: 0, impressionShare: 0,
  };
}
