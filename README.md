# Guard Their Eyes

A userscript and browser extension that gives the Guard Your Eyes forum a Google Chat-inspired appearance for more discreet browsing.

## Install

### Userscript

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

The forum gets a chat-style layout with message bubbles, navigation, and light and dark themes. Open the gear menu in the chat header to change the theme or choose **Show original forum**. Select **Chat view** to switch back.

Forum actions such as replying and reacting still use the forum’s own controls. The project is independent of Google and Guard Your Eyes.

[Third-party notices](THIRD_PARTY_NOTICES.md)
