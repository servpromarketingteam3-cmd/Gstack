"use client";

import { AccountData } from "@/lib/types";
import { HealthBadge } from "./HealthBadge";
import { KPIMetric } from "./KPIMetric";
import { SparkLine } from "./SparkLine";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CampaignTable } from "./CampaignTable";

interface Props {
  account: AccountData;
  onAction: (accountId: string, campaignId: string, action: string) => void;
}

export function AccountCard({ account, onAction }: Props) {
  const [expanded, setExpanded] = useState(false);
  const m = account.metrics;

  const signals = account.health.signals;
  const signalMap = Object.fromEntries(signals.map((s) => [s.metric, s]));

  return (
    <div className="rounded-xl border border-white/10 bg-[#141414] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/8">
        <div>
          <h3 className="font-semibold text-white">{account.accountName}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            ${m.cost.toFixed(0)} spend · {m.clicks.toLocaleString()} clicks
          </p>
        </div>
        <HealthBadge status={account.health.status} score={account.health.score} />
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3 lg:grid-cols-5">
        <KPIMetric
          label="CTR"
          value={`${(m.ctr * 100).toFixed(2)}%`}
          benchmark="> 5%"
          status={signalMap["ctr"]?.status}
        />
        <KPIMetric
          label="CPC"
          value={`$${m.cpc.toFixed(2)}`}
          benchmark="< $20"
          status={signalMap["cpc"]?.status}
        />
        <KPIMetric
          label="Conv. Rate"
          value={`${(m.conversionRate * 100).toFixed(2)}%`}
          benchmark="> 6%"
          status={signalMap["conversionRate"]?.status}
        />
        <KPIMetric
          label="Cost / Conv."
          value={`$${m.costPerConversion.toFixed(0)}`}
          benchmark="< $150"
          status={signalMap["costPerConversion"]?.status}
        />
        <KPIMetric
          label="Impr. Share"
          value={`${(m.impressionShare * 100).toFixed(1)}%`}
          benchmark="> 55%"
          status={signalMap["impressionShare"]?.status}
        />
      </div>

      {/* Spark + Additional stats */}
      <div className="grid grid-cols-3 gap-3 px-4 pb-3">
        <div>
          <p className="text-xs text-gray-500 mb-1">Conversions (30d)</p>
          <SparkLine data={account.trend} field="conversions" color="#22c55e" />
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Clicks (30d)</p>
          <SparkLine data={account.trend} field="clicks" color="#f97316" />
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Spend (30d)</p>
          <SparkLine data={account.trend} field="cost" color="#60a5fa" />
        </div>
      </div>

      {/* Summary stats row */}
      <div className="flex gap-6 px-5 py-2 bg-white/3 text-sm border-t border-white/8">
        <span className="text-gray-400">
          Conversions: <strong className="text-white">{m.conversions}</strong>
        </span>
        <span className="text-gray-400">
          ROAS: <strong className="text-white">{m.roas.toFixed(2)}x</strong>
        </span>
        <span className="text-gray-400">
          Impressions: <strong className="text-white">{m.impressions.toLocaleString()}</strong>
        </span>
      </div>

      {/* Campaign expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-5 py-3 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
      >
        <span>
          {account.campaigns.length} campaigns
          {account.campaigns.filter((c) => c.status === "PAUSED").length > 0 && (
            <span className="ml-2 text-yellow-500">
              · {account.campaigns.filter((c) => c.status === "PAUSED").length} paused
            </span>
          )}
        </span>
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {expanded && (
        <div className="border-t border-white/8">
          <CampaignTable
            accountId={account.accountId}
            campaigns={account.campaigns}
            onAction={onAction}
          />
        </div>
      )}
    </div>
  );
}
