export type HealthStatus = "green" | "yellow" | "red";

export interface Signal {
  metric: string;
  status: HealthStatus;
  value: number;
  formatted: string;
  benchmark: string;
  message: string;
}

export interface HealthScore {
  status: HealthStatus;
  score: number; // 0–100
  signals: Signal[];
}

export interface KPIMetrics {
  clicks: number;
  impressions: number;
  cost: number;
  ctr: number;             // decimal e.g. 0.065 = 6.5%
  cpc: number;             // USD
  conversions: number;
  conversionRate: number;  // decimal
  costPerConversion: number;
  roas: number;
  impressionShare: number; // decimal
}

export interface Campaign {
  id: string;
  name: string;
  status: "ENABLED" | "PAUSED" | "REMOVED";
  metrics: KPIMetrics;
  health: HealthScore;
}

export interface TrendPoint {
  date: string;
  clicks: number;
  cost: number;
  conversions: number;
}

export interface AccountData {
  accountId: string;
  accountName: string;
  metrics: KPIMetrics;
  health: HealthScore;
  campaigns: Campaign[];
  trend: TrendPoint[];
}

export interface Insight {
  type: "leak" | "opportunity" | "alert" | "success";
  accountName: string;
  title: string;
  description: string;
  recommendation: string;
  priority: "high" | "medium" | "low";
  metric?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCall[];
}

export interface ToolCall {
  name: string;
  input: Record<string, unknown>;
  result?: string;
}
