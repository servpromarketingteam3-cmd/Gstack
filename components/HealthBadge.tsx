"use client";

import { HealthStatus } from "@/lib/types";
import clsx from "clsx";

interface Props {
  status: HealthStatus;
  score?: number;
  size?: "sm" | "md" | "lg";
}

const COLORS: Record<HealthStatus, string> = {
  green: "bg-green-500 text-white",
  yellow: "bg-yellow-500 text-black",
  red: "bg-red-500 text-white",
};

const LABELS: Record<HealthStatus, string> = {
  green: "Healthy",
  yellow: "At Risk",
  red: "Critical",
};

const DOT: Record<HealthStatus, string> = {
  green: "bg-green-400",
  yellow: "bg-yellow-400",
  red: "bg-red-400",
};

export function HealthBadge({ status, score, size = "md" }: Props) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        COLORS[status],
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-3 py-1 text-sm",
        size === "lg" && "px-4 py-1.5 text-base"
      )}
    >
      <span className={clsx("rounded-full", DOT[status], size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2")} />
      {LABELS[status]}
      {score !== undefined && <span className="opacity-80">· {score}</span>}
    </span>
  );
}

export function StatusDot({ status }: { status: HealthStatus }) {
  return (
    <span
      className={clsx(
        "inline-block h-2.5 w-2.5 rounded-full",
        status === "green" && "bg-green-400",
        status === "yellow" && "bg-yellow-400",
        status === "red" && "bg-red-500"
      )}
    />
  );
}
