# emPower+ · Workforce Sustainability Intelligence (concept demo for Mayo Clinic Florida)

A static concept demo, prepared by LifeSpan Digital Health for Mayo Clinic Florida (Jacksonville). **All figures are synthetic.** This is not a Mayo Clinic product. The ten divisions are proposed measurement groups, not Mayo Clinic's reporting structure, and the priority ratings are proposed for the emPower+ assessment, not published Mayo Clinic risk rankings. No Mayo Clinic logo is used.

## Run

No build step and no dependencies. Open `index.html`, or run `python3 -m http.server 8000` in this folder and visit `http://localhost:8000`. For GitHub Pages, publish the folder contents. Choose **Enter demonstration**. This demo entry is not authentication.

## What it shows

- **Executive Overview**: three leadership questions (where vulnerabilities are concentrated, how well-being is changing, which interventions are associated with improvement), six measurement-category tiles, the Workforce Sustainability Index, a division × category heatmap, a 30/60/90-day trend, financial exposure and illustrative recommendations.
- **Division Insights**: ten workforce groups with priority (Critical, High, Essential), pilot flags, population filter (all staff, clinical, nonclinical, residents & fellows analyzed separately), role breakdown, and groups under 10 respondents suppressed.
- **Workforce Wellness, Operational Pressure, Sustainability & Retention, Organizational Health**: survey-based measures plus Emergency Medicine, Nursing and Critical Care spotlights.
- **Financial Impact**: modeled exposure (an example, not Mayo Clinic data) and a proportional scenario simulator.
- **Pilot Plan**: five pilot groups, with a 30-day baseline, monthly monitoring and 90-day review.
- **Leadership Actions**: recommendations and a tracker saved in this browser only.
- **Data & Privacy**: three reporting levels, privacy controls, a preview of the metrics matrix, and sources.

## Files

- `index.html`: page structure and panel shells
- `styles.css`: layout and visual style
- `dashboard.js`: synthetic data, calculations, panels, navigation and modals. Edit the data here.
- `analytics.js`: population filter, heatmap, division table, scenario simulator, action tracker, CSV export
- `assistant.js`: local bilingual assistant and optional remote service
- `whatif.js`: what-if scenarios with in-chat charts, recalculated from the data in `dashboard.js`
- `translations.js` and `i18n.js`: English/Spanish switch
- `entry.js`: demo entry gate
- `config.js`: optional remote assistant URL. Never put secrets here.

All headline numbers are calculated from the division data in `dashboard.js`, including the index, category tiles, trend, deltas and question cards, so they stay consistent when you change it. If you add or change visible English text, add a matching entry to `translations.js`.

## Assistant

Local mode needs no API key and answers in the selected language. Example questions: `Where is risk concentrated?`, `How is well-being changing?`, `Explain the pilot plan`, `How is privacy protected?`. Example commands: `Show Nursing Services`, `Show residents`, `Show all staff`, `Show pilot`. Commands always run locally.

What-if scenarios (the "What-if scenarios ▸" chip, or typed) also run locally and draw a chart in the chat: Nursing overtime cut (any %), Operational Pressure falling N points in every group, what it would take for Emergency Medicine to reach 70, turnover and agency cuts with a program cost (this one also sets the Financial Impact simulator), and expanding the pilot to all 10 groups. The overtime scenario assumes Nursing accounts for 55% of the modeled overtime premium. All are proportional, illustrative calculations on synthetic data.

To enable remote answers, set `workerUrl` in `config.js` only after securing the backend. It receives a POST with `message`, `language`, `history` and `context` (synthetic data and current view) and should return `{ "reply": "..." }`. The service must enforce its own authentication, allowed origins, rate and size limits, and keep API keys server-side.

## Sources

- Mayo Clinic News Network, "Mayo Clinic in Florida marks 40 years": nearly 12,000 staff across 50 specialty areas
- Mayo Clinic News Network, "Mayo Clinic in Florida recognized as a Blue Zones Approved Worksite" (June 2025)
- CDC/NIOSH Worker Well-Being Questionnaire (WellBQ)
