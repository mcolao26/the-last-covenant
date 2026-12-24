# Menu editing guide
Screens are classic deferred scripts (no bundler). game/index.html loads shared components and state first, then individual screens, online logic and main.js. Keep button data-a and input data-s/data-net stable unless changing their handlers.

| Screen or function | JavaScript | Styles |
| --- | --- | --- |
| Main menu | home.js | home.css |
| Fighter info, portraits and stats | fighter-card.js | fighter-selection.css, portraits.css |
| Fighter selection and lineup | fighter-select.js | fighter-selection.css |
| Arena selection | arena-select.js | arena-boss-archives.css |
| Boss selection | boss-select.js | arena-boss-archives.css |
| Archives and records | archives.js | arena-boss-archives.css |
| Battle rules | rules.js | shared.css, arena-boss-archives.css |
| Settings and keyboard binding | settings.js | shared.css |
| How to play | help.js | shared.css |
| Pause, training settings, online leave | pause.js | shared.css, match.css |
| Match results and epilogues | results.js | match.css, portraits.css |
| In-match controls | match-overlay.js | match-overlays.css, match.css |
| Create/join multiplayer | online-entry.js | multiplayer.css |
| Online lobby | online-lobby.js | multiplayer.css |
| Shared button/icon/form functions | components.js | shared.css, base.css |
| Shared screen/modal/toolbar/toast | shell.js | base.css, shared.css |
| Saved preferences and UI state | state.js | — |
| Menu button routing, keyboard navigation, input listeners | navigation.js | — |

CSS files are in game/styles/ and imported in cascade order by game/style.css. Responsive overrides are in responsive.css and responsive-overrides.css. The latter retain the original order after portrait and match styling. Asset URLs in CSS resolve relative to styles/. Do not copy shared styles into a screen-specific file.

Use main.js for gameplay progression, input buffering and audio; use online.js for network transport and synchronization. Character and arena values belong in their own definition files; boss data belongs in game/bosses/. Run npm test for simulation, menu smoke checks and room checks, npm run build for packaging, and open the screens in the browser to test layout and navigation.
