# Project status

## Current build

Version 0.14.18 adds a Google Chat style card for the people who liked a post. The userscript and Chrome and Firefox builds share the change. The userscript is served locally at `http://127.0.0.1:18766/forum-chat-view.user.js` while `npm run preview` is running.

Live inspection showed Google Chat’s reaction card above the pill with an emoji heading and avatar rows. The forum’s hidden reaction summary provides the names and profile links used by the new card. The card uses thread avatars when available and initials otherwise.

The native account popup inserts the layout action and tab switch into the nested menu list. The latest build has not yet been visually confirmed in the live forum after installation.

## Verification

- The 0.14.18 build generates the userscript and both extension distributions.
- The full test suite passed all 69 tests for 0.14.17.

## Known limits

- Live forum markup and API changes can require selector or request updates.
- Userscript checks depend on an open forum tab. Desktop notifications depend on browser or script-manager permission.
- The local preview server must be running for the loopback install link to work. The configured public install URL is described in `site-config.json`.
