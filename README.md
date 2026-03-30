# Manufacturing Failure Analysis

Interactive React application for analyzing manufacturing machine failures and identifying unfavorable operating conditions.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy on Railway

1. Push this project to a GitHub repository
2. Go to [railway.app](https://railway.app) and create a new project
3. Connect your GitHub repo
4. Railway will auto-detect the config from `railway.json` and deploy

The app will be built with `npm run build` and served via `node server.js`.

## Tech Stack

- **React 18** + **Vite 5** — Fast development and build
- **Plotly.js** — Interactive charts (histograms, heatmaps, box plots, scatter plots)
- **Tailwind CSS** — Utility-first styling
- **Express** — Production server for Railway

## Features

- **Dashboard** — KPIs, failure distribution, failure rate by product quality
- **Operating Conditions** — Overlaid histograms comparing failure vs. normal operation with critical zone highlighting
- **Correlation** — Heatmap and scatter plots showing variable relationships
- **Failure Types** — Box plots per failure type showing which conditions drive each failure mode
- **Risk Summary** — Auto-generated risk assessment with specific thresholds and recommendations
- **Interactive Filters** — Filter by product type and operating variable ranges
