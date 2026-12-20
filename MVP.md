# Conductor MVP

Home Assistant opens to the Conductor dashboard on the phone. The dashboard renders the existing Vue media controls, including Bedroom Clock volume, and links to all nine Corginia destinations. The same Vue homepage runs as a standalone app.

## Install in Home Assistant

1. Run `pnpm build:home-assistant` in Conductor. Copy `conductor-card.js` and `conductor-card.css` from `dist-home-assistant/` into the live Home Assistant configuration directory at `www/conductor/`.
2. Register `/local/conductor/conductor-card.js` as a JavaScript module in Settings → Dashboards → Resources. The module loads the adjacent stylesheet and uses the signed-in Home Assistant connection. [Custom card registration](https://contributors.home-assistant.io/frontend/custom-ui/card/)
3. Open the existing Conductor dashboard and replace its raw configuration with [home-assistant-dashboard.yaml](home-assistant-dashboard.yaml). Check that the Vue Bedroom Clock tile and Corginia links render.
4. Set Conductor as the default dashboard. Fully close and reopen the Home Assistant phone app. Use the Vue tile's + or − button and confirm that the level changes on the actual clock. Restore the original volume and check the room links. [Default dashboard settings](https://www.home-assistant.io/dashboards/dashboards/)

If the clock is unavailable or does not report a volume level, check its entity state in Developer Tools before testing the buttons.

## Standalone

Run `pnpm dev` with the existing local `VITE_HA_URL` and `VITE_HA_TOKEN` settings, or run `pnpm build` to build the standalone app. Keep that build private because Vite embeds the standalone token. The Home Assistant bundle uses its own entry point and does not include the standalone authentication module.

## Style Guide

Open `/style` in standalone Conductor to see the palette, typography, room navigation, and media tiles with sample data. To add the same guide as a separate panel view in Home Assistant, add a `custom:conductor-card` with `view: style` to that view. Keep the homepage card's existing configuration.

For theme updates, replace both built card files and bump the JavaScript resource URL's version query. The card forwards that query to its stylesheet URL.

## Automated Home Assistant builds

The Conductor workflow builds the card on every branch push. Successful builds from the current tip of `main` publish changed JavaScript and CSS directly to `home-assistant-config/main`. Each generated commit records the Conductor source SHA.

Create a fine-grained GitHub token with access only to `mrcrandell/home-assistant-config` and **Contents: Read and write**. Save it as the `HA_CONFIG_PUSH_TOKEN` Actions secret in the Conductor repository. The publishing job uses the token, and the build job has read-only repository permissions.

After a publish, pull `main` in Home Assistant and use the versioned resource URL from the workflow summary. Restarting Home Assistant is unnecessary for updating these two static assets. If a config push races with another change, Git rejects the non-fast-forward update. Rerun the publishing job for the current Conductor commit to try again.
