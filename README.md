# emPower+ @Mayo Clinic — English / Spanish demo

Use the language selector in the upper-right corner to switch between English and Español. It updates the interface without reloading and stores the preference in local storage when available. Filters, scenario inputs and action selections are retained when switching languages. The local assistant understands common Spanish questions; external AI requests include a `language` field, which the optional Worker must honor. The translation catalog is in `translations.js` and the switch is implemented in `i18n.js`.

Deploy all files and the `assets` folder together to the existing GitHub Pages publishing directory. No build step is required. Mayo Clinic is used as a demonstration label; this is not an official Mayo Clinic product, and the inherited divisions and data are fictional, not a description of its organizational structure. The former Roche geographic image was replaced with an illustrative regional snapshot. No official Mayo Clinic logo is included.


Static, synthetic-data demonstration. No build step or third-party dependencies.

## Run

Extract all files into one folder. Open `index.html` or run `python3 -m http.server 8000` in that folder and visit `http://localhost:8000`. For GitHub Pages, publish the contents of this folder (including assets) in the site's publishing directory. Choose **Enter demonstration**. The demo is public, not authenticated.

## Structure

- `index.html`: dashboard shell and legacy domain panels
- `styles.css`: responsive presentation
- `dashboard.js`: original synthetic datasets, charts and navigation
- `analytics.js`: decision workspace, division scope, historical chart, scenario modeling, local action tracker and CSV export
- `assistant.js`: deterministic local answers, dashboard commands, optional remote model and request cancellation
- `entry.js`: demonstration-only entry state
- `config.js`: optional remote assistant URL; never place secrets in this file
- `assets/`: extracted illustrations

## Assistant

Local mode works without an API key. Example questions: `Compare divisions`, `Show Field Service Engineering`, `Show all divisions`, `What are the scenario savings?`, `Show readiness history`.

To enable remote answers, configure `workerUrl` in `config.js` only after securing the backend. It receives a POST containing `message`, `history`, and `context` (synthetic data and current workspace state), and should return `{ "reply": "..." }`. Existing Workers may ignore the new context field until updated. The remote service must enforce its own authentication, authorization, allowed origins, rate limits, request size limits and server-side API-key protection. It has not been modified or tested here. Recognized local analytical commands run deterministically regardless of remote availability.

## Limitations and assumptions

All values are fictional. Division filtering applies to the decision workspace; the original panels, trend series and financial scenario are organization-wide. The original geographic map remains an illustration. The simulator assumes independent proportional cost reductions, subtracts the entered annual intervention cost for net savings, and calculates ROI as net savings / intervention cost. It is not a validated prediction or causal model. Action status and owner roles are saved locally, not shared across users. No actual employee data should be entered. Recommendations remain illustrative. No live HR connection, predictive model, production SSO, shared persistence or AI-generated chart tool is implemented.

## Verification

JavaScript syntax checked with Node. Chromium smoke test using inlined copies of the HTML/CSS/JS passed demo entry, division filtering, scenario arithmetic, owner/status UI, local chat command, navigation and legacy panel expansion, with no page errors. Browser policy prevented direct file and localhost navigation, so deployment, asset loading, storage persistence and the optional remote endpoint still need verification on the target host.
