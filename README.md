# InfoRegs Web

A static research site for federal system owners. Trace a duty from statute to policy or technical standard, search activities and source text, and open the cited passage in context. The official full documents are linked from their readers.

## Build and preview

The build uses the Node and npm versions pinned in the project. There are no runtime services or npm dependencies.

```sh
mise install
mise exec -- npm ci
mise exec -- npm run build
mise exec -- npm run check:site
mise exec -- npm run check:size
mise exec -- node scripts/preview.mjs
```

Open the localhost URL printed by the preview command. The production mount is `/inforegs-web/`. Each activity and source has a static HTML address. The homepage displays every reviewed source and activity, with every selected passage expanded. Source filters can be shared by URL. The four guided paths identify specific authority relationships. Other entries group sources by the activity they support. Both indexes filter entirely in the browser.

## Sources and updates

The local InfoRegs research archive and its November 27, 2026 requirements register supplied the starting material. Only the reviewed selections and citations belong here. The archive, models, PDFs, developer caches, and generated site stay out of Git. See [coverage](research/coverage.md), [OMB screening](research/omb.md), [CISA reconciliation](research/cisa.md), [presidential authorities](research/executive.md), [archive reconciliation](research/inventory.md), and [independent review](research/review.md).

Update the JSON files under `data/` after checking the official edition, applicability, and any rescission. Use a stable activity ID and document ID, a specific provision or page locator, an exact continuous quotation, the official source URL, and a description of what the passage establishes. Each activity records the responsible party, timing, and scope. The source reader includes [longer paragraph selections](research/context.md) where the edition and boundaries were checked against the original. On-site source pages group selections by document and link back to their activities. A separate passage block signals a separate selection.

## Publication

The GitHub Actions workflow builds a Pages artifact and checks internal links and byte limits. The full checkout limit is 1,500,000,000 bytes and the published directory limit is 900,000,000 bytes. Publish a reviewed edition under the project path and update the pwai.dev catalog after the deployment succeeds. Coverage reconciliation for an exhaustive release remains open.

The default branch runs the build and internal-link checks on push. The Pages deployment job runs on manual workflow dispatch so source review can continue on the default branch before a public edition is released.
