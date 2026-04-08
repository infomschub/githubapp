# Agency Reporting Dashboard

A real-time reporting dashboard for Facebook Ads and GoHighLevel (GHL) data, built for agencies managing multiple client accounts.

## Features

- **4 Key Metrics** with 4 time windows each (Last 7 Days, Last 30 Days, Last 60 Days, Lifetime):
  - Total Ad Spend (from Facebook Ads)
  - Total Leads in Ads Manager (from Facebook Ads)
  - Total Leads in GHL
  - Total Booked Appointments in GHL

- **Multi-client agency view** — each client has its own tab
- **Shareable private links** — share a unique URL with each client (no login required)
- **Auto-refreshing** — dashboards update every 60 seconds
- **GHL embeddable** — can be added as a custom tab inside GoHighLevel via iframe
- **Facebook Ads + GHL integration** — pulls data directly from both platforms

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env and set SYNC_SECRET to a strong random string
```

### 3. Initialize database

```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Run development server

```bash
npm run dev
```

Visit `http://localhost:3000/dashboard` to access the agency dashboard.

## Adding Clients

1. Click **"+ Add Client"** in the dashboard
2. Enter the client name
3. Add Facebook Ads credentials (Ad Account ID + Access Token)
4. Add GHL credentials (Location ID + API Key)
5. Click **"Add Client"**

## Syncing Data

### Manual Sync

Click the **"Sync Data"** button in the dashboard header.

### Automated Sync (via cron)

Set up a cron job or external scheduler to call:

```bash
curl -X POST https://your-domain.com/api/sync \
  -H "x-sync-secret: YOUR_SYNC_SECRET"
```

This syncs data for all clients. To sync a single client:

```bash
curl -X POST "https://your-domain.com/api/sync?clientId=CLIENT_ID" \
  -H "x-sync-secret: YOUR_SYNC_SECRET"
```

## Sharing Dashboards with Clients

Each client gets a unique private link like:

```
https://your-domain.com/share/abc123-def456-...
```

- No login required — clients just open the link
- Auto-refreshes every 60 seconds
- You can regenerate a client's link to revoke the old one

## Embedding in GHL as a Custom Tab

1. In GHL, go to **Settings > Custom Tabs**
2. Add a new tab with the iframe URL:
   ```
   https://your-domain.com/share/CLIENT_SHARE_TOKEN
   ```
3. The dashboard is configured to allow iframe embedding on all origins

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Prisma** (SQLite — swap to PostgreSQL for production)
- **Facebook Marketing API** (v21.0)
- **GHL API** (v2)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List all clients |
| POST | `/api/clients` | Create a new client |
| PUT | `/api/clients/:id` | Update client config |
| DELETE | `/api/clients/:id` | Delete a client |
| POST | `/api/clients/:id/regenerate-token` | Regenerate share link |
| GET | `/api/metrics?clientId=xxx` | Get metrics for a client |
| GET | `/api/metrics` | Get metrics for all clients |
| GET | `/api/metrics/share/:token` | Public metrics endpoint (shared link) |
| POST | `/api/sync` | Trigger data sync (requires x-sync-secret header) |

## Production Deployment

For production, consider:
- Switching from SQLite to PostgreSQL (update `datasource` in `schema.prisma`)
- Deploying to Vercel, Railway, or similar
- Setting up a cron job for automated data sync (every 15-30 minutes recommended)
- Using a secrets manager for API keys
