# Third-party notices

The conversation styling incorporates adaptations of the following MIT-licensed projects. Full copyright and license notices are in [third-party](third-party/) and are included in the generated userscript and extension builds.

- [gchat-archive](https://github.com/tunguyenatwork/gchat-archive) provides the message row, avatar, metadata, text and quote CSS patterns. See [styles.css](https://github.com/tunguyenatwork/gchat-archive/blob/main/src/gchat_archive/web/styles.css).
- [Google Chat Takeout HTML Exporter](https://github.com/dmirandaa/google-chat-takeout-html-exporter) provides message bubble, sender, timestamp, quote and conversation-list styles. See [renderer.js](https://github.com/dmirandaa/google-chat-takeout-html-exporter/blob/main/src/renderer.js).

The adapted declarations are in [src/chat-reference.css](src/chat-reference.css). The forum selectors, theme colors and interaction adapter are specific to this project. Live Google Chat was inspected for layout dimensions and colors. The header and side-panel artwork is bundled locally as described below.

The bundled icon paths come from [Google Material Icons](https://github.com/google/material-design-icons/tree/10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7), licensed under Apache 2.0. The original SVG files are in [third-party/material-icons](third-party/material-icons/) and the full license is in [material-icons-LICENSE.txt](third-party/material-icons-LICENSE.txt). The generated userscript and extensions include the license.

The local Roboto fallback comes from [Google Fonts](https://github.com/google/fonts/tree/main/ofl/roboto), licensed under the [SIL Open Font License](third-party/roboto-OFL.txt). The variable font was converted to WOFF2 and embedded in [src/roboto-font.css](src/roboto-font.css) for offline use.

Office Disguise was reviewed as a functional example, but its application source is not public. No code from it is included.

## Google product artwork

The artwork in [third-party/google-chat-artwork](third-party/google-chat-artwork/) includes Chat lockups and Workspace side-panel icons served by Google. The build embeds the Chat lockups and the official [Google Chat favicon](https://ssl.gstatic.com/dynamite/images/favicons_20260602/chat_2026_logo_favicon_no_dot_64px.png) as data URLs.

- [Chat dark lockup](https://ssl.gstatic.com/dynamite/images/ogb/chat_2026_lockup_padded_dark_2x.png) and [light lockup](https://ssl.gstatic.com/dynamite/images/ogb/chat_2026_lockup_padded_light_2x.png)
- [Calendar](https://www.gstatic.com/companion/icon_assets/calendar_2026_2x.png), [Keep](https://www.gstatic.com/companion/icon_assets/keep_2026_2x.png), [Tasks](https://www.gstatic.com/companion/icon_assets/tasks_2026_2x.png), and [Contacts](https://www.gstatic.com/images/branding/productlogos/contacts_2026/v1/web-24dp/logo_contacts_2026_color_2x_web_24dp.png)
- [Google’s 2026 icon refresh](https://workspaceupdates.googleblog.com/2026/05/introducing-fresh-visual-identity-for-Google-Workspace-app-icons.html)

The Apps menu and right sidebar use icon paths from the [GYE web app](https://app.guardyoureyes.com/). The paths are recorded in [src/gye-menu-icons.json](src/gye-menu-icons.json). The colors are adjusted for the Chat-style light and dark surfaces. Google and Google Chat are trademarks of Google LLC. This project is independent of Google and Guard Your Eyes.
