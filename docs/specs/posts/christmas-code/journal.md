# Christmas code: journal

## Calls made along the way

- 2026-12-09: built on `develop` at `83a84b9`, once roadmap 2.28 was merged
  as #71. The branch was put on it again; its roadmap row sits after 2.28's.
- 2026-12-09: tasks 1 and 3 of the plan land in one commit. As soon as
  `toOffer` gives every Christmas offer a last day, 2.27's screen tests can
  only pass with the sheet's "Until when?" back.
- 2026-12-09: the offer schema still takes a Christmas offer with no last
  day, as 2.27 saved them, so a batch kept on the phone still loads. The
  offer record itself is dropped on load, and the owner sets it again.
- 2026-12-09: `lastDayOf` is exported for the sheet: the last day and the
  code show under the choices before any treatment is ticked. A chip tapped
  after "Pick a day" clears the picked day.

## RED

Task 1: ` Test Files  4 failed | 1 passed (5)` · `      Tests  13 failed | 75 passed (88)`

Task 3: ` Test Files  3 failed (3)` · `      Tests  11 failed | 97 passed (108)`

## GREEN

Task 1: ` Test Files  5 passed (5)` · `      Tests  88 passed (88)`

Task 3: ` Test Files  3 passed (3)` · `      Tests  108 passed (108)`; whole suite ` Test Files  143 passed (143)` · `      Tests  2641 passed (2641)`
