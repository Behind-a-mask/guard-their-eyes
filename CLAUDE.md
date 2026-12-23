# Guard Their Eyes

Guard Their Eyes is a userscript-first customization of the Guard Your Eyes forum. It presents forum threads and direct messages in a Google Chat-inspired layout. Chrome and Firefox extensions are generated from the same source. The original forum remains available.

## Working on the project

1. Install dependencies with `npm ci`.
2. Edit source files under `src/` and add or update tests under `tests/`.
3. Run `npm run build` to regenerate the userscript and both extension distributions.
4. Run `npm test` to check behavior and generated-file parity.
5. Run `npm run preview` for a loopback userscript install and update link. Reload the forum after installing an update.

The build reads the version from `package.json`. For a release, update the lockfile, extension manifest, and version labels in `src/chat-view.js` as well. Build outputs are checked into the repository so the install page and extensions can use them directly.

## Architecture

| Files | Role |
| --- | --- |
| `src/chat-view.js` | Mounts the Chat shell, navigation, settings, list and message decorations, and the native direct-message pane. Delegates posting, reactions, and other forum actions to native controls. |
| `src/chat-*.css` | Theme tokens and styling for the shell, lists, conversations, controls, and loading states. The build concatenates the style layers in the order listed in `scripts/build.cjs`. |
| `src/chat-direct.css` | Styles the site's embedded direct-message component inside its shadow root. |
| `src/chat-service.js` | Extension background handler for read-only conversation and account metadata requests. |
| `src/thread-tracker-data.js` | Shared thread validation, snapshots, and activity comparison. |
| `src/thread-tracker.js`, `src/thread-tracker.css` | Thread stars, tracked-thread views, unread state, and notification controls in both layouts. |
| `src/thread-tracker-worker.js` | Extension alarms, storage, background checks, and notifications. |
| `scripts/build.cjs` | Embeds assets and styles in the userscript and writes Chrome and Firefox builds to `dist/`. |
| `scripts/serve-preview.cjs`, `index.html` | Local install server and static install page. |
| `tests/` | DOM and service tests, including shadow-root fixtures and generated artifact checks. |

The forum uses a custom element with a shadow root. The script finds that root, installs scoped CSS, and marks native elements for styling. Prepaint rules cover newly mounted content while the observer decorates it. Structural updates are deferred during scrolling to reduce jumps. The native site remains responsible for submitting posts and handling its actions.

The like pill reads names and profile links from the forum’s native reaction summary. Its hover card uses available avatar artwork from the thread and falls back to initials. The card opens on keyboard focus or with Shift+Enter and closes when the user scrolls or presses Escape.

The account popup has an outer profile grid and a nested menu list. Insert the layout action and tab-disguise switch into the nested list with the native rows. Appending them to the outer grid puts the controls side by side and can hide the switch label. The Chat settings menu has a separate labeled switch.

## Settings and data

Layout, theme, and tab disguise are independent preferences. Tab disguise changes the document title and favicon while on forum routes and restores the originals when disabled. The userscript uses script-manager storage and the extensions use browser storage.

The chat sidebar requests limited conversation metadata using the signed-in forum session. The embedded native chat provides the message composer. Thread tracking stores snapshots per signed-in account and compares reply counts and last-post times. Userscript background checks require an open forum tab. Extensions use browser alarms while the browser runs. Avoid logging session tokens or private message contents.

## Maintenance

Native selectors, shadow-root structure, and API responses can change. Update the relevant fixtures when adapting to a site change. Check both original and Chat layouts, light and dark themes, and narrow viewports. Test the native popup itself when changing menu insertion or styling because a flat fixture can miss grid placement.

See [TASKS.md](TASKS.md) for remaining checks, [STATUS.md](STATUS.md) for the current state, [RESEARCH.md](RESEARCH.md) for design research, and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for asset and license details. [WEBSITE.md](WEBSITE.md) covers publishing.
