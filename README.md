# Zyovex Dashboard

An Android app that shows where each Zyovex project stands: stage, % done and next step.

- The app reads `status.json` from this repository every time it opens, when it comes back to the front,
  and when you pull down or tap Refresh. With no internet it shows the last copy it saved.
- Changing `status.json` updates the app on the phone. It does not need a new APK.
- The app checks the Releases page when it opens and offers an Update button when a newer build is there.
- A new APK is built only when the app itself (`www/`, `native/`, `scripts/`, the workflow or the config) changes.
  It lands on the Releases page, and the latest one is always at
  `releases/latest/download/Zyovex-Dashboard.apk`.

Nothing private goes in this repository: it is public. The app icon is a placeholder until a Zyovex logo is chosen.
See `UPDATING.md` for the shape of `status.json`.
