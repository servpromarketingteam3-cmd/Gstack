"use client";

import { Insight, AccountData } from "@/lib/types";
import { useState } from "react";
import { Sparkles, AlertTriangle, TrendingUp, CheckCircle, Zap, Loader2 } from "lucide-react";
import clsx from "clsx";

interface Props {
  accounts: AccountData[];
}

const TYPE_CONFIG = {
  leak: { icon: AlertTriangle, color: "text-red-400", bg: "bg-red-950/40 border-red-800/40", label: "Leak" },
  opportunity: { icon: TrendingUp, color: "text-blue-400", bg: "bg-blue-950/40 border-blue-800/40", label: "Opportunity" },
  alert: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-950/40 border-yellow-800/40", label: "Alert" },
  success: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-950/40 border-green-800/40", label: "Win" },
};

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export function InsightsPanel({ accounts }: Props) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ran, setRan] = useState(false);

  async function analyze() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accounts }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      const sorted = [...json.insights].sort(
        (a: Insight, b: Insight) =>
          PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      );
      setInsights(sorted);
      setRan(true);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-[#141414] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/8">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-brand-orange" />
          <h2 className="font-semibold text-white">AI Growth Intelligence</h2>
        </div>
        <button
          onClick={analyze}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
        >
          {loading ? (
            <><Loader2 size={14} className="animate-spin" /> Analyzing…</>
          ) : (
            <><Sparkles size={14} /> {ran ? "Re-analyze" : "Analyze Now"}</>
          )}
        </button>
      </div>

      <div className="p-5">
        {error && (
          <div className="rounded-lg bg-red-950/40 border border-red-800/40 px-4 py-3 text-sm text-red-400 mb-4">
            {error}
          </div>
        )}

        {!ran && !loading && (
          <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
            <Sparkles size={32} className="mb-3 text-gray-700" />
            <p className="font-medium text-gray-400">AI insights not yet generated</p>
            <p className="mt-1 text-sm">Click "Analyze Now" to scan all accounts for leaks, opportunities, and wins.</p>
          </div>
        )}

        {insights.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {insights.map((insight, i) => {
              const cfg = TYPE_CONFIG[insight.type];
              const Icon = cfg.icon;
              return (
                <div
                  key={i}
                  className={clsx("rounded-lg border p-4", cfg.bg)}
                >
                  <div className="flex items-start gap-3">
                    <Icon size={16} className={clsx("mt-0.5 flex-shrink-0", cfg.color)} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={clsx("text-xs font-semibold uppercase tracking-wide", cfg.color)}>
                          {cfg.label}
                        </span>
                        <span className="text-xs text-gray-500">
                          {insight.accountName}
                        </span>
                        {insight.priority === "high" && (
                          <span className="rounded-full bg-red-900/60 px-1.5 py-0.5 text-xs text-red-300">
                            High priority
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-medium text-white text-sm">{insight.title}</p>
                      <p className="mt-1 text-sm text-gray-400">{insight.description}</p>
                      <p className="mt-2 text-sm text-gray-300">
                        <span className="font-medium text-orange-400">→</span>{" "}
                        {insight.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
