# Left Seat Culture Fly-In Planner

A Cloudflare Pages + Pages Functions + D1 web app for collecting anonymous departure-airfield preferences and ranking practical fly-in venues.

## What is included
- Anonymous submissions (no names, emails or home addresses)
- Shared participant map using Leaflet/OpenStreetMap
- Ranked destination suggestions based on estimated flight time, stated maximum flight time, runway, fuel and café preferences
- Basic duplicate protection using a one-way hash of IP + date + airfield
- Admin-only database reset endpoint

## Deploy through Cloudflare (recommended)

### 1. Put the project on GitHub
Create a new private or public GitHub repository, then upload every file in this folder.

### 2. Create the D1 database
In Cloudflare Dashboard:
- **Storage & Databases → D1 SQL Database → Create**
- Name it `flyin-planner`
- Open the database console and run the contents of `schema.sql`
- Copy its Database ID

### 3. Edit `wrangler.toml`
Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` with the copied ID, commit and push.

### 4. Create the Pages project
In Cloudflare:
- **Workers & Pages → Create → Pages → Connect to Git**
- Select the repository
- Framework preset: **None**
- Build command: leave blank
- Build output directory: `public`
- Deploy

### 5. Bind D1 to the Pages project
Open the Pages project:
- **Settings → Bindings → Add → D1 database**
- Variable name: `DB`
- Select `flyin-planner`
- Save and redeploy

### 6. Add an admin token
- **Settings → Variables and Secrets**
- Add encrypted variable `ADMIN_TOKEN` with a long random value
- Redeploy

### 7. Add your domain
- **Custom domains → Set up a custom domain**
- Suggested: `flyin.leftseatculture.co.uk`

## Reset all submissions
Send a POST request to `/api/reset` with header `x-admin-token: YOUR_ADMIN_TOKEN`.

Example:
```bash
curl -X POST https://flyin.leftseatculture.co.uk/api/reset \
  -H "x-admin-token: YOUR_ADMIN_TOKEN"
```

## Important limitations
- The included airfield data is a starter dataset, not an authoritative aeronautical database.
- Amenities, runway surfaces and availability can change.
- The output is a social planning aid only. Pilots must check current AIP/Pooleys/airfield information, NOTAMs, weather, PPR and aircraft limitations.
- Before public launch, review and expand `public/airfields.js` for the airfields your community is likely to use.
