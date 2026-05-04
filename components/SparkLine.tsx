"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  Tooltip,
  YAxis,
} from "recharts";
import { TrendPoint } from "@/lib/types";

interface Props {
  data: TrendPoint[];
  field: keyof Pick<TrendPoint, "clicks" | "cost" | "conversions">;
  color?: string;
}

export function SparkLine({ data, field, color = "#f97316" }: Props) {
  return (
    <ResponsiveContainer width="100%" height={56}>
      <LineChart data={data}>
        <YAxis domain={["auto", "auto"]} hide />
        <Tooltip
          contentStyle={{
            background: "#1a1a1a",
            border: "1px solid #333",
            borderRadius: 6,
            fontSize: 11,
          }}
          labelStyle={{ color: "#9ca3af" }}
          formatter={(v: number) =>
            field === "cost" ? [`$${v.toFixed(0)}`, field] : [v, field]
          }
        />
        <Line
          type="monotone"
          dataKey={field}
          stroke={color}
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
