import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { AccountData, ChatMessage } from "@/lib/types";

export const dynamic = "force-dynamic";

const client = new Anthropic();

const TOOLS: Anthropic.Tool[] = [
  {
    name: "pause_campaign",
    description: "Pause a campaign to stop it from spending.",
    input_schema: {
      type: "object",
      properties: {
        accountId: { type: "string", description: "Google Ads account ID" },
        campaignId: { type: "string", description: "Campaign ID to pause" },
        campaignName: { type: "string", description: "Campaign name for confirmation" },
      },
      required: ["accountId", "campaignId", "campaignName"],
    },
  },
  {
    name: "enable_campaign",
    description: "Enable (unpause) a paused campaign.",
    input_schema: {
      type: "object",
      properties: {
        accountId: { type: "string", description: "Google Ads account ID" },
        campaignId: { type: "string", description: "Campaign ID to enable" },
        campaignName: { type: "string", description: "Campaign name for confirmation" },
      },
      required: ["accountId", "campaignId", "campaignName"],
    },
  },
  {
    name: "set_campaign_budget",
    description: "Update a campaign's daily budget.",
    input_schema: {
      type: "object",
      properties: {
        accountId: { type: "string", description: "Google Ads account ID" },
        campaignId: { type: "string", description: "Campaign ID" },
        campaignName: { type: "string", description: "Campaign name" },
        dailyBudgetUsd: { type: "number", description: "New daily budget in USD" },
      },
      required: ["accountId", "campaignId", "campaignName", "dailyBudgetUsd"],
    },
  },
  {
    name: "get_account_summary",
    description: "Get the current performance summary for a specific account.",
    input_schema: {
      type: "object",
      properties: {
        accountName: { type: "string", description: "Account name to summarize" },
      },
      required: ["accountName"],
    },
  },
];

async function executeTool(
  name: string,
  input: Record<string, unknown>,
  accounts: AccountData[]
): Promise<string> {
  switch (name) {
    case "pause_campaign":
    case "enable_campaign": {
      const action = name === "pause_campaign" ? "pause" : "enable";
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/api/campaigns`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: input.accountId,
            campaignId: input.campaignId,
            action,
          }),
        }
      );
      const json = await res.json();
      return json.message ?? json.error ?? "Action applied.";
    }

    case "set_campaign_budget": {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/api/campaigns`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accountId: input.accountId,
            campaignId: input.campaignId,
            action: "set_budget",
            value: input.dailyBudgetUsd,
          }),
        }
      );
      const json = await res.json();
      return json.message ?? json.error ?? "Budget updated.";
    }

    case "get_account_summary": {
      const name = String(input.accountName).toLowerCase();
      const account = accounts.find((a) =>
        a.accountName.toLowerCase().includes(name)
      );
      if (!account) return `Account "${input.accountName}" not found.`;
      const m = account.metrics;
      return `${account.accountName}: Health ${account.health.status} (${account.health.score}/100). Spend $${m.cost.toFixed(0)}, CTR ${(m.ctr * 100).toFixed(2)}%, CPC $${m.cpc.toFixed(2)}, ${m.conversions} conversions @ $${m.costPerConversion.toFixed(0)}/conv, ROAS ${m.roas.toFixed(2)}x. Issues: ${account.health.signals.filter((s) => s.status !== "green").map((s) => s.message).join("; ") || "none"}.`;
    }

    default:
      return "Unknown tool.";
  }
}

export async function POST(req: NextRequest) {
  const {
    messages,
    accounts,
  }: { messages: ChatMessage[]; accounts: AccountData[] } = await req.json();

  const accountContext = accounts
    .map(
      (a) =>
        `- ${a.accountName} (${a.accountId}): health=${a.health.status}, spend=$${a.metrics.cost.toFixed(0)}, campaigns=[${a.campaigns.map((c) => `${c.name}(${c.id},${c.status})`).join(", ")}]`
    )
    .join("\n");

  const systemPrompt = `You are SERVPRO's Growth Intelligence assistant. You help managers understand performance and take action on their Google Ads campaigns.

Current account data:
${accountContext}

You can:
- Analyze performance and explain what's leaky or performing well
- Pause/enable campaigns when asked
- Update campaign budgets
- Get detailed account summaries

Always be specific with numbers. When making changes, confirm what you did. If asked to make a change you're unsure about, ask for clarification first.`;

  const anthropicMessages: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  try {
    let response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      tools: TOOLS,
      messages: anthropicMessages,
    });

    // Agentic tool-use loop
    while (response.stop_reason === "tool_use") {
      const toolUseBlocks = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
      );

      const toolResults: Anthropic.MessageParam = {
        role: "user",
        content: await Promise.all(
          toolUseBlocks.map(async (block) => ({
            type: "tool_result" as const,
            tool_use_id: block.id,
            content: await executeTool(
              block.name,
              block.input as Record<string, unknown>,
              accounts
            ),
          }))
        ),
      };

      anthropicMessages.push({ role: "assistant", content: response.content });
      anthropicMessages.push(toolResults);

      response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system: systemPrompt,
        tools: TOOLS,
        messages: anthropicMessages,
      });
    }

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return NextResponse.json({ success: true, reply: text });
  } catch (err) {
    console.error("[/api/chat]", err);
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}
