# UI check

November 27, 2026. Tested the generated `dist` with Playwright Chromium using a separate headless browser context and a local server mounted at `/inforegs-web/`.

At 320, 390, 768, 820, 1024, and 1440 CSS pixels wide, checked the home, activities index, activity detail, sources index, source detail, and coverage pages. None produced document-level horizontal overflow, visible fixed or sticky overlays, failed local asset responses, or JavaScript page errors. At every width, each option in the home page Path selector displayed exactly its corresponding panel. At 390 pixels, a touchscreen tap on “Explore requirements” navigated to the activities index.

On the sources index, searching the exact phrase “procedures for detecting, reporting, and responding to security incidents” produced one matching source and a passage link. Following it landed on the matching passage fragment; browser Back restored the query. Keyboard Tab focused the skip link and Enter navigated to `#main`.

These checks cover representative routes and interactions rather than every page and device. No issues were observed in the tested flows.
