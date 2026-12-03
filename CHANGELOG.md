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
