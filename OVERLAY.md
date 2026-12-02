# Streamer Tools – OBS Overlay

1. In AutoDarts open **AutoDarts + → Streamer Tools → Overlay Editor**. A separate window opens.
2. Add / arrange elements (player cards, game bar, dartboard, current darts, text, image, box) on the 1920×1080 canvas, set what each one shows on the right.
3. Copy the **Overlay URL** (left side). In OBS: *Sources → + → Browser*, paste the URL, **Width 1920, Height 1080**.
4. Keep the editor window open while streaming (it can be minimised) – it forwards your running match to OBS (peer-to-peer via WebRTC; only the connection set-up goes through the public PeerJS signalling server).

`Demo data` / `Live match` in the editor decides what the preview **and OBS** show.

## One-time hosting setup (repo owner)
The OBS page is `overlay/index.html`. Enable **Settings → Pages → Source: GitHub Actions**; the workflow
`.github/workflows/pages.yml` then publishes it to `https://<user>.github.io/<repo>/overlay/`.
The address can be changed in the editor ("Overlay page address").
Test without a match: `…/overlay/?demo=1`.

`overlay/vendor/peerjs.min.js` is the unmodified PeerJS 1.5.5 build (MIT).
