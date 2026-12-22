# Guard Their Eyes

A Google Chat-inspired skin for the Guard Your Eyes forum. The primary deliverable is the single-file [Violentmonkey userscript](forum-chat-view.user.js). Chrome and Firefox extensions are built from the same source.

## Test in your browser

1. Update the existing script in Violentmonkey or Tampermonkey to **0.14.4**. Disable duplicate copies.
2. With the local preview server running, open [the userscript](http://127.0.0.1:18766/forum-chat-view.user.js) and accept the script manager's prompt. You can also paste the contents of [forum-chat-view.user.js](forum-chat-view.user.js) into the manager.
3. Reload [the forum](https://app.guardyoureyes.com/forum/threads).
4. Use the gear in the Chat header to select Light, Dark or System. Choose **Show original forum** in the same menu to restore the native view. The **Chat view** button enables it again.

If the local server has stopped, start it from this directory with

    python3 scripts/preview.py --port 18766

It listens on loopback only. The script does not need the server after installation.

## What changed in 0.14.4

- Bundles the light and dark Chat lockups and Workspace side-panel icons seen in the live interface.
- Uses Chat’s header and navigation glyphs. Side-panel buttons still open the corresponding forum sections.

## What changed in 0.14.3

- Scroll events defer full forum processing until scrolling settles. Hover cards update independently, and script-owned DOM changes do not trigger full scans.
- Reuses the mounted layout and avoids repeated theme attribute writes and unnecessary computed-style reads.

## What changed in 0.14.2

- Layout markers are retained across updates, avoiding unnecessary reflows while scrolling.
- The compact composer keeps draft status from squeezing the Post or Reply button into a narrow column.

## What changed in 0.14.1

- Corrected reversed message alignment in replies. The author heading supplies the sender ID, while the adjacent avatar refers to the parent post.

## What changed in 0.14.0

- The script identifies the signed-in user automatically on any thread page using the forum's current-user query. Matching posts align right and other posts stay left.
- Reply recipients are distinguished from post authors. The session token is used only with the forum's own GraphQL endpoint and is never saved by the script. If the lookup fails, posts stay on the left until it succeeds.

## What changed in 0.13.0

- Live Google Chat and forum screens were compared at full width. The hover toolbar, message insets, list alignment and pagination have been adjusted.
- Profile cards now show the avatar, identity and native message link first. Select **Forum details** to expand the native statistics and streak chart.
- Message action tooltips use the Chat-style surface and retain the forum's supported actions.

## What changed in 0.12.0

- The message toolbar appears over the message itself. Like, reply and quote use the forum's native actions, while copy link and report appear in a keyboard-accessible menu.
- Reply counts sit below the message separately from reactions. Unrecognized native actions remain available in the forum's original controls.
- Quotes, nested quotes, profile cards, the reply input, navigation and list spacing have updated styling in both themes.

The local preview uses synthetic forum markup. Verify the native actions and appearance on the signed-in forum after updating.

## What changed in 0.11.0

- Full-width list rows use real two-line text, a single avatar, inset hover highlighting, and separate pagination. Native thread links and available controls remain usable.
- Message text and bubble corners follow the live Chat measurements. Standalone bubbles stay rounded at every length, while consecutive messages share tighter corners.
- Quote insets and message action toolbars use smaller controls and revised spacing. The conversation header uses the native avatar when available.
- Opening and returning from a thread animates the destination view. Reduced-motion preferences are respected.

The list and conversation were checked in the local shadow-root preview against live Chat. The signed-in forum was inspected with 0.10.0 installed. Verify 0.11.0 there after updating the userscript.

## What changed in 0.9.0

- The conversation header sits flush against the app bar and stays aligned with the message frame while scrolling.
- Native profile tooltips open beside the avatar, stay within the viewport, and use a compact contact-card layout. Participant avatars in lists can receive hover and focus.
- Message bubbles, inset quotes, hover controls, reaction chips, list separators, navigation and header controls have updated styling. Lists without a participant avatar use an outlined person icon.
- Page loading uses a thin animated progress bar. Reduced-motion settings disable its animation, and inline loaders remain native.

The full-width conversation and list were checked in the local preview. The live forum still needs testing with the updated script installed, especially profile links and native controls.

## What changed in 0.8.0

- The full-width frame reserves space for a right-hand rail of forum shortcuts. The header adds theme, help and shortcut controls.
- A bundled variable Roboto font provides a local fallback when Google Sans is unavailable.
- Message spacing, quote outlines, hover controls and reaction chips have been adjusted. Hover or focus a reaction chip to see the linked names.
- The compact composer aligns with the message column and removes native borders around the input.
- The right rail and extra header controls disappear on narrower screens.

The list and composer were checked in the local shadow-root preview. The updated build still needs a signed-in test after installation on the live forum.

## What changed in 0.7.0

- Home lists group activity into Today and Earlier when the forum provides consistent dates. Sorting and filtering retain the native order.
- Message layout resets the forum's named grid areas. Single-user and multiple-user reaction summaries stay beside the message bubble.
- Quotes, hover controls, navigation details and list surfaces have updated spacing and colors.
- The compact reply editor removes native paragraph margins and keeps the send controls clear of the input.

## What changed in 0.6.0

- The full-width home and conversation views use Chat-like spacing, typography, rounded surfaces and colors in both themes.
- The app bar, navigation, message actions and composer use bundled Material Icons. The icon sources and licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- List rows use the available width without the previous horizontal overflow. The native forum's title, space, reply count, activity time and participant avatar supply the row content.
- Messages use a shared avatar and text grid, rounded bubbles, inset quotes and compact timestamps. Native message actions appear beneath the bubble on hover or keyboard focus. Like uses the forum's own reaction control.
- The reply launcher has separate add, input, formatting, emoji and send areas. Opening it uses the native rich-text editor, including its formatting toolbar, image, link, attachment and emoji controls, and draft, cancel and send actions.
- The **Unread** switch opens the forum's unread list. The **Thread** button reveals native sorting, category and search controls. The conversation header can search messages already loaded on the page.
- Light, dark and system preferences are stored by the script manager or extension. The skin stays within forum routes and makes no external requests.

Google Chat and the forum's open shadow-root structure were inspected at full width. Automated tests and local previews use synthetic forum markup. The new build still needs a signed-in browser test after installation, especially for native editor tools, attachments, dialogs and navigation.

## Optional extensions

Build with **npm run build**. For Chrome, open **chrome://extensions**, enable Developer mode and load the **dist/chrome** folder unpacked. For a temporary Firefox test, open **about:debugging#/runtime/this-firefox**, choose **Load Temporary Add-on**, and select **dist/firefox/manifest.json**. Disable the userscript while testing an extension so both do not run together. Firefox temporary add-ons are removed when Firefox restarts.

## Development

    npm ci
    npm run build
    npm test
    python3 scripts/preview.py

The local shadow-root previews are available for [home](http://127.0.0.1:8765/forum/threads?preview=shadow), [a thread](http://127.0.0.1:8765/forum/threads/preview-thread?preview=shadow) and [my posts](http://127.0.0.1:8765/forum/posts?filter=mine&preview=shadow).

Edit the JavaScript and CSS in **src/**, then rebuild. The build combines the styles and generates the standalone userscript and both extension directories. The manifest template is in **extension/manifest.json**.
