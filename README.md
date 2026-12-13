# InfoRegs Web

A static guide to the work behind civilian federal web services. The homepage follows one address through a permit application, then compares three operating models. Each route groups its sources by authority and links each document to the decisions it informs. The example illustrates the saved route and adds no new legal determinations. All parent activities, first-level groups, route outcomes and their source links are readable in the HTML. Deeper checks, control search and guided reviews use JavaScript and versioned static JSON. The optional walkthrough runs entirely in the browser.

| Page under `/inforegs-web/` | Model | Activities | Source editions |
|---|---|---:|---:|
| `agency/` | Agency staff and infrastructure | 41 | 121 |
| `host/` | Contractor operation without cloud services | 46 | 142 |
| `cloud/` | Mixed team with multiple cloud services | 52 | 157 |

## Route diagrams

The isometric diagram on each route shows the complete activity map. **By phase** links each layer to its section. **By depth** starts with the main activities and breaks the substeps down by depth. Gold marks the highest count in each view. The layers have equal dimensions to keep smaller phases legible.

The build walks each activity and its descendants once. The totals include groups, checks, control catalog entries and alternatives, including branches a specific system can skip. They exclude source documents and repeated visits. The counts describe the scope of the guide, not the number of mandates or hours of work. Shared entries appear in each applicable route.

## Standalone RMF plan

Open `rmf/` for a self-contained workstation with local accounts, storage and backups. Each of the seven phases has a page with the relevant system checkpoints, control tasks, owners and suggested evidence. The 3D trays group up to 25 activities per block. Each profile has a permanent URL. Moderate is the default. Low and High change the plan only. Adding Privacy produces a union, preserving controls with no master link.

The six plan editions each contain one overview and seven phase pages. Static HTML exposes the ordered work, links, methods and assessment context without scripts. A control fragment such as `rmf/assess/#ac-2` opens the appropriate row. JavaScript adds family, title, identifier and evidence overlap filters. Review marks and proposed scope choices belong to this standalone example, tab, action release, profile combination, phase, control and task. They confer no authority. No evidence is collected.

Shared system checkpoints count once per phase. Parameter decisions, statements, implementation records, objectives and recurring reviews count as control work. Method choices and subordinate checkpoint instructions are uncounted. Never add RMF totals to delivery totals. The combined guide represents selected work from the archive, not every agency or RMF task.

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

Open **Sub-activities** inside a numbered activity. Each group expands into ordered tasks and checks. Under **Select, tailor and assign controls**, open **Moderate control activities** to search by title or label, such as `AC-2(1)`. Each control or enhancement appears once and links to four detailed phases of work.

In the walkthrough, choose **Review sub-activities** for an optional guided path. For a conditional activity, answer the parent question first. The guide follows the saved outcomes, returns from nested checks and waits on unknown or blocked work. The PIA decision comes after screening. The review never confirms the parent activity. Use **Back one check** to revise a choice, or explicitly discard the review to return to the parent. Reviews are scoped to this tab, route, edition, step and numbered dependency. No personal data or evidence is collected.

The release has 201 unique groups and 1,419 entries across 55 parent activities. This includes containers, alternatives and 287 Moderate control activities. Each route leads with the number of main activities. Counts describe the map, including alternatives. The number of entries does not establish applicability or legal priority.

## Data and implementation

- `data/routes/snapshot.json` is the unchanged schema 1 export of the InfoRegs requirements maps reviewed December 13, 2026. The SHA-256 of the export differs from the archive release ID. The build pins both. Historical research and the earlier register in `data/*.json` are outside the site build.
- `data/routes/subactions.json` projects the matching MCP action release into a shared dataset. `scripts/subactions.mjs` verifies the digest, route membership, order, transitions, totals and source URLs. `web/subactions.js` handles nested decisions and returns. `web/subactivity-ui.js` renders the on-demand checks and review controls. The source disclosure preserves each action URI, parent route URI and available passage or input locator.
- `data/routes/passages.json` contains bounded archive excerpts around the saved citation spans. Each entry has the original document ID and the Unicode code point offset of the excerpt. Multiple spans in the same passage share one excerpt. The renderer checks the edition and match before cleaning transcription markup for display. An unverified excerpt falls back to its anchor and official link, and the site check flags it.
- `scripts/editorial.mjs` provides timing, significance and the lead authority for each decision. Verify any new interpretation against the dated authorities. Agency procedures such as the GSA threshold assessment are identified separately from government-wide duties.
- `scripts/render.mjs` generates the register from the saved stages. Ordinary links use stable step IDs. Copy archive citation preserves the full versioned InfoRegs URI. `web/journey.js` follows explicit transitions. `web/guide.js` manages optional session state and browser controls.

## Updating an edition

Use the InfoRegs requirements web handoff to export the catalog, outlines and all pages of steps and sources with one version. Compare scope, decisions, dates, authorities and transitions with the prior edition before switching. Retain the earlier version in the archive. Fetch the cited passages with `get_passage` and zero neighbors. Verify document IDs and choose a contiguous excerpt containing every cited span for each passage. Preserve raw characters and absolute offsets. Update the two pins, editorial notes, tests and review information together.

For the sub-activity edition, request `list_routes`, `get_route`, `action_coverage` and `get_subactions` from the InfoRegs archive. Check both current-match flags and the route version. Compare every route’s step URIs, ordered sets and counts against the matching read-only release. Regenerate with `python3 scripts/export-subactions.py ../inforegs/requirements/releases`. Review the differences and update the SHA-256 pin in `scripts/subactions.mjs`. Then use `../inforegs/.venv/bin/python -B scripts/export-rmf.py ../inforegs` to read the same pinned Actions interface as `get_rmf_plan`. It walks every page of each profile and phase, verifies master URIs and counts and stores common control text once. Update the reviewed digest in `scripts/rmf.mjs`. The sibling project is only needed to refresh the exports.

## Verification and publishing

The site check verifies the generated pages against the export, resolves local links and fragments, and runs the Node walkthrough tests. For browser review, check keyboard navigation, a narrow viewport, no-script reading, source links, reload and Back. Exercise a held disclosure, a blocked facility, two different cloud coverage outcomes, an incident during a dependency review and the retirement cycle.

Pushes to main run the existing GitHub Actions build. Pages deployment remains a manual workflow dispatch. Publish only the reviewed `dist/` artifact under `/inforegs-web/`. The previous general search and individual source and activity pages are no longer generated.
