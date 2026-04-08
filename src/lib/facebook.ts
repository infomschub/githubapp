/**
 * Facebook Marketing API integration
 * Fetches ad spend and lead data from Facebook Ads Manager
 */

const FB_GRAPH_API = "https://graph.facebook.com/v21.0";

interface FbInsight {
  spend: string;
  actions?: { action_type: string; value: string }[];
  date_start: string;
  date_stop: string;
}

interface FbInsightsResponse {
  data: FbInsight[];
  paging?: { next?: string };
}

export interface FbDailyMetrics {
  date: string; // YYYY-MM-DD
  spend: number;
  leads: number;
}

/**
 * Fetch daily ad insights for a given date range
 */
export async function fetchFbInsights(
  adAccountId: string,
  accessToken: string,
  since: string, // YYYY-MM-DD
  until: string  // YYYY-MM-DD
): Promise<FbDailyMetrics[]> {
  const url = new URL(`${FB_GRAPH_API}/act_${adAccountId}/insights`);
  url.searchParams.set("access_token", accessToken);
  url.searchParams.set("fields", "spend,actions");
  url.searchParams.set("time_range", JSON.stringify({ since, until }));
  url.searchParams.set("time_increment", "1"); // daily breakdown
  url.searchParams.set("limit", "500");

  const results: FbDailyMetrics[] = [];
  let nextUrl: string | null = url.toString();

  while (nextUrl) {
    const res = await fetch(nextUrl);
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Facebook API error: ${res.status} - ${err}`);
    }

    const json: FbInsightsResponse = await res.json();

    for (const row of json.data) {
      const leads =
        row.actions?.find((a) => a.action_type === "lead")?.value ?? "0";
      results.push({
        date: row.date_start,
        spend: parseFloat(row.spend) || 0,
        leads: parseInt(leads, 10) || 0,
      });
    }

    nextUrl = json.paging?.next ?? null;
  }

  return results;
}
