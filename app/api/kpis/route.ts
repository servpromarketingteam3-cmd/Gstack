import { NextRequest, NextResponse } from "next/server";
import { ACCOUNTS } from "@/lib/accounts";
import { fetchAccountKPIs, fetchCampaigns } from "@/lib/supermetrics";
import { computeHealth } from "@/lib/thresholds";
import { AccountData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dateRange = searchParams.get("dateRange") ?? "last_30_days";
  const accountId = searchParams.get("accountId");

  const targets = accountId
    ? ACCOUNTS.filter((a) => a.id === accountId)
    : ACCOUNTS;

  try {
    const results: AccountData[] = await Promise.all(
      targets.map(async (account) => {
        const [{ metrics, trend }, campaigns] = await Promise.all([
          fetchAccountKPIs(account.id, dateRange),
          fetchCampaigns(account.id, dateRange),
        ]);

        return {
          accountId: account.id,
          accountName: account.name,
          metrics,
          health: computeHealth(metrics),
          campaigns,
          trend,
        };
      })
    );

    return NextResponse.json({ success: true, data: results });
  } catch (err) {
    console.error("[/api/kpis]", err);
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}
