"use client";

import { useState, useEffect, useCallback } from "react";
import { AccountData } from "@/lib/types";
import { Header } from "@/components/Header";
import { AccountCard } from "@/components/AccountCard";
import { InsightsPanel } from "@/components/InsightsPanel";
import { ChatPanel } from "@/components/ChatPanel";
import { Loader2, AlertCircle } from "lucide-react";
import { HealthBadge } from "@/components/HealthBadge";

const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export default function Dashboard() {
  const [accounts, setAccounts] = useState<AccountData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState("last_30_days");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchData = useCallback(async (range: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/kpis?dateRange=${range}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setAccounts(json.data);
      setLastUpdated(new Date());
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(dateRange);
  }, [dateRange, fetchData]);

  // Auto-refresh
  useEffect(() => {
    const timer = setInterval(() => fetchData(dateRange), REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [dateRange, fetchData]);

  async function handleAction(accountId: string, campaignId: string, action: string) {
    try {
      const res = await fetch("/api/campaigns", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId, campaignId, action }),
      });
      const json = await res.json();
      setActionFeedback(json.message ?? json.error ?? "Action applied.");
      setTimeout(() => setActionFeedback(null), 4000);
      if (json.success) fetchData(dateRange);
    } catch (e) {
      setActionFeedback(`Error: ${e}`);
      setTimeout(() => setActionFeedback(null), 4000);
    }
  }

  // Aggregate health for header summary
  const redCount = accounts.filter((a) => a.health.status === "red").length;
  const yellowCount = accounts.filter((a) => a.health.status === "yellow").length;
  const greenCount = accounts.filter((a) => a.health.status === "green").length;
  const totalSpend = accounts.reduce((s, a) => s + a.metrics.cost, 0);
  const totalConversions = accounts.reduce((s, a) => s + a.metrics.conversions, 0);
  const avgROAS =
    accounts.length > 0
      ? accounts.reduce((s, a) => s + a.metrics.roas, 0) / accounts.length
      : 0;

  return (
    <div className="min-h-screen bg-[#0d0d0d]">
      <Header
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRefresh={() => fetchData(dateRange)}
        loading={loading}
        lastUpdated={lastUpdated}
      />

      <main className="mx-auto max-w-7xl px-6 py-6 space-y-6">
        {/* Action feedback toast */}
        {actionFeedback && (
          <div className="fixed bottom-6 right-6 z-50 max-w-sm rounded-xl border border-white/10 bg-[#1a1a1a] px-5 py-3 shadow-2xl text-sm text-white">
            {actionFeedback}
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-800/40 bg-red-950/30 px-5 py-4 text-sm text-red-300">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Failed to load KPI data</p>
              <p className="mt-0.5 text-red-400/80">{error}</p>
            </div>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && accounts.length === 0 && (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={28} className="animate-spin text-orange-500" />
              <p className="text-sm text-gray-500">Loading live KPI data…</p>
            </div>
          </div>
        )}

        {accounts.length > 0 && (
          <>
            {/* Summary bar */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/8 bg-[#141414] px-5 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Portfolio Overview</p>
                <p className="text-sm text-white mt-0.5 font-medium">
                  4 accounts · ${totalSpend.toFixed(0)} total spend · {totalConversions} conversions · {avgROAS.toFixed(2)}x avg ROAS
                </p>
              </div>
              <div className="flex items-center gap-2">
                {greenCount > 0 && <HealthBadge status="green" size="sm" />}
                {yellowCount > 0 && (
                  <span className="text-xs text-yellow-400">{yellowCount} at risk</span>
                )}
                {redCount > 0 && (
                  <span className="text-xs text-red-400 font-semibold">{redCount} critical</span>
                )}
              </div>
            </div>

            {/* Account cards */}
            <div className="space-y-4">
              {accounts
                .sort((a, b) => {
                  const order = { red: 0, yellow: 1, green: 2 };
                  return order[a.health.status] - order[b.health.status];
                })
                .map((account) => (
                  <AccountCard
                    key={account.accountId}
                    account={account}
                    onAction={handleAction}
                  />
                ))}
            </div>

            {/* AI Insights */}
            <InsightsPanel accounts={accounts} />

            {/* Chat interface */}
            <ChatPanel accounts={accounts} />
          </>
        )}
      </main>
    </div>
  );
}
