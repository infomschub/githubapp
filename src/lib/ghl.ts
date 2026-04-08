/**
 * GoHighLevel (GHL) API integration
 * Fetches contacts (leads) and appointments data
 */

const GHL_API_BASE = "https://services.leadconnectorhq.com";

interface GhlContact {
  id: string;
  dateAdded: string;
}

interface GhlContactsResponse {
  contacts: GhlContact[];
  meta?: { nextPageUrl?: string; total?: number };
}

interface GhlAppointment {
  id: string;
  status: string;
  startTime: string;
}

interface GhlCalendarEventsResponse {
  events: GhlAppointment[];
}

export interface GhlDailyMetrics {
  date: string; // YYYY-MM-DD
  leads: number;
  bookedAppointments: number;
}

/**
 * Fetch all contacts (leads) created between two dates
 */
async function fetchGhlContacts(
  locationId: string,
  apiKey: string,
  startDate: string,
  endDate: string
): Promise<GhlContact[]> {
  const contacts: GhlContact[] = [];
  let hasMore = true;
  let offset = 0;
  const limit = 100;

  while (hasMore) {
    const url = new URL(`${GHL_API_BASE}/contacts/`);
    url.searchParams.set("locationId", locationId);
    url.searchParams.set("startAfter", `${startDate}T00:00:00Z`);
    url.searchParams.set("startBefore", `${endDate}T23:59:59Z`);
    url.searchParams.set("limit", String(limit));
    url.searchParams.set("skip", String(offset));

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Version: "2021-07-28",
      },
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`GHL Contacts API error: ${res.status} - ${err}`);
    }

    const json: GhlContactsResponse = await res.json();
    contacts.push(...(json.contacts || []));

    if (!json.contacts || json.contacts.length < limit) {
      hasMore = false;
    } else {
      offset += limit;
    }
  }

  return contacts;
}

/**
 * Fetch booked appointments in a date range using the calendar events endpoint
 */
async function fetchGhlAppointments(
  locationId: string,
  apiKey: string,
  startDate: string,
  endDate: string
): Promise<GhlAppointment[]> {
  const url = new URL(`${GHL_API_BASE}/calendars/events`);
  url.searchParams.set("locationId", locationId);
  url.searchParams.set("startTime", `${startDate}T00:00:00Z`);
  url.searchParams.set("endTime", `${endDate}T23:59:59Z`);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Version: "2021-07-28",
    },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`GHL Calendar API error: ${res.status} - ${err}`);
  }

  const json: GhlCalendarEventsResponse = await res.json();
  return json.events || [];
}

/**
 * Aggregate contacts and appointments into daily buckets
 */
export async function fetchGhlMetrics(
  locationId: string,
  apiKey: string,
  startDate: string,
  endDate: string
): Promise<GhlDailyMetrics[]> {
  const [contacts, appointments] = await Promise.all([
    fetchGhlContacts(locationId, apiKey, startDate, endDate),
    fetchGhlAppointments(locationId, apiKey, startDate, endDate),
  ]);

  // Build daily map
  const dailyMap: Record<string, { leads: number; booked: number }> = {};

  for (const c of contacts) {
    const day = c.dateAdded.slice(0, 10);
    if (!dailyMap[day]) dailyMap[day] = { leads: 0, booked: 0 };
    dailyMap[day].leads++;
  }

  for (const a of appointments) {
    // Count booked/confirmed appointments
    if (["booked", "confirmed", "showed_up"].includes(a.status?.toLowerCase())) {
      const day = a.startTime.slice(0, 10);
      if (!dailyMap[day]) dailyMap[day] = { leads: 0, booked: 0 };
      dailyMap[day].booked++;
    }
  }

  return Object.entries(dailyMap).map(([date, m]) => ({
    date,
    leads: m.leads,
    bookedAppointments: m.booked,
  }));
}
