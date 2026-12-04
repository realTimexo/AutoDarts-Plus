**1.7.0**

- OBS page always loads fresh files (no stale cache after an update); the editor warns when OBS runs an older overlay version

- Overlay: animations for scores, thrown darts and appearing elements (slide, flip, zoom, blur, count, drop, pop, bounce ...) with adjustable speed
- Overlay: optional frame around the active player (solid / glow / pulse / rotating), dim other players, winner highlight
- Overlay: new "Win animation" element (game shot / match win) with 6 styles, test buttons in the editor
- Overlay: checkout suggestions on player cards (e.g. 34 -> D17), respects the out mode and darts left
- Overlay: dartboard with many more design options (9 themes, custom colours, wire, rim, glow, number styles, marker shapes), hit pop animation and optional lit-up hit field
- Overlay: player cards / bars scale their text with the element size; game bar and text support two lines; game name, mode and "First to" can be hidden separately
- Overlay: credit is now "WERBUNG" + logo, bottom left by default, position selectable
- Overlay: demo throw button in the editor; OBS keeps the last state while reconnecting; REST data can no longer overwrite live data
- Dart skin: original icon is hidden instead of replaced, no more flicker between skin and original

**1.6.1**

- Overlay: live data is pushed to the editor instantly and polled via the API as a fallback; editor reconnects after reopening (ID conflict fixed); OBS page no longer redials while connecting; cache-busting version in the URL
- Overlay: credit text in 4 lines (Mit / AutoDarts Plus / erstellt / von Timexo)
- Menu button detection: top-bar link clustering, never inside page content

**1.6.0**

- New: Streamer Tools -> Overlay Editor (OBS browser-source overlay with live match data, see OVERLAY.md)
- Security: genuine DOMPurify replaces the hand-written sanitiser; user SVG is never inserted via innerHTML
- Security: all template interpolations escaped / coerced (ranked modal, tables, match boxes)
- Overlay: filled as soon as a match opens (no first dart needed), unused player seats are hidden, new "All players" element, 20 fonts + own font files, "Current darts" fixed, removable "Made with AutoDarts Plus" credit
- Fixed missing AutoDarts + menu item after the site redesign (robust nav detection + floating fallback button)
- Fixed garbled emoji / umlauts (double-encoded UTF-8) in several UI files

**1.2.4**

- Added support for autodarts.com site
