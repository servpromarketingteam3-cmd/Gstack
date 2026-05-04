"use client";

import clsx from "clsx";
import { HealthStatus } from "@/lib/types";

interface Props {
  label: string;
  value: string;
  sub?: string;
  status?: HealthStatus;
  benchmark?: string;
}

const BORDER: Record<HealthStatus, string> = {
  green: "border-green-600/40",
  yellow: "border-yellow-500/40",
  red: "border-red-600/40",
};

const VALUE_COLOR: Record<HealthStatus, string> = {
  green: "text-green-400",
  yellow: "text-yellow-400",
  red: "text-red-400",
};

export function KPIMetric({ label, value, sub, status, benchmark }: Props) {
  return (
    <div
      className={clsx(
        "rounded-lg border bg-white/5 px-4 py-3",
        status ? BORDER[status] : "border-white/10"
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p
        className={clsx(
          "mt-1 text-2xl font-bold",
          status ? VALUE_COLOR[status] : "text-white"
        )}
      >
        {value}
      </p>
      {sub && (
        <p className="mt-0.5 text-xs text-gray-500">{sub}</p>
      )}
      {benchmark && (
        <p className="mt-0.5 text-xs text-gray-600">Target: {benchmark}</p>
      )}
    </div>
  );
}
