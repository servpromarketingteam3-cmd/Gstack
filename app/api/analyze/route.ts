import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { AccountData, Insight } from "@/lib/types";

export const dynamic = "force-dynamic";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { accounts }: { accounts: AccountData[] } = await req.json();

  const summary = accounts
    .map((a) => {
      const m = a.metrics;
      const leaky = a.health.signals
        .filter((s) => s.status !== "green")
        .map((s) => s.message)
        .join("; ");
      return `
Account: ${a.accountName} (health: ${a.health.status}, score: ${a.health.score}/100)
  Spend: $${m.cost.toFixed(0)} | Clicks: ${m.clicks} | CTR: ${(m.ctr * 100).toFixed(2)}%
  CPC: $${m.cpc.toFixed(2)} | Conv: ${m.conversions} | Conv Rate: ${(m.conversionRate * 100).toFixed(2)}%
  Cost/Conv: $${m.costPerConversion.toFixed(0)} | ROAS: ${m.roas.toFixed(2)} | Impr Share: ${(m.impressionShare * 100).toFixed(1)}%
  Issues: ${leaky || "none"}
  Campaigns: ${a.campaigns.map((c) => `${c.name} (${c.status}, health:${c.health.status})`).join(", ")}
`.trim();
    })
    .join("\n\n");

  const prompt = `You are a Google Ads performance analyst for SERVPRO, a local emergency restoration franchise in the Chicago suburbs. Analyze the following account data and return a JSON array of insights.

${summary}

Return a JSON array where each item is:
{
  "type": "leak" | "opportunity" | "alert" | "success",
  "accountName": string,
  "title": string (concise, <10 words),
  "description": string (1-2 sentences explaining the problem/opportunity),
  "recommendation": string (1-2 sentences, specific and actionable),
  "priority": "high" | "medium" | "low",
  "metric": string (optional, the main KPI involved)
}

Focus on:
- "leak" items: wasted spend, high cost/conv, low CTR indicating poor ad relevance
- "opportunity" items: low impression share (budget or rank), paused campaigns that could drive growth
- "alert" items: budget issues, disapproved ads, conversion tracking gaps
- "success" items: strong performers worth scaling

Return ONLY the JSON array, no markdown, no explanation.`;

  try {
    const msg = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      system: "You are a precise Google Ads analyst. Return only valid JSON arrays.",
      messages: [{ role: "user", content: prompt }],
    });

    const text = msg.content[0].type === "text" ? msg.content[0].text : "[]";
    const insights: Insight[] = JSON.parse(text.trim());

    return NextResponse.json({ success: true, insights });
  } catch (err) {
    console.error("[/api/analyze]", err);
    return NextResponse.json(
      { success: false, error: String(err), insights: [] },
      { status: 500 }
    );
  }
}
