# Homepage design review

## Full requirements register

The current homepage opens with six source layers. Each block in the overview represents one reviewed source. The activity index links to 99 expanded entries with scope, timing, responsible parties, and 190 citations to 188 distinct passages. Users can filter activities by source or read the entire register with JavaScript disabled. The build checks each inline excerpt against the reviewed activity data.

## Earlier illustrated homepage

The November 27 design revision addressed the 17 blocking findings from the first public edition. The standalone consistency check reported zero failures and nine advisory warnings at desktop and phone widths. The layout check returned no findings at 1440, 1024, 820, 768, and 390 pixels. No findings were waived.

The landing page introduces the reviewed collection, then leads into the interactive authority map. Readers can follow a branch to its cited passage or open an activity to read the whole path. The connector lines follow the positions of the linked sources when a reader changes paths or resizes the window. On narrow screens, the sources stack vertically and the relationship labels stay visible.

The statutory directory replaces the scrolling issuer strip and expandable entries. All 20 entries show dates and link directly to their source readers. A note explains which edition or amendment the year identifies. Both the directory and the footer links have named navigation landmarks.

The measured homepage transfer was 229 KiB on desktop and 159 KiB on mobile, with zero measured layout shift and no failed requests. The performance check passed without warnings. Keyboard, touchscreen and passage-navigation results are recorded in the [UI review](ui.md).
