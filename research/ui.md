# UI check

November 27, 2026. Tested the generated `dist` with Playwright Chromium using a separate headless browser context and a local server mounted at `/inforegs-web/`.

At 320, 390, 768, 820, 1024, and 1440 CSS pixels wide, checked the home, activities index, activity detail, sources index, source detail, and coverage pages. None produced document-level horizontal overflow, visible fixed or sticky overlays, failed local asset responses, or JavaScript page errors. At every width, each option in the home page Path selector displayed exactly its corresponding panel. During the redesign, the landing-page action moved to the authority map on the same page.

On the sources index, searching the exact phrase “procedures for detecting, reporting, and responding to security incidents” produced one matching source and a passage link. Following it landed on the matching passage fragment; browser Back restored the query. Keyboard Tab focused the skip link and Enter navigated to `#main`.

The revised homepage was checked in Chromium at 320, 390, 768, and 1440 pixels. At each width, all four paths kept their source links visible and focusable. The keyboard focus ring had at least four pixels of clearance within the diagram. Each of the 20 statutory entries remained accessible, and the first two entries received focus in sequence. A desktop Safari check also followed the Federal Records Act entry to its source page.

The responsive checks cover representative reading paths. The static build separately checks local URLs and fragments throughout the site.
