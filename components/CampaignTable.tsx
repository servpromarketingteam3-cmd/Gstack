"use client";

import { Campaign } from "@/lib/types";
import { StatusDot } from "./HealthBadge";
import clsx from "clsx";

interface Props {
  accountId: string;
  campaigns: Campaign[];
  onAction: (accountId: string, campaignId: string, action: string) => void;
}

export function CampaignTable({ accountId, campaigns, onAction }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/8 text-xs text-gray-500 uppercase tracking-wide">
            <th className="px-5 py-2 text-left font-medium">Campaign</th>
            <th className="px-3 py-2 text-right font-medium">CTR</th>
            <th className="px-3 py-2 text-right font-medium">CPC</th>
            <th className="px-3 py-2 text-right font-medium">Conv.</th>
            <th className="px-3 py-2 text-right font-medium">Cost/Conv.</th>
            <th className="px-3 py-2 text-right font-medium">ROAS</th>
            <th className="px-3 py-2 text-right font-medium">Spend</th>
            <th className="px-3 py-2 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((c) => {
            const m = c.metrics;
            const isActive = c.status === "ENABLED";
            return (
              <tr
                key={c.id}
                className={clsx(
                  "border-b border-white/5 transition-colors hover:bg-white/3",
                  !isActive && "opacity-50"
                )}
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <StatusDot status={c.health.status} />
                    <span className={clsx("font-medium", isActive ? "text-white" : "text-gray-500")}>
                      {c.name}
                    </span>
                    {c.status === "PAUSED" && (
                      <span className="text-xs text-yellow-500 border border-yellow-600/40 px-1.5 py-0.5 rounded">
                        Paused
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-300">
                  {(m.ctr * 100).toFixed(2)}%
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-300">
                  ${m.cpc.toFixed(2)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-300">
                  {m.conversions}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-300">
                  ${m.costPerConversion.toFixed(0)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-300">
                  {m.roas.toFixed(2)}x
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-gray-300">
                  ${m.cost.toFixed(0)}
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    onClick={() =>
                      onAction(accountId, c.id, isActive ? "pause" : "enable")
                    }
                    className={clsx(
                      "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-yellow-900/40 text-yellow-400 hover:bg-yellow-900/60"
                        : "bg-green-900/40 text-green-400 hover:bg-green-900/60"
                    )}
                  >
                    {isActive ? "Pause" : "Enable"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
