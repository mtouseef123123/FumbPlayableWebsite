# Fumb Playables

The site is served directly from GitHub Pages. Open the repository root through a static HTTP server for local testing.

## Add or replace a build

1. Put the self-contained HTML at `playables/<build-id>/playable.html`.
2. Add a record to `playables` in `catalog.js`. Use the folder name as the build ID and an existing game ID for `game`. To add a game, add its ID and display name to the `games` list in the same file.
3. For a build with embedded playable settings, map its build ID to the settings-enabled HTML filename in `playables/settings-builds.js`. Use `playable.html` for the same file or a separate file such as `editable.html` to keep an independent base build.
4. To show a game cover, add a gameplay still under `covers/` and set the game’s `cover` filename in `catalog.js`.
5. Publish the updated files through the existing GitHub Pages workflow.

The editor exports a new HTML file with the configured settings. The website's stored build stays available at its original URL.
