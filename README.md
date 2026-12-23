# Guard Their Eyes

A userscript and browser extension that gives the Guard Your Eyes forum a Google Chat-inspired appearance for more discreet browsing.

## Install

### Userscript

Once the website is published, use [the install page](https://behind-a-mask.github.io/guard-their-eyes/) for one-click installation.

For local testing, run `npm run build` and `npm run preview` from the project folder. The preview prints a direct install link and serves updates from the same loopback address while it is running.

1. Install Violentmonkey or Tampermonkey in your browser.
2. Open [forum-chat-view.user.js](forum-chat-view.user.js) and download the file.
3. Import it into your script manager, or copy its contents into a new script.
4. Visit the [GYE forum](https://app.guardyoureyes.com/forum/threads) and refresh the page.

### Browser extension

Download the repository and extract it if needed.

- **Chrome** — Open `chrome://extensions`, enable Developer mode, then choose **Load unpacked** and select `dist/chrome`.
- **Firefox** — Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, then select `dist/firefox/manifest.json`. Temporary add-ons are removed when Firefox restarts.

Use either the userscript or the extension, not both.

## Using it

The forum gets a chat-style layout with message bubbles, navigation, and light
and dark themes. Open **Settings** in Chat view to change the theme, toggle
**Disguise browser tab**, or choose **Show original forum**.

In the original GYE layout, open the account menu in the top-right corner.
It contains **Disguise browser tab** and **Show Google Chat**. Tab disguise
changes the title and favicon to Google Chat independently of the layout.
The choice is saved across layout changes.

Forum actions such as replying and reacting still use the forum’s own controls. The project is independent of Google and Guard Your Eyes.

In a thread, hover over a like count to see who liked the post. With the like
focused, press **Shift+Enter** to open the list. On touch screens, touch and
hold the like count. A normal click or tap still likes or unlikes the post.

### Tracking threads

Select the star in a thread’s title bar to track it. Select it again to stop tracking.
The original forum always shows the star in the title row. It becomes available
after the signed-in account loads. Chat view has a **Tracked threads** entry
under **Shortcuts** and also shows new activity under **Unread**. In the original
GYE layout, **Tracked threads** appears in the sidebar’s Threads section. Both views share
the same tracked threads and notification setting for the signed-in account.
Opening a tracked thread clears its unread indicator.

The tracker checks GYE for new posts about every five minutes. A userscript
needs a GYE tab open to check in the background. The browser extension can
check while the browser is running after you have opened the signed-in forum.
If the session expires, revisit the forum to sign in again. Use **Check now**
in the tracked-thread controls to check immediately.

Notifications are enabled by default and can be turned off in the tracked
thread controls. Your script manager or browser may ask for notification
permission. Unread indicators still work if desktop notifications are blocked.
The extension also requests access to the GYE forum API, alarms, and
notifications. Tracking is local to the installed script or extension, so
each person needs their own installation.

The Messages sidebar reads conversation names and unread counts from the site's chat service using the signed-in forum session. It shows the five most recent direct chats first. **Load more chats** reveals five at a time and fetches the next page when needed.

Select a chat to open GYE's native conversation editor inside the forum's Chat pane. It uses the site's own message controls. The back button returns to the forum and keeps the conversation open in memory. Switching chats prompts before discarding a text draft. If the native component cannot load, the pane offers a link to GYE's chat page. Session tokens and conversation data are kept in memory. The chat account and conversation list are requested separately so an account lookup failure does not hide the list.

Version 0.14.8 requests access to `api.chat.app.guardyoureyes.com` for the Messages sidebar. A userscript manager may prompt for this access on update. The browser extensions use the same host permission. If loading fails, the Messages section shows a safe error code and a retry button.

Version 0.14.7 starts styling at document start. Native CSS covers newly mounted messages and list rows, while the script decorates inserted items individually. Full-page layout updates remain deferred during scrolling.

[Third-party notices](THIRD_PARTY_NOTICES.md)

For development, see [project architecture](CLAUDE.md), [tasks](TASKS.md), and [current status](STATUS.md).

## License

Guard Their Eyes is licensed under the GNU General Public License v3.0 only. See [LICENSE](LICENSE). Third-party components retain their respective licenses, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
