# InfoRegs Web

A static guide for owners of new civilian federal web services that store personally identifiable information. The homepage links to three operating models. All activities, outcomes and sources are readable in the HTML. The optional walkthrough runs entirely in the browser.

| Page under `/inforegs-web/` | Model | Activities | Source editions |
|---|---|---:|---:|
| `agency/` | Agency staff and infrastructure | 41 | 121 |
| `host/` | Contractor operation without cloud services | 46 | 142 |
| `cloud/` | Mixed team with multiple cloud services | 52 | 157 |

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

## Data and implementation

- `data/routes/snapshot.json` is the unchanged schema 1 export of the InfoRegs requirements maps reviewed December 13, 2026. The SHA-256 of the export differs from the archive release ID. The build pins both. Historical research and the earlier register in `data/*.json` are outside the site build.
- `data/routes/passages.json` contains bounded archive excerpts around the saved citation spans. Each entry has the original document ID and the Unicode code point offset of the excerpt. Multiple spans in the same passage share one excerpt. The renderer checks the edition and match before cleaning transcription markup for display. An unverified excerpt falls back to its anchor and official link, and the site check flags it.
- `scripts/editorial.mjs` provides timing, significance and the lead authority for each decision. Verify any new interpretation against the dated authorities. Agency procedures such as the GSA threshold assessment are identified separately from government-wide duties.
- `scripts/render.mjs` generates the register from the saved stages. Ordinary links use stable step IDs. Copy archive citation preserves the full versioned InfoRegs URI. `web/journey.js` follows explicit transitions. `web/guide.js` manages optional session state and browser controls.

## Updating an edition

Use the InfoRegs requirements web handoff to export the catalog, outlines and all pages of steps and sources with one version. Compare scope, decisions, dates, authorities and transitions with the prior edition before switching. Retain the earlier version in the archive. Fetch the cited passages with `get_passage` and zero neighbors. Verify document IDs and choose a contiguous excerpt containing every cited span for each passage. Preserve raw characters and absolute offsets. Update the two pins, editorial notes, tests and review information together.

## Verification and publishing

The site check verifies the generated pages against the export, resolves local links and fragments, and runs the Node walkthrough tests. For browser review, check keyboard navigation, a narrow viewport, no-script reading, source links, reload and Back. Exercise a held disclosure, a blocked facility, two different cloud coverage outcomes, an incident during a dependency review and the retirement cycle.

Pushes to main run the existing GitHub Actions build. Pages deployment remains a manual workflow dispatch. Publish only the reviewed `dist/` artifact under `/inforegs-web/`. The previous general search and individual source and activity pages are no longer generated.
