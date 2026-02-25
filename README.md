# VCi — VC Intelligence Interface

A Harmonic-style VC discovery platform with live enrichment, built with React + Vite.

🔗 **Live Demo:** [vc-intelligence-app-zeta.vercel.app](https://vc-intelligence-app-zeta.vercel.app)  
📦 **GitHub:** [github.com/Devel955/vc-intelligence-app](https://github.com/Devel955/vc-intelligence-app)

---

## Features

- **Companies** — Search, filter by stage/sector, sortable table, pagination, bookmark
- **Company Profile** — Overview, match score, signals timeline, notes, save to list
- **Live Enrichment** — Click "Enrich" to fetch AI-extracted fields: summary, bullets, keywords, signals, sources
- **Lists** — Create lists, add/remove companies, export CSV/JSON (persisted in localStorage)
- **Saved Searches** — Save and re-run searches (persisted in localStorage)
- **Global Search** — Search across all companies instantly
- **Responsive UI** — Dark premium theme with DM Mono + Syne fonts

---

## Tech Stack

- React 18 + Vite
- CSS-in-JS (inline styles + injected style tag)
- localStorage for persistence
- Deployed on Vercel

---

## Setup & Installation

```bash
# Clone the repo
git clone https://github.com/Devel955/vc-intelligence-app.git
cd vc-intelligence-app

# Install dependencies
npm install

# Run locally
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Environment Variables

No environment variables required for the current demo version.

For production enrichment with a real AI scraping API, add the following to `.env`:

```env
VITE_ENRICHMENT_API_KEY=your_api_key_here
VITE_ENRICHMENT_API_URL=https://your-enrichment-endpoint.com
```

> ⚠️ Never expose API keys in the browser. Use a server-side endpoint (e.g., Next.js `/api/enrich`) in production.

---

## Live Enrichment

The enrichment feature simulates an AI scrape pipeline:

1. User clicks **"Enrich"** on a company profile
2. App calls the enrichment function with the company's website
3. Returns: Summary, What They Do, Keywords, Derived Signals, Sources + timestamps

In production, this would call a server-side API route that:
- Fetches public pages (homepage, /about, /blog)
- Runs AI extraction (summary, bullets, keywords, signals)
- Caches results per company
- Returns sources with timestamps

---

## Deployment

Deployed on **Vercel** via GitHub integration.

To deploy your own:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

---

## Project Structure

```
vc-intelligence-app/
├── src/
│   ├── App.jsx        # Main app (all components)
│   ├── main.jsx       # React entry point
│   └── App.css        # Global styles (minimal)
├── public/
├── index.html
├── vite.config.js
└── package.json
```

---

## Assignment Checklist

- [x] App shell: sidebar navigation + global search
- [x] /companies: search + filters + sortable table + pagination
- [x] /companies/[id]: profile with overview, signals, notes, save-to-list
- [x] /lists: create, add/remove companies, export CSV/JSON
- [x] /saved: save and re-run searches
- [x] Live enrichment: summary, bullets, keywords, signals, sources
- [x] localStorage persistence
- [x] Deployed on Vercel
