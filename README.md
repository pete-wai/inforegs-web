# InfoRegs Web

A static guide for owners of new civilian federal web services that store personally identifiable information. The homepage links to three operating models. All parent activities, first-level groups, route outcomes and their source links are readable in the HTML. Deeper checks, control search and guided reviews use JavaScript and versioned static JSON. The optional walkthrough runs entirely in the browser.

| Page under `/inforegs-web/` | Model | Activities | Source editions |
|---|---|---:|---:|
| `agency/` | Agency staff and infrastructure | 41 | 121 |
| `host/` | Contractor operation without cloud services | 46 | 142 |
| `cloud/` | Mixed team with multiple cloud services | 52 | 157 |

## Route diagrams

The isometric diagram on each route shows the complete activity map. **By phase** links each layer to its section. **By level** starts with the main activities and breaks the substeps down by depth. Gold marks the highest count in each view. The layers have equal dimensions to keep smaller phases legible.

The build walks each activity and its descendants once. The totals include groups, checks, control catalog entries and alternatives, including branches a specific system can skip. They exclude source documents and repeated visits. The counts describe the scope of the guide, not the number of mandates or hours of work. Shared entries appear in each applicable route.

## Local development

Use the pinned Node and npm versions. The build has no external dependencies and needs no archive server.

```sh
mise install
mise exec -- npm ci
mise exec -- npm run build
mise exec -- npm run check:site
mise exec -- npm run check:size
mise exec -- node scripts/preview.mjs
```

Open the printed URL. Try `agency/#release`, `host/#facility` or `cloud/#services`. Use the numbered index to browse, or start the walkthrough at an activity. Each answer belongs to this tab, release, route, activity and, where applicable, numbered dependency. Confirm work and evidence outside the guide. A reset affects only the selected route. If session storage is unavailable, refreshing discards progress.

The agency determines applicability and approves actual work. The guide cannot grant permission or certify compliance. Keep real records, incident details and evidence in approved systems.

## Sub-activities

Open **Sub-activities** inside a numbered activity. Each group expands into ordered tasks and checks. Under **Select, tailor and assign controls**, open **Review all control families** to search by control title or label, such as `AC-2(1)`. The catalog index loads on demand. Individual families load as needed.

In the walkthrough, choose **Review sub-activities** for an optional guided path. For a conditional activity, answer the parent question first. The guide follows the saved outcomes, returns from nested checks and waits on unknown or blocked work. The PIA decision comes after screening. The review never confirms the parent activity. Use **Back one check** to revise a choice, or explicitly discard the review to return to the parent. Reviews are scoped to this tab, route, edition, step and numbered dependency. No personal data or evidence is collected.

The release has 201 unique groups and 13,546 entries across 55 parent activities. This includes containers, alternatives and control fragments. Counts describe the map, and complexity and difficulty are planning estimates. Neither establishes applicability or legal priority.

## Data and implementation

- `data/routes/snapshot.json` is the unchanged schema 1 export of the InfoRegs requirements maps reviewed December 13, 2026. The SHA-256 of the export differs from the archive release ID. The build pins both. Historical research and the earlier register in `data/*.json` are outside the site build.
- `data/routes/subactions.json` projects the matching MCP action release into a shared dataset. `scripts/subactions.mjs` verifies the digest, route membership, order, transitions, totals and source URLs. `web/subactions.js` handles nested decisions and returns. `web/subactivity-ui.js` renders the on-demand checks and review controls. The source disclosure preserves each action URI, parent route URI and available passage or input locator.
- `data/routes/passages.json` contains bounded archive excerpts around the saved citation spans. Each entry has the original document ID and the Unicode code point offset of the excerpt. Multiple spans in the same passage share one excerpt. The renderer checks the edition and match before cleaning transcription markup for display. An unverified excerpt falls back to its anchor and official link, and the site check flags it.
- `scripts/editorial.mjs` provides timing, significance and the lead authority for each decision. Verify any new interpretation against the dated authorities. Agency procedures such as the GSA threshold assessment are identified separately from government-wide duties.
- `scripts/render.mjs` generates the register from the saved stages. Ordinary links use stable step IDs. Copy archive citation preserves the full versioned InfoRegs URI. `web/journey.js` follows explicit transitions. `web/guide.js` manages optional session state and browser controls.

## Updating an edition

Use the InfoRegs requirements web handoff to export the catalog, outlines and all pages of steps and sources with one version. Compare scope, decisions, dates, authorities and transitions with the prior edition before switching. Retain the earlier version in the archive. Fetch the cited passages with `get_passage` and zero neighbors. Verify document IDs and choose a contiguous excerpt containing every cited span for each passage. Preserve raw characters and absolute offsets. Update the two pins, editorial notes, tests and review information together.

For the sub-activity edition, request `list_routes`, `get_route`, `action_coverage` and `get_subactions` from the InfoRegs archive. Check both current-match flags and the route version. Compare every route’s step URIs, ordered sets and counts against the matching read-only release. Regenerate with `python3 scripts/export-subactions.py ../inforegs/requirements/releases`. Review the differences and update the SHA-256 pin in `scripts/subactions.mjs`. The sibling project is only needed to refresh the export.

## Verification and publishing

The site check verifies the generated pages against the export, resolves local links and fragments, and runs the Node walkthrough tests. For browser review, check keyboard navigation, a narrow viewport, no-script reading, source links, reload and Back. Exercise a held disclosure, a blocked facility, two different cloud coverage outcomes, an incident during a dependency review and the retirement cycle.

Pushes to main run the existing GitHub Actions build. Pages deployment remains a manual workflow dispatch. Publish only the reviewed `dist/` artifact under `/inforegs-web/`. The previous general search and individual source and activity pages are no longer generated.
