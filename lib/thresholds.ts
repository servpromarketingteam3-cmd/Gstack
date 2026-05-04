// KPI thresholds calibrated for local emergency restoration services (SERVPRO)
// High-intent keywords → higher CPCs expected; conversions = calls/form fills

import { HealthStatus, Signal, KPIMetrics, HealthScore } from "./types";

interface ThresholdDef {
  label: string;
  format: (v: number) => string;
  benchmark: string;
  // For "higher is better" metrics
  greenMin?: number;
  yellowMin?: number;
  // For "lower is better" metrics
  greenMax?: number;
  yellowMax?: number;
}

const DEFS: Record<keyof Pick<KPIMetrics, "ctr" | "cpc" | "conversionRate" | "costPerConversion" | "impressionShare">, ThresholdDef> = {
  ctr: {
    label: "CTR",
    format: (v) => `${(v * 100).toFixed(2)}%`,
    benchmark: "> 5%",
    greenMin: 0.05,
    yellowMin: 0.03,
  },
  cpc: {
    label: "CPC",
    format: (v) => `$${v.toFixed(2)}`,
    benchmark: "< $20",
    greenMax: 20,
    yellowMax: 40,
  },
  conversionRate: {
    label: "Conv. Rate",
    format: (v) => `${(v * 100).toFixed(2)}%`,
    benchmark: "> 6%",
    greenMin: 0.06,
    yellowMin: 0.03,
  },
  costPerConversion: {
    label: "Cost / Conv.",
    format: (v) => `$${v.toFixed(0)}`,
    benchmark: "< $150",
    greenMax: 150,
    yellowMax: 300,
  },
  impressionShare: {
    label: "Impr. Share",
    format: (v) => `${(v * 100).toFixed(1)}%`,
    benchmark: "> 55%",
    greenMin: 0.55,
    yellowMin: 0.3,
  },
};

function statusFor(def: ThresholdDef, value: number): HealthStatus {
  if (def.greenMin !== undefined) {
    if (value >= def.greenMin) return "green";
    if (def.yellowMin !== undefined && value >= def.yellowMin) return "yellow";
    return "red";
  }
  if (def.greenMax !== undefined) {
    if (value <= def.greenMax) return "green";
    if (def.yellowMax !== undefined && value <= def.yellowMax) return "yellow";
    return "red";
  }
  return "green";
}

function messageFor(def: ThresholdDef, status: HealthStatus, value: number): string {
  const fv = def.format(value);
  if (status === "green") return `${def.label} is healthy at ${fv}`;
  if (status === "yellow") return `${def.label} needs attention at ${fv} (target ${def.benchmark})`;
  return `${def.label} is critical at ${fv} (target ${def.benchmark})`;
}

export function computeHealth(metrics: KPIMetrics): HealthScore {
  const signals: Signal[] = [];

  for (const [key, def] of Object.entries(DEFS) as [keyof typeof DEFS, ThresholdDef][]) {
    const value = metrics[key] as number;
    if (!value || isNaN(value) || !isFinite(value)) continue;

    const status = statusFor(def, value);
    signals.push({
      metric: key,
      status,
      value,
      formatted: def.format(value),
      benchmark: def.benchmark,
      message: messageFor(def, status, value),
    });
  }

  const red = signals.filter((s) => s.status === "red").length;
  const yellow = signals.filter((s) => s.status === "yellow").length;
  const green = signals.filter((s) => s.status === "green").length;
  const total = signals.length || 1;

  const score = Math.round(((green * 100) + (yellow * 50)) / total);
  const status: HealthStatus =
    red >= 2 ? "red" : red >= 1 || yellow >= 2 ? "yellow" : "green";

  return { status, score, signals };
}
