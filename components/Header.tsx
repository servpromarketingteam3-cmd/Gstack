"use client";

import { RefreshCw } from "lucide-react";
import clsx from "clsx";

const DATE_RANGES = [
  { value: "last_7_days", label: "7 days" },
  { value: "last_14_days", label: "14 days" },
  { value: "last_30_days", label: "30 days" },
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
];

interface Props {
  dateRange: string;
  onDateRangeChange: (range: string) => void;
  onRefresh: () => void;
  loading: boolean;
  lastUpdated: Date | null;
}

export function Header({ dateRange, onDateRangeChange, onRefresh, loading, lastUpdated }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-white/8 bg-[#0d0d0d]/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-orange-600">
            <span className="text-sm font-bold text-white">SP</span>
          </div>
          <div>
            <h1 className="font-bold text-white leading-none">SERVPRO</h1>
            <p className="text-xs text-gray-500 leading-none mt-0.5">Growth Intelligence</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="hidden text-xs text-gray-600 sm:block">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}

          {/* Date range picker */}
          <div className="flex rounded-lg border border-white/10 bg-white/5 overflow-hidden">
            {DATE_RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => onDateRangeChange(r.value)}
                className={clsx(
                  "px-3 py-1.5 text-xs font-medium transition-colors",
                  dateRange === r.value
                    ? "bg-orange-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-400 transition-colors hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={12} className={clsx(loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
}
