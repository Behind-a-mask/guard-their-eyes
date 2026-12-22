# Guard Your Eyes browser disguise research

Research date · December 16, 2026

## Recommendation

**Recommended base** · [Claude as Google Docs](https://addons.mozilla.org/en-US/firefox/addon/disguse-claude-as-google-docs/) is the strongest reusable Docs interface found in this review. Its Firefox extension includes detailed header, toolbar and sidebar markup and CSS. Mozilla lists it as MIT. It also demonstrates a few mappings to the host app. Guard Your Eyes will still need its own mappings and page handling. The comparison is based on source inspection, without a pixel-by-pixel visual test.

Google Docs is a natural first design for reading one thread at a time. Gmail is a good alternative if the main activity is browsing a list of threads and reading one at a time. Both can be explored before choosing a final design.

## Projects and limits

| Project | What it provides | Reuse and fit |
| --- | --- | --- |
| [Linux DO Lark UI](https://github.com/starwingcc/linuxdo-lark-ui) | Tampermonkey/Violentmonkey userscript for a forum, with a document-style list and topic view, navigation, native actions and SPA handling. | MIT. Its [script](https://github.com/starwingcc/linuxdo-lark-ui/blob/master/linuxdo-lark.user.js) uses a different visual design and Discourse-specific selectors and routes. Useful for implementation patterns, with little Docs interface to reuse. |
| [Discourse Word UI](https://github.com/gbxhq/discourse-word-ui) | Userscript with a document ribbon, navigation, lists, topic views and native actions. | Useful comparison for screen coverage. No repository license was found, so do not copy its code without permission. It targets Linux DO. |
| [Claude as Google Docs](https://addons.mozilla.org/en-US/firefox/addon/disguse-claude-as-google-docs/) | Firefox extension with `content.js`, `docs.css`, `gdocs/chrome.html`, `gdocs/sidebar.html` and `gdocs/shadow.css`. Detailed header and sidebar markup, including Docs menus, toolbar and navigation. | MIT per Mozilla. Preferred base for the Docs interface. File and View menus, sidebar links and Share have some host-specific behavior. Most toolbar and menu controls are unwired. Replace Claude selectors and implement forum actions. Review rights to bundled fonts, images and Google branding separately. |
| [Ninja Tab](https://github.com/OmarBassaj/ninja-tab) | Chromium Manifest V3 extension with presets for Docs, Gmail and others. Changes tab title and favicon. | MIT. [Manifest](https://github.com/OmarBassaj/ninja-tab/blob/main/extension/manifest.json) and [content script](https://github.com/OmarBassaj/ninja-tab/blob/main/extension/content.js) are useful references. The stock manifest requests all-site and history access and includes history-management features. A site-specific version can omit those capabilities. |
| [Custom Tab Appearance](https://addons.mozilla.org/en-US/firefox/addon/custom-tab-appearance/) | Firefox extension with rule-based titles and favicons, including domain, title and regular-expression matching. | MPL 2.0 per Mozilla. Useful for tab metadata and rule management. The listing requests all-site access and browser tabs. It does not change the page layout. |
| [SneakRead](https://github.com/SneakRead/sneakread) | React web reader with Docs, Gmail, Word and other visual designs. The repository includes [Docs](https://github.com/SneakRead/sneakread/blob/main/src/skins/docs/index.tsx) and [Gmail](https://github.com/SneakRead/sneakread/blob/main/src/skins/gmail/index.tsx) components. | MIT. The Docs component has a simpler header and toolbar, with many controls represented as visual elements. The reader uses external services including Jina and Firecrawl, as shown in [its source](https://github.com/SneakRead/sneakread/blob/main/src/App.tsx). Reuse interface ideas without sending forum content to a reader service. |
| [Tab Modifier](https://github.com/bradparks/chrome-tab-modifier__rename_tab_extension) | Chrome extension with rules for tab names and icons. | MIT. Older repository, with its last push in 2017. Useful as a reference for the small metadata-only option. Check compatibility before reusing its extension infrastructure. |
| [Stylus](https://github.com/openstyles/stylus) | Chrome and Firefox userstyle manager for site-specific CSS. | GPLv3. Useful for iterating on colors and layout once the forum elements are known. CSS alone cannot build a functional navigation interface. [Chrome listing](https://chromewebstore.google.com/detail/stylus/clngdbkpkpeebahjckkjfobafhncgmne?hl=en-US) and [Firefox listing](https://addons.mozilla.org/en-US/firefox/addon/styl-us/). |
| [Disguise website as ChatGPT](https://greasyfork.org/en/scripts/459637-disguise-website-as-chatgpt) and [Disguise AI-Assistants as Wikipedia Tab](https://greasyfork.org/en/scripts/562431-disguise-ai-assistants-as-wikipedia-tab) | Greasy Fork userscripts that change the title and icon. The latter’s [source](https://greasyfork.org/en/scripts/562431-disguise-ai-assistants-as-wikipedia-tab/code) is short and easy to inspect. | Neither listing specifies a license. Public source visibility alone does not establish permission to copy. Both illustrate a limited tab-only approach. |
| [GPTDisguise](https://chromewebstore.google.com/detail/gptdisguise/bccghhjlejbkimijdkdfoboamcjgpefg?hl=en) | Chrome store example of a full visual overlay for ChatGPT, Claude and Gemini. Also has a [Firefox listing](https://addons.mozilla.org/en-US/firefox/addon/gptdisguise/). | Firefox lists All Rights Reserved. No reusable open-source license was verified. It is not a generic forum adapter. |
| [HideGPT](https://chromewebstore.google.com/detail/hidegpt-chatgpt-privacy-m/bgbifaagoodchkmbkmdkcgiondojiaef) | Chrome extension that advertises a Docs-style interface for ChatGPT. | The listing claims open source, but a licensed source repository was not verified. Avoid treating it as a reusable codebase on that basis alone. |

Reddit surfaced the [GPTDisguise announcement](https://www.reddit.com/r/SideProject/comments/1u4kbym/update_disguising_chatgpt_as_a_google_doc/) and [later update](https://www.reddit.com/r/developersIndia/comments/1xya8lx/update_v2_disguising_ai_as_a_google_doc_features/). These are discovery leads and author reports. The store listings and available source are better evidence for capabilities and licensing.

## Choosing a base

The Claude project is a **Firefox extension**. Its package has a Manifest V3 manifest, content script, CSS, background script and local Docs assets. The source is readable in the [Mozilla download](https://addons.mozilla.org/firefox/downloads/file/5137344/disguse_claude_as_google_docs-1.0.0.xpi). The header and sidebar use detailed Docs-style markup in shadow roots. CSS restyles the host content. Its script connects File and View menus, recent and pinned sidebar links, and Share to Claude behavior. Most other controls have no action. The title is read-only. Use its layout and event-handling pattern as a starting point, then write the forum mappings.

SneakRead is the second choice for the Docs appearance. Its [Docs component](https://github.com/SneakRead/sneakread/blob/main/src/skins/docs/index.tsx) has a recognizable toolbar and page layout. Its File menu opens through the reader’s shared event handling. Most other controls are decorative. Its React reader and external fetching are less directly reusable for styling an existing signed-in page.

Linux DO Lark UI is a **userscript**, installed through Tampermonkey or Violentmonkey. Its [source](https://github.com/starwingcc/linuxdo-lark-ui/blob/master/linuxdo-lark.user.js) uses separate list and topic styles, synchronizes navigation and handles dynamic page changes. Its Discourse selectors and routes would need replacement. Its handling of dynamic pages may be useful as a reference. Its different visual design makes it a weaker base for this goal.

GPTDisguise is the likely ChatGPT/Gemini project mentioned. It is an extension with a Docs overlay, but its Firefox listing is All Rights Reserved. I could not verify a licensed public source repository. HideGPT’s store page also mentions open source without linking a verified licensed repository. Neither is a better code base for this project based on the evidence available.

Start with the Claude extension’s Docs interface and connect it to a separate Guard Your Eyes adapter. For example, File > New could open the native new-topic composer, sidebar entries could link to forum topics, and View could toggle a topic outline. Formatting controls should invoke the native editor’s supported actions when the composer is open. These are proposed mappings and depend on the signed-in interface. A userscript version is also possible with the same layout and adapter. The original extension needs browser-specific packaging changes for Chromium.

## Google Chat alternative

[Office Disguise](https://chromewebstore.google.com/detail/office-disguise/oekdngeallmlakldbamhikjdggalmijf) is a Chrome extension that advertises a Google Chat-inspired theme for Reddit and X. Its listing describes posts as conversations with replies, native social actions, search and navigation. This is a close functional comparison for the forum. Its [public repository](https://github.com/3400Lowe/office-disguise) contains documentation and support resources and explicitly withholds the application source and an open-source licence. Treat it as a design reference unless the publisher grants permission.

[Google Chat Takeout HTML Exporter](https://github.com/dmirandaa/google-chat-takeout-html-exporter) is MIT-licensed. Its [renderer](https://github.com/dmirandaa/google-chat-takeout-html-exporter/blob/main/src/renderer.js) provides conversation headers, avatars, message bubbles, dates and search. It produces static pages from exports. It has no forum integration or live reply composer. It may supply reusable visual elements for a new implementation.

For Guard Your Eyes, a Chat layout could present topics as conversations and posts as messages. Link navigation, replies, search and reactions to the forum's native controls where available. Confirm the actual signed-in screens before implementing the mapping.

## Proposed screen coverage

These are proposed mappings. The signed-in forum’s available screens and controls still need verification.

| Forum view | Docs-style presentation | Preserve |
| --- | --- | --- |
| Forum home and category lists | Document-list view with rows, headings and a navigation sidebar | Category links, filters, pagination or infinite scrolling |
| Topic/thread | Centered document page with title, post sections and optional outline | Original links, author context, replies, reactions and attachments |
| Search and filtered results | Document-list view with a search bar and result rows | Native search, filters and result navigation |
| Reply or new-topic composer | Document-like editing area with a compact toolbar | Real editor, formatting, validation, previews and submission |
| Notifications, bookmarks and profile | Consistent header and panels where the native controls permit | Real menus, links and settings. Fall back to the original view when unsupported |
| Dialogs, media and sign-in | Keep dialogs and media usable, with native fallback | Focus, keyboard controls and sign-in. Leave the separate login origin unchanged |

Use a shared header, document list, reading page and optional outline across views. A visual toolbar should only expose actions that actually work. The adapter should recognize each supported view and turn the styling off when it cannot confidently identify the page. Test navigation between views and restoration of the original interface.

## What was verified about the forum

The public response from [the forum URL](https://app.guardyoureyes.com/forum/) returned an HTML application shell with a JavaScript module, a page title and a dynamically managed favicon. Opening the URL in a browser led to a sign-in page on `guardyoureyes.com`. The signed-in forum was not inspected. Its actual DOM, route behavior and editor controls remain unverified.

No account was used and no extension was installed. The following design is a proposal pending inspection of a signed-in view.

## Applying the approach

1. **Start with the Docs treatment.** Keep the forum’s thread content and controls in place. Add a lightweight header above the content, use a centered reading column and provide a clear way to turn the theme off. Map the thread title to the header. Keep native links, replies and attachments working. Add a sidebar only after confirming how thread navigation works.
2. **Keep the site integration separate.** Put selectors and route checks in a Guard Your Eyes adapter. Keep theme styles and header creation separate. Prefer CSS on existing elements and small added elements over moving or replacing nodes managed by the site’s framework. If expected elements are missing, leave the page usable and disable the theme.
3. **Handle navigation and restoration.** If the signed-in app changes views without a full reload, observe the relevant DOM changes and reapply the theme only when the route and expected elements match. Limit and batch observations. On disable, remove the added UI and styles and restore any changed metadata. Avoid changing login or other non-forum pages.
4. **Try Gmail as a second theme.** If a thread list is available, render it like an inbox using the native list. Treat a selected thread as the reading pane. Preserve original controls for replies and navigation. This needs more knowledge of the signed-in layout than the Docs treatment.
5. **Keep the extension local.** Avoid collecting, storing or sending thread text. Bundle styles and assets with the extension. Use the minimum site access needed and avoid history permissions. Cosmetic changes leave the actual address and site session unchanged.

A proposed Manifest V3 starting point for a content script is below. The origin-wide match allows a single-page app to enter the forum without a full reload. The script must check the route before applying any theme. This is a sketch, not a tested manifest.

```json
{
  "manifest_version": 3,
  "name": "Forum reading theme",
  "version": "0.1.0",
  "content_scripts": [{
    "matches": ["https://app.guardyoureyes.com/*"],
    "js": ["content.js"],
    "css": ["theme.css"],
    "run_at": "document_idle"
  }]
}
```

The route check should accept `/forum` and `/forum/…` and leave other routes alone. Scope `theme.css` under a class added only when the route and expected elements match. Confirm the real route behavior before finalizing it. Chrome documents [content scripts](https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts) and [match patterns](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns). Mozilla documents [WebExtension match patterns](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Match_patterns).

## Validation plan

Inspect a signed-in forum list and thread locally, using redacted screenshots or a small sanitized DOM sample if sharing is necessary. Identify the content column, heading, navigation and reply editor. Test direct links, list-to-thread navigation, back/forward, refresh, theme toggling, keyboard focus, replies, attachments, dialogs and narrow screens. Check that sign-in and non-forum routes remain unchanged. Verify that the extension makes no external requests and that disabling it restores the native page.

For a local prototype, Chrome documents [loading an unpacked extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world). Mozilla documents [temporary installation in Firefox](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/). No reviewed project was verified to support this forum out of the box.
