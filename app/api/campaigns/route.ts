import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Campaign action endpoint.
// In production: connect to Google Ads API or Supermetrics campaign management API.
// Google Ads Mutate endpoint: POST https://googleads.googleapis.com/v16/customers/{cid}/campaigns:mutate

export async function PATCH(req: NextRequest) {
  const { accountId, campaignId, action, value } = await req.json();

  if (!accountId || !campaignId || !action) {
    return NextResponse.json(
      { success: false, error: "accountId, campaignId, and action are required" },
      { status: 400 }
    );
  }

  const validActions = ["pause", "enable", "set_budget", "set_bid_modifier"];
  if (!validActions.includes(action)) {
    return NextResponse.json(
      { success: false, error: `Invalid action. Must be one of: ${validActions.join(", ")}` },
      { status: 400 }
    );
  }

  if (process.env.USE_MOCK_DATA === "true") {
    return NextResponse.json({
      success: true,
      message: `[MOCK] Campaign ${campaignId} → ${action}${value !== undefined ? ` (value: ${value})` : ""} applied successfully.`,
      campaignId,
      action,
      value,
    });
  }

  // Production: call Google Ads API
  // const googleAdsClient = new GoogleAdsClient({ ... });
  // await googleAdsClient.campaigns.mutate(accountId, campaignId, action, value);

  return NextResponse.json({
    success: false,
    error: "Live campaign management requires GOOGLE_ADS_DEVELOPER_TOKEN and credentials. See .env.example.",
  }, { status: 501 });
}
