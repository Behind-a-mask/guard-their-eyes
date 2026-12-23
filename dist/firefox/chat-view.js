/* Guard Their Eyes. All forum actions are delegated to the site's own controls.
 * Visual patterns adapted from the MIT-licensed gchat-archive and
 * google-chat-takeout-html-exporter projects. See THIRD_PARTY_NOTICES.md.
 */
(function startForumChatView() {
  'use strict';

  // Some script managers run at document-start before <html> exists.
  if (!document.documentElement) {
    const ready = new MutationObserver(() => {
      if (!document.documentElement) return;
      ready.disconnect();
      startForumChatView();
    });
    ready.observe(document, { childList: true });
    return;
  }
  const root = document.documentElement;
  const api = globalThis.browser ?? globalThis.chrome;
  const isUserscript = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const settings = { enabled: true, theme: 'system', tabDisguise: true };
  let settingsReady = false;
  const media = matchMedia('(prefers-color-scheme: dark)');
  const shadowCss = "/* Adapted from the MIT-licensed gchat-archive web/styles.css (.msg, .avatar,\n   .meta, .who, .time, .text, .quoted) and Google Chat Takeout HTML Exporter\n   renderer.js (.message-content, .message-sender, .message-time,\n   .quoted-message, .conversation-item). See THIRD_PARTY_NOTICES.md.\n   Selectors and color tokens are adapted to the forum's native elements. */\n\n:host([data-gcv-active]) [data-gcv-message] {\n  position: relative;\n  padding: 6px 8px !important;\n  margin: 0 !important;\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n  scroll-margin-top: calc(var(--gcv-top) + var(--gcv-pane-head) + 12px);\n}\n:host([data-gcv-active]) [data-gcv-message]:hover {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-structured] {\n  display: grid !important;\n  grid-template-columns: 36px minmax(0, 1fr) !important;\n  align-items: start !important;\n  gap: 2px 10px !important;\n}\n:host([data-gcv-active]) :is([data-gcv-message-body], [data-gcv-message-meta]) {\n  display: contents !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar] {\n  grid-column: 1 !important;\n  grid-row: 2 !important;\n  width: 36px !important;\n  height: 36px !important;\n  margin-top: 2px !important;\n  display: grid !important;\n  place-items: center !important;\n  flex: none !important;\n  border-radius: 50% !important;\n  overflow: hidden;\n  font-size: 13px;\n  font-weight: 700;\n  letter-spacing: .02em;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n}\n:host([data-gcv-active]) [data-gcv-avatar] :is(img, .MuiAvatar-root) {\n  width: 36px !important;\n  height: 36px !important;\n  border-radius: 50% !important;\n  object-fit: cover;\n}\n:host([data-gcv-active]) [data-gcv-author] {\n  grid-column: 2 !important;\n  grid-row: 1 !important;\n  display: flex !important;\n  flex-wrap: wrap;\n  align-items: baseline !important;\n  gap: 4px 8px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-author] :is(h4, h5, h6) {\n  margin: 0 !important;\n  font: 600 13px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-author] a {\n  color: var(--gcv-fg) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-author] a:hover { text-decoration: underline !important; }\n:host([data-gcv-active]) [data-gcv-author] :is(small, .MuiTypography-caption) {\n  font: 400 12px/1.4 var(--gcv-font) !important;\n  color: var(--gcv-muted) !important;\n  font-variant-numeric: tabular-nums;\n}\n:host([data-gcv-active]) [data-gcv-bubble-wrap] {\n  grid-column: 2 !important;\n  grid-row: 2 !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message-body] > .PostContent-root {\n  grid-column: 2 !important;\n  grid-row: 2 !important;\n}\n\n/* The exporter uses rounded message content and a small lower corner.\n   The narrower padding and colors match the live Chat conversation pane. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  box-sizing: border-box !important;\n  width: fit-content !important;\n  max-width: min(760px, 88%) !important;\n  padding: 8px 12px !important;\n  margin: 4px 0 !important;\n  background-color: var(--gcv-bubble) !important;\n  color: var(--gcv-fg) !important;\n  border: 0 !important;\n  border-radius: 20px 20px 20px 4px !important;\n  word-wrap: break-word;\n  overflow-wrap: anywhere;\n  font: 400 14px/1.5 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p, li, span) {\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n  font-size: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p { margin: 0 0 8px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root a { color: var(--gcv-accent) !important; }\n:host([data-gcv-active]) [data-gcv-search-current] {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n  scroll-margin-top: calc(var(--gcv-top) + var(--gcv-pane-head) + 64px);\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote, .quoted-message) {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  margin: 5px 0 8px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-left: 3px solid var(--gcv-accent) !important;\n  background-color: var(--gcv-surface) !important;\n  border-radius: 0 8px 8px 0 !important;\n  font-size: 12px;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(img, video) {\n  max-width: 100% !important;\n  height: auto;\n  border-radius: 8px;\n}\n:host([data-gcv-active]) [data-gcv-message] .MuiDivider-root { display: none !important; }\n:host([data-gcv-active]) :is([data-gcv-extra], [data-gcv-actions]) {\n  grid-column: 2 !important;\n  min-width: 0 !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-actions] {\n  display: flex !important;\n  flex-wrap: wrap;\n  align-items: center !important;\n  gap: 4px 8px !important;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-structured] [data-gcv-actions] {\n    position: absolute !important;\n    top: 0 !important;\n    right: 8px !important;\n    z-index: 2;\n    padding: 2px 6px !important;\n    border-radius: 20px;\n    background: var(--gcv-surface) !important;\n    box-shadow: 0 2px 8px #0003;\n    opacity: 0;\n    pointer-events: none;\n  }\n  :host([data-gcv-active]) [data-gcv-message]:is(:hover, :focus-within) [data-gcv-actions] {\n    opacity: 1;\n    pointer-events: auto;\n  }\n}\n:host([data-gcv-active]) [data-gcv-action] {\n  min-width: 34px !important;\n  width: 34px !important;\n  height: 34px !important;\n  padding: 0 !important;\n  border: 0 !important;\n  border-radius: 50% !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n  font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-action]:hover { background: var(--gcv-raised) !important; }\n:host([data-gcv-active]) [data-gcv-action] :is(.MuiButton-icon, .MuiButton-startIcon, .MuiButton-endIcon) {\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-avatar] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-mine] :is([data-gcv-author], [data-gcv-bubble-wrap],\n  [data-gcv-extra], [data-gcv-actions], .PostContent-root) {\n  grid-column: 1 !important;\n  justify-self: end;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-bubble-wrap] { width: 100% !important; }\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root {\n  margin-left: auto !important;\n  background-color: var(--gcv-own-bubble) !important;\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root,\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root :is(p, li, span) {\n  color: var(--gcv-selected-fg) !important;\n}\n\n/* Conversation item structure follows the exporter’s title and preview. */\n:host([data-gcv-active]) [data-gcv-row] { cursor: pointer; }\n:host([data-gcv-active]) [data-gcv-thread-cell] > :first-child {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n  gap: 2px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-icon { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-label {\n  padding: 0 !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n  color: var(--gcv-muted) !important;\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n  :host([data-gcv-active]) [data-gcv-structured] {\n    grid-template-columns: 32px minmax(0, 1fr) !important;\n    gap: 2px 8px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n    grid-template-columns: minmax(0, 1fr) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-avatar],\n  :host([data-gcv-active]) [data-gcv-avatar] :is(img, .MuiAvatar-root) {\n    width: 32px !important;\n    height: 32px !important;\n  }\n}\n\n/* Visual patterns adapted from gchat-archive (MIT) and\n   google-chat-takeout-html-exporter (MIT). See THIRD_PARTY_NOTICES.md. */\n:host([data-gcv-active]) {\n  --gcv-bg: #f0f4f9;\n  --gcv-pane: #fff;\n  --gcv-surface: #fff;\n  --gcv-raised: #eef2f8;\n  --gcv-hover: #e7ebf1;\n  --gcv-line: #d9dee5;\n  --gcv-fg: #1f1f1f;\n  --gcv-muted: #444746;\n  --gcv-accent: #0b57d0;\n  --gcv-selected: #c2e7ff;\n  --gcv-selected-fg: #001d35;\n  --gcv-bubble: #f0f4f9;\n  --gcv-own-bubble: #d3e3fd;\n  --gcv-rail: 250px;\n  --gcv-top: 64px;\n  --gcv-pane-head: 64px;\n  --gcv-font: \"Google Sans\", Roboto, Arial, sans-serif;\n  color-scheme: light;\n  background: var(--gcv-bg) !important;\n}\n\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1b1b1b;\n  --gcv-pane: #0e0e0e;\n  --gcv-surface: #1f1f1f;\n  --gcv-raised: #303030;\n  --gcv-hover: #282828;\n  --gcv-line: #3c4043;\n  --gcv-fg: #e3e3e3;\n  --gcv-muted: #c4c7c5;\n  --gcv-accent: #8ab4f8;\n  --gcv-selected: #004a77;\n  --gcv-selected-fg: #c2e7ff;\n  --gcv-bubble: #303030;\n  --gcv-own-bubble: #004a77;\n  color-scheme: dark;\n}\n\n:host([data-gcv-active][data-gcv-collapsed]) { --gcv-rail: 0px; }\n:host([data-gcv-active]) body { background: var(--gcv-bg) !important; }\n/* The forum's outer main already reserves space for its fixed header. */\n:host([data-gcv-active]) [data-gcv-page] {\n  padding-top: var(--gcv-top) !important;\n  background: var(--gcv-bg) !important;\n}\n:host([data-gcv-active]) [data-gcv-fallback] {\n  box-sizing: border-box !important;\n  padding-top: var(--gcv-top) !important;\n  padding-left: var(--gcv-rail) !important;\n}\n:host([data-gcv-active]) [data-gcv-native-header],\n:host([data-gcv-active]) [data-gcv-native-nav] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-layout] {\n  display: grid !important;\n  grid-template-columns: var(--gcv-rail) minmax(0, 1fr) !important;\n  width: 100% !important;\n  max-width: none !important;\n  box-sizing: border-box !important;\n  padding: var(--gcv-pane-head, 64px) 12px 12px 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-layout] > :not([data-gcv-native-nav]) {\n  grid-column: 2 !important;\n  min-width: 0 !important;\n  min-height: calc(100dvh - var(--gcv-top) - var(--gcv-pane-head, 64px) - 12px);\n  background-color: var(--gcv-pane) !important;\n  border-radius: 0 0 24px 24px;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) {\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiPaper-root,\n:host([data-gcv-active]) [role=\"dialog\"].MuiPaper-root,\n:host([data-gcv-active]) [role=\"dialog\"] .MuiPaper-root,\n:host([data-gcv-active]) .MuiMenu-paper,\n:host([data-gcv-active]) .MuiPopover-paper {\n  background-color: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :is(h1,h2,h3,h4,h5,h6,p,.MuiTypography-root),\n:host([data-gcv-active]) [role=\"dialog\"] :is(h1,h2,h3,h4,h5,h6,p,.MuiTypography-root) {\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiLink-root { color: var(--gcv-accent) !important; }\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :is(.MuiDivider-root,.MuiTableCell-root,.MuiOutlinedInput-notchedOutline),\n:host([data-gcv-active]) [role=\"dialog\"] .MuiOutlinedInput-notchedOutline {\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :is(input,textarea,.MuiInputBase-root),\n:host([data-gcv-active]) [role=\"dialog\"] :is(input,textarea,.MuiInputBase-root) {\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) :is(.MuiModal-root, .MuiPopover-root, .MuiMenu-root, .MuiDialog-root) {\n  z-index: 2147483001 !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiChip-root {\n  background: var(--gcv-raised) !important;\n  color: var(--gcv-muted) !important;\n  border-radius: 8px !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiButton-text,\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiIconButton-root,\n:host([data-gcv-active]) [role=\"dialog\"] :is(.MuiButton-text,.MuiIconButton-root) {\n  color: var(--gcv-accent) !important;\n}\n\n#gcv-shell {\n  box-sizing: border-box;\n  font-family: var(--gcv-font, \"Google Sans\", Roboto, Arial, sans-serif);\n  font-size: 14px;\n}\n#gcv-shell *, #gcv-shell *::before, #gcv-shell *::after { box-sizing: border-box; }\n#gcv-shell button, #gcv-shell input { font: inherit; }\n#gcv-shell button { cursor: pointer; }\n#gcv-shell :is(button,a,input,summary):focus-visible,\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :focus-visible {\n  outline: 2px solid var(--gcv-accent) !important;\n  outline-offset: 2px;\n}\n#gcv-shell [hidden] { display: none !important; }\n\n/* The header and rail follow the arrangement of the Chat web app. */\n#gcv-shell .gcv-top {\n  position: fixed;\n  z-index: 2147483000;\n  inset: 0 0 auto;\n  height: var(--gcv-top);\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 0 20px 0 16px;\n  background: var(--gcv-bg);\n  color: var(--gcv-fg);\n}\n@media (min-width: 781px) {\n  #gcv-shell .gcv-top {\n    display: grid;\n    grid-template-columns: 40px 238px minmax(140px, 560px) 1fr auto;\n    gap: 12px;\n  }\n  #gcv-shell .gcv-top .gcv-brand { margin: 0; justify-self: start; }\n  #gcv-shell .gcv-top .gcv-actions { grid-column: 5; }\n}\n#gcv-shell .gcv-icon-button,\n#gcv-shell .gcv-search-submit {\n  border: 0;\n  background: transparent;\n  color: var(--gcv-muted);\n  display: inline-grid;\n  place-items: center;\n  flex: 0 0 auto;\n  padding: 0;\n}\n#gcv-shell .gcv-icon-button {\n  width: 40px;\n  height: 40px;\n  border-radius: 50%;\n}\n#gcv-shell .gcv-icon-button:hover,\n#gcv-shell .gcv-search-submit:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--gcv-fg);\n  font-size: 22px;\n  font-weight: 500;\n  text-decoration: none;\n  white-space: nowrap;\n  margin-right: 22px;\n}\n#gcv-shell .gcv-search {\n  display: flex;\n  align-items: center;\n  flex: 1 1 540px;\n  max-width: 570px;\n  min-width: 80px;\n  height: 48px;\n  border-radius: 28px;\n  background: var(--gcv-raised);\n  color: var(--gcv-muted);\n  padding: 0 12px;\n  gap: 8px;\n  margin: 0;\n}\n#gcv-shell .gcv-search:focus-within { box-shadow: inset 0 0 0 2px var(--gcv-accent); }\n#gcv-shell .gcv-search-submit {\n  width: 32px;\n  height: 32px;\n  border-radius: 50%;\n}\n#gcv-shell .gcv-search input {\n  width: 100%;\n  min-width: 0;\n  border: 0;\n  outline: 0 !important;\n  color: var(--gcv-fg);\n  background: transparent;\n  font-size: 16px;\n  padding: 0;\n}\n#gcv-shell .gcv-search input::placeholder { color: var(--gcv-muted); opacity: 1; }\n#gcv-shell .gcv-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  margin-left: auto;\n  position: relative;\n}\n#gcv-shell .gcv-profile {\n  display: grid;\n  place-items: center;\n  width: 36px;\n  height: 36px;\n  border-radius: 50%;\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n  text-decoration: none;\n  font-size: 17px;\n  font-weight: 600;\n  margin-left: 6px;\n}\n#gcv-shell .gcv-theme-menu {\n  position: absolute;\n  right: 0;\n  top: 46px;\n  min-width: 140px;\n  padding: 6px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 12px;\n  background: var(--gcv-surface);\n  box-shadow: 0 4px 16px #0003;\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-theme-menu button {\n  display: block;\n  width: 100%;\n  text-align: left;\n  border: 0;\n  border-radius: 8px;\n  color: inherit;\n  background: transparent;\n  padding: 10px 12px;\n}\n#gcv-shell .gcv-theme-menu button:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-theme-menu button[aria-checked=\"true\"] {\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-theme-menu .gcv-menu-action {\n  margin-top: 4px;\n  border-top: 1px solid var(--gcv-line);\n  border-radius: 0 0 8px 8px;\n  white-space: nowrap;\n}\n#gcv-shell .gcv-theme-menu button[role=\"menuitemcheckbox\"] {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n  box-sizing: border-box;\n  min-width: 250px;\n  background: transparent;\n  color: inherit;\n  text-align: start;\n}\n#gcv-shell .gcv-theme-menu button[role=\"menuitemcheckbox\"]:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-settings-label {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n}\n#gcv-shell .gcv-settings-label small {\n  color: var(--gcv-muted);\n  font-size: 12px;\n  line-height: 16px;\n}\n#gcv-shell .gcv-settings-switch {\n  position: relative;\n  box-sizing: border-box;\n  flex: none;\n  width: 48px;\n  height: 28px;\n  margin-inline-start: auto;\n  border: 2px solid var(--gcv-muted);\n  border-radius: 20px;\n  background: var(--gcv-raised);\n}\n#gcv-shell .gcv-settings-switch::after {\n  content: \"\";\n  position: absolute;\n  top: 4px;\n  left: 4px;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: var(--gcv-muted);\n  transition: transform .15s, background .15s;\n}\n#gcv-shell [aria-checked=\"true\"] > .gcv-settings-switch {\n  border-color: var(--gcv-accent);\n  background: var(--gcv-accent);\n}\n#gcv-shell [aria-checked=\"true\"] > .gcv-settings-switch::after {\n  background: var(--gcv-surface);\n  transform: translateX(20px);\n}\n@media (prefers-reduced-motion: reduce) {\n  #gcv-shell .gcv-settings-switch::after { transition: none; }\n}\n#gcv-shell .gcv-rail {\n  position: fixed;\n  z-index: 2147482999;\n  top: var(--gcv-top);\n  left: 0;\n  bottom: 0;\n  width: var(--gcv-rail);\n  overflow-y: auto;\n  overflow-x: hidden;\n  background: var(--gcv-bg);\n  color: var(--gcv-fg);\n  padding: 0 12px 20px 16px;\n  scrollbar-width: thin;\n}\n:host([data-gcv-collapsed]) #gcv-shell .gcv-rail { display: none; }\n#gcv-shell .gcv-new {\n  display: inline-flex;\n  align-items: center;\n  gap: 12px;\n  margin: 2px 0 16px;\n  min-height: 56px;\n  padding: 0 18px;\n  border: 0;\n  border-radius: 16px;\n  background: var(--gcv-raised);\n  color: var(--gcv-fg);\n  font-size: 15px;\n  font-weight: 500;\n}\n#gcv-shell .gcv-new:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-group { margin: 0 0 12px; }\n#gcv-shell .gcv-group summary {\n  cursor: pointer;\n  color: var(--gcv-muted);\n  font-size: 13px;\n  font-weight: 600;\n  padding: 7px 4px;\n  list-style-position: inside;\n  user-select: none;\n}\n#gcv-shell .gcv-rail-link {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 38px;\n  padding: 4px 12px 4px 16px;\n  border-radius: 22px;\n  color: var(--gcv-fg);\n  text-decoration: none;\n  font-size: 14px;\n  font-weight: 500;\n}\n#gcv-shell .gcv-rail-link svg { flex: 0 0 auto; color: var(--gcv-muted); }\n#gcv-shell .gcv-rail-link:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-rail-link[aria-current] {\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n  font-weight: 600;\n}\n#gcv-shell .gcv-rail-link[aria-current] svg { color: inherit; }\n#gcv-shell .gcv-link-label {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n#gcv-shell .gcv-space-avatar {\n  flex: 0 0 auto;\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  border-radius: 7px;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-accent);\n  font-size: 13px;\n  font-weight: 600;\n}\n#gcv-shell .gcv-scrim { display: none; }\n\n/* The conversation toolbar follows the live Chat pane. */\n#gcv-shell .gcv-pane-header {\n  position: fixed;\n  z-index: 2147482997;\n  top: var(--gcv-top);\n  left: var(--gcv-rail);\n  right: 12px;\n  height: var(--gcv-pane-head);\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 12px;\n  border-radius: 24px 24px 0 0;\n  border-bottom: 1px solid var(--gcv-line);\n  background: var(--gcv-pane);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-pane-title {\n  flex: 1;\n  min-width: 0;\n  margin: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--gcv-fg);\n  font: 500 20px/1.3 var(--gcv-font);\n}\n#gcv-shell .gcv-pane-header .gcv-icon-button {\n  width: 32px;\n  height: 32px;\n  color: var(--gcv-muted);\n}\n#gcv-shell .gcv-pane-header .gcv-icon-button:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-pane-avatar {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 32px;\n  height: 32px;\n  border-radius: 50%;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n  font-size: 16px;\n  font-weight: 500;\n}\n#gcv-shell .gcv-compose-launch {\n  position: fixed;\n  z-index: 2147482997;\n  bottom: 24px;\n  left: calc(var(--gcv-rail) + 24px);\n  right: 36px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 48px;\n  padding: 0 18px;\n  border: 0;\n  border-radius: 26px;\n  background: var(--gcv-raised);\n  color: var(--gcv-muted);\n  font: 500 14px var(--gcv-font);\n  text-align: left;\n}\n#gcv-shell .gcv-compose-launch:hover { background: var(--gcv-hover); color: var(--gcv-fg); }\n:host([data-gcv-composing]) #gcv-shell .gcv-compose-launch { display: none; }\n#gcv-shell .gcv-thread-search {\n  position: fixed;\n  z-index: 2147482997;\n  top: calc(var(--gcv-top) + var(--gcv-pane-head));\n  left: var(--gcv-rail);\n  right: 12px;\n  height: 52px;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 4px 12px;\n  background: var(--gcv-pane);\n  color: var(--gcv-muted);\n  border-bottom: 1px solid var(--gcv-line);\n}\n#gcv-shell .gcv-thread-search input {\n  flex: 1;\n  min-width: 0;\n  height: 36px;\n  padding: 0 12px;\n  border: 0;\n  border-radius: 20px;\n  background: var(--gcv-raised);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-thread-search-count { font-size: 12px; white-space: nowrap; padding: 0 4px; }\n#gcv-shell .gcv-thread-search button:disabled { opacity: .4; cursor: default; }\n:host([data-gcv-active][data-gcv-thread-search]) [data-gcv-layout] {\n  padding-top: calc(var(--gcv-pane-head) + 52px) !important;\n}\n/* Thread rows become compact conversation entries while retaining native links. */\n:host([data-gcv-active]) [data-gcv-list] {\n  overflow: hidden;\n  border-radius: 20px;\n  background: var(--gcv-surface) !important;\n  color: var(--gcv-fg);\n}\n:host([data-gcv-active]) [data-gcv-list] [role=\"rowgroup\"]:has([role=\"columnheader\"]) {\n  position: absolute !important;\n  width: 1px !important;\n  height: 1px !important;\n  padding: 0 !important;\n  overflow: hidden !important;\n  clip-path: inset(50%) !important;\n}\n:host([data-gcv-active]) [data-gcv-row] {\n  display: flex !important;\n  align-items: center !important;\n  min-height: 72px;\n  gap: 8px;\n  padding: 8px 14px !important;\n  border: 0 !important;\n  border-bottom: 1px solid var(--gcv-line) !important;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-row]:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-row] [role=\"cell\"] {\n  width: auto !important;\n  min-width: 0 !important;\n  flex: 0 0 auto !important;\n  padding: 0 !important;\n  color: var(--gcv-muted) !important;\n  font-size: 12px;\n}\n:host([data-gcv-active]) [data-gcv-row] [data-gcv-thread-cell] {\n  position: relative;\n  flex: 1 1 0 !important;\n  padding-left: 52px !important;\n  min-height: 46px;\n  display: flex;\n  align-items: center;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell]::before {\n  content: attr(data-gcv-initial);\n  position: absolute;\n  left: 0;\n  top: 50%;\n  transform: translateY(-50%);\n  display: grid;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  border-radius: 50%;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-accent);\n  font-size: 18px;\n  font-weight: 500;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important;\n  font-size: 15px !important;\n  font-weight: 600 !important;\n  text-decoration: none;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a:hover { text-decoration: underline; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Participants-\"] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::before { content: \"Replies \"; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Views-\"]::before { content: \"Views \"; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"]::before { content: \"Active \"; }\n\n#gcv-status {\n  position: fixed;\n  right: 16px;\n  bottom: 16px;\n  z-index: 1200;\n  max-width: 290px;\n  padding: 10px 16px;\n  border: 1px solid #747775;\n  border-radius: 16px;\n  background: #e8f0fe;\n  color: #142b48;\n  font: 14px/1.4 Arial, sans-serif;\n}\n#gcv-status summary, #gcv-status button { cursor: pointer; }\n#gcv-status p { margin: 8px 0; }\n@media (prefers-color-scheme: dark) {\n  #gcv-status { background: #303134; color: #e3e3e3; }\n}\n\n/* Chat keeps the conversation on one surface. The native controls remain in\n   place so filters, links, reactions and editor validation continue to work. */\n:host([data-gcv-active]) [data-gcv-content] { padding: 0 !important; }\n:host([data-gcv-active]) [data-gcv-page-body] {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  max-width: none !important;\n  padding: 12px 20px 88px !important;\n}\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiPaper-root, .PostRow-root, .rdt_Table,\n  .rdt_TableRow, .rdt_TableCell, .rdt_TableHead, .rdt_TableBody, .rdt_wrapper,\n  .rdt_responsiveWrapper) {\n  background: transparent !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) :is([data-gcv-list-title], [data-gcv-reply-trigger]) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] :is(nav, h1) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] > :not(nav):not(h1) { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  position: fixed !important;\n  z-index: 2147482998 !important;\n  top: calc(var(--gcv-top) + (var(--gcv-pane-head) - 36px) / 2) !important;\n  right: 20px !important;\n  width: 36px !important;\n  height: 36px !important;\n  padding: 0 !important;\n  border-radius: 50% !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more]:hover {\n  background: var(--gcv-hover) !important;\n}\n#gcv-shell .gcv-pane-header.gcv-thread-header { padding-right: 60px; }\n:host([data-gcv-active]) [data-gcv-filterbar] {\n  display: flex !important;\n  flex-wrap: wrap !important;\n  align-items: center !important;\n  gap: 8px 16px !important;\n  padding: 0 0 12px !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .MuiTabs-root { min-height: 40px !important; }\n:host([data-gcv-active]) [data-gcv-content] .MuiTab-root {\n  min-height: 40px !important;\n  padding: 0 14px !important;\n  color: var(--gcv-muted) !important;\n  text-transform: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .MuiTab-root.Mui-selected {\n  color: var(--gcv-accent) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .MuiTabs-indicator { background: var(--gcv-accent) !important; }\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiButton-outlined, .MuiSelect-select, .MuiIconButton-root) {\n  color: var(--gcv-muted) !important;\n  background-color: var(--gcv-raised) !important;\n  border-color: transparent !important;\n  border-radius: 24px !important;\n  text-transform: none !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiButton-outlined, .MuiIconButton-root):hover {\n  background-color: var(--gcv-hover) !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiOutlinedInput-notchedOutline, .MuiDivider-root) {\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) [data-gcv-welcome] { display: none !important; }\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-welcome] {\n  display: flex !important;\n  flex-wrap: wrap !important;\n  gap: 12px !important;\n  padding: 16px !important;\n  margin: 0 0 16px !important;\n  background: var(--gcv-surface) !important;\n  border-radius: 16px !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-welcome] h1 {\n  width: 100%;\n  font: 500 18px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-welcome] .InfoCard-root {\n  flex: 1 1 130px;\n  padding: 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-support-grid] {\n  display: grid !important;\n  grid-template-columns: minmax(0, 1fr) !important;\n  gap: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-support] { display: none !important; }\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-support-grid] {\n  grid-template-columns: minmax(0, 1fr) minmax(180px, 240px) !important;\n  gap: 20px !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-support] {\n  display: block !important;\n  min-width: 0 !important;\n  padding: 12px !important;\n  color: var(--gcv-muted) !important;\n  background: var(--gcv-surface) !important;\n  border-radius: 16px !important;\n}\n\n/* Conversation list. The table's native links remain the click targets. */\n:host([data-gcv-active]) [data-gcv-list] {\n  background: var(--gcv-pane) !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  overflow: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-row] {\n  min-height: 64px !important;\n  padding: 8px 12px !important;\n  gap: 12px !important;\n  background: var(--gcv-pane) !important;\n  border-bottom: 1px solid var(--gcv-line) !important;\n}\n:host([data-gcv-active]) [data-gcv-row]:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-row] :is([role=\"cell\"], .rdt_TableCell) {\n  border: 0 !important;\n  box-shadow: none !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell]::before {\n  width: 40px;\n  height: 40px;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n  font-size: 16px;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important;\n  font: 500 15px/1.35 var(--gcv-font) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a:hover { text-decoration: underline !important; }\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-root {\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n  height: auto !important;\n  margin: 2px 0 0 !important;\n  padding: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-row] :is([id^=\"cell-Views-\"], [id^=\"cell-Participants-\"]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-row] :is([id^=\"cell-Replies-\"], [id^=\"cell-Activity-\"]) {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n  white-space: nowrap;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"]::before { content: none !important; }\n\n/* The site's expandable rich-text editor remains the actual composer. */\n:host([data-gcv-active]) [data-gcv-composer] {\n  background: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 22px !important;\n  box-shadow: 0 6px 24px #0003 !important;\n  overflow: hidden;\n}\n:host([data-gcv-active]) [data-gcv-composer-position] { z-index: 2147483001 !important; }\n:host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n  position: fixed !important;\n  top: auto !important;\n  bottom: 16px !important;\n  left: calc(var(--gcv-rail) + 24px) !important;\n  right: 36px !important;\n  width: auto !important;\n  height: auto !important;\n  max-width: none !important;\n  transform: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n  width: 100% !important;\n  height: auto !important;\n  max-height: min(55vh, 440px) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] :is(.ExpandableModal-header, .ExpandableModal-footer,\n  .MuiPaper-root, .MuiFormControl-root) {\n  background: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .tiptap {\n  min-height: 88px !important;\n  color: var(--gcv-fg) !important;\n  font: 400 14px/1.5 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .tiptap p { color: var(--gcv-fg) !important; }\n:host([data-gcv-active]) [data-gcv-composer] :is(button, .MuiSvgIcon-root) { color: var(--gcv-muted) !important; }\n:host([data-gcv-active]) [data-gcv-composer] button:disabled { opacity: .5 !important; }\n\n@media (max-width: 900px) {\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-support-grid] {\n    grid-template-columns: minmax(0, 1fr) !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-support] {\n    position: fixed !important;\n    z-index: 20;\n    top: calc(var(--gcv-top) + var(--gcv-pane-head)) !important;\n    right: 12px !important;\n    bottom: 12px !important;\n    width: min(280px, 85vw) !important;\n    overflow: auto !important;\n    box-shadow: 0 3px 16px #0003 !important;\n  }\n}\n@media (max-width: 1000px) {\n  :host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Views-\"] { display: none !important; }\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) { --gcv-rail: 0px; }\n  #gcv-shell .gcv-top { gap: 6px; padding: 0 8px; }\n  #gcv-shell .gcv-pane-header { left: 0; right: 0; padding: 0 12px; border-radius: 16px 16px 0 0; }\n  :host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] { right: 8px !important; }\n  #gcv-shell .gcv-compose-launch { left: 12px; right: 12px; bottom: 12px; }\n  #gcv-shell .gcv-thread-search { left: 0; right: 0; }\n  :host([data-gcv-active]) [data-gcv-layout] { padding-right: 0 !important; }\n  :host([data-gcv-active]) [data-gcv-page-body] { padding: 8px 12px 80px !important; }\n  :host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: 8px !important;\n    right: 8px !important;\n    bottom: 8px !important;\n  }\n  #gcv-shell .gcv-brand { margin-right: 2px; }\n  #gcv-shell .gcv-rail {\n    display: none;\n    width: min(280px, 84vw);\n    padding-top: 8px;\n    box-shadow: 2px 0 12px #0003;\n  }\n  :host([data-gcv-open]) #gcv-shell .gcv-rail { display: block; }\n  :host([data-gcv-open]) #gcv-shell .gcv-scrim {\n    display: block;\n    position: fixed;\n    z-index: 2147482998;\n    inset: var(--gcv-top) 0 0;\n    border: 0;\n    background: #0006;\n  }\n  :host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::before { content: \"\"; }\n  :host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"] { display: none !important; }\n}\n@media (max-width: 460px) {\n  #gcv-shell .gcv-brand span { display: none; }\n  #gcv-shell .gcv-profile { display: none; }\n  #gcv-shell .gcv-search { height: 42px; padding: 0 6px; gap: 2px; }\n  #gcv-shell .gcv-search input { font-size: 14px; }\n  #gcv-shell .gcv-actions { gap: 0; }\n  #gcv-shell .gcv-icon-button { width: 34px; height: 34px; }\n}\n\n/* Chat's home view starts directly below the app bar. Keep the forum's\n   filtering and pagination controls on the same surface as the conversations. */\n:host([data-gcv-active]) {\n  --gcv-separator: #e0e3e7;\n  --gcv-action-bg: #0b57d0;\n  --gcv-action-fg: #fff;\n  --gcv-conversation-width: 944px;\n  --gcv-dock-width: min(var(--gcv-conversation-width), calc(100vw - var(--gcv-rail) - 32px));\n  --gcv-dock-left: calc(var(--gcv-rail) + (100vw - var(--gcv-rail) - var(--gcv-dock-width)) / 2);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-separator: #303030;\n  --gcv-action-bg: #a8c7fa;\n  --gcv-action-fg: #062e6f;\n}\n:host([data-gcv-active]) [data-gcv-layout] { background: var(--gcv-bg) !important; }\n:host([data-gcv-active]) [data-gcv-content] .Autocomplete-trigger {\n  min-height: 36px !important;\n  padding: 0 12px !important;\n  background: var(--gcv-raised) !important;\n  color: var(--gcv-fg) !important;\n  border: 0 !important;\n  border-radius: 20px !important;\n  font: 500 13px/1.4 var(--gcv-font) !important;\n  text-transform: none !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .Autocomplete-trigger:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-filterbar] .MuiIconButton-root {\n  width: 36px !important;\n  height: 36px !important;\n  padding: 6px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-panel] {\n  border: 0 !important;\n  border-radius: 16px !important;\n  overflow: visible !important;\n  background: var(--gcv-bg) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-list-panel] [data-gcv-list] {\n  background: transparent !important;\n  border-radius: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination {\n  min-height: 48px !important;\n  padding: 4px 8px !important;\n  background: var(--gcv-bg) !important;\n  color: var(--gcv-muted) !important;\n  border-top: 1px solid var(--gcv-separator) !important;\n  border-radius: 0 0 16px 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination :is(p,span,select) {\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root {\n  width: 34px !important;\n  height: 34px !important;\n  padding: 6px !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root:not(:disabled):hover {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root:disabled { opacity: .45; }\n\n/* Native table cells become a title, a space, and a compact activity column. */\n:host([data-gcv-active]) [data-gcv-content] [data-gcv-row] {\n  position: relative;\n  box-sizing: border-box !important;\n  display: grid !important;\n  grid-template-columns: minmax(0, 1fr) max-content !important;\n  grid-template-rows: auto auto !important;\n  align-items: center !important;\n  gap: 0 12px !important;\n  min-height: 64px !important;\n  padding: 8px 12px !important;\n  background: var(--gcv-bg) !important;\n  border-bottom: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] [data-gcv-row]:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-row] [data-gcv-thread-cell] {\n  grid-column: 1 !important;\n  grid-row: 1 / span 2 !important;\n  min-width: 0 !important;\n  min-height: 40px !important;\n  padding: 0 0 0 52px !important;\n  align-self: center;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] > :first-child {\n  width: 100% !important;\n  min-width: 0 !important;\n  gap: 2px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a.MuiLink-root,\n:host([data-gcv-active]) [data-gcv-thread-cell] a {\n  display: block;\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--gcv-fg) !important;\n  font: 500 14px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-label {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font: 400 13px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"] {\n  grid-column: 2 !important;\n  grid-row: 1 !important;\n  align-self: end;\n  text-align: right;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"] {\n  grid-column: 2 !important;\n  grid-row: 2 !important;\n  align-self: start;\n  text-align: right;\n}\n:host([data-gcv-active]) [data-gcv-row] :is([id^=\"cell-Activity-\"], [id^=\"cell-Replies-\"]) :is(p,span) {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::before { content: none !important; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::after { content: \" replies\"; }\n:host([data-gcv-active]) [data-gcv-row-actions] {\n  position: absolute !important;\n  right: 8px;\n  top: 50%;\n  transform: translateY(-50%);\n  background: var(--gcv-hover) !important;\n  border-radius: 50%;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-row-actions] { opacity: 0; pointer-events: none; }\n  :host([data-gcv-active]) [data-gcv-row]:is(:hover, :focus-within) [data-gcv-row-actions] {\n    opacity: 1;\n    pointer-events: auto;\n  }\n}\n:host([data-gcv-active]) [data-gcv-color=\"0\"] { --gcv-avatar-bg: #d3e3fd; --gcv-avatar-fg: #0842a0; }\n:host([data-gcv-active]) [data-gcv-color=\"1\"] { --gcv-avatar-bg: #ceead6; --gcv-avatar-fg: #0d652d; }\n:host([data-gcv-active]) [data-gcv-color=\"2\"] { --gcv-avatar-bg: #fce8b2; --gcv-avatar-fg: #684e00; }\n:host([data-gcv-active]) [data-gcv-color=\"3\"] { --gcv-avatar-bg: #e8d8f4; --gcv-avatar-fg: #5b2a86; }\n:host([data-gcv-active]) [data-gcv-color=\"4\"] { --gcv-avatar-bg: #f9dedc; --gcv-avatar-fg: #8c1d18; }\n:host([data-gcv-active]) [data-gcv-color=\"5\"] { --gcv-avatar-bg: #c4eed0; --gcv-avatar-fg: #0b5738; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"0\"] { --gcv-avatar-bg: #174a78; --gcv-avatar-fg: #d3e3fd; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"1\"] { --gcv-avatar-bg: #164b31; --gcv-avatar-fg: #ceead6; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"2\"] { --gcv-avatar-bg: #584400; --gcv-avatar-fg: #fce8b2; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"3\"] { --gcv-avatar-bg: #4c3270; --gcv-avatar-fg: #e8d8f4; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"4\"] { --gcv-avatar-bg: #652a28; --gcv-avatar-fg: #f9dedc; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"5\"] { --gcv-avatar-bg: #184b40; --gcv-avatar-fg: #c4eed0; }\n:host([data-gcv-active]) [data-gcv-thread-cell]::before {\n  background: var(--gcv-avatar-bg, var(--gcv-own-bubble)) !important;\n  color: var(--gcv-avatar-fg, var(--gcv-selected-fg)) !important;\n}\n/* Keep messages and the reply dock aligned to a readable Chat column. */\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  max-width: var(--gcv-conversation-width) !important;\n  margin-inline: auto !important;\n  padding: 12px 16px 96px !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  max-width: none !important;\n}\n:host([data-gcv-active]) [data-gcv-structured] {\n  grid-template-columns: 36px minmax(0, 1fr) !important;\n  gap: 2px 12px !important;\n  padding: 8px 4px !important;\n  margin: 4px 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message]:hover { background: transparent !important; }\n:host([data-gcv-active]) [data-gcv-avatar],\n:host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root) {\n  width: 32px !important;\n  height: 32px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a.MuiLink-root,\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a {\n  color: var(--gcv-fg) !important;\n  font: 500 14px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] :is(small,.MuiTypography-caption) {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  max-width: min(720px, 88%) !important;\n  padding: 8px 12px !important;\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message) {\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root :is(blockquote,.quoted-message) {\n  background: color-mix(in srgb, var(--gcv-own-bubble), var(--gcv-pane) 35%) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root a {\n  color: var(--gcv-accent) !important;\n  text-decoration: underline;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-author] :is(h4,h5,h6) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n#gcv-shell .gcv-compose-launch {\n  left: var(--gcv-dock-left);\n  right: auto;\n  width: var(--gcv-dock-width);\n  bottom: 16px;\n  min-height: 48px;\n  background: var(--gcv-bubble);\n  color: var(--gcv-muted);\n  font: 400 14px/1.4 var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n  left: var(--gcv-dock-left) !important;\n  right: auto !important;\n  width: var(--gcv-dock-width) !important;\n  bottom: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-header {\n  min-height: 40px !important;\n  padding: 4px 12px !important;\n  border-bottom: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-header :is(div,span,p) {\n  color: var(--gcv-fg) !important;\n  font: 500 14px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-content { padding: 8px 12px !important; }\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n  min-height: 48px !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer {\n  min-height: 44px !important;\n  padding: 4px 12px !important;\n  border-top: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer button {\n  min-height: 34px !important;\n  padding: 4px 12px !important;\n  border: 0 !important;\n  border-radius: 20px !important;\n  background: transparent !important;\n  color: var(--gcv-accent) !important;\n  text-transform: none !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer [data-gcv-compose-send] {\n  background: var(--gcv-action-bg) !important;\n  color: var(--gcv-action-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer button:not(:disabled):hover {\n  box-shadow: inset 0 0 0 1px var(--gcv-line) !important;\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding: 8px 12px 80px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-structured] { grid-template-columns: 32px minmax(0, 1fr) !important; gap: 2px 8px !important; }\n  :host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] { grid-template-columns: minmax(0, 1fr) !important; }\n  :host([data-gcv-active]) [data-gcv-avatar],\n  :host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root) {\n    width: 32px !important;\n    height: 32px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n  :host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: 8px !important;\n    right: 8px !important;\n    width: auto !important;\n    bottom: 8px !important;\n  }\n  #gcv-shell .gcv-compose-launch { left: 12px; right: 12px; width: auto; bottom: 12px; }\n}\n\n/* Chat Home uses one full-width list. The forum's filters remain available\n   from the Thread button without taking up space in the default view. */\n#gcv-shell .gcv-list-header {\n  position: fixed;\n  z-index: 2147482997;\n  top: calc(var(--gcv-top) + 8px);\n  left: calc(var(--gcv-rail) + 8px);\n  right: 12px;\n  height: 44px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 8px 0 16px;\n  background: var(--gcv-bg);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-list-heading {\n  flex: 1;\n  min-width: 0;\n  margin: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font: 500 16px/1.4 var(--gcv-font);\n}\n#gcv-shell :is(.gcv-unread-switch,.gcv-list-filter-button) {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  border: 0;\n  background: transparent;\n  color: var(--gcv-muted);\n  font: 500 13px/1.4 var(--gcv-font);\n  white-space: nowrap;\n}\n#gcv-shell .gcv-unread-switch { min-height: 36px; padding: 0 2px 0 8px; border-radius: 20px; }\n#gcv-shell .gcv-switch-track {\n  position: relative;\n  display: inline-block;\n  width: 40px;\n  height: 24px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 14px;\n  background: var(--gcv-raised);\n}\n#gcv-shell .gcv-switch-track::after {\n  content: \"\";\n  position: absolute;\n  top: 3px;\n  left: 3px;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: var(--gcv-muted);\n}\n#gcv-shell .gcv-unread-switch[aria-checked=\"true\"] .gcv-switch-track { background: var(--gcv-action-bg); }\n#gcv-shell .gcv-unread-switch[aria-checked=\"true\"] .gcv-switch-track::after {\n  left: 19px;\n  background: var(--gcv-action-fg);\n}\n#gcv-shell .gcv-list-filter-button {\n  min-height: 32px;\n  padding: 0 12px;\n  border-radius: 20px;\n  background: var(--gcv-pane);\n}\n#gcv-shell :is(.gcv-unread-switch,.gcv-list-filter-button):hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-list-filter-button[aria-expanded=\"true\"] {\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-list-header .gcv-icon-button { width: 32px; height: 32px; color: var(--gcv-muted); }\n:host([data-gcv-active]) [data-gcv-layout][data-gcv-thread-list] { padding-top: 0 !important; }\n:host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] { background: var(--gcv-bg) !important; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] {\n  width: 100% !important;\n  max-width: none !important;\n  padding: 52px 8px 24px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] > .MuiPaper-root {\n  padding: 0 !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-filterbar] { display: none !important; }\n:host([data-gcv-active][data-gcv-list-filters]) [data-gcv-thread-list] [data-gcv-filterbar] {\n  display: flex !important;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px 12px !important;\n  padding: 8px 12px !important;\n  margin: 0 0 8px !important;\n  border-radius: 12px;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-title] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel],\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list] {\n  background: var(--gcv-pane) !important;\n  border-radius: 16px 16px 0 0 !important;\n  overflow: visible !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  min-height: 60px !important;\n  padding: 8px 16px !important;\n  background: var(--gcv-pane) !important;\n  border-bottom: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:first-child {\n  border-radius: 16px 16px 0 0;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  grid-row: 1 / span 2 !important;\n  align-self: center;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Replies-\"] {\n  position: absolute !important;\n  right: 56px;\n  top: 50%;\n  transform: translateY(-50%);\n  opacity: 0;\n  pointer-events: none;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:has([data-gcv-row-actions]):is(:hover,:focus-within) [id^=\"cell-Activity-\"] {\n    opacity: 0;\n  }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:is(:hover,:focus-within) [id^=\"cell-Replies-\"] {\n    opacity: 1;\n  }\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] { padding-right: 56px !important; }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n    grid-row: 1 !important;\n    align-self: end;\n  }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Replies-\"] {\n    position: static !important;\n    grid-column: 2 !important;\n    grid-row: 2 !important;\n    transform: none;\n    opacity: 1;\n  }\n}\n@media (max-width: 780px) {\n  #gcv-shell .gcv-list-header { left: 8px; right: 8px; padding-left: 8px; }\n}\n\n/* Controls in the site's native account menu remain available in GYE layout. */\n.MenuSurface-paper [data-gcv-native-settings] {\n  display: flex !important;\n  box-sizing: border-box;\n  width: 100% !important;\n  max-width: 100%;\n  flex-shrink: 0;\n  clear: both;\n  margin-inline: 0 !important;\n}\n.MenuSurface-paper > [data-gcv-native-settings] {\n  grid-column: 1 / -1 !important;\n}\n.MenuSurface-paper label[data-gcv-native-settings=\"tab\"] {\n  align-items: center;\n  gap: 12px;\n  margin-top: 4px !important;\n  padding-block: 8px;\n}\n.MenuSurface-paper [data-gcv-native-settings=\"tab\"] > .MuiFormControlLabel-label {\n  order: 1;\n  flex: 1;\n  min-width: 0;\n}\n.MenuSurface-paper [data-gcv-native-settings=\"tab\"] > .MuiSwitch-root {\n  order: 2;\n  flex: none;\n  margin-inline-start: auto;\n}\n.MenuSurface-paper [data-gcv-native-settings=\"tab\"] .MuiFormControlLabel-label > div {\n  display: grid;\n  grid-template-columns: 24px minmax(0, 1fr);\n  column-gap: 12px;\n  align-items: center;\n}\n.MenuSurface-paper [data-gcv-native-settings=\"tab\"] .MuiFormControlLabel-label > div > svg {\n  grid-row: 1 / span 2;\n}\n.MenuSurface-paper [data-gcv-native-settings=\"tab\"] .MuiFormControlLabel-label > div > p {\n  grid-column: 2;\n  white-space: normal;\n}\n.gcv-native-fallback-row, .gcv-native-fallback-switch {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-height: 36px;\n  padding: 6px 10px;\n  border: 0;\n  border-radius: 8px;\n  color: inherit;\n  background: transparent;\n  font: inherit;\n  text-align: start;\n  cursor: pointer;\n}\n.gcv-native-fallback-row:hover, .gcv-native-fallback-switch:hover { background: #8882; }\n.gcv-native-fallback-switch input {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  opacity: 0;\n}\n.gcv-native-fallback-switch .gcv-native-switch-track { margin-inline-start: auto; }\n.gcv-native-switch-label { display: flex; flex-direction: column; gap: 2px; }\n.gcv-native-switch-label small { font-size: 12px; opacity: .75; }\n.gcv-native-switch-track {\n  position: relative;\n  flex: none;\n  width: 48px;\n  height: 28px;\n  box-sizing: border-box;\n  border: 2px solid #777;\n  border-radius: 20px;\n  background: #8884;\n  transition: background .15s, border-color .15s;\n}\n.gcv-native-switch-track::after {\n  content: \"\";\n  position: absolute;\n  top: 4px;\n  left: 4px;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: #777;\n  transition: transform .15s;\n}\n.gcv-native-fallback-switch input:checked + .gcv-native-switch-track {\n  border-color: #0b57d0;\n  background: #0b57d0;\n}\n.gcv-native-fallback-switch input:checked + .gcv-native-switch-track::after {\n  background: white;\n  transform: translateX(20px);\n}\n.gcv-native-fallback-switch input:focus-visible + .gcv-native-switch-track {\n  outline: 2px solid currentColor;\n  outline-offset: 3px;\n}\n:host([data-gcv-active]) [data-gcv-native-account-popup] { display: none !important; }\n\n/* The reaction details card follows Chat's emoji heading and avatar list. */\n:host([data-gcv-active]) .gcv-liker-card {\n  position: fixed !important;\n  z-index: 2147483100;\n  box-sizing: border-box;\n  width: max-content;\n  min-width: min(208px, calc(100vw - 16px));\n  max-width: min(320px, calc(100vw - 16px));\n  max-height: calc(100vh - 16px);\n  overflow: auto;\n  padding: 6px 0;\n  border: 0;\n  border-radius: 24px;\n  background: var(--gcv-surface);\n  color: var(--gcv-fg);\n  box-shadow: 0 1px 3px 1px #0003, 0 1px 2px #0004;\n  font: 400 14px/20px var(--gcv-font);\n  text-align: start;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) .gcv-liker-card { background: #1b1b1b; }\n:host([data-gcv-active]) .gcv-liker-heading {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  box-sizing: border-box;\n  min-height: 40px;\n  padding: 6px 12px;\n  margin-bottom: 2px;\n  font: 500 14px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) .gcv-liker-emoji { font: 28px/28px Arial, sans-serif; }\n:host([data-gcv-active]) .gcv-liker-list {\n  max-height: min(224px, calc(100vh - 72px));\n  overflow-y: auto;\n}\n:host([data-gcv-active]) .gcv-liker-person {\n  display: flex;\n  align-items: center;\n  box-sizing: border-box;\n  gap: 10px;\n  min-height: 32px;\n  padding: 4px 16px;\n  color: inherit !important;\n  font: 400 14px/20px var(--gcv-font);\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) a.gcv-liker-person:is(:hover, :focus-visible) {\n  background: var(--gcv-hover);\n}\n:host([data-gcv-active]) a.gcv-liker-person:focus-visible {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: -2px;\n}\n:host([data-gcv-active]) .gcv-liker-avatar {\n  display: inline-flex;\n  flex: 0 0 24px;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  overflow: hidden;\n  border-radius: 50%;\n  color: white;\n  font: 500 14px/24px var(--gcv-font);\n  pointer-events: none;\n}\n:host([data-gcv-active]) .gcv-liker-avatar :is(img, svg) {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n:host([data-gcv-active]) .gcv-liker-name { overflow-wrap: anywhere; }\n:host([data-gcv-active]) .gcv-reaction-toggle[aria-disabled=\"true\"] { cursor: default; }\n\n/* Fine details measured against the Chat home and conversation views.\n   Native forum controls remain the interactive elements. */\n:host([data-gcv-active]) {\n  --gcv-conversation-width: 1080px;\n  --gcv-dock-width: min(1000px, calc(100vw - var(--gcv-rail) - 64px));\n}\n\n/* The list and conversation share the rounded Chat content frame. */\n:host([data-gcv-active]) [data-gcv-layout] > [data-gcv-content] {\n  margin-left: 8px !important;\n  border-radius: 32px !important;\n  box-sizing: border-box !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] {\n  margin-top: 8px !important;\n  min-height: calc(100dvh - var(--gcv-top) - 20px) !important;\n  background: var(--gcv-bg) !important;\n}\n:host([data-gcv-active]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: calc(var(--gcv-pane-head) + 8px) !important;\n}\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n  min-height: calc(100dvh - var(--gcv-top) - var(--gcv-pane-head) - 20px) !important;\n  border-radius: 0 0 32px 32px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-subheader] { display: none !important; }\n#gcv-shell .gcv-pane-header {\n  top: calc(var(--gcv-top) + 8px);\n  left: calc(var(--gcv-rail) + 8px);\n  padding: 0 16px;\n  gap: 8px;\n  border-radius: 32px 32px 0 0;\n}\n#gcv-shell .gcv-pane-title { font: 400 22px/28px var(--gcv-font); }\n#gcv-shell .gcv-pane-avatar { width: 36px; height: 36px; }\n#gcv-shell .gcv-pane-header .gcv-icon-button { width: 36px; height: 36px; }\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  top: calc(var(--gcv-top) + 8px + (var(--gcv-pane-head) - 36px) / 2) !important;\n}\n#gcv-shell .gcv-list-header {\n  padding: 0 8px 0 16px;\n  border-radius: 32px 32px 0 0;\n}\n#gcv-shell .gcv-list-heading { font: 400 22px/28px var(--gcv-font); }\n:host([data-gcv-active][data-gcv-thread-search]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: calc(var(--gcv-pane-head) + 60px) !important;\n}\n#gcv-shell .gcv-thread-search {\n  top: calc(var(--gcv-top) + 8px + var(--gcv-pane-head));\n  left: calc(var(--gcv-rail) + 8px);\n}\n\n/* Hide duplicate page chrome until the user opens the native filters. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] {\n  padding: 52px 0 24px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-breadcrumb] { display: none !important; }\n:host([data-gcv-active][data-gcv-list-filters]) [data-gcv-list-breadcrumb] {\n  display: block !important;\n  padding: 4px 16px 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-frame] {\n  padding: 0 !important;\n  border: 0 !important;\n  background: transparent !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] {\n  box-sizing: border-box !important;\n  padding: 4px 0 2px !important;\n  overflow: hidden !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  position: relative;\n  min-height: 62px !important;\n  margin: 0 8px !important;\n  padding: 8px !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  content: \"\";\n  position: absolute;\n  left: 64px;\n  right: 8px;\n  bottom: 0;\n  height: 1px;\n  background: var(--gcv-separator);\n  pointer-events: none;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:last-child::after { display: none; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n  min-height: 44px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] > :first-child {\n  display: block !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] > :first-child > :first-child {\n  display: flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] > :first-child > :first-child > span {\n  min-width: 0 !important;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important;\n  font: 400 16px/22px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] svg {\n  flex: none;\n  width: 16px !important;\n  height: 16px !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview] > :first-child {\n  position: relative;\n  top: -10px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  content: attr(data-gcv-preview);\n  position: absolute;\n  left: 56px;\n  right: 0;\n  top: calc(50% + 2px);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--gcv-muted);\n  font: 400 15px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview] .MuiChip-root {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-native-chip] > :first-child {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-native-chip] .MuiChip-root {\n  height: 20px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Replies-\"] {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  align-self: center !important;\n  font: 400 13px/20px var(--gcv-font) !important;\n  padding-right: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] :is(p,span) {\n  font: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-has-avatar]::before {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  display: block !important;\n  position: absolute !important;\n  left: 8px;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 40px !important;\n  height: 40px !important;\n  overflow: hidden;\n  border-radius: 50%;\n  pointer-events: none;\n}\n:host([data-gcv-active]) [data-gcv-participant-cell] > :not(:first-child),\n:host([data-gcv-active]) [data-gcv-list-avatar] .MuiBadge-badge { display: none !important; }\n:host([data-gcv-active]) [data-gcv-list-avatar],\n:host([data-gcv-active]) [data-gcv-list-avatar] .UserAvatarWithOnlineIndicator-userAvatar {\n  width: 40px !important;\n  height: 40px !important;\n  border-radius: 50% !important;\n  object-fit: cover;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row-actions] {\n  right: 8px;\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination {\n  margin: 0 8px !important;\n  border-radius: 0 !important;\n}\n\n/* Align avatar, sender, time and bubble on the same grid as Chat. */\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  max-width: var(--gcv-conversation-width) !important;\n  padding: 16px 16px 96px !important;\n}\n:host([data-gcv-active]) [data-gcv-structured] {\n  grid-template-columns: 40px minmax(0, 1fr) !important;\n  gap: 0 16px !important;\n  padding: 4px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar],\n:host([data-gcv-active]) [data-gcv-avatar] :is(img, .MuiAvatar-root, .UserAvatarWithOnlineIndicator-root,\n  .UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 40px !important;\n  height: 40px !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar]:has(.UserAvatarWithOnlineIndicator-root) { background: transparent !important; }\n:host([data-gcv-active]) [data-gcv-author-line] {\n  display: flex !important;\n  align-items: baseline !important;\n  flex-wrap: wrap !important;\n  gap: 0 8px !important;\n  min-height: 0 !important;\n  height: auto !important;\n  padding: 0 !important;\n  margin: 0 !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-author-line] > span:empty { display: none !important; }\n:host([data-gcv-active]) [data-gcv-author-identity] {\n  order: 0;\n  margin: 0 !important;\n  padding: 0 !important;\n  min-width: 0 !important;\n  min-height: 0 !important;\n  height: auto !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n  text-transform: none !important;\n}\n:host([data-gcv-active]) button[data-gcv-author-identity] :is(svg,img) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-author-identity] :is(.Button-label, .Button-label div, .Button-label p, a) {\n  margin: 0 !important;\n  padding: 0 !important;\n  color: inherit !important;\n  font: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  order: 1;\n  margin: 0 !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-reply-reference],\n:host([data-gcv-active]) [data-gcv-reply-reference] a {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-reply-reference] { order: 2; }\n:host([data-gcv-active]) [data-gcv-reply-reference]::before { content: \"↪ \"; }\n:host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-author-line] { justify-content: flex-end !important; }\n:host([data-gcv-active]) [data-gcv-mine] :is([data-gcv-author-identity], [data-gcv-reply-reference]) {\n  display: none !important;\n}\n\n/* Chat uses a soft, fully rounded bubble and an inset quoted message. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  max-width: min(840px, 90%) !important;\n  margin: 2px 0 4px !important;\n  padding: 10px 14px !important;\n  border-radius: 22px !important;\n  font: 400 16px/24px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-family: var(--gcv-font) !important;\n  font-size: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p { margin: 0 0 8px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(h1,h2,h3,h4,h5,h6) {\n  margin: 0 0 8px !important;\n  color: inherit !important;\n  font: 500 18px/24px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message) {\n  margin: -6px -10px 8px !important;\n  padding: 8px 12px !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-pane) !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root .QuoteFrame-head {\n  color: var(--gcv-muted) !important;\n  font: 500 13px/18px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root .QuoteFrame-head :is(span,p) {\n  color: var(--gcv-muted) !important;\n  font: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root { border-radius: 22px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(img,video) { border-radius: 12px; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-actions] {\n  border-radius: 24px !important;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-action-wrap] { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-reactions]:not(:focus-within),\n:host([data-gcv-active]) [data-gcv-continuation] [data-gcv-author]:not(:focus-within) {\n  position: absolute !important;\n  width: 1px !important;\n  height: 1px !important;\n  padding: 0 !important;\n  margin: -1px !important;\n  overflow: hidden !important;\n  clip-path: inset(50%) !important;\n  white-space: nowrap !important;\n}\n:host([data-gcv-active]) [data-gcv-continuation] [data-gcv-avatar] { visibility: hidden !important; }\n:host([data-gcv-active]) [data-gcv-continuation] { padding-top: 0 !important; }\n:host([data-gcv-active]) [data-gcv-continuation] [data-gcv-author]:focus-within {\n  position: relative !important;\n  grid-row: 1 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action][aria-label=\"Like\"],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action][aria-label=\"Unlike\"] {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  width: auto !important;\n  padding: 0 8px !important;\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n\n/* Keep the real editor compact, with all native formatting and send controls. */\n:host([data-gcv-active]) [data-gcv-composer] {\n  position: relative;\n  border-radius: 24px !important;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n  min-height: 32px !important;\n  padding: 2px 12px !important;\n  border-bottom: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n  padding: 0 12px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-content .MuiPaper-root {\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-bubble) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n  min-height: 36px !important;\n  font: 400 16px/24px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n  min-height: 38px !important;\n  padding: 2px 12px !important;\n}\n#gcv-shell .gcv-compose-launch {\n  min-height: 56px;\n  border-radius: 30px;\n  padding: 0 16px;\n  font: 400 16px/24px var(--gcv-font);\n}\n\n/* On desktop the native editor, actions and formatting toggle share a dock. */\n:host([data-gcv-active]) { --gcv-compose-bg: #f0f4f9; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) { --gcv-compose-bg: #202327; }\n#gcv-shell .gcv-format-toggle { display: none; }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    position: fixed;\n    z-index: 2147483003;\n    left: calc(var(--gcv-dock-left) + 46px);\n    bottom: 24px;\n    display: grid;\n    place-items: center;\n    width: 36px;\n    height: 36px;\n    padding: 0;\n    border: 0;\n    border-radius: 50%;\n    background: transparent;\n    color: var(--gcv-muted);\n  }\n  #gcv-shell .gcv-format-toggle:is(:hover,[aria-pressed=\"true\"]) {\n    background: var(--gcv-selected);\n    color: var(--gcv-selected-fg);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    display: grid !important;\n    grid-template-columns: minmax(0, 1fr) auto !important;\n    align-items: end !important;\n    min-height: 54px !important;\n    padding: 0 !important;\n    border: 0 !important;\n    border-radius: 28px !important;\n    background: var(--gcv-compose-bg) !important;\n    box-shadow: 0 2px 8px #0002 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n    position: absolute !important;\n    left: 8px !important;\n    bottom: 8px !important;\n    display: flex !important;\n    align-items: center !important;\n    min-height: 0 !important;\n    padding: 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header > :first-child {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header button {\n    width: 36px !important;\n    height: 36px !important;\n    padding: 6px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    grid-column: 1 !important;\n    grid-row: 1 !important;\n    min-width: 0 !important;\n    padding: 8px 4px 8px 90px !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-frame] {\n    padding: 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active][data-gcv-composing]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-toolbar] {\n    display: none !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-toolbar] {\n    display: flex !important;\n    flex-wrap: wrap;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 36px !important;\n    padding: 6px 0 !important;\n    outline: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    grid-column: 2 !important;\n    grid-row: 1 !important;\n    display: flex !important;\n    align-items: center !important;\n    gap: 4px !important;\n    min-height: 0 !important;\n    padding: 6px 8px 6px 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button {\n    min-height: 36px !important;\n    padding: 4px 8px !important;\n    font: 500 13px/20px var(--gcv-font) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    display: flex !important;\n    align-items: center !important;\n    justify-content: center !important;\n    width: 40px !important;\n    height: 40px !important;\n    padding: 0 !important;\n    font-size: 0 !important;\n    line-height: 0 !important;\n    border-radius: 50% !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send] :is(span,div) {\n    font-size: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send]::after {\n    content: \"\";\n    width: 20px;\n    height: 20px;\n    background: currentColor;\n    clip-path: polygon(8% 12%, 96% 50%, 8% 88%, 8% 60%, 70% 50%, 8% 40%);\n  }\n}\n\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-layout] > [data-gcv-content] {\n    margin-left: 0 !important;\n    border-radius: 18px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] { margin-top: 4px !important; }\n  #gcv-shell .gcv-pane-header, #gcv-shell .gcv-thread-search { left: 0; right: 0; }\n  #gcv-shell .gcv-pane-header { border-radius: 18px 18px 0 0; }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] { padding: 52px 0 16px !important; }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] { padding: 8px 8px 80px !important; }\n  :host([data-gcv-active]) [data-gcv-structured] { grid-template-columns: 32px minmax(0, 1fr) !important; gap: 0 8px !important; }\n  :host([data-gcv-active]) [data-gcv-avatar],\n  :host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root,.UserAvatarWithOnlineIndicator-root,.UserAvatarWithOnlineIndicator-userAvatar) {\n    width: 32px !important;\n    height: 32px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n  :host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] { grid-template-columns: minmax(0, 1fr) !important; }\n}\n\n/* Google Material Icons, Apache 2.0. See third-party/material-icons and THIRD_PARTY_NOTICES.md. */\n:host([data-gcv-active]) {\n  --gcv-icon-menu: path(\"M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z\");\n  --gcv-icon-search: path(\"M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z\");\n  --gcv-icon-new: path(\"M22 4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4zm-2 13.17L18.83 16H4V4h16v13.17zM13 5h-2v4H7v2h4v4h2v-4h4V9h-4z\");\n  --gcv-icon-home: path(\"M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z\");\n  --gcv-icon-homeoutline: path(\"M12 5.69l5 4.5V18h-2v-6H9v6H7v-7.81l5-4.5M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z\");\n  --gcv-icon-unread: path(\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z\");\n  --gcv-icon-chat: path(\"M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z\");\n  --gcv-icon-add: path(\"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z\");\n  --gcv-icon-filter: path(\"M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z\");\n  --gcv-icon-format: path(\"M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3V9H3v3z\");\n  --gcv-icon-space: path(\"M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z\");\n  --gcv-icon-settings: path(\"M19.43 12.98c.04-.32.07-.64.07-.98 0-.34-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.09-.16-.26-.25-.44-.25-.06 0-.12.01-.17.03l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.06-.02-.12-.03-.18-.03-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98 0 .33.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.09.16.26.25.44.25.06 0 .12-.01.17-.03l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zm-1.98-1.71c.04.31.05.52.05.73 0 .21-.02.43-.05.73l-.14 1.13.89.7 1.08.84-.7 1.21-1.27-.51-1.04-.42-.9.68c-.43.32-.84.56-1.25.73l-1.06.43-.16 1.13-.2 1.35h-1.4l-.19-1.35-.16-1.13-1.06-.43c-.43-.18-.83-.41-1.23-.71l-.91-.7-1.06.43-1.27.51-.7-1.21 1.08-.84.89-.7-.14-1.13c-.03-.31-.05-.54-.05-.74s.02-.43.05-.73l.14-1.13-.89-.7-1.08-.84.7-1.21 1.27.51 1.04.42.9-.68c.43-.32.84-.56 1.25-.73l1.06-.43.16-1.13.2-1.35h1.39l.19 1.35.16 1.13 1.06.43c.43.18.83.41 1.23.71l.91.7 1.06-.43 1.27-.51.7 1.21-1.07.85-.89.7.14 1.13zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z\");\n  --gcv-icon-original: path(\"M8 16h8v2H8zm0-4h8v2H8zm6-10H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z\");\n  --gcv-icon-back: path(\"M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z\");\n  --gcv-icon-details: path(\"M2,4v16h20V4H2z M20,8.67h-2.5V6H20V8.67z M17.5,10.67H20v2.67h-2.5V10.67z M4,6h11.5v12H4V6z M17.5,18v-2.67H20V18H17.5z\");\n  --gcv-icon-previous: path(\"M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z\");\n  --gcv-icon-next: path(\"M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z\");\n  --gcv-icon-close: path(\"M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z\");\n  --gcv-icon-emoji: path(\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z\");\n  --gcv-icon-attach: path(\"M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z\");\n  --gcv-icon-link: path(\"M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z\");\n  --gcv-icon-send: path(\"M2.01 21L23 12 2.01 3 2 10l15 2-15 2z\");\n  --gcv-icon-like: path(\"M9 21h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.58 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2zM9 9l4.34-4.34L12 10h9v2l-3 7H9V9zM1 9h4v12H1z\");\n  --gcv-icon-reply: path(\"M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z\");\n  --gcv-icon-quote: path(\"M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z\");\n  --gcv-icon-report: path(\"M12.36 6l.4 2H18v6h-3.36l-.4-2H7V6h5.36M14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6L14 4z\");\n  --gcv-icon-more: path(\"M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z\");\n  --gcv-icon-bold: path(\"M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z\");\n  --gcv-icon-italic: path(\"M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z\");\n  --gcv-icon-underline: path(\"M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z\");\n  --gcv-icon-strike: path(\"M6.85,7.08C6.85,4.37,9.45,3,12.24,3c1.64,0,3,0.49,3.9,1.28c0.77,0.65,1.46,1.73,1.46,3.24h-3.01 c0-0.31-0.05-0.59-0.15-0.85c-0.29-0.86-1.2-1.28-2.25-1.28c-1.86,0-2.34,1.02-2.34,1.7c0,0.48,0.25,0.88,0.74,1.21 C10.97,8.55,11.36,8.78,12,9H7.39C7.18,8.66,6.85,8.11,6.85,7.08z M21,12v-2H3v2h9.62c1.15,0.45,1.96,0.75,1.96,1.97 c0,1-0.81,1.67-2.28,1.67c-1.54,0-2.93-0.54-2.93-2.51H6.4c0,0.55,0.08,1.13,0.24,1.58c0.81,2.29,3.29,3.3,5.67,3.3 c2.27,0,5.3-0.89,5.3-4.05c0-0.3-0.01-1.16-0.48-1.94H21V12z\");\n  --gcv-icon-bullets: path(\"M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z\");\n  --gcv-icon-numbers: path(\"M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z\");\n  --gcv-icon-image: path(\"M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z\");\n  --gcv-icon-spoiler: path(\"M12 6c3.79 0 7.17 2.13 8.82 5.5-.59 1.22-1.42 2.27-2.41 3.12l1.41 1.41c1.39-1.23 2.49-2.77 3.18-4.53C21.27 7.11 17 4 12 4c-1.27 0-2.49.2-3.64.57l1.65 1.65C10.66 6.09 11.32 6 12 6zm-1.07 1.14L13 9.21c.57.25 1.03.71 1.28 1.28l2.07 2.07c.08-.34.14-.7.14-1.07C16.5 9.01 14.48 7 12 7c-.37 0-.72.05-1.07.14zM2.01 3.87l2.68 2.68C3.06 7.83 1.77 9.53 1 11.5 2.73 15.89 7 19 12 19c1.52 0 2.98-.29 4.32-.82l3.42 3.42 1.41-1.41L3.42 2.45 2.01 3.87zm7.5 7.5l2.61 2.61c-.04.01-.08.02-.12.02-1.38 0-2.5-1.12-2.5-2.5 0-.05.01-.08.01-.13zm-3.4-3.4l1.75 1.75c-.23.55-.36 1.15-.36 1.78 0 2.48 2.02 4.5 4.5 4.5.63 0 1.23-.13 1.77-.36l.98.98c-.88.24-1.8.38-2.75.38-3.79 0-7.17-2.13-8.82-5.5.7-1.43 1.72-2.61 2.93-3.53z\");\n  --gcv-icon-formatcolor: path(\"M2,20h20v4H2V20z M5.49,17h2.42l1.27-3.58h5.65L16.09,17h2.42L13.25,3h-2.5L5.49,17z M9.91,11.39l2.03-5.79h0.12l2.03,5.79 H9.91z\");\n  --gcv-icon-upload: path(\"M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z\");\n}\n\n:host([data-gcv-active]) { --gcv-icon-help: path(\"M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z\"); }\n\n:host([data-gcv-active]) { --gcv-icon-apps: path(\"M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z\"); }\n\n:host([data-gcv-active]) { --gcv-icon-open: path(\"M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z\"); }\n\n/* Full-width Chat home and conversation details. The forum's own controls\n   remain in place, including the editor and message actions. */\n:host([data-gcv-active]) {\n  --gcv-font: \"Google Sans\", Roboto, Arial, sans-serif;\n  --gcv-rail-bg: #f8fafd;\n  --gcv-home: #f0f4f9;\n  --gcv-search-bg: #e9eef6;\n  --gcv-compose-bg: #f0f4f9;\n  --gcv-action-surface: #e8edf4;\n  --gcv-dock-left: calc(var(--gcv-rail) + 32px);\n  --gcv-dock-width: calc(100vw - var(--gcv-rail) - 76px);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-rail-bg: #1a1b1b;\n  --gcv-home: #202122;\n  --gcv-search-bg: #292a2b;\n  --gcv-compose-bg: #202327;\n  --gcv-action-surface: #27292c;\n}\n\n/* App bar and navigation */\n#gcv-shell .gcv-top { background: var(--gcv-bg); }\n#gcv-shell .gcv-top > .gcv-icon-button { width: 40px; height: 40px; }\n#gcv-shell .gcv-brand { gap: 8px; font: 400 22px/28px var(--gcv-font); }\n#gcv-shell .gcv-brand svg { width: 32px; height: 32px; }\n#gcv-shell .gcv-search { background: var(--gcv-search-bg); padding: 0 12px; }\n#gcv-shell .gcv-search input { font: 400 16px/24px var(--gcv-font); }\n#gcv-shell .gcv-search-submit svg, #gcv-shell .gcv-icon-button svg { width: 20px; height: 20px; }\n#gcv-shell .gcv-profile {\n  width: 40px; height: 40px; border: 3px solid var(--gcv-accent);\n  box-shadow: inset 0 0 0 2px var(--gcv-bg);\n  font: 500 18px/24px var(--gcv-font);\n}\n#gcv-shell .gcv-rail {\n  background: var(--gcv-rail-bg);\n  padding: 0 12px 20px 12px;\n}\n#gcv-shell .gcv-new {\n  margin: 2px 4px 16px;\n  min-height: 56px; padding: 0 16px; gap: 12px;\n  border-radius: 16px; font: 500 14px/20px var(--gcv-font);\n  background: var(--gcv-search-bg);\n}\n#gcv-shell .gcv-group { margin: 0 0 16px; }\n#gcv-shell .gcv-group summary {\n  display: flex; align-items: center; gap: 4px;\n  padding: 4px 6px; list-style: none;\n  font: 500 12px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-group summary::-webkit-details-marker { display: none; }\n#gcv-shell .gcv-group summary::before {\n  content: \"\"; width: 0; height: 0;\n  border: 4px solid transparent; border-top: 6px solid currentColor;\n  border-bottom: 0; margin-right: 2px;\n}\n#gcv-shell .gcv-group:not([open]) summary::before {\n  border: 4px solid transparent; border-left: 6px solid currentColor; border-right: 0;\n}\n#gcv-shell .gcv-rail-link {\n  margin: 0 4px; min-height: 28px; padding: 2px 12px; gap: 12px;\n  border-radius: 18px; font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-rail-link[aria-current] { font-weight: 500; }\n#gcv-shell .gcv-space-avatar {\n  width: 20px; height: 20px; border-radius: 6px;\n  font: 500 12px/16px var(--gcv-font);\n}\n\n/* Home uses the entire content frame, with one rounded list surface. */\n:host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] {\n  background: var(--gcv-home) !important;\n}\n#gcv-shell .gcv-list-header { background: var(--gcv-home); padding: 0 12px 0 16px; }\n#gcv-shell .gcv-list-heading, #gcv-shell .gcv-pane-title { font: 400 22px/28px var(--gcv-font); }\n#gcv-shell .gcv-unread-switch, #gcv-shell .gcv-list-filter-button {\n  font: 500 12px/16px var(--gcv-font);\n}\n#gcv-shell .gcv-list-filter-button { background: var(--gcv-pane); }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] {\n  padding: 44px 0 24px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] {\n  padding: 4px 0 2px !important; background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] :is(.rdt_responsiveWrapper, .rdt_wrapper, [data-gcv-list]) {\n  min-width: 0 !important; width: 100% !important; max-width: 100% !important;\n  overflow-x: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  box-sizing: border-box !important;\n  width: calc(100% - 16px) !important; max-width: calc(100% - 16px) !important;\n  min-height: 60px !important; margin: 0 8px !important; padding: 8px !important;\n  border: 0 !important; border-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 56px; right: 8px; background: var(--gcv-separator);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 48px !important; min-width: 0 !important; min-height: 40px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important; font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview] > :first-child {\n  top: -10px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  left: 48px; top: calc(50% + 1px);\n  color: var(--gcv-muted); font: 400 14px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell]::before {\n  width: 40px; height: 40px; font: 400 18px/24px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  font: 400 12px/16px var(--gcv-font) !important;\n  letter-spacing: .1px; padding-right: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row-actions] {\n  right: 6px; border-radius: 16px; background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  min-height: 40px !important; margin: 2px 12px !important; padding: 2px 0 !important;\n  background: var(--gcv-pane) !important; border: 0 !important;\n  color: var(--gcv-muted) !important; box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination :is(p,span,select) {\n  color: var(--gcv-muted) !important; font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root {\n  width: 28px !important; height: 28px !important; padding: 4px !important;\n  border: 0 !important; border-radius: 50% !important;\n  background: transparent !important; color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root:not(:disabled):hover {\n  background: var(--gcv-hover) !important;\n}\n\n/* Conversation header and the full-width message grid. */\n#gcv-shell .gcv-pane-header { gap: 8px; padding: 0 16px; }\n#gcv-shell .gcv-pane-avatar { width: 32px; height: 32px; font: 400 16px/20px var(--gcv-font); }\n#gcv-shell .gcv-pane-header .gcv-icon-button { width: 36px; height: 36px; }\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  width: 100% !important; max-width: none !important; margin: 0 !important;\n  padding: 16px 64px 104px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] {\n  grid-template-columns: 32px minmax(0, 1fr) !important;\n  gap: 0 16px !important; padding: 4px 0 8px !important; margin: 0 !important;\n  border-radius: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar],\n:host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root,.UserAvatarWithOnlineIndicator-root,.UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 32px !important; height: 32px !important; border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-author-line] { gap: 0 6px !important; }\n:host([data-gcv-active]) [data-gcv-author] { padding-left: 12px !important; }\n:host([data-gcv-active]) [data-gcv-author-identity],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a {\n  font: 500 14px/20px var(--gcv-font) !important; color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  font: 400 12px/16px var(--gcv-font) !important; letter-spacing: .1px;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  box-sizing: border-box !important; width: fit-content !important;\n  max-width: 86% !important; margin: 2px 0 4px !important; padding: 8px 12px !important;\n  border: 0 !important; border-radius: 20px !important;\n  background: var(--gcv-bubble) !important;\n  color: var(--gcv-fg) !important; font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-family: var(--gcv-font) !important; font-size: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p { margin: 0 0 6px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(h1,h2,h3,h4,h5,h6) {\n  font: 500 16px/22px var(--gcv-font) !important; margin: 0 0 6px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  margin-left: auto !important; border-radius: 20px !important; background: var(--gcv-own-bubble) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  margin: 0 0 8px !important; padding: 8px 10px !important;\n  border: 0 !important; border-radius: 16px !important;\n  background: var(--gcv-pane) !important; color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  background: var(--gcv-surface) !important; box-shadow: inset 0 0 0 1px var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  display: flex !important; align-items: center; gap: 6px;\n  margin: 0 0 6px !important; color: var(--gcv-muted) !important;\n  font-size: 0 !important; line-height: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-quote-author] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-quote-author]::before {\n  content: \"\"; display: inline-block; width: 20px; height: 20px;\n  background: currentColor; clip-path: var(--gcv-icon-quote);\n  transform: scale(.833333); margin: -2px;\n}\n:host([data-gcv-active]) [data-gcv-quote-author]::after {\n  content: attr(data-gcv-quote-author); font: 500 12px/16px var(--gcv-font);\n}\n\n/* Hover controls sit beneath the bubble. The reply count stays available. */\n:host([data-gcv-active]) [data-gcv-action-item-wrap] { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n  position: absolute !important; top: calc(100% - 3px) !important; bottom: auto !important;\n  left: 48px !important; right: auto !important; z-index: 3;\n  display: flex !important; align-items: center !important; flex-wrap: nowrap !important;\n  gap: 2px !important; padding: 2px !important; min-width: 0 !important;\n  border: 1px solid var(--gcv-line) !important; border-radius: 16px !important;\n  background: var(--gcv-action-surface) !important; box-shadow: 0 1px 3px #0002 !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-actions] {\n  left: auto !important; right: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action] {\n  display: inline-flex !important; align-items: center !important; justify-content: center !important;\n  flex: 0 0 auto; width: 28px !important; min-width: 28px !important; height: 28px !important;\n  padding: 0 !important; border: 0 !important; border-radius: 14px !important;\n  background: transparent !important; color: var(--gcv-muted) !important;\n  font-size: 0 !important; text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action]::before {\n  content: \"\"; width: 24px; height: 24px; flex: none;\n  background: currentColor; clip-path: var(--gcv-action-icon);\n  transform: scale(.833333); margin: -2px;\n}\n:host([data-gcv-active]) [data-gcv-action-kind=\"like\"] { --gcv-action-icon: var(--gcv-icon-like); order: 0; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"reply\"] { --gcv-action-icon: var(--gcv-icon-reply); order: 1; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"quote\"] { --gcv-action-icon: var(--gcv-icon-quote); order: 2; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"link\"] { --gcv-action-icon: var(--gcv-icon-link); order: 3; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"report\"] { --gcv-action-icon: var(--gcv-icon-report); order: 4; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"more\"] { --gcv-action-icon: var(--gcv-icon-more); order: 5; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action]:is(:hover,:focus-visible) {\n  background: var(--gcv-hover) !important; color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"] {\n  --gcv-action-icon: var(--gcv-icon-reply); order: 6;\n  width: auto !important; padding: 0 8px !important; gap: 4px !important;\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:has([data-gcv-action-kind=\"replies\"]) { padding-bottom: 32px !important; }\n  :host([data-gcv-active]) [data-gcv-message]:has([data-gcv-action-kind=\"replies\"]):not(:hover):not(:focus-within) [data-gcv-actions] {\n    top: auto !important; bottom: 0 !important; opacity: 1 !important; pointer-events: auto !important;\n    background: transparent !important; border: 0 !important; box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message]:not(:hover):not(:focus-within) [data-gcv-actions] [data-gcv-action]:not([data-gcv-action-kind=\"replies\"]) {\n    display: none !important;\n  }\n}\n\n/* The closed composer follows Chat's plus, input pill, tools and send layout. */\n#gcv-shell .gcv-compose-launch {\n  left: var(--gcv-dock-left); right: auto; width: var(--gcv-dock-width);\n  bottom: 20px; display: flex; align-items: center; gap: 8px;\n  min-height: 56px; padding: 0; border: 0; border-radius: 0;\n  background: transparent; color: var(--gcv-muted);\n}\n#gcv-shell .gcv-compose-launch:hover { background: transparent; }\n#gcv-shell .gcv-launch-add, #gcv-shell .gcv-launch-send, #gcv-shell .gcv-launch-tool {\n  display: grid; place-items: center; flex: 0 0 auto; border: 0; padding: 0;\n  color: var(--gcv-muted); background: transparent;\n}\n#gcv-shell .gcv-launch-add {\n  width: 36px; height: 48px; border-radius: 24px; background: var(--gcv-selected); color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-compose-input {\n  display: flex; align-items: center; flex: 1; min-width: 0; height: 56px;\n  padding: 0 12px 0 16px; border-radius: 28px; background: var(--gcv-compose-bg);\n}\n#gcv-shell .gcv-compose-entry {\n  flex: 1; min-width: 0; text-align: left; border: 0; padding: 0;\n  color: var(--gcv-muted); background: transparent; font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-launch-tool { width: 32px; height: 32px; border-radius: 50%; }\n#gcv-shell :is(.gcv-launch-tool,.gcv-launch-add):hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-launch-send {\n  width: 40px; height: 48px; border-radius: 6px 16px 16px 6px;\n  background: var(--gcv-compose-bg); color: var(--gcv-muted); opacity: .55; cursor: default;\n}\n:host([data-gcv-active]) [data-gcv-composer] {\n  border-radius: 24px !important; background: var(--gcv-compose-bg) !important;\n  box-shadow: 0 2px 8px #0002 !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-header,\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer,\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-content {\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-frame] {\n  border-radius: 16px !important; border: 1px solid var(--gcv-line) !important;\n  background: var(--gcv-pane) !important; box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] {\n  gap: 2px !important; padding: 4px !important; border-bottom: 1px solid var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] button {\n  min-width: 28px !important; width: 28px !important; height: 28px !important;\n  padding: 4px !important; border-radius: 14px !important;\n  color: var(--gcv-muted) !important; background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] button:hover {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .tiptap {\n  font: 400 14px/20px var(--gcv-font) !important; color: var(--gcv-fg) !important;\n}\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding-left: 54px !important;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    left: calc(var(--gcv-dock-left) + 10px); bottom: 30px;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send]::after {\n    clip-path: var(--gcv-icon-send); width: 24px; height: 24px; transform: scale(.833333);\n  }\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] { padding: 12px 12px 88px !important; }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] { gap: 0 8px !important; }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 95% !important; }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] { left: 40px !important; }\n  #gcv-shell .gcv-compose-launch { left: 12px; right: 12px; width: auto; bottom: 12px; }\n}\n\n/* The thread menu keeps its native action and uses the same glyph as the\n   message menu. The title avatar uses the same color as its list row. */\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  display: grid !important; place-items: center !important; font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-more] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-more]::before {\n  content: \"\"; width: 24px; height: 24px; background: currentColor;\n  clip-path: var(--gcv-icon-more); transform: scale(.833333);\n}\n#gcv-shell .gcv-pane-avatar[data-gcv-color] {\n  background: var(--gcv-avatar-bg); color: var(--gcv-avatar-fg);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"] {\n  position: relative; margin-right: 4px;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"]::before {\n  content: \"👍\"; background: none; clip-path: none; transform: none;\n  width: auto; height: auto; margin: 0; font: 16px/20px Arial, sans-serif;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"]::after {\n  content: \"\"; position: absolute; right: -3px; top: 6px; bottom: 6px;\n  border-right: 1px solid var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"][aria-label=\"Unlike\"] {\n  background: var(--gcv-selected) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] {\n  position: static !important; width: fit-content !important; height: auto !important;\n  padding: 2px 8px !important; margin: 2px 0 4px !important;\n  overflow: visible !important; clip-path: none !important; white-space: normal !important;\n  border: 1px solid var(--gcv-line); border-radius: 14px;\n  color: var(--gcv-muted) !important; font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-reactions] { justify-self: end; }\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:not(:hover):not(:focus-within) [data-gcv-actions] [data-gcv-action]:not([data-gcv-action-kind=\"replies\"]) {\n    display: inline-flex !important; position: absolute !important; opacity: 0; pointer-events: none;\n  }\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n    position: static !important; grid-column: 2 !important; justify-self: start;\n    width: fit-content; margin: 4px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-actions] {\n    grid-column: 1 !important; justify-self: end;\n  }\n}\n\n/* Compact editing keeps the native draft, cancel and send actions available.\n   Formatting opens the native toolbar above the input. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n    left: auto !important; right: 8px !important; top: auto !important; bottom: 10px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header button {\n    width: 32px !important; height: 32px !important; padding: 6px !important;\n    border: 0 !important; border-radius: 50% !important;\n    background: transparent !important; color: var(--gcv-muted) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header button:hover {\n    background: var(--gcv-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding: 8px 44px 8px 16px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    gap: 2px !important; padding: 6px 48px 6px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button {\n    display: grid !important; place-items: center !important;\n    width: 32px !important; min-width: 32px !important; height: 32px !important;\n    min-height: 32px !important; padding: 0 !important; border: 0 !important;\n    border-radius: 50% !important; background: transparent !important;\n    font-size: 0 !important; color: var(--gcv-muted) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button > * {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button::before {\n    content: \"\"; width: 24px; height: 24px; background: currentColor;\n    clip-path: var(--gcv-footer-icon); transform: scale(.833333);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-draft] {\n    --gcv-footer-icon: var(--gcv-icon-original);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-cancel] {\n    --gcv-footer-icon: var(--gcv-icon-close);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    width: 40px !important; min-width: 40px !important; height: 48px !important;\n    border-radius: 6px 16px 16px 6px !important;\n    background: var(--gcv-action-bg) !important; color: var(--gcv-action-fg) !important;\n    --gcv-footer-icon: var(--gcv-icon-send);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send]::after {\n    content: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send]:disabled {\n    background: var(--gcv-action-surface) !important; color: var(--gcv-muted) !important; opacity: .65 !important;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    left: auto; right: 204px; bottom: 30px; width: 32px; height: 32px;\n    border-radius: 50%; border: 0; padding: 0; background: transparent; color: var(--gcv-muted);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle:is(:hover,[aria-pressed=\"true\"]) {\n    background: var(--gcv-hover); color: var(--gcv-fg);\n  }\n}\n\n/* Absolutely positioned actions use the whole message grid as their\n   containing area, so they align with the start of the bubble. */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n  grid-column: 1 / -1 !important; grid-row: auto !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"] {\n  font-size: 0 !important; color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"]::after {\n  content: attr(data-gcv-action-label); font: 500 12px/16px var(--gcv-font);\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:not(:hover):not(:focus-within) [data-gcv-action-kind=\"replies\"] {\n    border: 1px solid var(--gcv-line) !important; background: var(--gcv-surface) !important;\n  }\n}\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  border: 0 !important; box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-text],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions]:has(a) {\n  font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-text]::before,\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions]:has(a)::before {\n  content: \"👍\"; font: 14px/16px Arial, sans-serif; margin-right: 4px;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-text]::after {\n  content: attr(data-gcv-reaction-text); font: 400 12px/16px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a {\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n    grid-column: 2 !important; grid-row: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-actions] { grid-column: 1 !important; }\n}\n\n/* Native rich-text controls use the same icon set as the app bar. */\n:host([data-gcv-active]) [data-gcv-editor-icon=\"format\"] { --gcv-tool-icon: var(--gcv-icon-format); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"bold\"] { --gcv-tool-icon: var(--gcv-icon-bold); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"italic\"] { --gcv-tool-icon: var(--gcv-icon-italic); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"underline\"] { --gcv-tool-icon: var(--gcv-icon-underline); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"strike\"] { --gcv-tool-icon: var(--gcv-icon-strike); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"bullets\"] { --gcv-tool-icon: var(--gcv-icon-bullets); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"numbers\"] { --gcv-tool-icon: var(--gcv-icon-numbers); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"emoji\"] { --gcv-tool-icon: var(--gcv-icon-emoji); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"image\"] { --gcv-tool-icon: var(--gcv-icon-image); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"link\"] { --gcv-tool-icon: var(--gcv-icon-link); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"spoiler\"] { --gcv-tool-icon: var(--gcv-icon-spoiler); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"attach\"] { --gcv-tool-icon: var(--gcv-icon-attach); }\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] [data-gcv-editor-icon] {\n  display: inline-grid !important; place-items: center !important; flex: 0 0 auto;\n  width: 28px !important; min-width: 28px !important; height: 28px !important;\n  padding: 0 !important; font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon]::before {\n  content: \"\"; width: 24px; height: 24px; background: currentColor;\n  clip-path: var(--gcv-tool-icon); transform: scale(.833333); grid-area: 1 / 1;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"format\"] {\n  width: 42px !important; min-width: 42px !important; display: flex !important; justify-content: center;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"format\"]::after {\n  content: \"\"; width: 0; height: 0; border: 4px solid transparent;\n  border-top: 5px solid currentColor; border-bottom: 0;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon]:is([aria-pressed=\"true\"],.Mui-selected) {\n  background: var(--gcv-selected) !important; color: var(--gcv-selected-fg) !important;\n}\n\n/* The add menu and emoji button call the corresponding native editor tools. */\n#gcv-shell :is(.gcv-compose-plus,.gcv-compose-emoji) { display: none; }\n#gcv-shell .gcv-compose-add-menu {\n  position: fixed; z-index: 2147483004; left: var(--gcv-dock-left); bottom: 84px;\n  min-width: 176px; padding: 6px; border: 1px solid var(--gcv-line); border-radius: 16px;\n  background: var(--gcv-surface); color: var(--gcv-fg); box-shadow: 0 4px 12px #0003;\n}\n#gcv-shell .gcv-compose-add-item {\n  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 36px;\n  padding: 6px 10px; border: 0; border-radius: 12px; color: var(--gcv-fg);\n  background: transparent; text-align: left; font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-compose-add-item:hover { background: var(--gcv-hover); }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-plus {\n    position: fixed; z-index: 2147483003; left: var(--gcv-dock-left); bottom: 24px;\n    display: grid; place-items: center; width: 36px; height: 48px; padding: 0; border: 0;\n    border-radius: 24px; background: var(--gcv-selected); color: var(--gcv-selected-fg);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: calc(var(--gcv-dock-left) + 44px) !important;\n    width: calc(var(--gcv-dock-width) - 44px) !important;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-emoji {\n    position: fixed; z-index: 2147483003; right: 204px; bottom: 30px;\n    display: grid; place-items: center; width: 32px; height: 32px; padding: 0;\n    border: 0; border-radius: 50%; background: transparent; color: var(--gcv-muted);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    right: 240px;\n  }\n  #gcv-shell .gcv-compose-emoji:hover { background: var(--gcv-hover) !important; }\n}\n/* Keep the hover controls near the reply chip when a message has replies. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:has([data-gcv-action-kind=\"replies\"]) [data-gcv-actions] {\n    top: auto !important; bottom: 0 !important;\n  }\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"bullets\"],\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"emoji\"] {\n  margin-left: 4px !important; border-left: 1px solid var(--gcv-line) !important;\n  border-radius: 0 14px 14px 0 !important;\n}\n\n/* Live Chat uses a 64px input surface, a 32px add button and a separate\n   22px/38px send group. The forum's extra editor actions live in the options menu. */\n#gcv-shell .gcv-compose-launch { bottom: 16px; gap: 8px; min-height: 64px; }\n#gcv-shell .gcv-launch-add { width: 32px; height: 48px; }\n#gcv-shell .gcv-compose-input { height: 64px; border-radius: 28px; padding: 0 8px 0 16px; }\n#gcv-shell .gcv-launch-send-group { display: flex; align-items: center; gap: 2px; }\n#gcv-shell .gcv-launch-options, #gcv-shell .gcv-compose-options {\n  display: grid; place-items: center; width: 22px; height: 48px; padding: 0; border: 0;\n  border-radius: 16px 6px 6px 16px; background: var(--gcv-compose-bg); color: var(--gcv-muted);\n}\n#gcv-shell .gcv-launch-options svg, #gcv-shell .gcv-compose-options svg { transform: scale(.7); }\n#gcv-shell .gcv-launch-send {\n  width: 38px; height: 48px; border-radius: 6px 16px 16px 6px;\n}\n#gcv-shell .gcv-compose-options-menu {\n  position: fixed; z-index: 2147483004; right: 44px; bottom: 80px;\n  min-width: 176px; padding: 6px; border: 1px solid var(--gcv-line); border-radius: 16px;\n  background: var(--gcv-surface); color: var(--gcv-fg); box-shadow: 0 4px 12px #0003;\n}\n#gcv-shell :is(.gcv-compose-image,.gcv-compose-attach) { display: none; }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: calc(var(--gcv-dock-left) + 40px) !important;\n    width: calc(var(--gcv-dock-width) - 40px) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    display: grid !important; grid-template-columns: minmax(0, 1fr) 38px !important;\n    align-items: end !important; gap: 32px !important; overflow: visible !important;\n    min-height: 64px !important; padding: 0 !important; border: 0 !important;\n    border-radius: 0 !important; background: transparent !important; box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    grid-column: 1 !important; grid-row: 1 !important; min-height: 64px !important;\n    padding: 0 152px 0 16px !important; border-radius: 28px !important;\n    background: var(--gcv-compose-bg) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-frame] {\n    background: transparent !important; border: 0 !important; box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    box-sizing: border-box !important; min-height: 64px !important; padding: 22px 0 !important;\n    font: 400 14px/20px var(--gcv-font) !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding: 8px 16px 0 !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 48px !important; padding: 12px 136px 16px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    grid-column: 2 !important; grid-row: 1 !important; display: flex !important;\n    align-items: center !important; justify-content: center !important;\n    min-height: 64px !important; padding: 0 !important; border: 0 !important; background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button:not([data-gcv-compose-send]) {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    display: grid !important; place-items: center !important; width: 38px !important; min-width: 38px !important;\n    height: 48px !important; border-radius: 6px 16px 16px 6px !important;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-plus {\n    width: 32px; height: 48px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-options {\n    position: fixed; z-index: 2147483003; right: 84px; bottom: 24px;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    right: 224px;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-emoji {\n    right: 190px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell :is(.gcv-compose-image,.gcv-compose-attach) {\n    position: fixed; z-index: 2147483003; bottom: 30px; display: grid; place-items: center;\n    width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%;\n    background: transparent; color: var(--gcv-muted);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-image]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-image {\n    right: 156px;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-attach]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-attach {\n    right: 122px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell :is(.gcv-compose-image,.gcv-compose-attach):hover {\n    background: var(--gcv-hover);\n  }\n}\n#gcv-shell .gcv-compose-options { display: none; }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-options {\n    display: grid;\n  }\n}\n\n/* Dimensions and control states measured in the live Chat composer. */\n:host([data-gcv-active]) {\n  --gcv-dock-left: calc(var(--gcv-rail) + 34px);\n  --gcv-dock-width: calc(100vw - var(--gcv-rail) - 78px);\n  --gcv-disabled-fg: rgb(31 31 31 / 38%);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-compose-bg: #1a1d21;\n  --gcv-disabled-fg: #626263;\n}\n#gcv-shell .gcv-compose-input { gap: 2px; }\n#gcv-shell .gcv-launch-tool { border-radius: 12px; }\n#gcv-shell .gcv-launch-options, #gcv-shell .gcv-compose-options { border-radius: 12px 4px 4px 12px; }\n#gcv-shell .gcv-launch-send { border-radius: 4px 12px 12px 4px; opacity: 1; color: var(--gcv-disabled-fg); }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-plus {\n    width: 32px; height: 48px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell :is(.gcv-compose-emoji,.gcv-compose-image,.gcv-compose-attach,.gcv-format-toggle) {\n    border-radius: 12px;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    border-radius: 4px 12px 12px 4px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer][data-gcv-compose-empty]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    background: var(--gcv-compose-bg) !important; color: var(--gcv-disabled-fg) !important; opacity: 1 !important;\n  }\n}\n\n/* Final adjustments for the full-width Chat home and conversation views. */\n:host([data-gcv-active]) {\n  --gcv-row-hover: #e8f0fe;\n  --gcv-quote-accent: #5f3b80;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-row-hover: #1e2226;\n  --gcv-quote-accent: #e5c7f5;\n}\n#gcv-shell .gcv-rail-link[href=\"/forum/categories\"]:not([aria-current]) {\n  color: var(--gcv-accent);\n}\n#gcv-shell .gcv-rail-link[href=\"/forum/categories\"]:not([aria-current]) svg {\n  color: inherit;\n}\n#gcv-shell .gcv-new {\n  box-shadow: 0 1px 2px #0002;\n}\n#gcv-shell .gcv-brand svg {\n  filter: drop-shadow(0 1px 1px #0002);\n}\n\n/* Home sections share the page surface. Each date has its own rounded list. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel],\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list] {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  min-width: 0 !important;\n  max-width: 100% !important;\n  background: transparent !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  overflow: visible !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_responsiveWrapper,\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_wrapper {\n  overflow: visible !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  box-sizing: border-box !important;\n  width: calc(100% - 16px) !important;\n  max-width: calc(100% - 16px) !important;\n  margin: 0 8px !important;\n  padding: 8px 12px !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-row-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 60px; right: 12px; bottom: 0;\n  background: var(--gcv-separator);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start] {\n  border-radius: 16px 16px 0 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-end] {\n  border-radius: 0 0 16px 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start][data-gcv-group-end] {\n  border-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-last] {\n  border-bottom-left-radius: 0 !important;\n  border-bottom-right-radius: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-end]::after {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first]) {\n  margin-top: 38px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first])::before {\n  content: attr(data-gcv-group-start);\n  position: absolute;\n  top: -30px; left: 16px;\n  color: var(--gcv-fg);\n  font: 500 14px/20px var(--gcv-font);\n  pointer-events: none;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  color: var(--gcv-muted) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  left: 56px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 12px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  color: var(--gcv-muted); font: 400 14px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  box-sizing: border-box !important;\n  width: calc(100% - 16px) !important;\n  min-width: 0 !important; max-width: calc(100% - 16px) !important;\n  margin: 0 8px !important; padding: 4px 12px !important;\n  display: flex !important; flex-wrap: wrap !important;\n  justify-content: flex-end !important; align-items: center !important;\n  gap: 4px !important;\n  border-top: 1px solid var(--gcv-separator) !important;\n  border-radius: 0 0 16px 16px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination > * {\n  min-width: 0 !important; max-width: 100% !important;\n}\n\n/* The forum uses named grid areas. Reset them before placing Chat's rows. */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] {\n  grid-template-areas: none !important;\n  grid-template-rows: auto auto auto !important;\n  grid-auto-rows: auto !important;\n  align-items: start !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-avatar] {\n  grid-area: 2 / 1 / auto / auto !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-author] {\n  grid-area: 1 / 2 / auto / auto !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-bubble-wrap],\n:host([data-gcv-active]) [data-gcv-message-body] > .PostContent-root {\n  grid-area: 2 / 2 / auto / auto !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-bubble-wrap] {\n  padding: 0 !important; margin: 0 !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] :is([data-gcv-extra], [data-gcv-reactions]) {\n  grid-column: 2 !important; grid-row: auto !important;\n  min-width: 0 !important; max-width: 100% !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-reactions] {\n  grid-row: 3 !important;\n  overflow-wrap: anywhere; word-break: normal !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured] :is(\n  [data-gcv-author], [data-gcv-bubble-wrap], [data-gcv-extra], [data-gcv-reactions]) {\n  grid-column: 1 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] :is(span, .MuiTypography-root):not(a) {\n  font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a {\n  color: var(--gcv-muted) !important; text-decoration: none !important; white-space: normal !important;\n  margin-right: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a:hover {\n  text-decoration: underline !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a:not(:last-of-type)::after {\n  content: \",\";\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  max-width: min(78%, 760px) !important;\n  overflow-wrap: anywhere;\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  padding: 10px 12px !important;\n  border-radius: 12px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  color: var(--gcv-quote-accent) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n  border-radius: 16px !important;\n  background: var(--gcv-action-surface) !important;\n  gap: 2px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action] {\n  width: 32px !important; min-width: 32px !important;\n  height: 32px !important; border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"] {\n  width: auto !important;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 3 / 2 / 4 / 3 !important;\n    top: -2px !important; bottom: auto !important;\n    left: 0 !important; right: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 3 / 1 / 4 / 2 !important;\n    left: auto !important; right: 0 !important;\n  }\n  /* Separate the native reaction from the other message controls. */\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    isolation: isolate; border: 0 !important; box-shadow: none !important;\n    background: transparent !important; padding: 2px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"])::before {\n    content: \"\"; position: absolute; inset: 0 0 0 42px; z-index: -1;\n    border: 1px solid var(--gcv-line); border-radius: 18px;\n    background: var(--gcv-action-surface); box-shadow: 0 1px 3px #0002;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0002;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"]:is(:hover,:focus-visible) {\n    background: var(--gcv-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"]::after {\n    content: none;\n  }\n}\n\n/* Native ProseMirror paragraphs have margins that enlarge an empty composer. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    grid-template-columns: minmax(0, 1fr) 38px !important;\n    column-gap: 48px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content,\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-frame] {\n    min-width: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap p {\n    margin: 0 !important; padding: 0 !important; line-height: 20px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 64px !important;\n    padding: 20px 0 !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 48px !important;\n    padding: 12px 136px 16px 0 !important;\n  }\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n}\n\n/* The page frame and spacing follow the full-width Chat views. */\n:host([data-gcv-active]) {\n  --gcv-font: \"Google Sans\", \"GCV Roboto\", Roboto, Arial, sans-serif;\n  --gcv-tool-rail: 0px;\n  --gcv-frame-inset: 12px;\n  --gcv-dock-left: calc(var(--gcv-rail) + 62px);\n  --gcv-dock-width: calc(100% - var(--gcv-rail) - var(--gcv-tool-rail) - 86px);\n  --gcv-dock-right: calc(var(--gcv-tool-rail) + 24px);\n  --gcv-list-fg: #444746;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-rail-bg: #1e1e1e;\n  --gcv-home: #202122;\n  --gcv-search-bg: #282a2c;\n  --gcv-list-fg: #a6aaa9;\n}\n@media (min-width: 1000px) {\n  :host([data-gcv-active]) { --gcv-tool-rail: 56px; --gcv-frame-inset: 0px; }\n}\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-layout] {\n    padding-right: calc(var(--gcv-tool-rail) + var(--gcv-frame-inset)) !important;\n  }\n  #gcv-shell :is(.gcv-pane-header,.gcv-list-header,.gcv-thread-search) {\n    right: calc(var(--gcv-tool-rail) + var(--gcv-frame-inset));\n  }\n  :host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n    right: calc(var(--gcv-tool-rail) + var(--gcv-frame-inset) + 8px) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding: 16px 48px 104px !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding-right: 16px !important;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-options {\n    right: calc(var(--gcv-dock-right) + 40px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    right: calc(var(--gcv-dock-right) + 180px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-emoji {\n    right: calc(var(--gcv-dock-right) + 146px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-image]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-image {\n    right: calc(var(--gcv-dock-right) + 112px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-attach]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-attach {\n    right: calc(var(--gcv-dock-right) + 78px);\n  }\n  #gcv-shell .gcv-compose-options-menu, #gcv-shell .gcv-compose-add-menu {\n    right: var(--gcv-dock-right);\n  }\n  :host([data-gcv-active]) [data-gcv-layout] > [data-gcv-content],\n  #gcv-shell :is(.gcv-pane-header,.gcv-list-header) { border-radius: 28px 28px 0 0 !important; }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n    border-radius: 0 0 28px 28px !important;\n  }\n}\n\n/* Header controls and the secondary shortcut rail. */\n#gcv-shell .gcv-actions { gap: 6px; }\n#gcv-shell .gcv-theme-chip {\n  display: inline-flex; align-items: center; gap: 8px;\n  height: 40px; padding: 0 12px; border: 0; border-radius: 22px;\n  color: var(--gcv-fg); background: var(--gcv-search-bg);\n  font: 500 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-theme-chip svg { width: 18px; height: 18px; }\n#gcv-shell .gcv-theme-dot {\n  display: block; width: 12px; height: 12px; border-radius: 50%;\n  background: var(--gcv-accent); border: 1px solid var(--gcv-muted);\n}\n#gcv-shell .gcv-theme-chip:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-theme-menu { right: 56px; top: 48px; }\n#gcv-shell .gcv-header-popover {\n  position: absolute; right: 0; top: 48px; width: 272px;\n  border: 1px solid var(--gcv-line); border-radius: 16px;\n  background: var(--gcv-surface); color: var(--gcv-fg);\n  box-shadow: 0 3px 12px #0003; padding: 16px;\n  font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-help-popover .gcv-icon-button {\n  float: right; width: 28px; height: 28px; margin: -6px -6px 0 4px;\n}\n#gcv-shell .gcv-help-popover p { margin: 8px 0 0; color: var(--gcv-muted); }\n#gcv-shell .gcv-tools-popover {\n  display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 8px;\n}\n#gcv-shell .gcv-tools-item {\n  display: flex; flex-direction: column; align-items: center; justify-content: center;\n  gap: 6px; min-height: 68px; border-radius: 12px;\n  color: var(--gcv-fg); text-decoration: none; font: 500 12px/16px var(--gcv-font);\n}\n#gcv-shell .gcv-tools-item:hover { background: var(--gcv-hover); }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"blue\"] { --gcv-tool-color: #669df6; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"amber\"] { --gcv-tool-color: #f9ab00; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"green\"] { --gcv-tool-color: #34a853; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"violet\"] { --gcv-tool-color: #a78bfa; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item) svg { color: var(--gcv-tool-color); }\n#gcv-shell .gcv-tool-rail {\n  position: fixed; z-index: 2147482996; top: var(--gcv-top); right: 0; bottom: 0;\n  width: 56px; display: flex; flex-direction: column; align-items: center;\n  gap: 12px; padding: 8px 0 12px; background: var(--gcv-bg);\n}\n#gcv-shell :is(.gcv-tool-link,.gcv-tool-home) {\n  display: grid; place-items: center; width: 40px; height: 40px; flex: none;\n  border: 0; border-radius: 50%; background: transparent;\n  color: var(--gcv-muted); text-decoration: none;\n}\n#gcv-shell :is(.gcv-tool-link,.gcv-tool-home):hover,\n#gcv-shell .gcv-tool-link[aria-current] { background: var(--gcv-hover); }\n#gcv-shell .gcv-tool-home { margin-top: auto; background: var(--gcv-hover); }\n#gcv-shell .gcv-tool-link svg { width: 22px; height: 22px; }\n#gcv-shell .gcv-tool-link svg {\n  box-sizing: content-box; padding: 3px; border-radius: 7px;\n  background: color-mix(in srgb, var(--gcv-tool-color) 12%, transparent);\n}\n@media (max-width: 999px) {\n  #gcv-shell :is(.gcv-tool-rail,.gcv-theme-chip,.gcv-help-popover,.gcv-tools-popover),\n  #gcv-shell .gcv-actions > :is([aria-label=\"Chat view help\"],[aria-label=\"Forum shortcuts\"]) { display: none !important; }\n}\n\n/* List names and previews use the quieter text color of Chat's home list. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  color: var(--gcv-list-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  padding: 6px 12px !important; border-radius: 0 0 16px 16px !important;\n}\n\n/* Names, quoted text and reactions have separate visual hierarchies. */\n:host([data-gcv-active]) [data-gcv-author-identity],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a {\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  color: var(--gcv-muted) !important; font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  padding: 8px 10px !important; margin: 0 0 8px !important;\n  border: 1px solid color-mix(in srgb, var(--gcv-muted) 23%, transparent) !important;\n  border-radius: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions][data-gcv-reaction-count] {\n  min-height: 24px; padding: 2px 8px !important; margin: 3px 0 4px !important;\n  border-radius: 8px; border: 1px solid var(--gcv-line);\n  color: var(--gcv-fg) !important; font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]::after {\n  content: attr(data-gcv-reaction-count); font: 400 12px/16px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count] a {\n  font-size: 0 !important; margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]:is(:hover,:focus-within) a {\n  font: 400 12px/16px var(--gcv-font) !important; margin-right: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]:is(:hover,:focus-within)::after {\n  content: none;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions][data-gcv-reacted] {\n  border-color: var(--gcv-accent); background: var(--gcv-own-bubble);\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 2 / 3 / 3 !important;\n    top: auto !important; bottom: calc(100% - 2px) !important;\n    left: 8px !important; right: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 1 / 3 / 2 !important; left: auto !important; right: 8px !important;\n  }\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count] a {\n    font: 400 12px/16px var(--gcv-font) !important; margin-right: 4px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]::after { content: none; }\n}\n\n/* Remove native editor outlines and separators from the compact composer.\n   The expanded editor keeps its native controls and focus indicators. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) :is(\n    .ExpandableModal-content, [data-gcv-editor-frame], .tiptap\n  ) {\n    border: 0 !important; box-shadow: none !important; outline: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    border: 0 !important; box-shadow: none !important;\n  }\n}\n\n/* Chat's full-width views. Keep native forum controls and content interactive. */\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-rail-bg: #1b1b1b;\n  --gcv-home: #1e1f20;\n  --gcv-search-bg: #282a2c;\n  --gcv-compose-bg: #1a1d21;\n  --gcv-action-surface: #282a2c;\n  --gcv-row-hover: #1a1d21;\n  --gcv-list-fg: #a0a2a1;\n  --gcv-line: #444746;\n}\n:host([data-gcv-active]) {\n  --gcv-card-surface: var(--gcv-surface);\n  --gcv-card-inset: var(--gcv-raised);\n  --gcv-quote-surface: var(--gcv-pane);\n  --gcv-control-hover: var(--gcv-hover);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-card-surface: #202124;\n  --gcv-card-inset: #282a2c;\n}\n\n/* The conversation bar meets the app bar and the message frame at its edges. */\n:host([data-gcv-active]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: var(--gcv-pane-head) !important;\n}\n:host([data-gcv-active][data-gcv-thread-search]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: calc(var(--gcv-pane-head) + 52px) !important;\n}\n#gcv-shell .gcv-pane-header {\n  top: var(--gcv-top);\n  background: var(--gcv-pane);\n  border-bottom: 1px solid var(--gcv-line);\n  box-shadow: none;\n}\n#gcv-shell .gcv-thread-search {\n  top: calc(var(--gcv-top) + var(--gcv-pane-head));\n}\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  top: calc(var(--gcv-top) + (var(--gcv-pane-head) - 36px) / 2) !important;\n}\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n  border-radius: 0 0 28px 28px !important;\n}\n\n/* Profile cards are native interactive tooltips. Place them beside the\n   trigger, above the app bar, and keep their content usable in small windows. */\n:host([data-gcv-active]) :has(> [data-gcv-profile-card]) {\n  z-index: 2147483100 !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] {\n  position: fixed !important;\n  inset: auto !important;\n  left: var(--gcv-card-left) !important;\n  top: var(--gcv-card-top) !important;\n  transform: none !important;\n  width: min(336px, calc(100vw - 16px)) !important;\n  max-width: none !important;\n  z-index: 2147483101 !important;\n  pointer-events: auto !important;\n  font-family: var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip {\n  padding: 0 !important;\n  margin: 0 !important;\n  max-width: none !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-arrow {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  max-height: calc(100dvh - var(--gcv-top) - 16px) !important;\n  overflow: auto !important;\n  padding: 12px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 16px !important;\n  background: var(--gcv-card-surface) !important;\n  color: var(--gcv-fg) !important;\n  box-shadow: 0 3px 12px #0004 !important;\n  text-align: start !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(h1,h2,h3,h4,h5,h6,.MuiTypography-root) {\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(h4,.MuiTypography-h4) {\n  margin: 0 !important;\n  font-size: 18px !important;\n  font-weight: 500 !important;\n  line-height: 24px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(.MuiTypography-body2,.MuiTypography-caption) {\n  color: var(--gcv-muted) !important;\n  font-size: 12px !important;\n  line-height: 18px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .UserAvatarWithOnlineIndicator-root {\n  flex-shrink: 0;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiChip-root {\n  height: 24px !important;\n  border-radius: 12px !important;\n  background: var(--gcv-card-inset) !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(.MuiButton-root,.MuiLink-root) {\n  color: var(--gcv-accent) !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiButton-root {\n  border-radius: 20px !important;\n  text-transform: none !important;\n}\n\n/* Incoming messages have a short lower-left corner. Outgoing messages\n   mirror it. Quotes sit inside the bubble without another visible outline. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  box-sizing: border-box !important;\n  padding: 10px 12px !important;\n  border: 0 !important;\n  border-radius: 20px 20px 20px 4px !important;\n  box-shadow: none !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p {\n  margin: 0 0 8px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child {\n  margin-bottom: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  padding: 8px 10px !important;\n  margin: 0 0 8px !important;\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: var(--gcv-quote-surface) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root)\n  :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  border: 1px solid var(--gcv-line) !important;\n  background: var(--gcv-card-inset) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author] {\n  display: flex !important;\n  align-items: center;\n  gap: 4px;\n  margin-bottom: 4px !important;\n  color: var(--gcv-quote-accent) !important;\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] :is([data-gcv-author-identity], [data-gcv-author-time]) {\n  line-height: 16px !important;\n}\n\n/* Hover controls use compact circular targets inside a single pill. The\n   forum's Like stays in its own target and still calls the native action. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    z-index: 5;\n    gap: 2px !important;\n    padding: 2px !important;\n    border-radius: 20px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    border-radius: 50% !important;\n    margin-right: 4px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action]:is(:hover,:focus-visible) {\n    background: var(--gcv-control-hover) !important;\n    color: var(--gcv-fg) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] [data-gcv-action]:focus-visible {\n    outline: 2px solid var(--gcv-accent) !important;\n    outline-offset: 1px;\n  }\n}\n\n/* Chat's list rows have a quiet two-line label and an inset hover surface. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:is(:hover,:focus-within) {\n  border-radius: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] a,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  font: 400 14px/20px var(--gcv-font) !important;\n  color: var(--gcv-list-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  right: 8px;\n  background: var(--gcv-line) !important;\n  opacity: .75;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  border: 0 !important;\n  border-top: 1px solid var(--gcv-line) !important;\n  color: var(--gcv-fg) !important;\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination button {\n  width: 36px !important;\n  min-width: 36px !important;\n  height: 36px !important;\n  border: 0 !important;\n  border-radius: 50% !important;\n  color: var(--gcv-muted) !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination button:not(:disabled):is(:hover,:focus-visible) {\n  background: var(--gcv-hover) !important;\n  color: var(--gcv-fg) !important;\n}\n\n/* App bar, navigation and the shortcuts rail use Chat-sized targets. */\n#gcv-shell .gcv-top { background: var(--gcv-bg); }\n#gcv-shell .gcv-rail { background: var(--gcv-rail-bg); }\n#gcv-shell .gcv-rail-link {\n  min-height: 28px;\n  border-radius: 16px;\n  font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-rail-link[aria-current] {\n  font-weight: 500;\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-group summary {\n  color: var(--gcv-muted);\n  font: 500 12px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-new {\n  background: var(--gcv-search-bg);\n  border-radius: 16px;\n  box-shadow: 0 1px 2px #0003;\n}\n#gcv-shell .gcv-search {\n  border-radius: 28px;\n  background: var(--gcv-search-bg);\n}\n#gcv-shell .gcv-search input {\n  font: 400 16px/24px var(--gcv-font);\n}\n#gcv-shell :is(.gcv-icon-button,.gcv-search-submit,.gcv-tool-link,.gcv-tool-home):focus-visible {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n}\n#gcv-shell .gcv-tool-link svg {\n  box-sizing: content-box;\n  width: 20px;\n  height: 20px;\n  padding: 4px;\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--gcv-tool-color) 13%, transparent);\n}\n#gcv-shell .gcv-tool-link:hover svg {\n  background: color-mix(in srgb, var(--gcv-tool-color) 22%, transparent);\n}\n\n/* Page loading uses a thin indeterminate bar. Inline progress indicators\n   remain native so that actions still communicate their own state. */\n:host([data-gcv-active]) [data-gcv-page-loading] {\n  position: fixed !important;\n  inset: var(--gcv-top) calc(var(--gcv-tool-rail) + var(--gcv-frame-inset)) auto calc(var(--gcv-rail) + 8px) !important;\n  display: block !important;\n  width: auto !important;\n  height: 3px !important;\n  overflow: hidden !important;\n  border: 0 !important;\n  border-radius: 2px !important;\n  background: color-mix(in srgb, var(--gcv-accent) 25%, transparent) !important;\n  z-index: 2147482999 !important;\n  transform: none !important;\n  animation: none !important;\n}\n:host([data-gcv-active]) [data-gcv-page-loading] svg { display: none !important; }\n:host([data-gcv-active]) [data-gcv-page-loading]::before,\n:host([data-gcv-active]) [data-gcv-page-loading]::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: var(--gcv-accent);\n  transform-origin: left center;\n}\n:host([data-gcv-active]) [data-gcv-page-loading]::before {\n  animation: gcv-progress-primary 1.8s cubic-bezier(.4,0,.6,1) infinite;\n}\n:host([data-gcv-active]) [data-gcv-page-loading]::after {\n  animation: gcv-progress-secondary 1.8s cubic-bezier(.4,0,.6,1) infinite;\n}\n@keyframes gcv-progress-primary {\n  0% { transform: translateX(-100%) scaleX(.1); }\n  55% { transform: translateX(30%) scaleX(.7); }\n  100% { transform: translateX(100%) scaleX(.1); }\n}\n@keyframes gcv-progress-secondary {\n  0%, 35% { transform: translateX(-100%) scaleX(.1); }\n  75% { transform: translateX(20%) scaleX(.45); }\n  100% { transform: translateX(100%) scaleX(.1); }\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-page-loading]::before {\n    animation: none !important;\n    transform: scaleX(.35);\n  }\n  :host([data-gcv-active]) [data-gcv-page-loading]::after { display: none !important; }\n}\n@media (max-width: 780px) {\n  #gcv-shell .gcv-pane-header { border-radius: 16px 16px 0 0; }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n}\n\n/* Native participant avatars must still receive hover and focus in lists. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-participant-cell] {\n  pointer-events: auto !important;\n  overflow: visible !important;\n}\n\n/* When a thread has no participant image, use Chat's outlined person\n   silhouette on a colored circle. Actual forum avatars take precedence. */\n:host([data-gcv-active]) [data-gcv-thread-cell]:not([data-gcv-has-avatar])::before {\n  content: \"\" !important;\n  background-color: var(--gcv-person-bg, #d3e3fd) !important;\n  background-image: var(--gcv-person-icon) !important;\n  background-size: 22px 22px !important;\n  background-position: center !important;\n  background-repeat: no-repeat !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"0\"] {\n  --gcv-person-bg: #d3e3fd;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%230b57d0%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"1\"] {\n  --gcv-person-bg: #d8eeec;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2300796b%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"2\"] {\n  --gcv-person-bg: #f7e9be;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%238d6400%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"3\"] {\n  --gcv-person-bg: #e8def8;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236750a4%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"4\"] {\n  --gcv-person-bg: #fad9d8;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23b3261e%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"5\"] {\n  --gcv-person-bg: #d7eadf;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%230d652d%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n\n/* The forum's profile card has a decorative cover and a wide native grid.\n   Reflow its existing content into the compact Chat contact card. */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root > .MuiBox-root:empty {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root >\n  .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) {\n  box-sizing: border-box !important;\n  display: grid !important;\n  grid-template-columns: 72px minmax(0, 1fr) !important;\n  grid-auto-rows: auto !important;\n  gap: 8px 12px !important;\n  width: 100% !important;\n  min-width: 0 !important;\n  padding: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) >\n  .UserAvatarWithOnlineIndicator-root {\n  grid-area: 1 / 1 / 3 / 2 !important;\n  width: 72px !important;\n  height: 72px !important;\n  align-self: center;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) >\n  .UserAvatarWithOnlineIndicator-root > :is(svg,img,.UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 72px !important;\n  height: 72px !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(2) {\n  grid-area: 1 / 2 / 2 / 3 !important;\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n  gap: 2px !important;\n  min-width: 0 !important;\n  align-self: end;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) {\n  grid-area: 3 / 1 / 4 / -1 !important;\n  display: grid !important;\n  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\n  gap: 8px 12px !important;\n  padding: 12px 0 4px !important;\n  border-top: 1px solid var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiPaper-root {\n  grid-area: 4 / 1 / 5 / -1 !important;\n  width: 100% !important;\n  padding: 10px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 12px !important;\n  background: var(--gcv-card-inset) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root {\n  grid-area: 2 / 2 / 3 / 3 !important;\n  justify-self: start;\n  width: auto !important;\n  min-width: 0 !important;\n  min-height: 32px !important;\n  padding: 4px 12px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 18px !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root:hover {\n  background: var(--gcv-control-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(.MuiTypography-h6,.MuiTypography-body1) {\n  font-size: 12px !important;\n  line-height: 16px !important;\n  font-weight: 400 !important;\n}\n:host([data-gcv-active]) #loader[data-gcv-page-loading] > * { display: none !important; }\n\n/* A reply count becomes the thread icon while the message toolbar is open.\n   The native count remains visible below the message at rest. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within)\n    [data-gcv-action-kind=\"replies\"] {\n    --gcv-action-icon: var(--gcv-icon-filter);\n    order: 1;\n    width: 32px !important;\n    min-width: 32px !important;\n    padding: 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within)\n    [data-gcv-action-kind=\"replies\"]::after { content: none !important; }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within)\n    [data-gcv-action-kind=\"like\"] {\n    width: 36px !important;\n    min-width: 36px !important;\n    height: 32px !important;\n    border-radius: 16px 6px 6px 16px !important;\n  }\n}\n\n:host([data-gcv-active]) [data-gcv-profile-card] *,\n:host([data-gcv-active]) [data-gcv-profile-card] {\n  box-sizing: border-box !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  overflow-x: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) {\n  min-width: 0 !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(2) {\n  max-width: 100% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiButton-root {\n  display: inline-flex !important;\n  align-items: center;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiChip-root {\n  display: inline-flex !important;\n  align-items: center;\n  width: fit-content;\n  padding: 0 8px !important;\n}\n/* Bridge the small gap so the pointer can reach the interactive card. */\n:host([data-gcv-active]) [data-gcv-profile-card]::before {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  width: 8px;\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-card-side=\"right\"]::before { left: -8px; }\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-card-side=\"left\"]::before { right: -8px; }\n\n@media (min-width: 781px) {\n  :host([data-gcv-active]) {\n    --gcv-dock-left: calc(var(--gcv-rail) + 46px);\n    --gcv-dock-right: calc(var(--gcv-tool-rail) + 32px);\n    --gcv-dock-width: calc(100% - var(--gcv-rail) - var(--gcv-tool-rail) - 78px);\n  }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    max-width: none !important;\n    margin-inline: 0 !important;\n    padding: 16px 32px 104px !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding-right: 16px !important;\n  }\n}\n\n/* Measurements from the full-width Chat conversation and Home views. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  padding: 8px 12px !important;\n  border-radius: 20px !important;\n  font: 400 16px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  border-radius: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-size: 16px !important;\n  font-family: var(--gcv-font) !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root[data-gcv-multiline],\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation] .PostContent-root {\n  border-radius: 4px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 4px 20px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root[data-gcv-multiline],\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation] .PostContent-root {\n  border-radius: 20px 4px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 20px 4px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  margin: 0 0 8px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author]::after {\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author] {\n  font-size: 0 !important;\n  color: var(--gcv-quote-accent) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-identity] {\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n\n/* The reaction target and the action capsule are separate in Chat. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 2 / 3 / 3 !important;\n    top: auto !important;\n    bottom: calc(100% - 2px) !important;\n    left: 8px !important;\n    right: auto !important;\n    padding: 4px !important;\n    gap: 0 !important;\n    border: 0 !important;\n    border-radius: 24px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n    z-index: 8;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 1 / 3 / 2 !important;\n    left: auto !important;\n    right: 8px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    padding: 4px !important;\n    background: transparent !important;\n    box-shadow: none !important;\n    isolation: isolate;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"])::before {\n    content: \"\" !important;\n    position: absolute;\n    inset: 0 0 0 44px !important;\n    z-index: -1;\n    border: 0 !important;\n    border-radius: 24px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action] {\n    width: 32px !important;\n    min-width: 32px !important;\n    height: 32px !important;\n    border: 0 !important;\n    border-radius: 50% !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    width: 36px !important;\n    min-width: 36px !important;\n    margin-right: 8px !important;\n    border-radius: 20px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action]:is(:hover,:focus-visible) {\n    background: var(--gcv-control-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"]::after {\n    content: none !important;\n  }\n}\n\n/* The forum nests a cluster inside the participant cell. Keep its first\n   native hover target, and remove the remaining avatars from layout. */\n:host([data-gcv-active]) [data-gcv-list-avatar-group] > :not([data-gcv-list-avatar-item]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-list-avatar-group] {\n  display: block !important;\n  width: 40px !important;\n  height: 40px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-avatar-item] {\n  display: block !important;\n  width: 40px !important;\n  height: 40px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-list-avatar] .MuiBadge-badge {\n  display: none !important;\n}\n\n/* Home uses one avatar, two text lines, and controls at the trailing edge. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  min-height: 60px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [id^=\"cell-Activity-\"] {\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:has(> [data-gcv-list-tools]):is(:hover,:focus-within) [id^=\"cell-Activity-\"] {\n  visibility: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] {\n  position: absolute;\n  right: 8px;\n  top: 50%;\n  transform: translateY(-50%);\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  opacity: 0;\n  pointer-events: none;\n  z-index: 4;\n}\n:host([data-gcv-active]) [data-gcv-row]:is(:hover,:focus-within) > [data-gcv-list-tools] {\n  opacity: 1;\n  pointer-events: auto;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] > :is(a,button) {\n  display: grid;\n  place-items: center;\n  width: 32px;\n  height: 32px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--gcv-muted);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] > :is(a,button):is(:hover,:focus-visible) {\n  background: var(--gcv-control-hover);\n  color: var(--gcv-fg);\n}\n:host([data-gcv-active]) [data-gcv-list-menu] {\n  position: absolute;\n  top: 36px;\n  right: 0;\n  min-width: 140px;\n  padding: 4px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 12px;\n  background: var(--gcv-surface);\n  box-shadow: 0 2px 8px #0003;\n}\n:host([data-gcv-active]) [data-gcv-list-menu][hidden] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-list-menu] button {\n  width: 100%;\n  padding: 8px 12px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--gcv-fg);\n  text-align: start;\n  font: 400 14px/20px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-list-menu] button:is(:hover,:focus-visible) {\n  background: var(--gcv-control-hover);\n}\n:host([data-gcv-active]) [data-gcv-row]:has([data-gcv-list-menu]:not([hidden])) { z-index: 5; }\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-list-tools] { display: none; }\n}\n\n/* Let the forum's profile facts wrap in the contact card. The native\n   typography uses no-wrap ellipses that truncate both labels and values. */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) {\n  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\n  gap: 8px !important;\n  padding: 12px 0 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) > * {\n  min-width: 0 !important;\n  height: auto !important;\n  flex-wrap: wrap !important;\n  gap: 2px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) :is(p,span,.MuiTypography-root) {\n  min-width: 0 !important;\n  overflow: visible !important;\n  text-overflow: clip !important;\n  white-space: normal !important;\n  overflow-wrap: anywhere;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root {\n  min-height: 36px !important;\n  padding: 0 16px !important;\n  border: 0 !important;\n  background: #0b57d0 !important;\n  color: #fff !important;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root {\n  background: #a8c7fa !important;\n  color: #062e6f !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiButton-root :is(svg,span) {\n  color: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root:hover {\n  background: var(--gcv-accent) !important;\n  color: var(--gcv-pane) !important;\n}\n\n/* The Workspace rail uses small unboxed app glyphs with a larger hit area. */\n#gcv-shell .gcv-tool-link svg {\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border-radius: 0;\n  background: transparent;\n}\n#gcv-shell .gcv-tool-link:hover svg { background: transparent; }\n#gcv-shell .gcv-tool-link:is(:hover,:focus-visible) {\n  background: var(--gcv-hover);\n  border-radius: 50%;\n}\n\n/* The conversation bar meets the frame at the same left edge as Chat. */\n@media (min-width: 781px) {\n  #gcv-shell .gcv-pane-header {\n    left: var(--gcv-rail);\n    padding: 0 8px;\n    gap: 0;\n    border-radius: 28px 28px 0 0;\n  }\n  #gcv-shell .gcv-pane-header.gcv-thread-header { padding-right: 60px; }\n  #gcv-shell .gcv-pane-avatar { margin: 0 4px 0 6px; }\n  #gcv-shell .gcv-pane-title { font: 400 22px/28px var(--gcv-font); }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n    margin-left: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding: 24px 72px 104px 28px !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding-right: 16px !important;\n  }\n  :host([data-gcv-active]) {\n    --gcv-dock-left: calc(var(--gcv-rail) + 34px);\n    --gcv-dock-width: calc(100% - var(--gcv-rail) - var(--gcv-tool-rail) - 66px);\n  }\n}\n\n#gcv-shell .gcv-rail-link {\n  margin-inline: 8px;\n  padding-left: 12px;\n  gap: 16px;\n  font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-rail-link[aria-current] { font-weight: 400; }\n#gcv-shell .gcv-rail-link svg { width: 22px; height: 22px; }\n#gcv-shell .gcv-rail-link:has(.gcv-space-avatar) { gap: 14px; }\n#gcv-shell .gcv-space-avatar { width: 24px; height: 24px; border-radius: 8px; }\n#gcv-shell .gcv-group summary {\n  padding: 2px 6px;\n  color: var(--gcv-fg);\n  font: 500 12px/20px var(--gcv-font);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) { --gcv-list-fg: #c4c7c5; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-line] [data-gcv-author-identity] {\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n\n/* Chat's linear progress indicator runs on a 1.3 second cycle. */\n:host([data-gcv-active]) [data-gcv-page-loading] { height: 4px !important; }\n:host([data-gcv-active]) [data-gcv-page-loading]::before {\n  animation: gcv-chat-progress-first 1.3s linear infinite !important;\n}\n:host([data-gcv-active]) [data-gcv-page-loading]::after {\n  animation: gcv-chat-progress-second 1.3s linear infinite !important;\n}\n@keyframes gcv-chat-progress-first {\n  0%, 18% { transform: translateX(0) scaleX(0); }\n  61.538% { transform: translateX(0) scaleX(.5); animation-timing-function: cubic-bezier(.05,.7,.1,1); }\n  100% { transform: translateX(100%) scaleX(0); }\n}\n@keyframes gcv-chat-progress-second {\n  0%, 30% { transform: translateX(-100%) scaleX(.08); }\n  70% { transform: translateX(45%) scaleX(.32); }\n  100% { transform: translateX(100%) scaleX(.08); }\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-page-loading]::before {\n    animation: none !important;\n    transform: scaleX(.35) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-page-loading]::after { animation: none !important; }\n}\n\n/* Full-width Chat measurements. Keep native links and controls interactive. */\n:host([data-gcv-active]) {\n  --gcv-list-fg: var(--gcv-muted);\n  --gcv-row-hover: #f1f3f4;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-list-fg: var(--gcv-muted);\n  --gcv-row-hover: #1e2226;\n}\n\n/* Home rows span their group. Text is two real lines, aligned with the\n   avatar and a separate trailing time column. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  max-width: 100% !important;\n  min-height: 60px !important;\n  margin: 0 !important;\n  padding: 8px 16px !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first]) {\n  margin-top: 40px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-start] {\n  border-radius: 16px 16px 0 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-end] {\n  border-radius: 0 0 16px 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-start][data-gcv-group-end] {\n  border-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] {\n  isolation: isolate;\n}\n:host([data-gcv-active]) [data-gcv-row-highlight] {\n  position: absolute;\n  inset: 3px 8px;\n  z-index: -1;\n  border-radius: 16px;\n  background: var(--gcv-row-hover);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 100ms linear;\n}\n:host([data-gcv-active]) [data-gcv-row]:is(:hover,:focus-within) > [data-gcv-row-highlight] {\n  opacity: 1;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-list-first] {\n  border-top-left-radius: 16px !important;\n  border-top-right-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-list-last] {\n  border-bottom-left-radius: 16px !important;\n  border-bottom-right-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 72px !important;\n  right: 16px !important;\n  background: var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-end]::after {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:is(:hover,:focus-within)::after,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:has(+ [data-gcv-row]:is(:hover,:focus-within))::after {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first])::before {\n  left: 16px !important;\n  top: -32px !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  min-width: 0 !important;\n  min-height: 40px !important;\n  padding: 0 0 0 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: stretch !important;\n  justify-content: center !important;\n  gap: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] > :first-child {\n  position: static !important;\n  top: auto !important;\n  min-width: 0 !important;\n  max-width: 100% !important;\n  height: 20px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] a {\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] a:focus-visible {\n  outline: 2px solid var(--gcv-accent) !important;\n  outline-offset: 2px;\n  border-radius: 3px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready]::after,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] .MuiChip-root {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-preview] {\n  display: block !important;\n  min-width: 0 !important;\n  max-width: 100% !important;\n  overflow: hidden !important;\n  text-overflow: ellipsis !important;\n  white-space: nowrap !important;\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"],\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] :is(p,span,time) {\n  color: var(--gcv-list-fg) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n/* Pagination belongs below the list, without the forum's bright rule. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  width: 100% !important;\n  max-width: 100% !important;\n  min-height: 48px !important;\n  margin: 8px 0 0 !important;\n  padding: 4px 12px !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  box-shadow: none !important;\n}\n\n/* Chat rounds a standalone message on all four corners, regardless of\n   length. Only adjacent messages from the same sender tighten a corner. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root,\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  padding: 8px 12px !important;\n  border-radius: 20px !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n  margin-top: 0 !important;\n  margin-bottom: 2px !important;\n}\n#gcv-shell .gcv-pane-avatar:has(img) {\n  overflow: hidden;\n  background: transparent;\n}\n#gcv-shell .gcv-pane-avatar img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-family: var(--gcv-font) !important;\n  font-size: 14px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation] .PostContent-root {\n  border-radius: 4px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 4px 20px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation] .PostContent-root {\n  border-radius: 20px 4px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 20px 4px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(.QuoteFrame-root,blockquote,.quoted-message) {\n  margin: 0 0 8px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 18px 18px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .QuoteFrame-head {\n  margin-bottom: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message):first-child {\n  margin: -6px -10px 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  font-size: 0 !important;\n  line-height: 16px !important;\n}\n\n/* Chat's hover toolbar is 36px tall with a separate reaction button.\n   Keep the site's actual buttons and their handlers. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:has([data-gcv-action-kind=\"replies\"]) {\n    padding-bottom: 24px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions],\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    grid-area: 2 / 2 / 3 / 3 !important;\n    top: auto !important;\n    bottom: calc(100% - 2px) !important;\n    left: 8px !important;\n    right: auto !important;\n    display: flex !important;\n    align-items: center !important;\n    gap: 0 !important;\n    padding: 2px !important;\n    border: 0 !important;\n    background: transparent !important;\n    box-shadow: none !important;\n    isolation: isolate;\n    z-index: 8 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions],\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    grid-area: 2 / 1 / 3 / 2 !important;\n    left: auto !important;\n    right: 8px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:not(:has([data-gcv-action-kind=\"like\"])) {\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"])::before {\n    inset: 0 0 0 38px !important;\n    border: 0 !important;\n    border-radius: 20px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action] {\n    width: 28px !important;\n    min-width: 28px !important;\n    height: 28px !important;\n    padding: 0 !important;\n    border: 0 !important;\n    border-radius: 50% !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    width: 32px !important;\n    min-width: 32px !important;\n    height: 32px !important;\n    margin-right: 4px !important;\n    border-radius: 50% !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action]:is(:hover,:focus-visible) {\n    background: var(--gcv-control-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"replies\"] {\n    width: auto !important;\n    min-width: 0 !important;\n    padding: 0 8px !important;\n    border-radius: 16px !important;\n  }\n}\n\n/* Keep fixed headers and composers out of transformed containing blocks. */\n@keyframes gcv-view-in {\n  from { opacity: .35; }\n  to { opacity: 1; }\n}\n@keyframes gcv-title-in {\n  from { opacity: .4; transform: translateX(var(--gcv-enter-x, 0px)); }\n  to { opacity: 1; transform: translateX(0); }\n}\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter] {\n  animation: gcv-view-in 190ms cubic-bezier(.2,0,0,1) both;\n}\n#gcv-shell[data-gcv-enter=\"forward\"] { --gcv-enter-x: 10px; }\n#gcv-shell[data-gcv-enter=\"back\"] { --gcv-enter-x: -10px; }\n#gcv-shell[data-gcv-enter] :is(.gcv-pane-title,.gcv-list-heading) {\n  animation: gcv-title-in 190ms cubic-bezier(.2,0,0,1) both;\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-row-highlight] { transition: none; }\n  :host([data-gcv-active]) [data-gcv-content][data-gcv-enter],\n  #gcv-shell[data-gcv-enter] :is(.gcv-pane-title,.gcv-list-heading) {\n    animation: none !important;\n  }\n}\n\n/* Component details for the full-width Chat layout. */\n:host([data-gcv-active]) {\n  --gcv-compose-bg: #f0f4f9;\n  --gcv-new-bg: #e7ebef;\n  --gcv-menu-surface: #fff;\n  --gcv-quote-mark: #74518c;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-rail-bg: #1b1b1b;\n  --gcv-home: #202122;\n  --gcv-pane: #111212;\n  --gcv-bubble: #303030;\n  --gcv-compose-bg: #1d2125;\n  --gcv-new-bg: #353739;\n  --gcv-menu-surface: #282a2c;\n  --gcv-quote-mark: #e5c7f5;\n  --gcv-action-surface: #282a2c;\n  --gcv-row-hover: #1e2226;\n}\n\n/* App bar and navigation */\n@media (min-width: 781px) {\n  #gcv-shell .gcv-top {\n    grid-template-columns: 40px 232px minmax(140px, 560px) minmax(0, 1fr) auto;\n    padding-inline: 24px 12px;\n  }\n}\n#gcv-shell .gcv-search { gap: 12px; padding-inline: 16px; }\n#gcv-shell .gcv-search-submit { width: 24px; height: 32px; }\n#gcv-shell .gcv-new {\n  min-width: 130px;\n  justify-content: flex-start;\n  background: var(--gcv-new-bg);\n  box-shadow: 0 1px 2px #0003;\n}\n#gcv-shell .gcv-new:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-rail-link { gap: 16px; }\n#gcv-shell .gcv-rail-link:has(.gcv-space-avatar) { gap: 14px; }\n#gcv-shell .gcv-group summary { letter-spacing: .1px; }\n#gcv-shell .gcv-rail-link:focus-visible,\n#gcv-shell .gcv-message-action:focus-visible {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n}\n\n/* Home list. Keep the two text baselines and the trailing time aligned even\n   when titles are long or a hover control appears. */\n#gcv-shell .gcv-list-header { padding-left: 20px; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  padding-inline: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 76px !important;\n  right: 20px !important;\n  opacity: 1;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first])::before {\n  left: 20px !important;\n  color: var(--gcv-fg);\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  padding-right: 0 !important;\n  text-align: end;\n  white-space: nowrap;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] { right: 12px; }\n:host([data-gcv-active]) [data-gcv-list-tools] > :is(a,button) {\n  width: 32px;\n  height: 32px;\n  color: var(--gcv-muted);\n}\n\n/* Messages and quotations */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-tools-ready] {\n  padding-bottom: 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured][data-gcv-tools-ready]:has([data-gcv-message-tools]) [data-gcv-actions] {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-bubble-wrap] {\n  position: relative;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  border: 0 !important;\n  outline: 0 !important;\n  box-shadow: none !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message) {\n  border: 0 !important;\n  box-shadow: none !important;\n  border-radius: 18px 18px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(.QuoteFrame-root,blockquote,.quoted-message)\n  :is(.QuoteFrame-root,blockquote,.quoted-message) {\n  margin: 4px 0 8px !important;\n  padding: 0 0 0 10px !important;\n  border: 0 !important;\n  border-left: 2px solid var(--gcv-quote-mark) !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  color: var(--gcv-fg) !important;\n  margin-bottom: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author]::before {\n  background: var(--gcv-quote-mark) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p {\n  margin: 0 0 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-line] {\n  gap: 0 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-identity] {\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-time] {\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n\n/* The reaction target and action capsule are independent surfaces. They\n   appear only over the message, and stay available while a menu has focus. */\n:host([data-gcv-active]) [data-gcv-message-tools] {\n  position: absolute;\n  bottom: calc(100% - 2px);\n  left: 8px;\n  z-index: 10;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 100ms linear;\n}\n:host([data-gcv-active]) [data-gcv-message-tools],\n:host([data-gcv-active]) [data-gcv-message-tools] *,\n:host([data-gcv-active]) [data-gcv-message-reply] {\n  box-sizing: border-box;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-message-tools] {\n  left: auto;\n  right: 8px;\n  flex-direction: row-reverse;\n}\n:host([data-gcv-active]) [data-gcv-message-tools]::after {\n  content: \"\";\n  position: absolute;\n  top: 100%;\n  left: 0;\n  width: 100%;\n  height: 5px;\n}\n:host([data-gcv-active]) [data-gcv-bubble-wrap]:has(> .PostContent-root:hover, > .PostContent-root:focus-within,\n  > [data-gcv-message-tools]:hover, > [data-gcv-message-tools]:focus-within) > [data-gcv-message-tools] {\n  opacity: 1;\n  pointer-events: auto;\n}\n:host([data-gcv-active]) [data-gcv-message-actions] {\n  position: relative;\n  display: flex;\n  align-items: center;\n  height: 36px;\n  padding: 2px 4px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 20px;\n  background: var(--gcv-action-surface);\n  box-shadow: 0 1px 3px #0003;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] > .gcv-icon-button,\n:host([data-gcv-active]) [data-gcv-message-actions] > .gcv-icon-button {\n  display: grid;\n  place-items: center;\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--gcv-muted);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] .gcv-icon-button svg {\n  width: 20px;\n  height: 20px;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-proxy-kind=\"like\"] {\n  width: 36px;\n  height: 36px;\n  border: 1px solid var(--gcv-line);\n  background: var(--gcv-action-surface);\n  box-shadow: 0 1px 3px #0003;\n  font: 18px/1 Arial, sans-serif;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] > .gcv-icon-button:is(:hover,:focus-visible),\n:host([data-gcv-active]) [data-gcv-message-actions] > .gcv-icon-button:is(:hover,:focus-visible),\n:host([data-gcv-active]) [data-gcv-message-tools] [aria-pressed=\"true\"] {\n  background: var(--gcv-hover);\n}\n:host([data-gcv-active]) [data-gcv-message-tools] button:disabled { opacity: .45; cursor: default; }\n:host([data-gcv-active]) [data-gcv-message-menu] {\n  position: absolute;\n  top: calc(100% + 4px);\n  right: 0;\n  min-width: 160px;\n  padding: 4px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 12px;\n  background: var(--gcv-menu-surface);\n  box-shadow: 0 3px 10px #0003;\n}\n:host([data-gcv-active]) [data-gcv-message-menu][data-gcv-menu-up] {\n  top: auto;\n  bottom: calc(100% + 4px);\n}\n:host([data-gcv-active]) [data-gcv-message-menu][hidden] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-message-menu] button {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  min-height: 36px;\n  padding: 6px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--gcv-fg);\n  text-align: start;\n  font: 400 14px/20px var(--gcv-font);\n  white-space: nowrap;\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-message-menu] button:is(:hover,:focus-visible) { background: var(--gcv-hover); }\n:host([data-gcv-active]) [data-gcv-message-menu] svg { width: 20px; height: 20px; color: var(--gcv-muted); }\n:host([data-gcv-active]) [data-gcv-message-reply] {\n  grid-column: 2 !important;\n  grid-row: 4 !important;\n  justify-self: start;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  width: fit-content;\n  margin: 4px 0 0;\n  padding: 2px 4px;\n  border: 0;\n  border-radius: 12px;\n  background: transparent;\n  color: var(--gcv-accent);\n  font: 500 12px/16px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-message-reply] svg { width: 16px; height: 16px; }\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-message-reply] {\n  grid-column: 1 !important;\n  justify-self: end;\n}\n:host([data-gcv-active]) [data-gcv-message-reply]:hover { background: var(--gcv-hover); }\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message-tools] {\n    position: static;\n    width: fit-content;\n    margin-top: 4px;\n    opacity: 1;\n    pointer-events: auto;\n  }\n  :host([data-gcv-active]) [data-gcv-mine] [data-gcv-message-tools] { margin-left: auto; }\n  :host([data-gcv-active]) [data-gcv-message-tools]::after { content: none; }\n}\n\n/* Reaction summaries keep a compact pill and expose names on hover or focus. */\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] {\n  min-height: 26px;\n  padding: 3px 8px !important;\n  border: 1px solid var(--gcv-line);\n  border-radius: 10px;\n  background: transparent;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions][data-gcv-reacted] {\n  border-color: var(--gcv-accent);\n  background: color-mix(in srgb, var(--gcv-accent) 12%, transparent);\n}\n\n/* Profile cards and the compact reply dock */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  padding: 16px !important;\n  border-radius: 16px !important;\n  background: var(--gcv-menu-surface) !important;\n  box-shadow: 0 4px 12px #0004 !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(h4,.MuiTypography-h4) {\n  font: 500 20px/26px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiPaper-root {\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  padding: 4px 0 !important;\n}\n#gcv-shell .gcv-compose-input {\n  height: 64px;\n  border-radius: 32px;\n  background: var(--gcv-compose-bg);\n  padding-right: 12px;\n}\n#gcv-shell .gcv-launch-tool { width: 34px; height: 34px; }\n#gcv-shell .gcv-launch-tool svg { width: 20px; height: 20px; }\n#gcv-shell .gcv-launch-add { background: var(--gcv-selected); }\n#gcv-shell .gcv-launch-add:hover { background: var(--gcv-own-bubble); }\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    position: relative !important;\n    isolation: isolate;\n    border-radius: 32px !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded])::before {\n    content: \"\";\n    position: absolute;\n    inset: 0 70px 0 0;\n    z-index: -1;\n    border-radius: 32px;\n    background: var(--gcv-compose-bg);\n    pointer-events: none;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    padding: 8px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding-top: 0 !important;\n    padding-bottom: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send] {\n    width: 38px !important;\n    height: 48px !important;\n    border-radius: 6px 16px 16px 6px !important;\n    background: var(--gcv-compose-bg) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    font: 400 14px/20px var(--gcv-font) !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-toolbar] {\n    gap: 4px !important;\n    padding: 4px 0 !important;\n    border: 0 !important;\n  }\n}\n\n/* Let the destination settle into place without retaining a transformed\n   containing block for fixed tooltips and the reply dock. */\n@keyframes gcv-screen-enter {\n  from { opacity: .4; transform: translateX(var(--gcv-screen-offset, 0px)); }\n  to { opacity: 1; transform: none; }\n}\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter=\"forward\"] { --gcv-screen-offset: 12px; }\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter=\"back\"] { --gcv-screen-offset: -12px; }\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter] {\n  animation: gcv-screen-enter 220ms cubic-bezier(.2,0,0,1) !important;\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-message-tools] { transition: none; }\n  :host([data-gcv-active]) [data-gcv-content][data-gcv-enter] { animation: none !important; }\n}\n\n/* Measurements from the live Chat conversation, home list and contact card. */\n:host([data-gcv-active]) {\n  --gcv-contact-surface: #fff;\n  --gcv-toolbar-surface: #e8eaed;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-contact-surface: #202122;\n  --gcv-toolbar-surface: #202122;\n}\n@media (min-width: 781px) {\n  #gcv-shell .gcv-top {\n    grid-template-columns: 40px 236px minmax(140px, 560px) minmax(0, 1fr) auto;\n  }\n  #gcv-shell .gcv-list-header { padding-left: 16px; }\n}\n#gcv-shell .gcv-group summary {\n  font: 500 12px/20px var(--gcv-font);\n  letter-spacing: 0;\n}\n#gcv-shell .gcv-rail-link { gap: 16px; }\n#gcv-shell .gcv-rail-link svg { width: 22px; height: 22px; }\n\n/* Chat places the list avatar 16px inside its surface. The forum's paging\n   controls sit below the rows, without a bright border across the page. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  padding-inline: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 72px !important;\n  right: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  margin: 8px 8px 0 !important;\n  width: calc(100% - 16px) !important;\n  background: var(--gcv-pane) !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  box-shadow: none !important;\n}\n\n/* Standalone messages have a round outline. A quote is inset by 4px\n   inside the message surface, with a separate text inset below it. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  padding: 8px 12px !important;\n  border-radius: 18px !important;\n  text-align: start;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root:has(> :is(.QuoteFrame-root,blockquote,.quoted-message):first-child) {\n  padding: 4px 4px 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message):first-child {\n  margin: 0 0 6px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 14px 14px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root:has(> :is(.QuoteFrame-root,blockquote,.quoted-message):first-child) > :is(p,ul,ol) {\n  margin-inline: 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p {\n  margin-block: 0 4px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continues] .PostContent-root {\n  border-bottom-left-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation] .PostContent-root {\n  border-top-left-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continues] .PostContent-root {\n  border-bottom-left-radius: 18px !important;\n  border-bottom-right-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation] .PostContent-root {\n  border-top-left-radius: 18px !important;\n  border-top-right-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-bottom-right-radius: 18px !important;\n}\n\n/* The live toolbar uses 28px icon buttons in a shallow, rounded rectangle.\n   Only actions supported by the forum are shown. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message-tools] {\n    gap: 4px;\n    bottom: calc(100% - 1px);\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] > .gcv-icon-button,\n  :host([data-gcv-active]) [data-gcv-message-actions] > .gcv-icon-button {\n    width: 28px;\n    height: 28px;\n    border: 0;\n    border-radius: 14px;\n    box-shadow: none;\n  }\n  :host([data-gcv-active]) [data-gcv-message-actions] {\n    height: 32px;\n    padding: 2px 4px;\n    border: 0;\n    border-radius: 8px;\n    background: var(--gcv-toolbar-surface);\n    box-shadow: none;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] > [data-gcv-proxy-kind=\"like\"] {\n    width: 32px;\n    height: 32px;\n    border-radius: 8px;\n    background: var(--gcv-toolbar-surface);\n    font: 18px/1 Arial, sans-serif;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-tooltip] {\n    position: relative;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-tooltip]::before {\n    content: attr(data-gcv-tooltip);\n    position: absolute;\n    bottom: calc(100% + 8px);\n    left: 50%;\n    transform: translateX(-50%);\n    padding: 4px 8px;\n    border-radius: 4px;\n    background: var(--gcv-fg);\n    color: var(--gcv-pane);\n    font: 400 12px/16px var(--gcv-font);\n    white-space: nowrap;\n    pointer-events: none;\n    opacity: 0;\n    transition: opacity 100ms linear;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-tooltip]:is(:hover,:focus-visible)::before {\n    opacity: 1;\n    transition-delay: 550ms;\n  }\n}\n\n/* Preserve the site's message link and forum details inside the contact card.\n   The extra facts and streak chart expand only when requested. */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  padding: 12px !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-contact-surface) !important;\n  box-shadow: 0 3px 10px #0004 !important;\n}\n/* The older native-card rules use high-specificity MUI selectors. These\n   markers keep the overrides scoped to the recognized card structure. */\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout][data-gcv-profile-layout] {\n  display: grid !important;\n  grid-template-columns: 80px minmax(0, 1fr) !important;\n  grid-template-rows: none !important;\n  grid-auto-rows: auto !important;\n  align-items: start !important;\n  gap: 8px 12px !important;\n  padding: 0 !important;\n  width: 100% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-avatar][data-gcv-profile-avatar] {\n  grid-area: 1 / 1 / 2 / 2 !important;\n  width: 80px !important;\n  height: 80px !important;\n  align-self: start !important;\n  border: 0 !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-avatar] > :is(img,svg,.UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 80px !important;\n  height: 80px !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-identity][data-gcv-profile-identity] {\n  grid-area: 1 / 2 / 2 / 3 !important;\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n  align-self: center !important;\n  gap: 2px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-identity] h4 {\n  font: 500 16px/24px var(--gcv-font) !important;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-identity] .MuiChip-root {\n  height: 20px !important;\n  padding: 0 !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-message][data-gcv-profile-message] {\n  grid-area: 2 / 1 / 3 / -1 !important;\n  justify-self: start !important;\n  width: auto !important;\n  min-width: 0 !important;\n  min-height: 36px !important;\n  padding: 0 16px !important;\n  border: 0 !important;\n  border-radius: 18px !important;\n  background: var(--gcv-selected) !important;\n  color: var(--gcv-selected-fg) !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-details] {\n  grid-area: 3 / 1 / 4 / -1 !important;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  min-height: 32px;\n  padding: 4px 8px;\n  border: 0;\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--gcv-fg) 5%, var(--gcv-contact-surface));\n  color: var(--gcv-accent);\n  text-align: start;\n  font: 500 13px/20px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-details] svg {\n  width: 18px;\n  height: 18px;\n  transform: rotate(-90deg);\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-expanded] [data-gcv-profile-details] svg {\n  transform: rotate(0deg);\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-card] [data-gcv-profile-layout] > :is([data-gcv-profile-facts][data-gcv-profile-facts],[data-gcv-profile-streak][data-gcv-profile-streak]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-expanded] [data-gcv-profile-layout] > [data-gcv-profile-facts][data-gcv-profile-facts] {\n  grid-area: 4 / 1 / 5 / -1 !important;\n  display: grid !important;\n  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\n  gap: 8px 12px !important;\n  padding: 8px 0 !important;\n  border-top: 1px solid var(--gcv-line) !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-expanded] [data-gcv-profile-layout] > [data-gcv-profile-streak][data-gcv-profile-streak] {\n  grid-area: 5 / 1 / 6 / -1 !important;\n  display: block !important;\n  box-sizing: border-box !important;\n  padding: 10px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 12px !important;\n  background: var(--gcv-card-inset) !important;\n  color: var(--gcv-fg) !important;\n  box-shadow: none !important;\n}\n\n/* Floating controls should never become the browser's scroll anchor. */\n:host([data-gcv-active]) :is(#gcv-shell, [data-gcv-message-tools], [data-gcv-profile-card],\n  [data-gcv-composer-position]) {\n  overflow-anchor: none;\n}\n\n/* The forum can insert a draft-status box between the editor and send controls.\n   Keep that status accessible without allowing it to size the send column. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]):has([data-gcv-compose-send]) {\n    grid-template-columns: minmax(0, 1fr) max-content !important;\n    grid-template-rows: auto !important;\n    align-items: end !important;\n    gap: 0 48px !important;\n    height: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]):has([data-gcv-compose-send]) .ExpandableModal-content {\n    min-width: 0 !important;\n    min-height: 0 !important;\n    align-self: stretch !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]):has([data-gcv-compose-send]) .ExpandableModal-footer {\n    display: flex !important;\n    flex-flow: row nowrap !important;\n    align-items: center !important;\n    justify-content: flex-end !important;\n    width: max-content !important;\n    min-width: 0 !important;\n    min-height: 64px !important;\n    padding: 0 !important;\n    gap: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-controls] {\n    display: flex !important;\n    flex: 0 0 auto !important;\n    align-items: center !important;\n    width: max-content !important;\n    min-width: 0 !important;\n    white-space: nowrap !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-status] {\n    position: absolute !important;\n    width: 1px !important;\n    height: 1px !important;\n    padding: 0 !important;\n    margin: -1px !important;\n    overflow: hidden !important;\n    clip-path: inset(50%) !important;\n    white-space: nowrap !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send] {\n    flex: 0 0 38px !important;\n    width: 38px !important;\n    min-width: 38px !important;\n    height: 48px !important;\n    white-space: nowrap !important;\n  }\n}\n\n/* Profile cards can open as avatars pass under the pointer. Wait until the\n   scroll settles before measuring or displaying the card. */\n:host([data-gcv-active]) [data-gcv-scroll-hidden] {\n  visibility: hidden !important;\n  pointer-events: none !important;\n}\n\n/* Chat's rendered 2026 lockup and Workspace side-panel artwork. */\n#gcv-shell .gcv-brand { gap: 0; }\n#gcv-shell .gcv-brand .gcv-chat-lockup {\n  display: block;\n  width: 95px;\n  height: 40px;\n  flex: none;\n}\n#gcv-shell .gcv-chat-lockup img {\n  display: none;\n  width: 95px;\n  height: 40px;\n  max-width: none;\n}\n:host([data-gcv-active][data-gcv-theme=\"light\"]) #gcv-shell .gcv-chat-lockup-light,\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell .gcv-chat-lockup-dark {\n  display: block;\n}\n#gcv-shell .gcv-top :is(.gcv-icon-button, .gcv-search-submit) svg {\n  width: 24px;\n  height: 24px;\n}\n#gcv-shell .gcv-new svg { width: 24px; height: 24px; }\n#gcv-shell .gcv-workspace-icon {\n  display: block;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border-radius: 0;\n  background: none;\n  object-fit: contain;\n}\n#gcv-shell .gcv-tool-rail[data-collapsed] .gcv-tool-link { display: none; }\n#gcv-shell .gcv-tool-home { background: transparent; }\n#gcv-shell .gcv-tool-rail[data-collapsed] .gcv-tool-home svg { transform: rotate(180deg); }\n@media (max-width: 460px) {\n  #gcv-shell .gcv-brand .gcv-chat-lockup { width: 40px; overflow: hidden; }\n}\n\n/* Match the conversation surface while the forum is mounting a post.\n   These native selectors work before the per-post controls are decorated. */\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) {\n  display: grid !important;\n  grid-template-areas: none !important;\n  grid-template-columns: 32px minmax(0, 1fr) !important;\n  grid-template-rows: auto auto auto !important;\n  gap: 0 16px !important;\n  align-items: start !important;\n  position: relative;\n  padding: 4px 0 8px !important;\n  margin: 0 !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) > :first-child {\n  grid-area: 2 / 1 / auto / auto !important;\n  width: 32px !important;\n  height: 32px !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) > :nth-child(2) {\n  grid-area: 1 / 2 / auto / auto !important;\n  padding-left: 12px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) > :nth-child(3) {\n  grid-area: 2 / 2 / auto / auto !important;\n  min-width: 0 !important;\n  padding: 0 !important;\n  margin: 0 !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root {\n  box-sizing: border-box !important;\n  width: fit-content !important;\n  max-width: 86% !important;\n  margin: 0 0 2px !important;\n  padding: 8px 12px !important;\n  border: 0 !important;\n  border-radius: 18px !important;\n  background: var(--gcv-bubble) !important;\n  color: var(--gcv-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n  overflow-wrap: anywhere;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root :is(p, li, span) {\n  font-family: var(--gcv-font) !important;\n  font-size: 14px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root p {\n  margin: 0 0 4px !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root p:last-child {\n  margin-bottom: 0 !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root:has(> :is(.QuoteFrame-root,blockquote,.quoted-message):first-child) {\n  padding: 4px 4px 8px !important;\n}\n:host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message):first-child {\n  margin: 0 0 6px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 14px 14px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n\n:host([data-gcv-active]) [data-gcv-thread-list] [role=\"row\"][id^=\"row-\"]:not([data-gcv-row]) {\n  position: relative;\n  box-sizing: border-box !important;\n  display: grid !important;\n  grid-template-columns: minmax(0, 1fr) max-content !important;\n  grid-template-rows: auto auto !important;\n  align-items: center !important;\n  gap: 0 12px !important;\n  width: 100% !important;\n  min-height: 60px !important;\n  margin: 0 !important;\n  padding: 8px 20px !important;\n  border: 0 !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [role=\"row\"][id^=\"row-\"]:not([data-gcv-row]) [id^=\"cell-Threads-\"] {\n  grid-area: 1 / 1 / span 2 / auto !important;\n  min-width: 0 !important;\n  min-height: 40px !important;\n  padding: 0 0 0 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [role=\"row\"][id^=\"row-\"]:not([data-gcv-row]) a {\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [role=\"row\"][id^=\"row-\"]:not([data-gcv-row]) :is([id^=\"cell-Replies-\"], [id^=\"cell-Views-\"]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [role=\"row\"][id^=\"row-\"]:not([data-gcv-row]) [id^=\"cell-Activity-\"] {\n  grid-area: 1 / 2 / auto / auto !important;\n  text-align: end !important;\n  color: var(--gcv-list-fg) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) { gap: 0 8px !important; }\n  :host([data-gcv-active]) .PostRow-root:not([data-gcv-message]) .PostContent-root { max-width: 95% !important; }\n}\n\n/* Reaction controls mirror the forum's native like state. */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:has(> [data-gcv-reaction-bar]) [data-gcv-reactions] {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] > [data-gcv-reaction-bar] {\n  grid-column: 2 !important;\n  grid-row: 3 !important;\n  justify-self: start;\n  display: flex;\n  align-items: center;\n  margin: 4px 0 0;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] > [data-gcv-reaction-bar] {\n  grid-column: 1 !important;\n  justify-self: end;\n}\n:host([data-gcv-active]) .gcv-reaction-toggle {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  min-height: 26px;\n  padding: 2px 8px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 10px;\n  background: transparent;\n  color: var(--gcv-fg);\n  font: 500 12px/16px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) .gcv-reaction-toggle[aria-pressed=\"true\"],\n:host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-proxy-kind=\"like\"][aria-pressed=\"true\"] {\n  border-color: var(--gcv-accent) !important;\n  color: var(--gcv-accent);\n  box-shadow: inset 0 0 0 1px var(--gcv-accent);\n}\n:host([data-gcv-active]) .gcv-reaction-toggle:hover:not(:disabled) {\n  background: var(--gcv-hover);\n}\n:host([data-gcv-active]) .gcv-reaction-toggle:focus-visible {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n}\n:host([data-gcv-active]) .gcv-reaction-toggle:disabled { cursor: default; opacity: .65; }\n:host([data-gcv-active]) .gcv-reaction-emoji { font: 16px/18px Arial, sans-serif; }\n#gcv-shell .gcv-direct-unread {\n  margin-left: auto;\n  color: var(--gcv-accent);\n  font: 500 12px/16px var(--gcv-font);\n}\n#gcv-shell .gcv-direct-retry {\n  border: 0;\n  background: transparent;\n  color: var(--gcv-accent);\n  padding: 8px 16px;\n  cursor: pointer;\n  font: 400 14px/20px var(--gcv-font);\n}\n\n/* Keep the site's glyphs and use Chat's unboxed app rail and menu surfaces. */\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"teal\"] {\n  --gcv-native-fg: #16766f;\n}\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"blue\"] {\n  --gcv-native-fg: #4166b7;\n}\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"sky\"] {\n  --gcv-native-fg: #176b9f;\n}\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"purple\"] {\n  --gcv-native-fg: #76539d;\n}\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"yellow\"] {\n  --gcv-native-fg: #956900;\n}\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"neutral\"] {\n  --gcv-native-fg: #56616b;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"teal\"] {\n  --gcv-native-fg: #80cbc4;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"blue\"] {\n  --gcv-native-fg: #91b4ff;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"sky\"] {\n  --gcv-native-fg: #83c7f5;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"purple\"] {\n  --gcv-native-fg: #c5a8ed;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"yellow\"] {\n  --gcv-native-fg: #f3c45c;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell :is(.gcv-tool-link, .gcv-tools-item)[data-color=\"neutral\"] {\n  --gcv-native-fg: #bbc3cc;\n}\n#gcv-shell .gcv-native-app-icon {\n  display: grid; place-items: center; flex: none;\n  color: var(--gcv-native-fg); background: transparent;\n  border-radius: 0; width: 24px; height: 24px;\n}\n#gcv-shell :is(.gcv-tool-link, .gcv-tools-item) .gcv-native-app-icon svg {\n  display: block; width: 24px; height: 24px; padding: 0;\n  color: inherit; background: transparent; border-radius: 0;\n}\n#gcv-shell .gcv-tools-popover {\n  grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 12px;\n}\n#gcv-shell .gcv-tools-item {\n  min-height: 72px; padding: 8px 4px; gap: 8px;\n  background: transparent; color: var(--gcv-fg);\n}\n#gcv-shell .gcv-tools-item .gcv-native-app-icon,\n#gcv-shell .gcv-tools-item .gcv-native-app-icon svg { width: 28px; height: 28px; }\n#gcv-shell .gcv-tools-item:is(:hover, :focus-visible) { background: var(--gcv-hover); }\n#gcv-shell .gcv-tool-link { border-radius: 50%; }\n#gcv-shell .gcv-direct-error {\n  display: block; padding: 0 16px 8px; color: var(--gcv-muted);\n  font: 400 11px/16px var(--gcv-font);\n}\n\n/* Keep the native GYE conversation inside the Chat pane. */\n#gcv-shell .gcv-direct-pane {\n  position: fixed;\n  z-index: 2147483002;\n  top: calc(var(--gcv-top) + 8px);\n  right: calc(var(--gcv-tool-rail, 0px) + var(--gcv-frame-inset, 0px));\n  bottom: 12px;\n  left: calc(var(--gcv-rail) + 8px);\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  overflow: hidden;\n  border-radius: 28px;\n  background: var(--gcv-pane);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-direct-pane-header {\n  display: flex;\n  flex: 0 0 var(--gcv-pane-head);\n  align-items: center;\n  gap: 8px;\n  padding: 0 8px;\n  border-bottom: 1px solid var(--gcv-line);\n}\n#gcv-shell .gcv-direct-pane-header .gcv-pane-avatar {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 36px;\n  height: 36px;\n  overflow: hidden;\n  border-radius: 50%;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n  font: 400 16px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-direct-pane-header .gcv-pane-avatar img {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n#gcv-shell .gcv-direct-pane-header .gcv-icon-button { width: 36px; height: 36px; }\n#gcv-shell .gcv-direct-pane-header .gcv-icon-button:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-direct-pane-title {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font: 400 22px/28px var(--gcv-font);\n}\n#gcv-shell .gcv-direct-pane-body {\n  position: relative;\n  display: flex;\n  flex: 1 1 auto;\n  flex-direction: column;\n  min-height: 0;\n  overflow: hidden;\n}\n#gcv-shell .gcv-direct-pane-status,\n#gcv-shell .gcv-direct-pane-fallback {\n  position: absolute;\n  left: 50%;\n  transform: translateX(-50%);\n  z-index: 1;\n  padding: 8px 14px;\n  border-radius: 20px;\n  background: var(--gcv-surface);\n  color: var(--gcv-muted);\n  font: 400 14px/20px var(--gcv-font);\n  white-space: nowrap;\n}\n#gcv-shell .gcv-direct-pane-status { top: 42%; }\n#gcv-shell .gcv-direct-pane-fallback { top: calc(42% + 40px); color: var(--gcv-accent); }\n#gcv-shell .gcv-direct-pane chat-full-page {\n  display: block;\n  flex: 1 1 0;\n  width: 100%;\n  min-height: 0;\n}\n#gcv-shell:has(.gcv-direct-pane:not([hidden])) .gcv-top { z-index: 2147483005; }\n@media (max-width: 780px) {\n  #gcv-shell .gcv-direct-pane {\n    right: 0;\n    bottom: 0;\n    left: 0;\n    border-radius: 18px 18px 0 0;\n  }\n  :host([data-gcv-open]) #gcv-shell .gcv-scrim { z-index: 2147483003 !important; }\n  :host([data-gcv-open]) #gcv-shell .gcv-rail { z-index: 2147483004 !important; }\n}\n\n/* The direct-message actions use the same capsule as the thread actions. */\n#gcv-shell .gcv-direct-tools {\n  position: absolute;\n  z-index: 3;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  height: 36px;\n  box-sizing: border-box;\n}\n#gcv-shell .gcv-direct-tool-actions {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  height: 36px;\n  padding: 2px 4px;\n  box-sizing: border-box;\n  border: 1px solid var(--gcv-line);\n  border-radius: 20px;\n  background: var(--gcv-action-surface);\n  box-shadow: 0 1px 3px #0003;\n}\n#gcv-shell .gcv-direct-tools[hidden],\n#gcv-shell .gcv-direct-tools > button[hidden] { display: none !important; }\n#gcv-shell .gcv-direct-tools button {\n  display: grid;\n  place-items: center;\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--gcv-muted);\n  cursor: pointer;\n}\n#gcv-shell .gcv-direct-tools > button {\n  width: 36px;\n  height: 36px;\n  border: 1px solid var(--gcv-line);\n  background: var(--gcv-action-surface);\n  box-shadow: 0 1px 3px #0003;\n}\n#gcv-shell .gcv-direct-tools button svg { width: 20px; height: 20px; }\n#gcv-shell .gcv-direct-tools button:is(:hover, :focus-visible) { background: var(--gcv-hover); }\n#gcv-shell .gcv-direct-tools button:focus-visible { outline: 2px solid var(--gcv-accent); }\n\n/* Shared controls remain available in the original forum and Chat layouts. */\n.gcv-tracker-toggle {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  flex: none;\n  cursor: pointer;\n}\n.gcv-tracker-toggle svg {\n  width: 20px;\n  height: 20px;\n  fill: currentColor;\n}\n.gcv-tracker-toggle[aria-pressed=\"false\"] svg {\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.7;\n  stroke-linejoin: round;\n}\n.gcv-tracker-toggle:focus-visible, .gcv-tracker-panel button:focus-visible {\n  outline: 2px solid var(--gcv-accent, #1a73e8);\n  outline-offset: 2px;\n}\n[data-gcv-tracker-title] {\n  display: flex !important;\n  align-items: center !important;\n  gap: 8px !important;\n}\n[data-gcv-tracker-title] > :first-child { min-width: 0; }\n[data-gcv-tracker-title] h1 {\n  white-space: normal !important;\n  overflow-wrap: anywhere;\n}\n[data-gcv-tracker-title] > .gcv-tracker-toggle {\n  display: inline-flex !important;\n  position: static !important;\n  visibility: visible !important;\n  opacity: 1 !important;\n  margin-inline-start: auto;\n  padding: 6px 12px;\n  border: 1px solid currentColor;\n  border-radius: 20px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n}\n[data-gcv-tracker-title] > .gcv-tracker-toggle:disabled { cursor: default; color: GrayText; }\n#gcv-shell .gcv-tracker-toggle > span { display: none; }\n#gcv-shell .gcv-tracker-toggle[aria-pressed=\"true\"],\n.gcv-tracker-toggle[aria-pressed=\"true\"] { color: var(--gcv-accent, #1a73e8); }\n.gcv-tracker-panel {\n  box-sizing: border-box;\n  margin: 12px 0;\n  padding: 16px 20px;\n  border: 1px solid var(--gcv-border, #9aa0a6);\n  border-radius: 16px;\n  color: var(--gcv-fg, inherit);\n  background: var(--gcv-surface, transparent);\n  font: inherit;\n}\n.gcv-tracker-panel h2 {\n  margin: 0 0 12px;\n  font: 500 20px/1.4 Roboto, Arial, sans-serif;\n}\n.gcv-tracker-controls, .gcv-tracker-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.gcv-tracker-controls { margin-bottom: 8px; }\n.gcv-tracker-row {\n  min-height: 44px;\n  padding: 6px 0;\n  border-top: 1px solid var(--gcv-border, #9aa0a6);\n}\n.gcv-tracker-row a {\n  flex: 1 1 160px;\n  min-width: 0;\n  color: inherit;\n  overflow-wrap: anywhere;\n}\n.gcv-tracker-panel button {\n  border: 1px solid var(--gcv-border, #9aa0a6);\n  border-radius: 18px;\n  padding: 5px 12px;\n  color: inherit;\n  background: transparent;\n  font: 500 13px/1.4 Roboto, Arial, sans-serif;\n  cursor: pointer;\n}\n.gcv-tracker-panel button:hover,\n.gcv-tracker-toggle:hover { background: var(--gcv-hover, rgba(128, 128, 128, .14)); }\n.gcv-tracker-new {\n  display: inline-block;\n  margin-inline-start: 8px;\n  color: var(--gcv-accent, #1a73e8);\n  font-size: 12px;\n  font-weight: 600;\n}\n.gcv-tracker-panel details { margin-top: 12px; }\n.gcv-tracker-panel summary { cursor: pointer; }\n:host([data-gcv-active]) .gcv-tracker-panel {\n  margin: 8px 12px;\n  padding: 8px 16px;\n  border: 0;\n}\n:host([data-gcv-active]) .gcv-tracker-panel summary {\n  color: var(--gcv-muted);\n  font: 500 14px/1.5 Roboto, Arial, sans-serif;\n}\n[data-gcv-tracker-list] > :not([data-gcv-tracker-ui]),\n[data-gcv-tracker-native-header] { display: none !important; }\n.gcv-tracker-notice {\n  position: fixed;\n  z-index: 2147483647;\n  right: 16px;\n  bottom: 16px;\n  max-width: min(360px, calc(100vw - 32px));\n  padding: 12px 16px;\n  border-radius: 12px;\n  color: #fff;\n  background: #303134;\n  font: 14px/1.5 Roboto, Arial, sans-serif;\n  box-shadow: 0 2px 8px #0004;\n}\n";
  const artwork = {"chat-light":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAL4AAABQCAYAAACnOs9vAAAMqUlEQVR4AezBgQAAAACAoP2pF6kCAAAAAAAAAAAAAACA2TcL6DaSJAzPMSZWmGMtMzPrmO+WAwueMCcKc6LcMjMz89pZXs3IE0d2OFlm8DLv6pjv6v5atev1q6fIbxyPpfWq3/teNVSXuqO/Wz09TulT7fA9ndphSad2yAVO3ZAbIgWfkf+soQngVKhQjCiCxlmEIAeoRDSDG3gswKlQIULhHxmD5Z2XyozKAqgQmfATJdrhQ/wCHH8kcJgKFbY8wPLjl4rAyh6MFWOuUKFzi74i/goRCP9IFtIXkS/izU88n/YECWNjwKnQNtrUydzcNAPSxB9J0QH+DTQku5aSaz+geev/TKkN/6XUxv/S0g3Mf4yVOmlHWz5v/KQdlpE2YxldN27161TT9AyPgfo+NGdz4s/xwzhwyhUW+ODBgy+orq5+AtBmaAa18HVDfH8uSLVQEX4I9O3Nt5ePoH2962hU0yu0YP2/aP76fzKcNyC/rgVTZr8Wi3rG1EneWMB1AFbaGenL1uSV38TV79Buj19S8LYHOOUGCx5iDgCFpBkLZSlwioH4OrbzZSR0B7PbUwtbP3o6jWp8nWas+RPNXPtnEtawRR3sLCnbbQL6Avh+bqXckke96mMQXx1TgxhYlK/TTo9doI888XI6yojgt4xmcxRyClMRfluEL7v9N+tq6CD/Vhq/6j2auOoD8CFNWv0hdtgPGFP3Pupggd0GTP37kpf2VWxNLIA4jMlLGyOfK+0Sl5G8+PJYD8SYRfj3D7kQOKUGYjwS/7Y5QAXIof0GkAQuY/IXahHbsE9nFL45/gVCxwl/SPM36k6mnwWP0kmNL5Db+AqNaHoVGNsa7N/I+deK+FkxJb62rzEcS3xaGweP9WSM+efBY/SN5Sebs37JjzY1mxFuABLAaQVOqSLi71TCb6/xh93tE1+vO5EOqb+NjlrZRMdlN9CQ7CYamn2C4bxVRn4l8lxvt0u95afgeh1Xxzd9lR8oFMvyPx5jPirbhDncTt/AXPjviYBTCsxOT4pmEXw44txX/VLs2S7Crwh/WHKH9Dn0o4Y6+mWDR79tWEG/XdkAYBtgkf8dQD6P5HVZ/NhKHMtP6n+n+2p0/Ja4piyY8m8Qk8f+oxV1tEP6bN71kyXa6bVQmSe28JoyxjG06CvC30LhD04vvmG/4Go6LLiTfgjh/GTFg+Ah+mnDQ2zz+RUPMwXz2toglrQB7atiGZSftG3G92fmczB2zOEO2hdz2TqduhA4HQ3Oqje0r+iFWDs+3FaEHw/mxbevPzW3Z/0ldED9DXRIcBsdCvEcHtxluFPgMhaHolDdHWyFQ9lq6qW+KIcqq7DGdAePnedAPJftM6fm4kEqBpyOwlxZ6uMNJydSQgg/LqldX5RJimb8EQi/f2bmDdtkUrRL5lzaK3M57Vt/De1ffx24nq3AZbEZY22M335A9wN2PfLKP5DYYhkdR9cfEOi419DemAPPZZvMUhrozUoBp6PQX568gCqt8OUdgr5hMuXaNjx7xPjdgh1T8QTabyi6ENQLN308NPWaRLu8wOobjI/38adRtb+AtvdPg2DOo90yF9EemUtssINeapXz+d3tslggvqavapf+vvhIncStNz6qTfmr2Ox/Ec8BczmVqjMLqI+fxK6fjAEncpD0bl/Co0IOhHqHYITa6q8AC16LvRh6AeiFGgYWf7sIv0dmjNvLn0wD/Nm0lbeEtoNgdvTPpJ38s2HPhj0nbzN5izJga/JiGfFnbD/0t30UGWD6APGTGBlTx7FNm4knPtIfY+c5bO0voYGYU29/EnX3xiaBEzW8gxW+cizJjt9sP2SHICiysGKmnUIi4ykb4XfzRwc9/QnUF7v+QG8uxb1FtI23zPB72hbA2qBuGbDKPvAE6SegHfFM2Y5r+xTyZ7SfjIHz4sNwn629FOawmAZhLn39JPXMTKBu3ugAOFHDRwb1Je1ZSuEXuAK9EBwJEsbeGOYFmSV6/U4iZcVlkpsR9RPAMZRW+FXeyFw3fwz1ws7Y35sO8c+GaObTYG8BVYO4t5CqwWCG65QdsuFauufdJ2jms/dJvaD6W30Vpl61DUXsMU/dSgdnzyncV+JKDDCfBmAO/TCXXt4k4rnF/JE54ESN+qOzXOlvRYQnipy142rcTE4feUy5Vvm09ovm6iMR15X84TaWdves8kdQzBtFPbxx1NubTH3T07AAZoCZ1D89iwYAWGGAJ5YOyJ5Gdjr31TTquc9s6cvoPKPzEKvUcT757F0S9+2/f0Y7Bou53iD+8lkCxt7XS/JceE4Q/Sj6fI6PunHgRIkWW5kIv7mAiDUxLdAiD5GpkL9miRBHqQ4SvucmuvouC4OPAxDKeOrpTaRe6SnUx5sKplGfNAMhsVVMffY20ulHq8+2fKZSb2D1MeV8HRaZ5G27b3YZvfW3T8lO7pPXcrvpl8TYAMez+3r4PG8K7/Q8F54T7/aYn0s8V+BEif6Cy0H4Ia4XU+qB9ELgFCL0NagaF/cv7Y7vu0d29Vwyuz4LhR8EIf4J1CM9kXoq8nWTqBdgu039TPrDv/9Kdnrr759SYvXpdh/pB6S+l7GavbOLOQbptBfq7TGxuHVMBoLHHMZhLmMwJxb9COBSl4zrAicq+MssN+GjfEMIce4Zom9YXP1rUlrhQwxd/Rpq2fWrvPwCiKXHULf0WOoO8nacDdeBvD3xycupUDrrtQeND4MYYgvHZT+OpRcSpzNffcD203mOJfDiZfDsAlzi+VUBXuTAiZJyE37Iu/mY6lsX8m2ya0iYsjrutHrO79ijThULn+GdnxHxM6M5D2DTjMnboP2M15ZTofTm3z6hic9eT7tn57IYpX+VFbs6mELzX7yDsp+9VDDG7e81ya8RY8Zj4gGJy4wUeCHznMz8OuSoo87JzaUWftgjSZhrTZA0PlSEgEXOlJfwAzde5RtxeDWEPFuA3V8YqRhRkNNfq6NiCTs5xP0iPfTRJrrt3Sbi/Jt//7hon9vea6QqW8wyHoha8iAtdcAV0Xf1rR0fD/LAiRC51dHCi4gIhNO68M3unQMUntILX4Awcix4WIPJe8CIx4hbhGUjfmD8c9eKmMMmvUjmvXS7FrEZg2uj6mQOIngztxxwoobvydUXfGRnEr7+/wXqavMJELTAdWUtfIgjEJEAK2+EJCIz+RoLKQu7Ns6kW9/LUltT9rMXEGMWx7YEb/JGyHlqTFuNQYSvRc82AE7EhLi6i4YohR9HCvsfakzbjWUpfAgqKYLy1ALQQke5i/1MIHmD+Lu8APALcA0LuXWxf/oCjkq1NGjFBOsXR4SsMO22sBnlV2X1jfRGR1HgPjzeGXZ8/afW/DIrxLiOLDvh45wfM0eBlp0UnEwoh6ZLC54gi+KQNYvplxvOpGFPXsQLAvkziBfHQIi9i72w7AXEMeTWqegiQD8eM7AXrmnnZ5n/c3MGtg3CQBRlgpIRGCEjdIRsEI+QDcoGzQbpBkxgMUJGyAis0HP0I31Zv4hDyLip9ASEmjjK43LgM0ZTAjFVcHyHiO8/oSsXH1G/V1EUr3Hk1dE2QkDVhtvqbV7K4yjpkfJAdp3iPInhZjSl0KOgmxar4a9cxF8/RsG/FhWKz1GfpcJ6HtWFaBDXaBMkckti0/9AaN6fHWdWerUtiOepWLQnkugirz1vIf2r+CytFxS/Wys+9bky8YFFq4uOqrn8tA6Jcwkp5QDiRBFLakvk1xZaeoldvxjNHnBB1wt+KJQTcRsR8hcQX+yb/NHeK/766yN3A5NoEAIJwYLaL9IkITG9hlQFLBBZv6feF8NgNHtBk8PVoE7nnOn0PXdbsID4OLY7ffty3s78yQJFvyZIuBuklMdkui+XjglY6kjOfER9UuE4JLSRt6V9M327p89iNHuiSn7FqOZRyU7P15zm5Skmflj6C8aPSnSKzykilz4fjQ7tLttGfMDy10+10jM0sDXLg3A8RrCA+CLqizm7t4Sq7XeULBzU5/cWz/GGG4uo1/8nfrjWJj3JH7zTAIVAPZdBlBcf6Zuvz8f5IjVZJToVF59J1ZttPD+qF976SEVoVYMvfdxU+ALiM6k/CyNz56rOBGg3bj/18A1OAOT693Q3SkT56oHIJ6OHJIMxYv1KuW1TJeg/+jqAG/p92HDM4hMnyomOW0B8IlU4JtF2iupTG8PDZB+esv8R4X/bs2MbAEIgBoL9V0VrhJeDTIAnmJTIWr3+IPbwzXjT/9Yh9vDhZ8l6cUWF2MMqj+KrPIqv8gUUX+VR/N8rj+LPMUvl6Sn+XHJVnqbig+GD4YPhg+GD4YPhg+GD4YPhg+GD4YPhwwYQIK4RZIQgEgAAAABJRU5ErkJggg==","chat-dark":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAL4AAABQCAYAAACnOs9vAAAMUElEQVR4AezBgQAAAACAoP2pF6kCAAAAAAAAAAAAAACA2TcL4DaSLAzPMSZWmBMtMzPrmO+WAwueMCcKc6IsMzNpD0JHdpZXM/LEkR3GZWYmHfPdu/+VXrq6Xk3kndiKlJS66qv3uvv1U3f5757WKCl/qRt0uFM3MOnU9b/eqe+fLin4jMJnDUgAp0qVYpQiaZxFCPKAysSrIM1zAU6VKiUU/ukxWD55qcKoboAqJRN+okwnfIQnwLmnA6dKFab1CZafu6CCBa/AXDHnKlUqTPSVL/4qVeGfvsuJXtgV3/wQURwcDhJiY8DZMars0CB5c/MqIE38kRQd56epf24tJde+RzPX/5lSG/5LqY3/pQUbmP+INW2mH30FX+KkH1YwfbCCbhu5+hWqbX6S50DdH5q+PfHn+cs4cCoVEfj1YDNtv7wK6oAb4e/nghQJVeFHQL+9+fLywXS0dy8NbX6RZq//F81a/0+GfQH+um1IneO2WbQz0mZ8sYDbAKzpZ8xYtuKruDGr36JDHr859G0PcCoNEXxA0curYAFwiqNzV4Uf5bQngfZ89DIa2vQKTV7zJ5qy9s8CWMMWbbBTTV0QX8BYgNiCBWILPtrVGEH6VU6N5Bja/Aod8Nj1+soTr7CrTECtL6+Cw6vCL84On/ZfrK+lE/xf0ahV79CYVe+B92ns6vdxwr7HSNu7NFbqdh+Q9nfFt/pXsZVcDPIA8aVPkM81/SavIL6J5bkejzkb4f++/w3AKTdEdDrIU0iR9jRIAldg/4YWNkpyNxX+9SAw7Dzh93/1C/UX0veCR+mCpmfJbXqRBje/BMS2BMc3sf9ykTgrp8ovVsYD5JKYFufBc70Qc/5+8Bh9YfmFctcv+9WmlsJLABLAaYE4SEUQ/64n/BLMP+ppn/h8/fl0UsMiOmNlM52T20D9c5toQG4zw75Vh79yk7Tb/dJuxym4XefV+WWsigNhuaz4czHnM3LNWMNi+gLWwv+eCDjlQE56XV41go9GnMeqJ8XhVeG3ifAHJvfLXE3faqynHzZ69NPGFfTTlY0AthEW/s8A/ALG13WJEyt57DjT/jM1tggyF8krdYPUf4KcPPdvrain/TJX8amfLMdJr4UqZXMrX1PGJIeIvk2EUxV+38y89DHBXXRKsJS+CeF8Z8WD4CH6buNDbAv+ioeZUF9bG84lfUJorNQFFSd92439nnwO5o41LKGjsZY9M6kbgLOzIaJ0G4leE2vDL7dV4ceDmfF9Gy7JH95wMx3XkKaTgkV0MsRzarBMWGrgOjaHIqxtiV1HPlhNg2pX6LFiNdaclvDceQ3Ea9k3e0k+HqRiwNlZyFVGX2/iFSacuND6zahzgl1G+D2zU9J7ZVN0UPYaOiJ7Gx3dcDcd23AvuE+sgLqxWbGCHXsM0OOAtEuMjg+s3GIZnUe3HxfovHfTkVgDr2Wv7ALq7U1NAWcnEfbHcyvkxExIf17FcL1O+qM+fRaonPoplwbxCD+46ethKoREmwi/ezAq3s2fSP382bSvfykEcy0dkr2RDsvebIMT9BarXvAPtevGAhMrY1W/Ge9zm84heRskRvWpeJWb42/kNWAtl1C/7Gzq5idx6idjwCk1RBTXp30Zrwp5EPU3hPSnfAoskPwUIW88dL7RS6pNhN8pO9zt4o+jXv402sObT/tAMPv7V9AB/lWwV8FeXbDZgkUdwIovVjDxjB2H8VaMJgtkjPkM8aVf2pBb+iSfxNjjr+A10J7+fOqNNXX1x1JHb0QSOKVGTjC7JMsofLliwUYrQbFTPqpY9XwqRvgd/GFBZ380dcep39ubQXFvLu3lLRQuor0BW0HaFgKr7gPPIDGC9COf1O28dkxYPKPjrDn4YqWPx+zppbCGedQHa+nuJ6lzdjR18IYFwCk1cmWwy+FlFr5+BXoDOB0kxN7fyh/ISNpSVl4muZ3YzRUj/BpvSL6DP5y64GTs6U2C+KdBNLOorzeb+oG4N4f6gb4Mtynbf8M99Ju3N9OUp35n2gU93h6rkHbVNwC5h2/9FZ2Yuzp8rJVX+sEs6oU19MBaunhjidcW84fkgVNq5A+rrxplEb4WXJG7dlz6Sc09FnLa16mYlp5orsTZxS37l9tYxj28xh9MMW8odfJGUldvHHXPTMQGmAymUM/MVOoF2AoQlbF0XO5Ssss1L2W4HWOmmbGM9hntQ6ymjf3kU8tM3jf//gntH8zjdsHEm88yYO7dvSSvhdcE0Q8lXmPsUTcOnFKixVYhwn9ViTiMmBZokS+RqYhPs4R+QpRf+J6baO+7LAy+DkAoo6izN4a6ZMZTN28CmEjdMgyExFYx4alFpMu3Vl9lxUygrsAaI/VCW3cgvm3p6NxCeuNvH5Nd3C33SD+PS2JugPPZYz18njeeT3peC6+JT3uszyVeK3BKif4DV4LwI7xeTKlxNxTfKK2aV6y8wvfd09t7Lsmpz0LhL4IQ/2jqlBlDnRWFtrHUBbDdq2EK/eHffyW7vPH3jymx+jJ7jBkHTHsXsZojc/M4B+lyBNrtObG4dU4GgscaRmItw7GmIbw24FK7rOsCp0SIGCpO+OkIYw+PMDYqrn6alFf4EEN7v5bk1Kcar7ABYpnh1CEzgjqCgh1pw22gYM/fchuFlStffpBjGMkhNiyvxHEu3ki6XPHSA3ac9mU+AjYvg+8uwCVeXw3gTQ6cUlKBwk9EGKs3bn3EX5NdISH1Ytcdt+xXnRoWPsMnP2PEzwxjH8BmGPFt0H/5y8sprLz+t49ozFP30aG5GSxGM77Gyt0vGE+znltCuU+ep7Cy+J1m8zRiZD6SD5i8zBADb2Rek6xvZ1118mV8hx/hShFOlNeaRd7c6ByuUEHCD9x4jS/i8GqJfViA098wRCHtisterqdiBSc5xP0cPfTBJlr0djP79PrfP6RiZdE7TVRji9nMh0UtPpMxbSJ2tnzaWyc+vsgDp5SEvB2JlVn4TgmEnwB5il4qRPgChJFnwcMK4ntAxANR2cJSSBwY9fQ9IuboRW+Smc8v1iKWObg2qs1agwhe1pYHTqmRL4R2OX03E34thZe8bPrAIl/Rwoc4AiMSYPkiJCMy8WstVB0c3DSFfvVOjna05D55Fjmmcm5L8OIXhCzUSl+tYISvRc82AE6pCXt1txsJPx71P9RI3/0VKXwIKmkE5ekNoISNejv7O4HxBRPv8gbAE+BuFnLLYv/4WVyV6qjPitHWE8cIWSH9trAZFVdjjS3pGx1FyEkX302En1b9dRHynl5xwsc9PyZXAZKTFFxIqEem3TY8AbQXTlozj3644QoauOVG3hDwLyfeHL0h9nb2xhIr42Sj8byKbgKM4zkDvXFhscY4+D83Z2CjIAyFYTbgRugIjnITaEdgA9ng3IARGMAQRnAERmCFK+a/cL58XqppSjmSL6AVKPrxeJaWKgfQHj7+A/HxhN61+Ir6LUVRvWciL0TbQQLSOld+nz8H6CpE+w9Idk5x7gy+C1S5eHIXtEnd7z2j+CnuUXQliQ9R30ilZRPVQTSJq3xbrx9TjutK/TM35Q/b+VN6eE0MpzlHtLdIdDudEkk/CZdRfMdl8XUuT3wRolWDUVVzSi8kMUh41LKgE+Xp3KZZ9r8FSs9cfROotkA5sJ3O70tvmxElfwbxoWx+Ndq/Kb5LLz638PQgEAjmqRzSJJL4aNKlo4gQmffJZYPvA9VWrIPDsSXEvXhH9StAk88o/vhG+naOqreAFqA2i/hLyhNkukVKZ/CacyR/KBv4pKrtVWbBrmvKiOUYlmMJVFtCXX7hruYBZV+frznHyJNBfB9/BeNHJUaI38CVpdF35LRek1x8lr98ipGegRtbOE0r8Y8RzCI+bB/G7HbiBuU+UvyPiOPvEonPhIh62Z/4/lKK9CC/f3UYIAjUSo5qE/EhfYuo8yGqk5rQ5+e84kPvzXo4TcULH+rIndDKQz/6mEb4DOIzbWRkdhG9Mwmn/aceerj/E0C5/m1pjeIoXzYS+VM/ZKd0YdTy5VduWxWJ6q+69qILNAk75zmdNF770nZziG+GKi6ibRTV53rwU5C9v8v+JMJ/t2fHNgCEQAwE+6+K1ggvB5kATzApkbV6/UHs4Zvxpv+tQ+zhw8+S9eKKCrGHVR7FV3kUX+ULKL7Ko/i/Vx7Fn2OWytNT/LnkqjxNxQfDB8MHwwfDB8MHwwfDB8MHwwfDB8MHw4cNcwqNHI2DZIYAAAAASUVORK5CYII=","chat-favicon":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAABC1BMVEUAAAAAn1gAmVQAmlUAmVUAmVQAmVQAmlQAmVUAl1gAl1UAmlQAmlUAm1QAn1AAmVQEoVcGqFkKsVsNt14Nul4OvF8MtV0HqloAl1QBm1UHqlkMuF4Jr1sCnVYIrFoGqFgFplgLs1wAmlUKsVwJr1oQvWAOu2AQv2APvV8OvF8Qv2AOvV8OvV8Ou2AQu2AsxXPD7tfw+/X///+06s0dwWl32aVo1ZvS8+Hh9+sPvF+l5sOG3a8Ou2AOvF+H3q8OvF9KzYc7yX07yH2V4rmG3q8PvF+z6s0dwGksxHOk5sMOvV/S8uFZ0ZEOvWAOvGAOvWANvWAPvF8PvGAOvV8OvGAPvWAPvGAQvGAPvWCa4m7MAAAAWXRSTlMAIHCf3+//z68gYL9gQBCP//////////9A////////////r8/fYHAg3+8Qn4+AQP////////////+v//+wz//f///////P/////9///5+QcGC/v++g369Qr4u0F4IAAAHfSURBVHgB7M7RGoFAFEXhI2OPoEgnEhEA7/9+UkIUM+PWf7/Xt+nvXcNqihYqtWTbsumzThdfyB7V6wsoEHUJx4Ui16EKtoQyYVfsBfBLwRHQIh0qc6HJpZIOcoOhN/K5lh944wFyE3omkAqnPiuIZnOkxOuBMGZlWaJHDxJY+KwhWgJdurOBmDXFQIMKVpiwtiC0qLAK2EDSpMKajWzoZsuGdpTZH9jQ8URXZzZ0aXcuDhwGgiCKVhKVgUkyipbXzMx2/omYaVqwHvm67zb4m8zhIM0XmLoDSHkAGb7AAAoUiiXLdor0cT2n9EapgLx8b9kHVpGC+24ffLhUpfBJlWOfvFP4sk++qfrBL1X2haO2yvaZRVUFBlWWffFR5U21ZF9RZYBCyb5596ou6da8xz0KoFC3I71RgEHBsyM0KBjIUGraod4ptfDJ539odyj9IEU/z7KDfNMvjwIDdHu2T6nKAAXAYPAXyhRW8HP2AeQZotooDY5vP5zGsMNgIwAmX5DGwZixjXBkGoypn8bJhDFNcTFmLGPczBhDC3dmi9rmJh6N9ecXkhlqWKTgk15q5E0EST9Zz5sI8ffb1XpSQDhxewNdfLQ1oU3k9Ym8PpHXZ4i8tonI68tnFvr5f3so5f6B/CUYbwAAAABJRU5ErkJggg=="};
  const gyeMenuIcons = {"courses":[{"d":"M9.42 2.728a6.02 6.02 0 0 1 5.156 0l6.692 3.137c1.095.514 1.58 1.627 1.58 2.633 0 1.007-.485 2.12-1.58 2.634l-6.692 3.136a6.02 6.02 0 0 1-5.156 0l-6.69-3.137c-1.096-.513-1.582-1.626-1.582-2.633 0-1.006.486-2.119 1.581-2.633L9.42 2.728Zm4.435 1.54a4.32 4.32 0 0 0-3.713 0L3.451 7.405c-.36.168-.603.578-.603 1.093 0 .516.243.925.603 1.094l6.691 3.137a4.32 4.32 0 0 0 3.713 0l6.691-3.137c.36-.169.602-.578.602-1.094 0-.515-.242-.925-.602-1.093l-6.691-3.137Z","rule":"evenodd"},{"d":"M1.998 7.648c.47 0 .85.381.85.85v5.5a.85.85 0 1 1-1.7 0v-5.5c0-.469.381-.85.85-.85ZM4.998 10.648c.47 0 .85.381.85.85v5.126c0 .73.363 1.372.948 1.696.714.396 1.63.86 2.577 1.223.96.368 1.882.605 2.625.605.744 0 1.667-.237 2.626-.605a21.032 21.032 0 0 0 2.577-1.223c.585-.324.947-.966.947-1.696v-5.126a.85.85 0 0 1 1.7 0v5.126c0 1.286-.645 2.53-1.823 3.184-.754.417-1.746.92-2.792 1.322-1.032.396-2.183.718-3.235.718s-2.203-.322-3.234-.718a22.72 22.72 0 0 1-2.792-1.322c-1.179-.653-1.824-1.898-1.824-3.184v-5.126c0-.469.381-.85.85-.85Z","rule":"evenodd"}],"videos":[{"d":"M9.444 3.148h.11c1.596 0 2.87 0 3.88.12 1.041.123 1.912.382 2.641.981.246.202.471.427.672.673.6.73.86 1.6.982 2.64.12 1.01.12 2.284.12 3.882v1.11c0 1.596 0 2.87-.12 3.88-.123 1.041-.383 1.912-.982 2.641-.201.246-.426.471-.672.672-.73.6-1.6.86-2.64.982-1.01.12-2.285.12-3.882.12h-.11c-1.597 0-2.87 0-3.881-.12-1.04-.123-1.91-.383-2.64-.982a4.846 4.846 0 0 1-.673-.672c-.599-.73-.858-1.6-.981-2.64-.12-1.01-.12-2.284-.12-3.882v-1.11c0-1.597 0-2.87.12-3.881.123-1.04.382-1.91.981-2.64a4.85 4.85 0 0 1 .673-.673c.73-.599 1.6-.858 2.64-.981 1.01-.12 2.284-.12 3.882-.12ZM5.762 4.956c-.88.104-1.385.298-1.762.607-.16.131-.306.278-.437.437-.309.377-.503.882-.607 1.762-.106.898-.108 2.072-.108 3.736v1c0 1.665.002 2.839.108 3.737.104.88.298 1.385.607 1.762.131.16.278.305.437.436.377.31.882.504 1.762.608.898.106 2.072.107 3.736.107 1.665 0 2.839-.001 3.737-.107.88-.104 1.385-.299 1.762-.608.16-.13.306-.277.436-.436.31-.377.504-.882.608-1.762.106-.898.107-2.072.107-3.737v-1c0-1.664-.001-2.838-.107-3.736-.104-.88-.299-1.385-.608-1.762a3.15 3.15 0 0 0-.436-.437c-.377-.309-.882-.503-1.762-.607-.898-.106-2.072-.108-3.737-.108-1.664 0-2.838.002-3.736.108Z","rule":"evenodd"},{"d":"M20.2 8.938c-.502.163-1.165.492-2.163.992l-.189.094v3.95l.189.093c.998.5 1.661.828 2.162.992.488.16.604.088.64.066.038-.023.154-.095.23-.603.077-.522.08-1.261.08-2.378v-.292c0-1.116-.003-1.856-.08-2.377-.076-.508-.192-.58-.229-.602-.036-.023-.153-.095-.64.065Zm-.53-1.616c.662-.217 1.39-.313 2.064.104.675.418.914 1.11 1.016 1.8.099.66.099 1.529.098 2.558v.429c0 1.03 0 1.897-.098 2.559-.102.688-.341 1.381-1.016 1.798-.675.418-1.402.322-2.064.105-.635-.208-1.412-.596-2.332-1.057l-1.19-.594v-6.05l1.129-.565.06-.03c.922-.461 1.698-.85 2.334-1.057Z","rule":"evenodd"}],"toolbox":[{"d":"M7.313 4.457A2.017 2.017 0 1 0 4.46 7.31l12.233 12.234a2.017 2.017 0 0 0 2.852-2.852L7.313 4.457ZM3.235 3.232a3.75 3.75 0 0 1 5.303 0l12.234 12.233a3.75 3.75 0 1 1-5.304 5.303L3.235 8.535a3.75 3.75 0 0 1 0-5.303Z","rule":"evenodd"},{"d":"M5.39 10.613a.867.867 0 0 1 0-1.226l4-4a.867.867 0 1 1 1.226 1.226l-4 4a.867.867 0 0 1-1.225 0Z","rule":"evenodd"},{"d":"M16.103 2.307a.483.483 0 0 1 .9 0l.43 1.095c.05.126.148.225.273.274l1.09.432a.486.486 0 0 1 0 .903l-1.09.432a.485.485 0 0 0-.273.273l-.43 1.095a.483.483 0 0 1-.9 0l-.43-1.095a.484.484 0 0 0-.272-.273l-1.092-.432a.486.486 0 0 1 0-.903l1.092-.432a.484.484 0 0 0 .272-.274l.43-1.095ZM19.97 9.13c.162-.41.739-.41.9 0l.157.399c.049.125.148.224.272.273l.398.158a.486.486 0 0 1 0 .902l-.398.158a.484.484 0 0 0-.272.273l-.157.4a.483.483 0 0 1-.9 0l-.156-.4a.484.484 0 0 0-.273-.273l-.398-.158a.486.486 0 0 1 0-.902l.398-.158a.484.484 0 0 0 .273-.273l.157-.4ZM5.137 15.307c.16-.41.738-.41.899 0l.157.4c.05.125.148.224.272.273l.398.157a.486.486 0 0 1 0 .903l-.398.158a.484.484 0 0 0-.272.273l-.157.4a.483.483 0 0 1-.9 0l-.156-.4a.484.484 0 0 0-.273-.273l-.398-.158a.486.486 0 0 1 0-.903l.398-.157a.484.484 0 0 0 .273-.274l.157-.399Z","rule":"nonzero"}],"chart":[{"d":"M7.484 1.519A27.21 27.21 0 0 1 12 1.16c1.833 0 3.35.162 4.517.359l.144.024c1.002.167 1.874.313 2.552 1.149.68.836.64 1.78.595 2.874l-.007.174c-.091 2.297-.394 5.022-1.476 7.195-.547 1.1-1.308 2.086-2.365 2.795-1.062.712-2.373 1.11-3.96 1.11-1.586 0-2.897-.398-3.96-1.11-1.057-.71-1.817-1.695-2.364-2.795C4.594 10.762 4.29 8.037 4.2 5.74l-.007-.174c-.046-1.093-.085-2.038.594-2.874.679-.836 1.551-.982 2.553-1.15l.144-.023ZM12 2.84c-1.734 0-3.156.153-4.237.335-1.215.205-1.43.279-1.671.575-.237.292-.268.558-.213 1.923.09 2.257.387 4.678 1.3 6.514.45.904 1.037 1.638 1.797 2.147.754.506 1.731.826 3.024.826 1.294 0 2.27-.32 3.025-.826.76-.51 1.346-1.243 1.796-2.147.914-1.836 1.211-4.257 1.301-6.514.054-1.365.023-1.631-.213-1.923-.24-.296-.456-.37-1.671-.575A25.534 25.534 0 0 0 12 2.84Z","rule":"evenodd"},{"d":"m19.683 6.113-.948-.316.53-1.594.95.316.04.014c.46.153.87.29 1.197.442.356.166.69.383.946.738.257.356.357.741.401 1.131.041.358.041.79.041 1.276v.151c0 .4 0 .759-.03 1.06-.033.33-.106.656-.293.973-.187.318-.437.54-.709.73-.248.172-.562.346-.911.54l-2.989 1.66-.816-1.468 2.957-1.643c.39-.217.63-.35.802-.47.156-.108.198-.166.218-.2.02-.035.05-.1.07-.29.02-.207.021-.481.021-.928v-.073c0-.54-.001-.876-.03-1.127-.026-.23-.067-.302-.094-.34-.027-.037-.083-.099-.292-.197-.23-.106-.547-.214-1.06-.385ZM3.786 4.52l.948-.317.532 1.594-.949.316c-.513.171-.831.279-1.06.385-.21.098-.265.16-.292.197-.027.038-.069.11-.095.34-.029.251-.03.586-.03 1.127v.073c0 .447.001.721.022.929.019.19.049.254.07.288.02.035.062.093.218.201.171.12.41.253.801.47l2.957 1.643-.816 1.468-2.989-1.66a11.32 11.32 0 0 1-.911-.54c-.272-.19-.522-.412-.709-.73-.186-.317-.26-.644-.293-.973-.03-.301-.03-.66-.03-1.06V8.12c0-.485 0-.918.04-1.276.045-.39.146-.775.402-1.13.256-.356.59-.573.946-.739.327-.152.737-.289 1.197-.442l.04-.014ZM12 16.16a.84.84 0 0 1 .84.84v2a.84.84 0 0 1-1.68 0v-2a.84.84 0 0 1 .84-.84Z","rule":"evenodd"},{"d":"M8.016 20.14a1.84 1.84 0 0 1 1.804-1.48h4.36a1.84 1.84 0 0 1 1.805 1.48l.339 1.695a.84.84 0 0 1-.824 1.005h-7a.84.84 0 0 1-.824-1.005l.34-1.696Zm1.804.2a.16.16 0 0 0-.157.129l-.138.691h4.95l-.138-.691a.16.16 0 0 0-.157-.129H9.82Z","rule":"evenodd"},{"d":"M5.16 22a.84.84 0 0 1 .84-.84h12a.84.84 0 1 1 0 1.68H6a.84.84 0 0 1-.84-.84Z","rule":"evenodd"}],"library":[{"d":"M9.94 1.148h4.122c1.362 0 2.47 0 3.344.118.91.122 1.693.386 2.317 1.01.623.624.887 1.406 1.01 2.317.117.874.117 1.982.117 3.344v8.123c0 1.362 0 2.47-.117 3.344-.123.91-.387 1.693-1.01 2.317-.624.623-1.406.887-2.317 1.01-.874.117-1.982.117-3.344.117H9.939c-1.362 0-2.47 0-3.344-.117-.91-.123-1.693-.387-2.317-1.01-.624-.624-.888-1.406-1.01-2.317-.118-.874-.118-1.982-.118-3.344V7.937c0-1.362 0-2.47.118-3.344.122-.91.386-1.693 1.01-2.317.624-.624 1.406-.888 2.317-1.01.874-.118 1.982-.118 3.344-.118ZM6.15 3.092c-.307.098-.51.226-.67.386-.255.255-.43.62-.527 1.342-.1.747-.103 1.74-.103 3.178v7.74a3.849 3.849 0 0 1 1.052-.458c.08-.022.163-.04.248-.055V3.092Zm1.7-.22v12.276h11.3v-7.15c0-1.438-.001-2.431-.102-3.178-.097-.723-.272-1.087-.527-1.342-.255-.255-.62-.43-1.342-.527-.747-.1-1.74-.103-3.179-.103h-4c-.862 0-1.564.001-2.15.023Zm11.3 13.976h-5.3v1.805c0 .076.002.242-.03.39a1.03 1.03 0 0 1-.168.39.977.977 0 0 1-.405.329c-.3.13-.576.083-.714.05a3.582 3.582 0 0 1-.396-.124L11 19.285l-1.137.403a1.122 1.122 0 0 1-1.11.074.977.977 0 0 1-.573-.718c-.031-.15-.03-.315-.03-.391v-1.805h-.252c-.985 0-1.31.008-1.556.074a2.15 2.15 0 0 0-1.464 1.34c.015.344.038.645.075.915.097.723.272 1.087.527 1.342.255.255.62.43 1.342.527.747.1 1.74.102 3.178.102h4c1.439 0 2.432-.001 3.179-.102.723-.097 1.087-.272 1.342-.527.255-.255.43-.62.527-1.342.08-.59.097-1.334.101-2.329Zm-9.3 0v1.04l.688-.243.012-.004c.057-.022.243-.091.45-.091a1.323 1.323 0 0 1 .463.095l.687.244v-1.04h-2.3Zm2.3 1.897v-.003.003Zm-2.298-.003a.07.07 0 0 1 0 .003v-.003Z","rule":"evenodd"}],"chats":[{"d":"M10.454 1.148h3.089c1.599 0 2.86 0 3.869.096 1.03.098 1.886.302 2.643.766a5.85 5.85 0 0 1 1.931 1.932c.464.757.668 1.612.767 2.643.096 1.009.095 2.27.095 3.87v1.075c0 1.138 0 2.036-.05 2.762-.05.74-.154 1.365-.395 1.945a5.85 5.85 0 0 1-3.166 3.166c-.824.342-1.758.415-3.013.437-.441.007-.714.013-.92.036-.191.02-.253.05-.281.067-.031.018-.086.057-.194.204a10.5 10.5 0 0 0-.47.756l-.542.916c-.813 1.372-2.824 1.372-3.637 0l-.542-.916a10.5 10.5 0 0 0-.47-.756c-.108-.147-.163-.186-.194-.204-.029-.017-.09-.046-.28-.067a11.135 11.135 0 0 0-.92-.036c-1.256-.022-2.19-.095-3.014-.437a5.85 5.85 0 0 1-3.166-3.166c-.24-.58-.345-1.204-.396-1.945-.05-.726-.05-1.624-.05-2.762v-1.076c0-1.599 0-2.86.096-3.869.098-1.03.302-1.886.766-2.643A5.85 5.85 0 0 1 3.942 2.01c.757-.463 1.612-.668 2.643-.766 1.009-.096 2.27-.096 3.87-.096ZM6.746 2.937c-.906.086-1.47.25-1.916.523a4.15 4.15 0 0 0-1.37 1.37c-.273.445-.437 1.01-.523 1.916-.088.92-.089 2.1-.089 3.752v1c0 1.177 0 2.017.046 2.678.045.654.13 1.072.27 1.41a4.15 4.15 0 0 0 2.246 2.246c.497.206 1.137.286 2.393.308h.035c.395.007.748.014 1.042.046.32.035.64.108.949.288.306.178.525.415.712.672.172.235.347.532.542.861l.56.946a.42.42 0 0 0 .71 0l.56-.946c.195-.33.371-.626.543-.861.187-.257.406-.494.712-.672.31-.18.63-.253.948-.288.295-.032.648-.039 1.043-.045l.035-.001c1.256-.022 1.896-.102 2.393-.308a4.15 4.15 0 0 0 2.245-2.245c.14-.339.226-.757.27-1.41.046-.662.046-1.502.046-2.679v-1c0-1.653 0-2.833-.088-3.752-.086-.906-.25-1.47-.523-1.916a4.15 4.15 0 0 0-1.37-1.37c-.445-.273-1.01-.437-1.916-.523-.92-.088-2.1-.089-3.753-.089h-3c-1.653 0-2.833.001-3.752.089Z","rule":"evenodd"},{"d":"M11.998 6.148c.47 0 .85.381.85.85v8a.85.85 0 1 1-1.7 0v-8c0-.469.381-.85.85-.85ZM7.998 8.148c.47 0 .85.381.85.85v4a.85.85 0 1 1-1.7 0v-4c0-.469.381-.85.85-.85ZM15.998 8.148c.47 0 .85.381.85.85v4a.85.85 0 1 1-1.7 0v-4c0-.469.381-.85.85-.85Z","rule":"evenodd"}]};
  const trackerData = (function createThreadTrackerData() {
  const endpoint = 'https://app.forum.app.guardyoureyes.com/graphql';
  const validSlug = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,180}$/i.test(value);
  const key = (categorySlug, slug) => validSlug(categorySlug) && validSlug(slug) ? categorySlug + '/' + slug : '';
  const url = (categorySlug, slug) => key(categorySlug, slug)
    ? 'https://app.guardyoureyes.com/forum/threads/' + key(categorySlug, slug) : '';
  const empty = () => ({ threads: {}, notifications: true, checkedAt: 0 });
  const normalize = value => ({
    threads: value?.threads && typeof value.threads === 'object' ? value.threads : {},
    notifications: value?.notifications !== false,
    checkedAt: Number(value?.checkedAt) || 0
  });
  async function account(request) {
    const result = await request('query GcvTrackerAccount { currentUser { id } }', {});
    if (!result?.data?.currentUser?.id || result.errors?.length) throw new Error('Sign in to track threads.');
    return String(result.data.currentUser.id);
  }
  async function thread(request, categorySlug, slug) {
    if (!key(categorySlug, slug)) throw new Error('Invalid thread.');
    const result = await request(
      'query GcvTrackerThread($categorySlug: String!, $slug: String!) { thread(categorySlug: $categorySlug, slug: $slug) { id title replyCount lastPostAt } }',
      { categorySlug, slug });
    const item = result?.data?.thread;
    if (!item || result.errors?.length || item.id == null) throw new Error('This thread could not be loaded.');
    return { id: String(item.id), categorySlug, slug, title: String(item.title || slug).slice(0, 250),
      replyCount: Number(item.replyCount) || 0, lastPostAt: String(item.lastPostAt || '') };
  }
  function add(state, snapshot) {
    const id = key(snapshot.categorySlug, snapshot.slug);
    if (!id) return;
    if (!state.threads[id]) state.threads[id] = { ...snapshot, unread: false };
  }
  function update(state, snapshot) {
    const id = key(snapshot.categorySlug, snapshot.slug);
    const previous = state.threads[id];
    if (!previous || previous.id !== snapshot.id) return false;
    const previousTime = Date.parse(previous.lastPostAt);
    const nextTime = Date.parse(snapshot.lastPostAt);
    const later = Number.isFinite(previousTime) && nextTime > previousTime;
    const increased = snapshot.replyCount > previous.replyCount;
    const changed = !!(later || increased);
    // A deleted post or a stale response must not move the baseline backwards.
    const lastPostAt = Number.isFinite(previousTime) && (!Number.isFinite(nextTime) || nextTime < previousTime)
      ? previous.lastPostAt : snapshot.lastPostAt || previous.lastPostAt;
    state.threads[id] = { ...previous, ...snapshot, lastPostAt,
      replyCount: Math.max(previous.replyCount || 0, snapshot.replyCount || 0), unread: previous.unread || changed };
    return changed;
  }
  async function check(state, request, onSnapshot) {
    const entries = Object.values(state.threads).filter(item => item && key(item.categorySlug, item.slug));
    // Limit simultaneous requests even for a long watch list.
    for (let i = 0; i < entries.length; i += 4) {
      await Promise.all(entries.slice(i, i + 4).map(async item => {
        try { await onSnapshot(await thread(request, item.categorySlug, item.slug)); }
        catch (_) { /* Keep the last known activity when a request fails. */ }
      }));
    }
  }
  return { endpoint, validSlug, key, url, empty, normalize, account, thread, add, update, check };
})();
  const createThreadTracker = (function createThreadTracker({ data, api, isUserscript, navigate, getAccountId }) {
  const interval = 5 * 60 * 1000;
  const storagePrefix = 'gcvTrackedThreads:';
  let token = '', accountId = '', state = data.empty(), context = null, generation = 0;
  let panel = null, panelSignature = '', headerButton = null, navLink = null, nativeList = null, nativeHeader = null;
  let valueListener = null, lastReadRoute = '', checking = false, retryTimer = 0;
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const owned = node => { node.setAttribute('data-gcv-tracker-ui', ''); return node; };
  const action = (label, callback) => {
    const node = make('button', label);
    node.type = 'button';
    node.addEventListener('click', callback);
    return node;
  };
  function notice(message) {
    const node = owned(make('div', message, 'gcv-tracker-notice'));
    node.setAttribute('role', 'status');
    document.body.append(node);
    setTimeout(() => node.remove(), 5000);
  }
  function currentThread() {
    const match = location.pathname.match(/^\/forum\/threads\/([^/]+)\/([^/]+)\/?$/);
    if (!match || !data.key(match[1], match[2])) return null;
    return { categorySlug: match[1], slug: match[2], key: data.key(match[1], match[2]) };
  }
  function send(actionName, fields = {}) {
    const message = { type: 'gcv-thread-tracker', action: actionName, token, ...fields };
    if (globalThis.browser?.runtime?.sendMessage) return api.runtime.sendMessage(message);
    return new Promise((resolve, reject) => api.runtime.sendMessage(message, result => {
      if (api.runtime.lastError) reject(new Error('Thread tracking is unavailable.'));
      else resolve(result);
    }));
  }
  function request(query, variables) {
    const body = JSON.stringify({ query, variables });
    const headers = { 'Content-Type': 'application/json', authorization: 'Bearer ' + token };
    if (typeof GM_xmlhttpRequest === 'function') return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'POST', url: data.endpoint, headers, data: body, timeout: 15000, anonymous: true,
        onload: response => {
          try {
            if (response.status < 200 || response.status >= 300) throw new Error();
            resolve(JSON.parse(response.responseText));
          } catch (_) { reject(new Error('Forum request failed.')); }
        },
        onerror: () => reject(new Error('Forum request failed.')),
        ontimeout: () => reject(new Error('Forum request timed out.'))
      });
    });
    return fetch(data.endpoint, { method: 'POST', headers, body, credentials: 'omit', redirect: 'error' })
      .then(response => { if (!response.ok) throw new Error('Forum request failed.'); return response.json(); });
  }
  const storeKey = () => storagePrefix + accountId;
  function readStore() {
    try { return data.normalize(GM_getValue(storeKey(), null)); }
    catch (_) { return data.empty(); }
  }
  function writeStore(value) { GM_setValue(storeKey(), value); }
  function accept(value) {
    state = data.normalize(value);
    panelSignature = '';
    render();
  }
  async function withLock(task) {
    const name = 'gcv-thread-check:' + accountId;
    if (navigator.locks?.request) return navigator.locks.request(name, task);
    const lease = name + ':lease';
    const owner = String(Math.random()) + ':' + Date.now();
    try {
      const existing = JSON.parse(localStorage.getItem(lease) || 'null');
      if (existing && existing.until > Date.now()) return;
      localStorage.setItem(lease, JSON.stringify({ owner, until: Date.now() + 60000 }));
      if (JSON.parse(localStorage.getItem(lease) || '{}').owner !== owner) return;
    } catch (_) { return task(); }
    try { return await task(); }
    finally {
      try {
        if (JSON.parse(localStorage.getItem(lease) || '{}').owner === owner) localStorage.removeItem(lease);
      } catch (_) { /* Storage can be unavailable. */ }
    }
  }
  function notify(item) {
    const open = () => {
      const href = data.url(item.categorySlug, item.slug);
      if (typeof GM_openInTab === 'function') GM_openInTab(href, { active: true });
      else window.open(href, '_blank', 'noopener');
    };
    try {
      if (typeof GM_notification === 'function') {
        GM_notification({ title: 'Tracked thread updated', text: 'A tracked GYE thread has new posts.', onclick: open });
      } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const notification = new Notification('Tracked thread updated', { body: 'A tracked GYE thread has new posts.' });
        notification.onclick = () => { open(); notification.close(); };
      }
    } catch (_) { /* In-app unread state remains available. */ }
  }
  function requestPermission() {
    if (!isUserscript || typeof GM_notification === 'function' || typeof Notification === 'undefined') return;
    if (Notification.permission === 'default') {
      Promise.resolve(Notification.requestPermission()).then(permission => {
        if (permission !== 'granted') notice('Browser notifications are blocked. Tracked activity will still appear in Unread.');
      }).catch(() => {});
    } else if (Notification.permission === 'denied') {
      notice('Browser notifications are blocked. Tracked activity will still appear in Unread.');
    }
  }
  async function check(force = false) {
    if (!token || !accountId || checking) return;
    if (!isUserscript) {
      if (force) {
        checking = true;
        try {
          const result = await send('check');
          if (result.ok) accept(result.state);
          else notice(result.error || 'Could not check tracked threads.');
        } catch (_) { notice('Could not check tracked threads.'); }
        finally { checking = false; }
      }
      return;
    }
    checking = true;
    const version = generation;
    try {
      await withLock(async () => {
        if (version !== generation) return;
        const before = readStore();
        if (!force && Date.now() - before.checkedAt < interval) return;
        const snapshots = [];
        await data.check(before, request, snapshot => { snapshots.push(snapshot); });
        if (version !== generation) return;
        const latest = readStore();
        const changes = snapshots.filter(snapshot => data.update(latest, snapshot));
        latest.checkedAt = Date.now();
        writeStore(latest);
        accept(latest);
        if (latest.notifications) for (const item of changes) notify(item);
      });
    } finally { checking = false; }
  }
  async function change(actionName, fields) {
    if (!token || !accountId) return false;
    const version = generation;
    try {
      if (!isUserscript) {
        const result = await send(actionName, fields);
        if (version !== generation) return false;
        if (!result.ok) throw new Error(result.error || 'Could not update tracking.');
        accept(result.state);
        return true;
      }
      let snapshot;
      if (actionName === 'track') snapshot = await data.thread(request, fields.categorySlug, fields.slug);
      if (version !== generation) return false;
      await withLock(async () => {
        if (version !== generation) return;
        const latest = readStore();
        const key = data.key(fields.categorySlug, fields.slug);
        if (actionName === 'track') data.add(latest, snapshot);
        else if (actionName === 'untrack' && key) delete latest.threads[key];
        else if (actionName === 'read' && key && latest.threads[key]) latest.threads[key].unread = false;
        else if (actionName === 'notifications') latest.notifications = fields.enabled;
        else return;
        writeStore(latest);
        accept(latest);
      });
      return true;
    } catch (error) {
      if (version === generation) notice(error.message || 'Could not update tracking.');
      return false;
    }
  }
  function disconnectListener() {
    if (valueListener != null && typeof GM_removeValueChangeListener === 'function') GM_removeValueChangeListener(valueListener);
    valueListener = null;
  }
  async function connect(nextToken) {
    clearTimeout(retryTimer);
    const previous = token;
    token = nextToken;
    const version = ++generation;
    accountId = '';
    state = data.empty();
    lastReadRoute = '';
    disconnectListener();
    clearUi();
    render();
    if (!isUserscript && previous && !nextToken) send('logout', { token: previous }).catch(() => {});
    if (!nextToken) return;
    try {
      const result = isUserscript
        ? { ok: true, id: await getAccountId(nextToken).catch(() => data.account(request)) }
        : await send('session');
      if (version !== generation) return;
      if (!result.ok || !result.id) throw new Error('Sign in to track threads.');
      accountId = result.id;
      if (isUserscript) {
        state = readStore();
        if (typeof GM_addValueChangeListener === 'function') {
          valueListener = GM_addValueChangeListener(storeKey(), (_key, _old, value) => {
            if (version === generation) accept(value);
          });
        }
      } else {
        const loaded = await send('get');
        if (version !== generation) return;
        if (!loaded.ok) throw new Error('Thread tracking is unavailable.');
        state = data.normalize(loaded.state);
      }
      render();
      if (isUserscript) check().catch(() => {});
    } catch (_) {
      // The forum can expose its token before its account service is ready.
      if (version === generation && token) retryTimer = setTimeout(() => connect(token), 30000);
    }
  }
  function clearUi() {
    headerButton?.parentElement?.removeAttribute('data-gcv-tracker-title');
    headerButton?.remove(); headerButton = null;
    navLink?.remove(); navLink = null;
    panel?.remove(); panel = null; panelSignature = '';
    nativeList?.removeAttribute('data-gcv-tracker-list');
    nativeHeader?.removeAttribute('data-gcv-tracker-native-header');
    nativeList = nativeHeader = null;
  }
  function star() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z');
    svg.append(path);
    return svg;
  }
  function mountHeader(thread) {
    const { root, chat, paneHeader } = context;
    const title = chat ? null : root.querySelector('header h1');
    const nativeHeader = title?.closest('header');
    // The forum puts the heading inside a title group, itself inside the title row.
    const row = title?.parentElement?.parentElement;
    const nativeRow = row && row !== nativeHeader && nativeHeader?.contains(row) ? row : title?.parentElement;
    const target = chat ? (paneHeader && !paneHeader.hidden ? paneHeader : null) : nativeRow;
    if (!thread || !target || (chat && !accountId)) {
      headerButton?.parentElement?.removeAttribute('data-gcv-tracker-title');
      headerButton?.remove(); headerButton = null; return;
    }
    if (!headerButton || headerButton.parentElement !== target) {
      headerButton?.parentElement?.removeAttribute('data-gcv-tracker-title');
      headerButton?.remove();
      headerButton = owned(action('', () => {
        const current = currentThread();
        if (!current) return;
        if (state.threads[current.key]) change('untrack', current);
        else {
          if (state.notifications) requestPermission();
          change('track', current);
        }
      }));
      headerButton.className = chat ? 'gcv-icon-button gcv-tracker-toggle' : 'gcv-tracker-toggle';
      headerButton.append(star(), make('span'));
      if (!chat) target.setAttribute('data-gcv-tracker-title', '');
      target.append(headerButton);
    }
    const tracked = !!state.threads[thread.key];
    const label = !accountId ? (token ? 'Loading thread tracking' : 'Sign in to track threads')
      : tracked ? 'Untrack thread' : 'Track thread';
    headerButton.disabled = !accountId;
    headerButton.title = label;
    headerButton.setAttribute('aria-label', label);
    headerButton.setAttribute('aria-pressed', String(tracked));
    const text = headerButton.querySelector('span');
    if (text.textContent !== (tracked ? 'Tracked' : 'Track thread')) text.textContent = tracked ? 'Tracked' : 'Track thread';
  }
  function mountNav() {
    const { root, chat } = context;
    const unread = !chat && root.querySelector('nav a[href*="filter=unread"]');
    if (!unread) { navLink?.remove(); navLink = null; return; }
    if (!navLink || navLink.parentElement !== unread.parentElement || navLink.previousElementSibling !== unread) {
      navLink?.remove();
      navLink = owned(make('a'));
      navLink.className = unread.className.replace(/\bMui-selected\b/g, '').trim();
      navLink.href = '/forum/threads?gcv=tracked';
      const label = make('p', 'Tracked threads', unread.querySelector('p')?.className || '');
      navLink.append(label);
      navLink.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate('/forum/threads?gcv=tracked');
      });
      unread.after(navLink);
    }
    const selected = new URLSearchParams(location.search).get('gcv') === 'tracked';
    navLink.classList.toggle('Mui-selected', selected);
    if (selected) navLink.setAttribute('aria-current', 'page');
    else navLink.removeAttribute('aria-current');
  }
  function mountPanel() {
    const { root, chat } = context;
    const params = new URLSearchParams(location.search);
    const dedicated = params.get('gcv') === 'tracked';
    const show = location.pathname === '/forum/threads' && (dedicated || (chat && params.get('filter') === 'unread'));
    const wrapper = show && (accountId || dedicated) && root.querySelector('.rdt_responsiveWrapper');
    const parent = wrapper?.parentElement;
    const entries = Object.values(state.threads).filter(item => item && data.key(item.categorySlug, item.slug))
      .sort((a, b) => String(b.lastPostAt).localeCompare(String(a.lastPostAt)));
    const nativePaths = chat && !dedicated && wrapper ? new Set([...wrapper.querySelectorAll('a[href]')].map(a => {
      try { return new URL(a.href, location.href).pathname; } catch (_) { return ''; }
    })) : new Set();
    const unseen = chat && !dedicated
      ? entries.filter(item => item.unread && !nativePaths.has('/forum/threads/' + data.key(item.categorySlug, item.slug))) : [];
    if (!parent || (chat && !dedicated && !unseen.length)) {
      panel?.remove(); panel = null; panelSignature = '';
      nativeList?.removeAttribute('data-gcv-tracker-list');
      nativeHeader?.removeAttribute('data-gcv-tracker-native-header');
      nativeList = nativeHeader = null;
      return;
    }
    if (nativeList && nativeList !== parent) nativeList.removeAttribute('data-gcv-tracker-list');
    if (nativeHeader) nativeHeader.removeAttribute('data-gcv-tracker-native-header');
    nativeList = nativeHeader = null;
    if (dedicated) {
      nativeList = parent;
      nativeList.setAttribute('data-gcv-tracker-list', '');
      const heading = parent.parentElement?.parentElement?.firstElementChild;
      if (heading && heading !== parent.parentElement && /Recent Threads|Unread Threads|My Threads/i.test(heading.textContent)) {
        nativeHeader = heading;
        nativeHeader.setAttribute('data-gcv-tracker-native-header', '');
      }
    }
    if (!panel || panel.parentElement !== parent) {
      panel?.remove();
      panel = owned(make('section', null, 'gcv-tracker-panel'));
      parent.insertBefore(panel, wrapper);
      panelSignature = '';
    }
    const signature = JSON.stringify([entries, state.notifications, chat, dedicated, !!accountId, !!token, [...nativePaths]]);
    if (signature === panelSignature) return;
    panelSignature = signature;
    if (dedicated && !accountId) {
      panel.replaceChildren(make('p', token ? 'Loading tracked threads…' : 'Sign in to view tracked threads.'));
      return;
    }
    const heading = make('h2', 'Tracked threads');
    const controls = make('div', null, 'gcv-tracker-controls');
    const toggle = action(state.notifications ? 'Notifications on' : 'Notifications off', () => {
      if (!state.notifications) requestPermission();
      change('notifications', { enabled: !state.notifications });
    });
    toggle.setAttribute('aria-pressed', String(state.notifications));
    controls.append(toggle, action('Check now', () => check(true).catch(() => notice('Could not check tracked threads.'))));
    const row = item => {
      const line = make('div', null, 'gcv-tracker-row');
      const href = '/forum/threads/' + data.key(item.categorySlug, item.slug);
      const link = make('a', item.title);
      link.href = href;
      if (item.unread) link.append(make('span', 'New', 'gcv-tracker-new'));
      link.addEventListener('click', async event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (item.unread) await change('read', item);
        navigate(href);
      });
      line.append(link);
      if (item.unread) line.append(action('Mark read', () => change('read', item)));
      line.append(action('Untrack', () => change('untrack', item)));
      return line;
    };
    const children = [];
    if (chat && !dedicated) {
      if (unseen.length) children.push(heading);
      children.push(...unseen.map(row));
    } else {
      if (!chat) children.push(heading);
      children.push(controls);
      children.push(...entries.map(row));
      if (!entries.length) children.push(make('p', 'Track a thread from its header to see it here.'));
    }
    panel.replaceChildren(...children);
  }
  function render() {
    if (!context?.root) return;
    const thread = currentThread();
    mountHeader(thread);
    mountPanel();
    if (!token || !accountId) return;
    mountNav();
    const route = thread?.key || '';
    if (route !== lastReadRoute) {
      lastReadRoute = route;
      if (thread && state.threads[route]?.unread) change('read', thread);
    }
  }
  function sync(next) {
    context = next;
    const nextToken = next.host?.getAttribute('token') || '';
    if (!/^\/forum(?:\/|$)/.test(location.pathname) || !next.root) {
      clearUi();
      return;
    }
    if (nextToken !== token) { connect(nextToken); return; }
    render();
  }
  if (!isUserscript && api?.storage?.onChanged) api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && accountId && changes[storeKey()]) accept(changes[storeKey()].newValue);
  });
  setInterval(() => check().catch(() => {}), interval);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isUserscript) check().catch(() => {});
  });
  return { sync };
});
  const svgNS = 'http://www.w3.org/2000/svg';
  // Google Material Icons, Apache 2.0. Sources are in third-party/material-icons.
  const paths = {
      "menu": "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
      "help": "M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z",
      "apps": "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z",
      "search": "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
      "new": "M22 4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4zm-2 13.17L18.83 16H4V4h16v13.17zM13 5h-2v4H7v2h4v4h2v-4h4V9h-4z",
      "home": "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
      "homeOutline": "M12 5.69l5 4.5V18h-2v-6H9v6H7v-7.81l5-4.5M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z",
      "unread": "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
      "chat": "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z",
      "add": "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
      "filter": "M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z",
      "format": "M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3V9H3v3z",
      "space": "M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z",
      "settings": "M19.43 12.98c.04-.32.07-.64.07-.98 0-.34-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.09-.16-.26-.25-.44-.25-.06 0-.12.01-.17.03l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.06-.02-.12-.03-.18-.03-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98 0 .33.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.09.16.26.25.44.25.06 0 .12-.01.17-.03l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zm-1.98-1.71c.04.31.05.52.05.73 0 .21-.02.43-.05.73l-.14 1.13.89.7 1.08.84-.7 1.21-1.27-.51-1.04-.42-.9.68c-.43.32-.84.56-1.25.73l-1.06.43-.16 1.13-.2 1.35h-1.4l-.19-1.35-.16-1.13-1.06-.43c-.43-.18-.83-.41-1.23-.71l-.91-.7-1.06.43-1.27.51-.7-1.21 1.08-.84.89-.7-.14-1.13c-.03-.31-.05-.54-.05-.74s.02-.43.05-.73l.14-1.13-.89-.7-1.08-.84.7-1.21 1.27.51 1.04.42.9-.68c.43-.32.84-.56 1.25-.73l1.06-.43.16-1.13.2-1.35h1.39l.19 1.35.16 1.13 1.06.43c.43.18.83.41 1.23.71l.91.7 1.06-.43 1.27-.51.7 1.21-1.07.85-.89.7.14 1.13zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
      "original": "M8 16h8v2H8zm0-4h8v2H8zm6-10H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z",
      "back": "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
      "details": "M2,4v16h20V4H2z M20,8.67h-2.5V6H20V8.67z M17.5,10.67H20v2.67h-2.5V10.67z M4,6h11.5v12H4V6z M17.5,18v-2.67H20V18H17.5z",
      "open": "M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
      "previous": "M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z",
      "next": "M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z",
      "close": "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
      "emoji": "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z",
      "attach": "M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z",
      "link": "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
      "send": "M2.01 21L23 12 2.01 3 2 10l15 2-15 2z",
      "like": "M9 21h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.58 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2zM9 9l4.34-4.34L12 10h9v2l-3 7H9V9zM1 9h4v12H1z",
      "reply": "M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z",
      "quote": "M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z",
      "report": "M12.36 6l.4 2H18v6h-3.36l-.4-2H7V6h5.36M14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6L14 4z",
      "more": "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
      "bold": "M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z",
      "italic": "M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z",
      "underline": "M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z",
      "strike": "M6.85,7.08C6.85,4.37,9.45,3,12.24,3c1.64,0,3,0.49,3.9,1.28c0.77,0.65,1.46,1.73,1.46,3.24h-3.01 c0-0.31-0.05-0.59-0.15-0.85c-0.29-0.86-1.2-1.28-2.25-1.28c-1.86,0-2.34,1.02-2.34,1.7c0,0.48,0.25,0.88,0.74,1.21 C10.97,8.55,11.36,8.78,12,9H7.39C7.18,8.66,6.85,8.11,6.85,7.08z M21,12v-2H3v2h9.62c1.15,0.45,1.96,0.75,1.96,1.97 c0,1-0.81,1.67-2.28,1.67c-1.54,0-2.93-0.54-2.93-2.51H6.4c0,0.55,0.08,1.13,0.24,1.58c0.81,2.29,3.29,3.3,5.67,3.3 c2.27,0,5.3-0.89,5.3-4.05c0-0.3-0.01-1.16-0.48-1.94H21V12z",
      "bullets": "M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z",
      "numbers": "M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z",
      "image": "M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z",
      "spoiler": "M12 6c3.79 0 7.17 2.13 8.82 5.5-.59 1.22-1.42 2.27-2.41 3.12l1.41 1.41c1.39-1.23 2.49-2.77 3.18-4.53C21.27 7.11 17 4 12 4c-1.27 0-2.49.2-3.64.57l1.65 1.65C10.66 6.09 11.32 6 12 6zm-1.07 1.14L13 9.21c.57.25 1.03.71 1.28 1.28l2.07 2.07c.08-.34.14-.7.14-1.07C16.5 9.01 14.48 7 12 7c-.37 0-.72.05-1.07.14zM2.01 3.87l2.68 2.68C3.06 7.83 1.77 9.53 1 11.5 2.73 15.89 7 19 12 19c1.52 0 2.98-.29 4.32-.82l3.42 3.42 1.41-1.41L3.42 2.45 2.01 3.87zm7.5 7.5l2.61 2.61c-.04.01-.08.02-.12.02-1.38 0-2.5-1.12-2.5-2.5 0-.05.01-.08.01-.13zm-3.4-3.4l1.75 1.75c-.23.55-.36 1.15-.36 1.78 0 2.48 2.02 4.5 4.5 4.5.63 0 1.23-.13 1.77-.36l.98.98c-.88.24-1.8.38-2.75.38-3.79 0-7.17-2.13-8.82-5.5.7-1.43 1.72-2.61 2.93-3.53z",
      "formatcolor": "M2,20h20v4H2V20z M5.49,17h2.42l1.27-3.58h5.65L16.09,17h2.42L13.25,3h-2.5L5.49,17z M9.91,11.39l2.03-5.79h0.12l2.03,5.79 H9.91z",
      "upload": "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"
  };

  // Glyphs sampled from the live Chat interface. Material Symbols use a
  // 960-unit viewBox, while the other header glyphs use 24 units.
  const chatGlyphs = {
    tab: ['0 0 24 24', 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v3h16V7H4zm0 5v5h16v-5H4z'],
    starOutline: ['0 0 24 24', 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zm-10 6.15-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.08l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.39z'],
    school: ["0 0 24 24", "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3 1 9l11 6 9-4.91V17h2V9L12 3z"],
    play: ["0 0 24 24", "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"],
    build: ["0 0 24 24", "M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"],
    leaderboard: ["0 0 24 24", "M7.5,21H2V9h5.5V21z M14.75,3h-5.5v18h5.5V3z M22,11h-5.5v10H22V11z"],
    library: ["0 0 24 24", "M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"],
    chevronRight: ['0 0 24 24', 'M10 6l6 6-6 6-1.4-1.4 4.6-4.6-4.6-4.6z'],
    menu: ['0 0 24 24', 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z'],
    search: ['0 0 24 24', 'M20.49,19l-5.73-5.73C15.53,12.2,16,10.91,16,9.5C16,5.91,13.09,3,9.5,3S3,5.91,3,9.5,5.91,16,9.5,16c1.41,0,2.7-0.47,3.77-1.24L19,20.49L20.49,19z M5,9.5C5,7.01,7.01,5,9.5,5S14,7.01,14,9.5,11.99,14,9.5,14,5,11.99,5,9.5z'],
    apps: ['0 0 24 24', 'M6,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,20c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM6,20c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM6,14c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM12,14c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM16,6c0,1.1 0.9,2 2,2s2,-0.9 2,-2 -0.9,-2 -2,-2 -2,0.9 -2,2zM12,8c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM18,14c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2zM18,20c1.1,0 2,-0.9 2,-2s-0.9,-2 -2,-2 -2,0.9 -2,2 0.9,2 2,2z'],
    settings: ['0 -960 960 960', 'M370-80L354-208q-13-5-24.5-12T307-235L188-185L78-375l103-78q-1-7-1-13.5t0-13.5t0-13.5t1-13.5L78-585L188-775l119,50q11-8 23-15t24-12l16-128H590l16,128q13,5 24.5,12T653-725l119-50L882-585L779-507q1,7 1,13.5t0,13.5t0,13.5T778-453l103,78L771-185L653-235q-11,8-23,15t-24,12L590-80H370Zm70-80h79l14-106q31-8 57.5-23.5T639-327l99,41l39-68l-86-65q5-14 7-29.5t2-31.5t-2-31.5T691-541l86-65l-39-68l-99,42q-22-23-48.5-38.5T533-694L520-800H441L427-694q-31,8-57.5,23.5T321-633l-99-41l-39,68l86,64q-8,15-12,32t-4,32q0,16 2,31t7,30l-86,65l39,68l99-42q22,23 48.5,38.5T427-266l13,106Zm42-180q58,0 99-41t41-99t-41-99t-99-41q-59,0-99.5,41T342-480t40.5,99T482-340Zm-2-140Z'],
    new: ['0 0 24 24', 'M3 20V5q0-.825.587-1.413Q4.175 3 5 3h12q.825 0 1.413.587Q19 4.175 19 5v5.075q-.25-.05-.5-.063Q18.25 10 18 10t-.5.012q-.25.013-.5.063V5H5v10h7.075q-.05.25-.063.5-.012.25-.012.5t.012.5q.013.25.063.5H6ZM7 9h8V7H7Zm0 4h5v-2H7Zm10 7v-3h-3v-2h3v-3h2v3h3v2h-3v3h-2ZM5 15V5v10Z'],
    homeOutline: ['0 -960 960 960', 'M264-216h96V-456H600v240h96V-564L480-726L264-564v348Zm-72,72V-600L480-816L768-600v456H528V-384H432v240H192ZM480-471Z'],
    browse: ['0 -960 960 960', 'M384-264ZM96-192v-92q0-25.78 12.5-47.39T143-366q54-32 114.5-49T384-432q31,0 60.15,3.5T502-417q-11,15-20.12,31.55T467-351q-20-5-40.85-7T384-360q-54,0-106,14t-99,42q-4.95,2.83-7.98,7.91T168-284.09V-264H457q2,20 7,37.5T477-192H96ZM282-522q-42-42-42-102t42-102t102-42t102,42t42,102T486-522T384-480T282-522Zm396,0q-42,42-102,42q-8,0-15-0.5T546-483q25-29 39.5-64.5T600-624t-14.5-76.5T546-765q8-2 15-2.5t15-0.5q60 0 102 42t42 102T678-522ZM435-573.21q21-21 21-51T434.79-675t-51-21T333-674.79t-21,51T333.21-573t51,21T435-573.21ZM384-624ZM723-237q21-21 21-51t-20.84-51t-51-21T621-338.84t-21,51t21,51t51,21t51-21Zm-51,93q-60 0-102-42T528-288t42-102t102-42t102,42t42,102q0,20.48-5,38.74T797-215L912-100L861-49L746-164q-17,10-35.26,15T672-144Z']
  };
  function icon(name) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', chatGlyphs[name]?.[0] || '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', chatGlyphs[name]?.[1] || paths[name]);
    path.setAttribute('fill', 'currentColor');
    svg.append(path);
    return svg;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(label, iconName, handler, className = 'gcv-icon-button') {
    const node = element('button', className);
    node.type = 'button';
    node.title = label;
    node.setAttribute('aria-label', label);
    if (iconName) node.append(icon(iconName));
    node.addEventListener('click', handler);
    return node;
  }

  function isForum() {
    return location.pathname === '/forum' || location.pathname.startsWith('/forum/');
  }

  let forumHost = null, forumRoot = null, shadowStyle = null, shadowObserver = null, reactionObserver = null, hostTokenObserver = null;
  let shadowWatchFrame = 0;
  const profileCards = new Map();
  const scrollHiddenCards = new Set();
  let profileFrame = 0, profileUpdateFrame = 0, profileDirty = false;
  let activeReactionCard = null, reactionOpenTimer = 0, reactionCloseTimer = 0;
  let reactionAvatarId = 0, restoringReactionFocus = false;
  let scrollActive = false, scrollSettleTimer = 0, deferredSync = false;
  // MUI inserts ripple nodes on interaction. They never change forum structure.
  const ownedUi = '#gcv-shell, #gcv-restore, #gcv-status, [data-gcv-styles], [data-gcv-native-settings], .MuiTouchRipple-root, ' +
    '[data-gcv-message-tools], [data-gcv-message-reply], [data-gcv-reaction-bar], [data-gcv-tab-icon], [data-gcv-list-tools], ' +
    '[data-gcv-list-preview], [data-gcv-row-highlight], [data-gcv-profile-details], [data-gcv-reaction-card], [data-gcv-tracker-ui]';
  const tooltipUi = '.MuiTooltip-popper, [role="tooltip"]';

  // Ignore our own decorations and handle tooltips independently. Hovering
  // successive avatars during a scroll must not reprocess the whole thread.
  function onForumMutations(records) {
    let needsLayout = false, needsProfiles = false, newHost = false, needsSettings = false;
    for (const record of records) {
      // React can remove our injected controls while reconciling native headers.
      if ([...record.removedNodes].some(node => node.nodeType === 1 && node.matches('[data-gcv-tracker-ui]'))) needsLayout = true;
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (settingsReady && !settings.enabled && isForum() && (target?.closest('.MenuSurface-paper') ||
          [...record.addedNodes].some(node => node.nodeType === 1 &&
            (node.matches('.MenuSurface-paper') || node.querySelector('.MenuSurface-paper'))))) needsSettings = true;
      if (target?.closest('head')) continue;
      if (target?.closest(ownedUi)) continue;
      if (target?.closest(tooltipUi)) {
        const card = target.closest('.MuiTooltip-popper');
        if (scrollActive && card?.querySelector('.UserAvatarWithOnlineIndicator-root')) hideProfileDuringScroll(card);
        if (profileCards.size || target.closest('.MuiTooltip-popper')?.querySelector('.UserAvatarWithOnlineIndicator-root')) needsProfiles = true;
        continue;
      }
      const changed = [...record.addedNodes, ...record.removedNodes];
      const external = changed.filter(node => !(node.nodeType === 1 && node.matches(ownedUi)));
      if (!external.length) continue;
      if (record.target.getRootNode() === document && [...record.addedNodes].some(node =>
        node.nodeType === 1 && (node.matches('forum-page') || node.querySelector('forum-page')))) newHost = true;
      const tooltips = external.map(node => node.nodeType === 1 &&
        (node.matches(tooltipUi) ? node : node.children.length === 1 && node.firstElementChild.matches(tooltipUi) ? node.firstElementChild : null));
      if (tooltips.every(Boolean)) {
        if (scrollActive) for (const card of tooltips) {
          if (card.querySelector('.UserAvatarWithOnlineIndicator-root')) hideProfileDuringScroll(card);
        }
        if (profileCards.size || tooltips.some(node => node.querySelector('.UserAvatarWithOnlineIndicator-root'))) needsProfiles = true;
      } else {
        // Style newly mounted posts before the browser paints the next frame.
        // A full sync scans every post and is deliberately deferred while scrolling.
        const primed = root.hasAttribute('data-gcv-active') &&
          [...record.addedNodes].map(primeAddedContent);
        if (!primed || record.removedNodes.length || !primed.length || !primed.every(Boolean)) needsLayout = true;
      }
    }
    if (needsSettings) syncNativeSettingsMenu();
    if (needsProfiles) queueProfileUpdate();
    if (newHost && settingsReady && settings.enabled && isForum()) { sync(); return; }
    if (needsLayout && settingsReady && settings.enabled && isForum() && document.body &&
        !root.hasAttribute('data-gcv-active')) {
      sync();
      return;
    }
    if (needsLayout) schedule();
  }

  // Work only on the inserted subtree. Complete appended items can be
  // reconciled locally without scheduling a second whole-page pass.
  function primeAddedContent(node) {
    if (node.nodeType !== 1 || node.matches(ownedUi) || node.closest(tooltipUi)) return false;
    const selector = '.PostRow-root, [role="row"][id^="row-"]';
    const direct = node.matches(selector);
    const candidates = direct ? [node] : [...node.querySelectorAll(selector)];
    for (const candidate of candidates) {
      if (candidate.matches('.PostRow-root')) {
        if (candidate.hasAttribute('data-gcv-message') || candidate.children.length < 3 ||
            !candidate.querySelector('.PostContent-root')) continue;
        const prior = candidate.previousElementSibling;
        const heading = prior?.querySelector('[data-gcv-author-identity]');
        const time = prior?.querySelector('[data-gcv-author-time]');
        const previous = heading ? { name: heading.textContent.trim(), moment: messageMoment(time), node: prior } : null;
        markMessage(candidate, previous);
      } else if (!candidate.hasAttribute('data-gcv-row') && candidate.querySelector('[id^="cell-Threads-"] a[href]')) {
        markListRow(candidate);
      }
    }
    // Insertions before existing posts can change grouping. Let the next
    // regular sync reconcile them, along with list groups and new page wrappers.
    if (!direct || node.nextElementSibling) return false;
    if (node.matches('.PostRow-root[data-gcv-message]')) return true;
    return node.hasAttribute('data-gcv-row') && finishAppendedListRow(node);
  }

  function hideProfileDuringScroll(card) {
    markAttribute(card, 'data-gcv-scroll-hidden');
    scrollHiddenCards.add(card);
  }

  function revealScrollHiddenCards() {
    if (scrollActive) return;
    for (const card of scrollHiddenCards) card.removeAttribute('data-gcv-scroll-hidden');
    scrollHiddenCards.clear();
  }

  function onScroll(event) {
    if (!root.hasAttribute('data-gcv-active')) return;
    if (activeReactionCard && event?.composedPath?.().includes(activeReactionCard.node)) return;
    if (activeReactionCard) closeReactionCard();
    if (!scrollActive) {
      scrollActive = true;
      for (const card of profileCards.keys()) hideProfileDuringScroll(card);
    }
    clearTimeout(scrollSettleTimer);
    scrollSettleTimer = setTimeout(() => {
      scrollActive = false;
      if (deferredSync) { deferredSync = false; schedule(); }
      if (profileDirty) queueProfileUpdate();
      else queueProfilePosition();
      if (!profileDirty && !profileCards.size) revealScrollHiddenCards();
    }, 160);
  }

  function queueProfileUpdate() {
    profileDirty = true;
    if (scrollActive || profileUpdateFrame) return;
    const run = () => {
      profileUpdateFrame = 0;
      if (scrollActive) return;
      profileDirty = false;
      if (root.hasAttribute('data-gcv-active')) markProfileCards();
      revealScrollHiddenCards();
    };
    profileUpdateFrame = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(run) : setTimeout(run, 0);
  }
  let activeListMenu = null;
  let activeMessageMenu = null;

  function forumQueryAll(selector) {
    return [...document.querySelectorAll(selector), ...(forumRoot?.querySelectorAll(selector) || [])];
  }

  // Retain stable layout markers through each pass. Removing them before
  // inspecting the native grid can force a reflow and move the scroll anchor.
  let pendingMarks = null;

  function retainMarks(names) {
    const stale = new Map(names.map(name => [name, new Set()]));
    for (const node of forumQueryAll(names.map(name => '[' + name + ']').join(','))) {
      for (const attribute of node.attributes) stale.get(attribute.name)?.add(node);
    }
    pendingMarks = stale;
    return () => {
      pendingMarks = null;
      for (const [name, nodes] of stale) for (const node of nodes) node.removeAttribute(name);
    };
  }

  function markAttribute(node, name, value = '') {
    if (!node) return;
    pendingMarks?.get(name)?.delete(node);
    if (node.getAttribute(name) !== String(value)) node.setAttribute(name, value);
  }

  function markBoolean(node, name, enabled) {
    if (enabled) markAttribute(node, name);
    else node.removeAttribute(name);
  }

  function syncHostTheme() {
    if (!forumHost) return;
    for (const name of ['data-gcv-active', 'data-gcv-theme', 'data-gcv-collapsed', 'data-gcv-open',
      'data-gcv-details-open', 'data-gcv-composing', 'data-gcv-composer-expanded', 'data-gcv-tools-open',
      'data-gcv-can-format', 'data-gcv-can-emoji', 'data-gcv-can-add',
      'data-gcv-list-filters', 'data-gcv-thread-search']) {
      if (root.hasAttribute(name)) markAttribute(forumHost, name, root.getAttribute(name) || '');
      else if (forumHost.hasAttribute(name)) forumHost.removeAttribute(name);
    }
  }

  // Attaching a shadow root does not produce a document mutation. Watch the
  // newly mounted host until its root is available, without scanning the page.
  function watchForForumShadow(host) {
    if (shadowWatchFrame) cancelAnimationFrame(shadowWatchFrame);
    shadowWatchFrame = 0;
    if (!host || host.shadowRoot || typeof requestAnimationFrame !== 'function') return;
    const deadline = Date.now() + 10000;
    const check = () => {
      shadowWatchFrame = 0;
      if (!host.isConnected) return;
      if (host.shadowRoot) { sync(); return; }
      if (Date.now() < deadline) shadowWatchFrame = requestAnimationFrame(check);
    };
    shadowWatchFrame = requestAnimationFrame(check);
  }

  function attachForumRoot() {
    const host = document.querySelector('forum-page');
    const next = host?.shadowRoot || null;
    if (next === forumRoot && host === forumHost) {
      if (next && shadowStyle && shadowStyle.parentNode !== next) next.append(shadowStyle);
      if (host && !next && !shadowWatchFrame) watchForForumShadow(host);
      return;
    }
    closeReactionCard();
    shadowObserver?.disconnect();
    reactionObserver?.disconnect();
    forumRoot?.removeEventListener('click', onComposerClick, true);
    forumRoot?.removeEventListener('input', onEditorInput);
    forumRoot?.removeEventListener('change', onEditorInput);
    forumRoot?.removeEventListener('click', onRowClick);
    forumRoot?.removeEventListener('scroll', onScroll, true);
    if (forumHost) {
      for (const name of ['data-gcv-active', 'data-gcv-theme', 'data-gcv-collapsed', 'data-gcv-open',
        'data-gcv-details-open', 'data-gcv-composing', 'data-gcv-composer-expanded', 'data-gcv-tools-open',
        'data-gcv-can-format', 'data-gcv-can-emoji', 'data-gcv-can-add',
        'data-gcv-list-filters', 'data-gcv-thread-search']) forumHost.removeAttribute(name);
    }
    shadowStyle?.remove();
    hostTokenObserver?.disconnect();
    forumHost = host;
    forumRoot = next;
    shadowStyle = null;
    if (host) {
      hostTokenObserver = new MutationObserver(() => {
        if (settingsReady && isForum()) sync();
      });
      hostTokenObserver.observe(host, { attributes: true, attributeFilter: ['token'] });
    }
    watchForForumShadow(host);
    if (forumRoot) {
      // The forum is a custom element. Document styles cannot cross its shadow root.
      shadowStyle = element('style');
      shadowStyle.setAttribute('data-gcv-styles', '');
      shadowStyle.textContent = shadowCss;
      forumRoot.prepend(shadowStyle);
      shadowObserver = new MutationObserver(onForumMutations);
      shadowObserver.observe(forumRoot, { childList: true, subtree: true });
      reactionObserver = new MutationObserver(records => {
        const messages = new Set();
        for (const record of records) {
          const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          const action = target?.closest('[data-gcv-action-kind="like"], [data-gcv-reactions]');
          const message = action?.closest('[data-gcv-message]');
          if (message) messages.add(message);
        }
        for (const message of messages) syncMessageReaction(message);
      });
      reactionObserver.observe(forumRoot, {
        subtree: true, attributes: true, characterData: true,
        attributeFilter: ['aria-pressed', 'aria-checked', 'aria-label', 'checked', 'disabled']
      });
      forumRoot.addEventListener('click', onComposerClick, true);
      forumRoot.addEventListener('input', onEditorInput);
      forumRoot.addEventListener('change', onEditorInput);
      forumRoot.addEventListener('click', onRowClick);
      forumRoot.addEventListener('scroll', onScroll, { capture: true, passive: true });
    }
    syncHostTheme();
  }

  function nativeButton(label) {
    return forumQueryAll('button, [role="button"]').find(node =>
      !node.closest('#gcv-shell') &&
      (node.getAttribute('aria-label') || node.textContent).trim() === label &&
      !node.disabled
    );
  }

  function findLink(href, nav) {
    const links = nav ? [...nav.querySelectorAll('a[href]')] : forumQueryAll('a[href]');
    return links.find(link => {
      if (link.closest('#gcv-shell, [data-gcv-tracker-ui]')) return false;
      if (link.getAttribute('href') === href) return true;
      try {
        const url = new URL(link.href, location.href);
        return url.origin === location.origin && url.pathname + url.search === href;
      } catch (_) { return false; }
    });
  }

  function navigate(href) {
    closeDirectConversation();
    const link = findLink(href);
    if (link) link.click();
    else {
      rememberNavigation(href);
      location.assign(href);
    }
  }

  // Carry only the destination and view type across a full document load.
  // SPA navigation consumes the same record when the new view mounts.
  const navigationKey = 'forum-chat-view:navigation';
  function rememberNavigation(href) {
    if (!root.hasAttribute('data-gcv-active')) return;
    try {
      const url = new URL(href, location.href);
      const route = url.pathname + url.search;
      if (url.origin !== location.origin || !/^\/forum(?:\/|$)/.test(url.pathname) ||
          route === location.pathname + location.search) return;
      sessionStorage.setItem(navigationKey, JSON.stringify({ route, from: viewName(), at: Date.now() }));
    } catch (_) { /* Storage can be unavailable in private contexts. */ }
  }

  function onNavigationIntent(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.composedPath().find(node => node instanceof Element && node.matches('a[href]'));
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    rememberNavigation(link.href);
  }

  function isCurrentRoute(href) {
    const target = new URL(href, location.href);
    const current = new URL(location.href);
    return current.pathname === target.pathname &&
      current.searchParams.get('filter') === target.searchParams.get('filter') &&
      current.searchParams.get('gcv') === target.searchParams.get('gcv');
  }

  let shell, rail, menuButton, themeMenu, themeButton, tabMenuItem, scrim, nativeNav, nativeLayout, nativeShell, nativeHeader, appRoot;
  let toolRail, toolsMenu, helpMenu, toolsButton, helpButton, themeChip, themeOpener;
  let paneHeader, paneTitle, paneAvatar, paneBack, paneDetails, composeLaunch, composeFormat;
  let composePlus, composeEmoji, composeImage, composeAttach, composeAddMenu, composeOptions, composeOptionsMenu;
  let listHeader, listTitle, unreadSwitch, listFilters, listDetails;
  let paneSearch, threadSearch, threadSearchInput, threadSearchCount, searchPrevious, searchNext;
  let searchMatches = [], searchIndex = -1;
  let paneRoute = '', paneBackHref = '/forum/threads', detailsLabel = '', hasDetails = false;
  let presentedRoute = '', presentedView = '', transitionContent = null, transitionTimer = 0;
  let navSignature = '', pendingSearch = null, pendingUntil = 0, scheduled = false;
  let currentAccount = null, currentAccountToken = null, accountRequest = 0;
  let accountRetryTimer = 0, accountRetryDelay = 30000;
  let directConversations = [], directToken = null, directRequest = 0, directState = 'idle', directError = '';
  let chatAccount = null, chatAccountRequest = 0, directWarning = '';
  let directRetryTimer = 0, directRetryDelay = 15000;
  const directBatchSize = 5;
  let directVisible = directBatchSize;
  let directLoadedAt = 0, directOffset = 0, directFailedOffset = 0, directHasMore = false, tabIdentity = null, tabObserver = null;
  let directPane = null, directNativeHost = null, directPaneId = '', directPaneRoute = '', directWatch = 0;
  let directDecorCleanup = null;
  let directPaneTitle, directPaneAvatar, directPaneBody, directPaneStatus, directPaneFallback, directPaneBack;
  let layoutStatus = '';
  let pendingComposerTool = '';

  // The forum custom element receives the same session token used by the
  // forum and chat GraphQL clients. Keep it in memory and send it only to
  // their fixed endpoints. Never persist it or include it in diagnostics.
  function syncCurrentAccount() {
    const token = location.origin === 'https://app.guardyoureyes.com'
      ? forumHost?.getAttribute('token') || null : null;
    syncDirectConversations(token);
    if (token === currentAccountToken) return;
    currentAccountToken = token;
    currentAccount = null;
    const request = ++accountRequest;
    clearTimeout(accountRetryTimer);
    accountRetryDelay = 30000;
    if (token) loadCurrentAccount(token, request);
  }

  const chatEndpoint = 'https://api.chat.app.guardyoureyes.com/graphql';
  const chatPageSize = 20;
  function chatQuery(accountOnly) {
    if (accountOnly) return 'query ForumChatViewChatAccount { currentUser { id username } }';
    // The native client omits offset on the first page. Passing zero causes
    // the chat service to reject the request with BAD_REQUEST.
    return `query MyConversations($limit: Int!, $offset: Int, $searchTerm: String) {
      myConversations(limit: $limit, offset: $offset, searchTerm: $searchTerm) {
        id type unreadMessageCount
        conversationToUser { isHidden }
        participants { id username }
      }
    }`;
  }

  // Userscript sandboxes and extension content scripts can have a different
  // network origin. Use the manager's request API or the extension worker.
  function requestChatData(token, offset = 0, accountOnly = false) {
    const variables = accountOnly ? undefined : { limit: chatPageSize, ...(offset > 0 ? { offset } : {}) };
    const body = JSON.stringify({
      operationName: accountOnly ? 'ForumChatViewChatAccount' : 'MyConversations',
      query: chatQuery(accountOnly), variables
    });
    const request = typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest
      : typeof GM !== 'undefined' && typeof GM.xmlHttpRequest === 'function' ? GM.xmlHttpRequest.bind(GM) : null;
    if (isUserscript && request) {
      return new Promise((resolve, reject) => {
        request({
          method: 'POST', url: chatEndpoint, timeout: 15000, anonymous: true, redirect: 'error',
          headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token },
          data: body,
          onload: response => {
            if (response.status < 200 || response.status >= 300) {
              reject(new Error('Chat service returned HTTP ' + response.status));
              return;
            }
            try { resolve(JSON.parse(response.responseText)); }
            catch (_) { reject(new Error('Invalid chat response')); }
          },
          onerror: () => reject(new Error('Chat request failed')),
          ontimeout: () => reject(new Error('Chat request timed out'))
        });
      });
    }
    if (!isUserscript && api?.runtime?.id && api.runtime.sendMessage) {
      const message = { type: accountOnly ? 'gcv-chat-account' : 'gcv-chat-conversations', token, offset };
      const result = globalThis.browser
        ? api.runtime.sendMessage(message)
        : new Promise((resolve, reject) => api.runtime.sendMessage(message, response => {
          if (api.runtime.lastError) reject(new Error('Chat worker unavailable'));
          else resolve(response);
        }));
      return Promise.resolve(result).then(response => {
        if (!response?.ok) {
          const status = Number(response?.status);
          throw new Error(status >= 100 && status <= 599 ? 'Chat service returned HTTP ' + status : 'Chat request failed');
        }
        return response.data;
      });
    }
    return fetch(chatEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token },
      body, credentials: 'omit', redirect: 'error'
    }).then(response => {
      if (!response.ok) throw new Error('Chat service returned HTTP ' + response.status);
      return response.json();
    });
  }

  // The chat client uses its own user IDs. Fetch its identity independently so
  // an account error cannot discard an otherwise valid conversation list.
  function syncChatAccount(token) {
    const request = ++chatAccountRequest;
    chatAccount = null;
    if (!token) return;
    Promise.resolve().then(() => requestChatData(token, 0, true)).then(result => {
      if (request !== chatAccountRequest || directToken !== token) return;
      const user = result?.data?.currentUser;
      if (!user || (user.id == null && !user.username)) return;
      chatAccount = { id: user.id == null ? '' : String(user.id), username: user.username || '' };
      refreshDirectRail();
    }).catch(() => { /* The forum identity can still identify the other participant. */ });
  }

  function refreshDirectRail() {
    navSignature = '';
    if (shell && root.hasAttribute('data-gcv-active')) renderRail(nativeNav);
  }

  function directConversationName(participants) {
    const users = Array.isArray(participants) ? participants.filter(Boolean) : [];
    const self = chatAccount || currentAccount;
    const others = users.filter(user => {
      if (chatAccount?.id) return String(user.id) !== chatAccount.id;
      return !self?.username || String(user.username || '').toLowerCase() !== self.username.toLowerCase();
    });
    return (others.length ? others : users).map(user => user.username).filter(Boolean).join(', ') || 'Direct message';
  }

  function chatResponseError(result) {
    const error = Array.isArray(result?.errors) ? result.errors[0] : null;
    if (error?.extensions?.code === 'UNAUTHENTICATED') return 'Chat session was rejected';
    const code = error?.extensions?.code;
    const safeCode = ['FORBIDDEN', 'GRAPHQL_VALIDATION_FAILED', 'BAD_USER_INPUT',
      'INTERNAL_SERVER_ERROR', 'BAD_REQUEST'].includes(code) ? code : '';
    return safeCode ? 'Chat query failed (' + safeCode + ')' : 'Chat response contained no conversations';
  }

  // The site's chat widget uses this GraphQL service and the same session
  // token. Request only the conversation metadata needed for the sidebar.
  function syncDirectConversations(token, force = false, offset = 0) {
    if (token !== directToken) {
      destroyDirectConversation();
      clearTimeout(directRetryTimer);
      directRetryDelay = 15000;
      directToken = token;
      directConversations = [];
      directState = 'idle';
      directError = '';
      directWarning = '';
      directLoadedAt = 0;
      directOffset = 0;
      directHasMore = false;
      directVisible = directBatchSize;
      directRequest++;
      navSignature = '';
      syncChatAccount(token);
    }
    if (!token || directState === 'loading' || (!force && Date.now() - directLoadedAt < 60000)) return;
    clearTimeout(directRetryTimer);
    const request = ++directRequest;
    directState = 'loading';
    directLoadedAt = Date.now();
    Promise.resolve().then(() => requestChatData(token, offset)).then(result => {
      if (!Array.isArray(result?.data?.myConversations)) throw new Error(chatResponseError(result));
      if (request !== directRequest || forumHost?.getAttribute('token') !== token) return;
      const page = result.data.myConversations;
      const conversations = page.filter(item =>
        item?.id != null && item.type === 'Direct' && item.conversationToUser?.isHidden === false
      ).map(item => ({
        id: String(item.id),
        participants: item.participants || [],
        unread: Number(item.unreadMessageCount) || 0
      }));
      if (offset) {
        directConversations = [...directConversations, ...conversations.filter(item =>
          !directConversations.some(existing => existing.id === item.id))];
        directOffset = offset + page.length;
        directHasMore = page.length === chatPageSize;
      } else if (directOffset > chatPageSize && page.length === chatPageSize) {
        // Refresh the first page without discarding chats already loaded.
        const firstIds = new Set(conversations.map(item => item.id));
        directConversations = [...conversations, ...directConversations.filter(item => !firstIds.has(item.id))];
      } else {
        directConversations = conversations;
        directOffset = page.length;
        directHasMore = page.length === chatPageSize;
      }
      directState = 'ready';
      directError = '';
      directWarning = result.errors?.length ? 'Some chats could not be loaded' : '';
      directRetryDelay = 15000;
    }).catch(error => {
      if (request !== directRequest) return;
      directState = 'error';
      directFailedOffset = offset;
      directError = ['Chat session was rejected', 'Chat request timed out', 'Invalid chat response',
        'Chat response contained no conversations'].includes(error?.message) ||
        /^Chat query failed \((FORBIDDEN|GRAPHQL_VALIDATION_FAILED|BAD_USER_INPUT|INTERNAL_SERVER_ERROR|BAD_REQUEST)\)$/.test(error?.message || '') ||
        /^Chat service returned HTTP \d{3}$/.test(error?.message || '') ? error.message : 'Chat request failed';
      if (directError !== 'Chat session was rejected' && !/FORBIDDEN|GRAPHQL_VALIDATION_FAILED|BAD_USER_INPUT|HTTP 4\d\d/.test(directError)) {
        directRetryTimer = setTimeout(() => {
          if (settings.enabled && directToken === token) syncDirectConversations(token, true, offset);
        }, directRetryDelay);
        directRetryDelay = Math.min(directRetryDelay * 2, 300000);
      }
    }).finally(() => {
      if (request !== directRequest) return;
      refreshDirectRail();
    });
  }

  function enforceTabIcon() {
    if (!tabIdentity || !document.head) return;
    // Browsers may prefer GYE's explicit 16px or 32px icons over an
    // additional unsized link. Temporarily retire every native icon.
    for (const link of document.head.querySelectorAll('link[rel~="icon" i]')) {
      if (link === tabIdentity.icon) continue;
      tabIdentity.originalIcons.set(link, link.getAttribute('rel'));
      link.setAttribute('rel', 'gcv-original-icon');
    }
    if (!tabIdentity.icon.isConnected) document.head.append(tabIdentity.icon);
  }

  function applyTabIdentity() {
    if (!document.head) return;
    if (!tabIdentity) {
      const icon = element('link');
      icon.rel = 'icon';
      icon.type = 'image/png';
      icon.setAttribute('sizes', '64x64');
      icon.href = artwork['chat-favicon'];
      icon.setAttribute('data-gcv-tab-icon', '');
      tabIdentity = { title: document.title, icon, originalIcons: new Map() };
      tabObserver = new MutationObserver(() => {
        if (!tabIdentity || !settings.tabDisguise || !isForum()) return;
        if (document.title !== 'Chat - Google Chat') {
          tabIdentity.title = document.title;
          document.title = 'Chat - Google Chat';
        }
        enforceTabIcon();
      });
      tabObserver.observe(document.head, {
        childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ['href', 'rel', 'sizes', 'type']
      });
    }
    if (document.title !== 'Chat - Google Chat') document.title = 'Chat - Google Chat';
    enforceTabIcon();
  }

  function restoreTabIdentity() {
    if (!tabIdentity) return;
    tabObserver?.disconnect();
    if (document.title !== 'Chat - Google Chat') tabIdentity.title = document.title;
    tabIdentity.icon.remove();
    for (const [link, rel] of tabIdentity.originalIcons) {
      if (link.getAttribute('rel') === 'gcv-original-icon') link.setAttribute('rel', rel);
    }
    document.title = tabIdentity.title;
    tabIdentity = tabObserver = null;
  }

  let forumAccountLookup = null, forumAccountLookupToken = '';
  function fetchForumAccount(token) {
    if (forumAccountLookup && forumAccountLookupToken === token) return forumAccountLookup;
    forumAccountLookupToken = token;
    const lookup = fetch('https://app.forum.app.guardyoureyes.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ query: 'query ForumChatViewCurrentUser { currentUser { id username } }' }),
      credentials: 'omit', redirect: 'error'
    }).then(async response => {
      if (!response.ok) throw new Error('Account lookup failed');
      const result = await response.json();
      if (result.errors?.length || result.data?.currentUser?.id == null) throw new Error('Account lookup failed');
      return result.data.currentUser;
    });
    forumAccountLookup = lookup;
    lookup.catch(() => { if (forumAccountLookup === lookup) forumAccountLookup = null; });
    return lookup;
  }

  async function loadCurrentAccount(token, request) {
    try {
      const user = await fetchForumAccount(token);
      if (request !== accountRequest || forumHost?.getAttribute('token') !== token) return;
      currentAccount = user && typeof user.username === 'string' && user.username.trim()
        ? { id: user.id == null ? '' : String(user.id), username: user.username.trim() } : null;
      if (directConversations.length && !chatAccount) refreshDirectRail();
      // Alignment is independent of page layout. Update it immediately even
      // during a scroll, without rescanning or rebuilding the conversation.
      if (root.hasAttribute('data-gcv-active')) {
        for (const message of forumQueryAll('[data-gcv-message]')) {
          const heading = message.querySelector('[data-gcv-author-identity]');
          markBoolean(message, 'data-gcv-mine', isCurrentAuthor(heading?.textContent.trim(), heading?.querySelector('a[href]')));
        }
      }
    } catch (_) {
      if (request !== accountRequest) return;
      // Retry temporary failures without issuing a request on every DOM change.
      accountRetryTimer = setTimeout(() => {
        if (request === accountRequest && settings.enabled) loadCurrentAccount(token, request);
      }, accountRetryDelay);
      accountRetryDelay = Math.min(accountRetryDelay * 2, 300000);
    }
  }

  function isCurrentAuthor(name, author) {
    if (!currentAccount) return false;
    let id = '';
    if (author?.getAttribute('href')) {
      try {
        const url = new URL(author.getAttribute('href'), location.href);
        if (url.origin === location.origin) id = url.pathname.match(/^\/forum\/users\/(\d+)\/?$/)?.[1] || '';
      } catch (_) { /* Ignore malformed profile links. */ }
    }
    if (id && currentAccount.id) return id === currentAccount.id;
    return !!name && name === currentAccount.username;
  }

  function saveSettings() {
    if (isUserscript) {
      GM_setValue('settings', { enabled: settings.enabled, theme: settings.theme, tabDisguise: settings.tabDisguise });
      return;
    }
    const storage = api?.storage?.local;
    if (!storage) return;
    try {
      const result = storage.set({ enabled: settings.enabled, theme: settings.theme, tabDisguise: settings.tabDisguise });
      if (result?.catch) result.catch(() => {});
    } catch (_) { /* The theme still works for this page. */ }
  }

  function setTabDisguise(enabled) {
    settings.tabDisguise = enabled;
    if (enabled && isForum()) applyTabIdentity();
    else restoreTabIdentity();
    saveSettings();
    if (tabMenuItem) tabMenuItem.setAttribute('aria-checked', String(enabled));
    syncNativeSettingsMenu();
  }

  function setChatLayout(enabled) {
    if (!enabled && themeMenu) closeThemeMenu();
    if (enabled) {
      // Let the site's account popover dismiss before replacing the header.
      const popup = document.querySelector('[data-gcv-native-settings]')?.closest('.MenuSurface-paper');
      popup?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      document.body?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    }
    settings.enabled = enabled;
    saveSettings();
    sync();
  }

  function cleanNativeClone(node) {
    for (const item of [node, ...node.querySelectorAll('*')]) {
      for (const attribute of ['id', 'name', 'for', 'aria-labelledby', 'aria-describedby', 'aria-controls']) {
        item.removeAttribute(attribute);
      }
    }
    return node;
  }

  function replaceNativeIcon(container, name) {
    const previous = container.querySelector('svg');
    if (!previous) return;
    const replacement = icon(name);
    replacement.setAttribute('class', previous.getAttribute('class') || 'MuiSvgIcon-root');
    replacement.setAttribute('focusable', 'false');
    previous.replaceWith(replacement);
  }

  function nativeSettingsControls(menu, options) {
    // Reuse the site's own menu row and switch classes so theme, spacing,
    // hover states and switch colors follow the current GYE theme.
    const rowTemplate = options.find(node => node.matches('a.MuiButtonBase-root') && node.querySelector('.MuiPaper-root p'));
    let layout;
    if (rowTemplate) {
      layout = cleanNativeClone(rowTemplate.cloneNode(true));
      for (const attribute of ['href', 'target', 'rel']) layout.removeAttribute(attribute);
      layout.setAttribute('role', 'button');
      layout.tabIndex = 0;
      layout.querySelector('.MuiPaper-root p').textContent = 'Show Google Chat';
      replaceNativeIcon(layout, 'chat');
      layout.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          layout.click();
        }
      });
    } else {
      layout = element('button', 'gcv-native-fallback-row', 'Show Google Chat');
      layout.type = 'button';
    }
    layout.setAttribute('data-gcv-layout-switch', '');
    layout.setAttribute('data-gcv-native-settings', 'layout');
    layout.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      setChatLayout(true);
    });
    const template = menu.querySelector('label.MuiFormControlLabel-root .MuiSwitch-root')?.closest('label');
    let label, checkbox;
    if (template) {
      label = cleanNativeClone(template.cloneNode(true));
      checkbox = label.querySelector('input[type="checkbox"]');
      const text = label.querySelectorAll('.MuiTypography-body2');
      if (text[0]) text[0].textContent = 'Disguise browser tab';
      if (text[1]) text[1].textContent = 'Use the Google Chat tab title and icon';
      replaceNativeIcon(label, 'tab');
    }
    if (!checkbox) {
      label = element('label', 'gcv-native-fallback-switch');
      checkbox = element('input');
      checkbox.type = 'checkbox';
      const caption = element('span', 'gcv-native-switch-label');
      caption.append(element('span', '', 'Disguise browser tab'),
        element('small', '', 'Use the Google Chat tab title and icon'));
      label.append(caption, checkbox, element('span', 'gcv-native-switch-track'));
    }
    checkbox.setAttribute('aria-label', 'Disguise browser tab');
    checkbox.addEventListener('change', () => setTabDisguise(checkbox.checked));
    label.setAttribute('data-gcv-native-settings', 'tab');
    // The account popup itself is a two-column profile grid. Its menu rows
    // live in a nested container spanning that grid, alongside Journal and
    // Log out. Inserting into the outer grid puts the controls side by side.
    return { parent: rowTemplate?.parentElement || template?.parentElement || menu, controls: [layout, label] };
  }

  function syncNativeSettingsMenu() {
    const existing = [...document.querySelectorAll('[data-gcv-native-settings]')];
    if (!settingsReady || settings.enabled || !isForum()) {
      existing.forEach(node => node.remove());
      return;
    }
    for (const menu of document.querySelectorAll('.MenuSurface-paper')) {
      const options = [...menu.querySelectorAll('a, button, [role="button"]')];
      if (!options.some(node => node.textContent.trim() === 'Manage Account') ||
          !options.some(node => node.textContent.trim() === 'Log out')) continue;
      menu.setAttribute('data-gcv-native-account-popup', '');
      let controls = menu.querySelector('[data-gcv-native-settings="tab"]');
      if (!controls || !menu.querySelector('[data-gcv-native-settings="layout"]')) {
        menu.querySelectorAll('[data-gcv-native-settings]').forEach(node => node.remove());
        const additions = nativeSettingsControls(menu, options);
        additions.parent.append(...additions.controls);
        controls = additions.controls[1];
      }
      const checkbox = controls.querySelector('input');
      if (checkbox.checked !== settings.tabDisguise) checkbox.checked = settings.tabDisguise;
      controls.querySelector('.MuiSwitch-switchBase')?.classList.toggle('Mui-checked', settings.tabDisguise);
    }
  }

  function applyTheme() {
    markAttribute(root, 'data-gcv-theme', settings.theme === 'system'
      ? (media.matches ? 'dark' : 'light') : settings.theme);
    syncHostTheme();
    if (themeMenu) {
      for (const item of themeMenu.querySelectorAll('[data-theme]')) {
        item.setAttribute('aria-checked', String(item.dataset.theme === settings.theme));
      }
    }
    tabMenuItem?.setAttribute('aria-checked', String(settings.tabDisguise));
    const chipLabel = themeChip?.querySelector('span');
    const label = settings.theme[0].toUpperCase() + settings.theme.slice(1);
    if (chipLabel && chipLabel.textContent !== label) chipLabel.textContent = label;
  }

  function closeThemeMenu() {
    if (!themeMenu) return;
    themeMenu.hidden = true;
    themeButton.setAttribute('aria-expanded', 'false');
    themeChip?.setAttribute('aria-expanded', 'false');
  }

  function closeHeaderMenus() {
    closeThemeMenu();
    for (const [menu, trigger] of [[toolsMenu, toolsButton], [helpMenu, helpButton]]) {
      if (!menu) continue;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
  }

  function toggleHeaderMenu(menu, trigger) {
    const opening = menu.hidden || (menu === themeMenu && themeOpener !== trigger);
    closeHeaderMenus();
    if (!opening) return;
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    if (menu === themeMenu) {
      themeOpener = trigger;
      themeButton.setAttribute('aria-expanded', 'true');
      themeChip.setAttribute('aria-expanded', 'true');
      menu.querySelector('[aria-checked="true"]')?.focus();
    } else menu.querySelector('button, a')?.focus();
  }

  function closeMobileRail() {
    delete root.dataset.gcvOpen;
    syncHostTheme();
    if (matchMedia('(max-width: 780px)').matches) menuButton?.setAttribute('aria-expanded', 'false');
  }

  function toggleRail() {
    if (matchMedia('(max-width: 780px)').matches) {
      const open = !root.hasAttribute('data-gcv-open');
      root.toggleAttribute('data-gcv-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    } else {
      const collapsed = root.toggleAttribute('data-gcv-collapsed', !root.hasAttribute('data-gcv-collapsed'));
      menuButton.setAttribute('aria-expanded', String(!collapsed));
    }
    syncHostTheme();
  }

  function chatMark() {
    const lockup = element('span', 'gcv-chat-lockup');
    lockup.setAttribute('aria-hidden', 'true');
    for (const theme of ['light', 'dark']) {
      const image = element('img', 'gcv-chat-lockup-' + theme);
      image.src = artwork['chat-' + theme];
      image.alt = '';
      image.width = 95;
      image.height = 40;
      lockup.append(image);
    }
    return lockup;
  }

  function closeThreadSearch() {
    if (!threadSearch) return;
    threadSearch.hidden = true;
    root.removeAttribute('data-gcv-thread-search');
    paneSearch?.setAttribute('aria-expanded', 'false');
    for (const node of forumQueryAll('[data-gcv-search-current]')) node.removeAttribute('data-gcv-search-current');
    searchMatches = [];
    searchIndex = -1;
    syncHostTheme();
  }

  function updateThreadSearch(move = 0, scroll = false) {
    if (!threadSearch || threadSearch.hidden) return;
    const query = threadSearchInput.value.trim().toLocaleLowerCase();
    const previous = searchMatches[searchIndex];
    for (const node of forumQueryAll('[data-gcv-search-current]')) node.removeAttribute('data-gcv-search-current');
    searchMatches = query ? forumQueryAll('.PostContent-root').filter(node =>
      node.textContent.toLocaleLowerCase().includes(query)) : [];
    if (!searchMatches.length) searchIndex = -1;
    else if (move) searchIndex = (Math.max(0, searchIndex) + move + searchMatches.length) % searchMatches.length;
    else searchIndex = Math.max(0, searchMatches.indexOf(previous));
    const current = searchMatches[searchIndex];
    current?.setAttribute('data-gcv-search-current', '');
    const count = query ? (current ? `${searchIndex + 1} of ${searchMatches.length} messages` : 'No matches') : '';
    if (threadSearchCount.textContent !== count) threadSearchCount.textContent = count;
    searchPrevious.disabled = searchNext.disabled = searchMatches.length < 2;
    if (scroll) current?.scrollIntoView?.({ block: 'center' });
  }

  function openComposer(tool = '') {
    const reply = nativeButton('Reply to thread');
    if (!reply) return;
    pendingComposerTool = tool || 'text';
    if (tool && !['add', 'options'].includes(tool)) root.setAttribute('data-gcv-tools-open', '');
    reply.click();
    schedule();
    setTimeout(() => {
      if (pendingComposerTool && !forumQueryAll('.ExpandableModal-root:has(.tiptap)').length) {
        pendingComposerTool = '';
        root.removeAttribute('data-gcv-tools-open');
        syncHostTheme();
      }
    }, 3000);
  }

  function nativeComposerButton(label) {
    return forumQueryAll('.ExpandableModal-root:has(.tiptap) button').find(node =>
      !node.disabled && (node.getAttribute('aria-label') || node.title || node.textContent).trim() === label);
  }

  function closeComposerAddMenu(restoreFocus = false) {
    if (!composeAddMenu) return;
    composeAddMenu.hidden = true;
    composePlus?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) composePlus?.focus();
  }

  function closeComposerOptions(restoreFocus = false) {
    if (!composeOptionsMenu) return;
    composeOptionsMenu.hidden = true;
    composeOptions?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) composeOptions?.focus();
  }

  function toggleComposerOptions(force) {
    if (!composeOptionsMenu) return;
    const open = typeof force === 'boolean' ? force : composeOptionsMenu.hidden;
    closeComposerAddMenu();
    if (open) {
      for (const item of composeOptionsMenu.querySelectorAll('[data-native-option]')) {
        item.hidden = !nativeComposerOption(item.dataset.nativeOption);
      }
    }
    composeOptionsMenu.hidden = !open;
    composeOptions?.setAttribute('aria-expanded', String(open));
    if (open) composeOptionsMenu.querySelector('button:not([hidden])')?.focus();
  }

  function nativeComposerOption(label) {
    if (label === 'Expand editor') {
      return forumQueryAll('.ExpandableModal-root:has(.tiptap) .ExpandableModal-header button').find(node => !node.disabled);
    }
    return nativeComposerButton(label === 'Cancel reply' ? 'Cancel' : label);
  }

  function useComposerOption(label) {
    const control = nativeComposerOption(label);
    closeComposerOptions();
    control?.click();
  }

  function toggleComposerAddMenu(force) {
    if (!composeAddMenu) return;
    const open = typeof force === 'boolean' ? force : composeAddMenu.hidden;
    if (open) closeComposerOptions();
    if (open) {
      for (const item of composeAddMenu.querySelectorAll('[data-native-tool]')) {
        item.hidden = !nativeComposerButton(item.dataset.nativeTool);
      }
    }
    composeAddMenu.hidden = !open;
    composePlus?.setAttribute('aria-expanded', String(open));
    if (open) composeAddMenu.querySelector('button:not([hidden])')?.focus();
  }

  function useComposerTool(label) {
    const control = nativeComposerButton(label);
    closeComposerAddMenu();
    if (!control) return;
    root.setAttribute('data-gcv-tools-open', '');
    composeFormat?.setAttribute('aria-pressed', 'true');
    syncHostTheme();
    control.click();
  }

  function colorIndex(title) {
    let hash = 0;
    for (const character of title) hash = (hash * 31 + character.codePointAt(0)) >>> 0;
    return hash % 6;
  }

  function buildShell() {
    if (shell?.isConnected) return;
    shell = element('div');
    shell.id = 'gcv-shell';
    shell.dataset.gcvVersion = '0.14.18';
    const header = element('header', 'gcv-top');
    menuButton = button('Toggle navigation', 'menu', toggleRail);
    menuButton.setAttribute('aria-controls', 'gcv-rail');
    menuButton.setAttribute('aria-expanded', matchMedia('(max-width: 780px)').matches ? 'false' : 'true');
    const brand = element('a', 'gcv-brand');
    brand.href = '/forum/threads';
    brand.title = 'Guard Their Eyes 0.14.18';
    brand.setAttribute('aria-label', 'Chat home');
    brand.append(chatMark());
    brand.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate('/forum/threads');
      closeMobileRail();
    });
    const search = element('form', 'gcv-search');
    search.setAttribute('role', 'search');
    const input = element('input');
    input.type = 'search';
    input.placeholder = 'Search chat';
    input.setAttribute('aria-label', 'Search forum threads and posts');
    input.autocomplete = 'off';
    const submit = element('button', 'gcv-search-submit');
    submit.type = 'submit';
    submit.setAttribute('aria-label', 'Search');
    submit.append(icon('search'));
    search.append(submit, input);
    search.addEventListener('submit', event => {
      event.preventDefault();
      const query = input.value.trim();
      if (!query) { input.focus(); return; }
      pendingSearch = query;
      pendingUntil = Date.now() + 10000;
      if (location.pathname !== '/forum/search') navigate('/forum/search');
      else schedule();
      input.value = '';
      schedule();
    });
    const actions = element('div', 'gcv-actions');
    themeChip = button('Choose color theme', null, () => toggleHeaderMenu(themeMenu, themeChip), 'gcv-theme-chip');
    themeChip.append(element('i', 'gcv-theme-dot'), element('span', '', 'System'), icon('next'));
    themeChip.setAttribute('aria-haspopup', 'menu');
    themeChip.setAttribute('aria-expanded', 'false');
    themeButton = button('Settings', 'settings', () => toggleHeaderMenu(themeMenu, themeButton));
    themeButton.setAttribute('aria-haspopup', 'menu');
    themeButton.setAttribute('aria-expanded', 'false');
    themeMenu = element('div', 'gcv-theme-menu');
    themeMenu.setAttribute('role', 'menu');
    themeMenu.setAttribute('aria-label', 'Settings');
    themeMenu.hidden = true;
    for (const [value, label] of [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']]) {
      const item = element('button', '', label);
      item.type = 'button';
      item.dataset.theme = value;
      item.setAttribute('role', 'menuitemradio');
      item.addEventListener('click', () => {
        settings.theme = value;
        applyTheme();
        saveSettings();
        closeThemeMenu();
        themeOpener?.focus();
      });
      themeMenu.append(item);
    }
    tabMenuItem = button('Disguise browser tab', 'tab', () => {
      setTabDisguise(!settings.tabDisguise);
      closeThemeMenu();
      themeOpener?.focus();
    }, 'gcv-menu-action');
    tabMenuItem.setAttribute('role', 'menuitemcheckbox');
    tabMenuItem.setAttribute('aria-checked', String(settings.tabDisguise));
    const tabLabel = element('span', 'gcv-settings-label');
    tabLabel.append(element('span', '', 'Disguise browser tab'),
      element('small', '', 'Use the Google Chat tab title and icon'));
    tabMenuItem.append(tabLabel);
    const tabSwitch = element('span', 'gcv-settings-switch');
    tabSwitch.setAttribute('aria-hidden', 'true');
    tabMenuItem.append(tabSwitch);
    themeMenu.append(tabMenuItem);
    const original = button('Show original forum', 'original', () => {
      setChatLayout(false);
    }, 'gcv-menu-action');
    original.setAttribute('role', 'menuitem');
    original.append(element('span', '', 'Show original forum'));
    themeMenu.append(original);
    const profile = element('a', 'gcv-profile');
    profile.href = '/forum/profile';
    profile.setAttribute('aria-label', 'Forum profile');
    profile.title = 'Forum profile';
    profile.textContent = 'P';
    profile.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate('/forum/profile');
    });
    helpButton = button('Chat view help', 'help', () => toggleHeaderMenu(helpMenu, helpButton));
    helpButton.setAttribute('aria-expanded', 'false');
    helpMenu = element('div', 'gcv-header-popover gcv-help-popover');
    helpMenu.setAttribute('role', 'dialog');
    helpMenu.setAttribute('aria-label', 'Chat view help');
    helpMenu.hidden = true;
    const helpClose = button('Close help', 'close', () => { closeHeaderMenus(); helpButton.focus(); });
    helpMenu.append(helpClose, element('strong', '', 'Chat view help'),
      element('p', '', 'Search chat finds forum threads and posts. Use Thread on a list to show sorting and filters. Settings changes colors, tab disguise, or the forum layout.'));
    toolsButton = button('Apps', 'apps', () => toggleHeaderMenu(toolsMenu, toolsButton));
    toolsButton.setAttribute('aria-expanded', 'false');
    toolsMenu = element('div', 'gcv-header-popover gcv-tools-popover');
    toolsMenu.setAttribute('role', 'navigation');
    toolsMenu.setAttribute('aria-label', 'Apps');
    toolsMenu.hidden = true;
    actions.append(themeChip, helpButton, themeButton, toolsButton, profile, themeMenu, helpMenu, toolsMenu);
    header.append(menuButton, brand, search, actions);
    rail = element('aside', 'gcv-rail');
    rail.id = 'gcv-rail';
    rail.setAttribute('aria-label', 'Chat navigation');
    toolRail = element('aside', 'gcv-tool-rail');
    toolRail.setAttribute('aria-label', 'More apps');
    scrim = button('Close navigation', null, closeMobileRail, 'gcv-scrim');
    paneHeader = element('header', 'gcv-pane-header');
    paneHeader.hidden = true;
    paneBack = button('Back to threads', 'back', () => navigate(paneBackHref));
    paneAvatar = element('span', 'gcv-pane-avatar');
    paneAvatar.setAttribute('aria-hidden', 'true');
    paneTitle = element('h1', 'gcv-pane-title');
    paneDetails = button('Show details', 'details', () => {
      root.toggleAttribute('data-gcv-details-open');
      syncHostTheme();
      updateDetailsButton();
    });
    paneSearch = button('Search in conversation', 'search', () => {
      if (!threadSearch.hidden) { closeThreadSearch(); return; }
      threadSearch.hidden = false;
      root.setAttribute('data-gcv-thread-search', '');
      paneSearch.setAttribute('aria-expanded', 'true');
      syncHostTheme();
      threadSearchInput.focus();
      updateThreadSearch();
    });
    paneSearch.hidden = true;
    paneSearch.setAttribute('aria-controls', 'gcv-thread-search');
    paneSearch.setAttribute('aria-expanded', 'false');
    paneHeader.append(paneBack, paneAvatar, paneTitle, paneSearch, paneDetails);
    listHeader = element('header', 'gcv-list-header');
    listHeader.hidden = true;
    listTitle = element('h1', 'gcv-list-heading');
    unreadSwitch = button('Unread', null, () => {
      const unread = unreadSwitch.getAttribute('aria-checked') === 'true';
      navigate(unread ? '/forum/threads' : '/forum/threads?filter=unread');
    }, 'gcv-unread-switch');
    unreadSwitch.setAttribute('role', 'switch');
    unreadSwitch.setAttribute('aria-checked', 'false');
    unreadSwitch.append(element('span', '', 'Unread'), element('span', 'gcv-switch-track'));
    listFilters = button('Thread filters', 'filter', () => {
      const open = root.toggleAttribute('data-gcv-list-filters', !root.hasAttribute('data-gcv-list-filters'));
      if (!open) root.removeAttribute('data-gcv-details-open');
      listFilters.setAttribute('aria-expanded', String(open));
      syncHostTheme();
      updateDetailsButton();
    }, 'gcv-list-filter-button');
    listFilters.append(element('span', '', 'Thread'));
    listFilters.setAttribute('aria-expanded', 'false');
    listDetails = button('Show forum information', 'details', () => {
      root.toggleAttribute('data-gcv-details-open');
      syncHostTheme();
      updateDetailsButton();
    });
    listHeader.append(listTitle, unreadSwitch, listFilters, listDetails);
    threadSearch = element('div', 'gcv-thread-search');
    threadSearch.id = 'gcv-thread-search';
    threadSearch.hidden = true;
    threadSearch.setAttribute('role', 'search');
    threadSearch.setAttribute('aria-label', 'Search loaded messages');
    threadSearchInput = element('input');
    threadSearchInput.type = 'search';
    threadSearchInput.placeholder = 'Search loaded messages';
    threadSearchInput.setAttribute('aria-label', 'Search loaded messages');
    threadSearchInput.addEventListener('input', () => {
      searchIndex = -1;
      searchMatches = [];
      updateThreadSearch(0, true);
    });
    threadSearchInput.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeThreadSearch();
        paneSearch.focus();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        updateThreadSearch(event.shiftKey ? -1 : 1, true);
      }
    });
    threadSearchCount = element('span', 'gcv-thread-search-count');
    threadSearchCount.setAttribute('aria-live', 'polite');
    searchPrevious = button('Previous matching message', 'previous', () => updateThreadSearch(-1, true));
    searchNext = button('Next matching message', 'next', () => updateThreadSearch(1, true));
    const closeSearch = button('Close conversation search', 'close', () => {
      closeThreadSearch();
      paneSearch.focus();
    });
    threadSearch.append(threadSearchInput, threadSearchCount, searchPrevious, searchNext, closeSearch);
    composeLaunch = element('div', 'gcv-compose-launch');
    const launchTools = button('Add to reply', 'add', () => openComposer('add'), 'gcv-launch-add');
    const launchInput = button('Reply to thread', null, () => openComposer(), 'gcv-compose-entry');
    launchInput.textContent = 'Reply in thread';
    const launchField = element('div', 'gcv-compose-input');
    launchField.append(launchInput,
      button('Open formatting tools', 'formatcolor', () => openComposer('format'), 'gcv-launch-tool'),
      button('Open emoji picker', 'emoji', () => openComposer('emoji'), 'gcv-launch-tool'),
      button('Choose image or file', 'image', () => openComposer('add'), 'gcv-launch-tool'),
      button('Add attachment', 'upload', () => openComposer('add'), 'gcv-launch-tool'));
    const launchSendGroup = element('div', 'gcv-launch-send-group');
    const launchOptions = button('Reply options', 'next', () => openComposer('options'), 'gcv-launch-options');
    const launchSend = button('Send message', 'send', () => {}, 'gcv-launch-send');
    launchSend.disabled = true;
    launchSend.title = 'Write a reply first';
    launchSendGroup.append(launchOptions, launchSend);
    composeLaunch.append(launchTools, launchField, launchSendGroup);
    composeLaunch.hidden = true;
    composeFormat = button('Formatting tools', 'formatcolor', () => {
      closeComposerAddMenu();
      const open = root.toggleAttribute('data-gcv-tools-open');
      composeFormat.setAttribute('aria-pressed', String(open));
      syncHostTheme();
    }, 'gcv-format-toggle');
    composeFormat.setAttribute('aria-pressed', 'false');
    // Keep the editor selection when formatting is opened with a pointer.
    composeFormat.addEventListener('mousedown', event => event.preventDefault());
    composePlus = button('Add to reply', 'add', () => toggleComposerAddMenu(), 'gcv-compose-plus');
    composePlus.setAttribute('aria-haspopup', 'menu');
    composePlus.setAttribute('aria-expanded', 'false');
    composeEmoji = button('Open emoji picker', 'emoji', () => useComposerTool('Emoji'), 'gcv-compose-emoji');
    composeImage = button('Insert image', 'image', () => useComposerTool('Insert image'), 'gcv-compose-image');
    composeAttach = button('Attach file', 'upload', () => useComposerTool('Attach file'), 'gcv-compose-attach');
    composeOptions = button('Reply options', 'next', () => toggleComposerOptions(), 'gcv-compose-options');
    composeOptions.setAttribute('aria-haspopup', 'menu');
    composeOptions.setAttribute('aria-expanded', 'false');
    composeAddMenu = element('div', 'gcv-compose-add-menu');
    composeAddMenu.setAttribute('role', 'menu');
    composeAddMenu.hidden = true;
    for (const [label, glyph] of [['Insert image', 'image'], ['Link', 'link'], ['Attach file', 'attach']]) {
      const item = button(label, glyph, () => useComposerTool(label), 'gcv-compose-add-item');
      item.dataset.nativeTool = label;
      item.setAttribute('role', 'menuitem');
      item.append(element('span', '', label));
      composeAddMenu.append(item);
    }
    composeOptionsMenu = element('div', 'gcv-compose-options-menu');
    composeOptionsMenu.setAttribute('role', 'menu');
    composeOptionsMenu.hidden = true;
    for (const [label, glyph] of [['Save as a draft', 'original'], ['Expand editor', 'details'], ['Cancel reply', 'close']]) {
      const item = button(label, glyph, () => useComposerOption(label), 'gcv-compose-add-item');
      item.dataset.nativeOption = label;
      item.setAttribute('role', 'menuitem');
      item.append(element('span', '', label));
      composeOptionsMenu.append(item);
    }
    for (const control of [composePlus, composeEmoji, composeImage, composeAttach, composeOptions, composeAddMenu, composeOptionsMenu]) {
      control.addEventListener('mousedown', event => event.preventDefault());
    }
    shell.append(header, scrim, rail, toolRail, paneHeader, listHeader, threadSearch, composeLaunch,
      composeFormat, composePlus, composeEmoji, composeImage, composeAttach, composeOptions, composeAddMenu, composeOptionsMenu);
    document.body.append(shell);
    applyTheme();
  }

  function railLink(href, label, iconName, avatar) {
    const link = element('a', 'gcv-rail-link');
    link.href = href;
    if (avatar) {
      const badge = element('span', 'gcv-space-avatar', label.slice(0, 1).toUpperCase());
      badge.setAttribute('aria-hidden', 'true');
      link.append(badge);
    } else link.append(icon(label === 'Browse spaces' ? 'browse' : iconName === 'home' && location.pathname + location.search !== href ? 'homeOutline' : iconName));
    link.append(element('span', 'gcv-link-label', label));
    if (isCurrentRoute(href)) link.setAttribute('aria-current', 'page');
    else if (href.startsWith('/forum/categories/') &&
      location.pathname.startsWith('/forum/threads/' + href.slice('/forum/categories/'.length) + '/')) {
      link.setAttribute('aria-current', 'location');
    }
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(href);
      closeMobileRail();
    });
    return link;
  }

  function group(title, entries) {
    const details = element('details', 'gcv-group');
    details.open = true;
    details.append(element('summary', '', title));
    for (const entry of entries) details.append(railLink(...entry));
    return details;
  }

  // GYE's full-page chat and its popup share the same native conversation
  // editor. Mount one instance on demand so sending, replies and attachments
  // continue to use the site's own controls and session.
  const nativeChatStyle = "/* Scoped to the native conversation's shadow root. */\n:host {\n  display: block !important;\n  width: 100% !important;\n  height: 100% !important;\n  min-height: 0 !important;\n  background: var(--gcv-pane) !important;\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n}\n.DesktopLayout-root, .DesktopLayout-mainArea, .ViewLayout-middleArea {\n  background: var(--gcv-pane) !important;\n  min-width: 0 !important;\n  min-height: 0 !important;\n}\n.DesktopLayout-root { width: 100% !important; height: 100% !important; }\n.DesktopLayout-mainArea > .MuiBox-root { background: var(--gcv-pane) !important; }\n.DesktopLayout-leftSidebar, .DesktopLayout-rightSidebar, .ViewLayout-topArea { display: none !important; }\n.DesktopLayout-mainArea { flex: 1 1 100% !important; width: 100% !important; height: 100% !important; }\n.MuiTypography-root, .ProseMirror { font-family: var(--gcv-font) !important; }\n.MuiPaper-root, .MuiMenu-paper, .MuiPopover-paper {\n  background-color: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n}\n.ViewLayout-middleArea .MuiTypography-root { color: var(--gcv-fg) !important; }\n\n/* Match the thread view's sender line, compact text, and asymmetric corners.\n   Only recognized message papers receive these rules. */\n[data-gcv-dm-row] {\n  align-items: flex-start !important;\n  padding-top: 22px !important;\n  margin-bottom: 6px !important;\n}\n[data-gcv-dm-row] > .UserAvatarWithOnlineIndicator-root {\n  flex-shrink: 0 !important;\n}\n[data-gcv-dm-bubble] {\n  position: relative !important;\n  overflow: visible !important;\n  max-width: min(78%, 760px) !important;\n  padding: 8px 12px !important;\n  border: 0 !important;\n  box-shadow: none !important;\n  background: var(--gcv-bubble) !important;\n  color: var(--gcv-fg) !important;\n  border-radius: 20px 20px 20px 4px !important;\n}\n[data-gcv-dm-bubble][data-gcv-dm-mine] {\n  background: var(--gcv-own-bubble) !important;\n  border-radius: 20px 20px 4px 20px !important;\n}\n[data-gcv-dm-bubble][data-gcv-dm-continues] { border-bottom-left-radius: 4px !important; }\n[data-gcv-dm-bubble][data-gcv-dm-continuation] { border-top-left-radius: 4px !important; }\n[data-gcv-dm-bubble][data-gcv-dm-mine][data-gcv-dm-continues] {\n  border-bottom-left-radius: 20px !important;\n  border-bottom-right-radius: 4px !important;\n}\n[data-gcv-dm-bubble][data-gcv-dm-mine][data-gcv-dm-continuation] {\n  border-top-left-radius: 20px !important;\n  border-top-right-radius: 4px !important;\n}\n[data-gcv-dm-bubble]::before {\n  content: attr(data-gcv-dm-heading);\n  position: absolute;\n  bottom: calc(100% + 2px);\n  left: 0;\n  color: var(--gcv-muted);\n  font: 500 14px/20px var(--gcv-font);\n  white-space: nowrap;\n  pointer-events: none;\n}\n[data-gcv-dm-bubble][data-gcv-dm-mine]::before { left: auto; right: 0; }\n[data-gcv-dm-bubble][data-gcv-dm-continuation]::before { display: none; }\n[data-gcv-dm-row]:has([data-gcv-dm-continuation]) {\n  padding-top: 2px !important;\n  margin-bottom: 3px !important;\n}\n[data-gcv-dm-row]:has([data-gcv-dm-continuation]) > .UserAvatarWithOnlineIndicator-root {\n  visibility: hidden !important;\n}\n[data-gcv-dm-bubble] > .MuiBox-root {\n  display: block !important;\n  padding: 0 !important;\n}\n[data-gcv-dm-content] {\n  font: 400 14px/20px var(--gcv-font) !important;\n  color: var(--gcv-fg) !important;\n  overflow-wrap: anywhere;\n}\n[data-gcv-dm-content] .MuiTypography-root {\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n[data-gcv-dm-content] p { margin: 0 0 8px !important; }\n[data-gcv-dm-content] p:last-child { margin-bottom: 0 !important; }\n[data-gcv-dm-quote] {\n  padding: 8px 10px !important;\n  margin: 0 0 6px !important;\n  border: 0 !important;\n  border-radius: 14px 14px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n  color: var(--gcv-fg) !important;\n}\n[data-gcv-dm-bubble]:has([data-gcv-dm-quote]) { padding: 4px 4px 8px !important; }\n[data-gcv-dm-bubble]:has([data-gcv-dm-quote]) [data-gcv-dm-content] { margin-inline: 8px; }\n[data-gcv-dm-quote] .MuiTypography-caption { color: var(--gcv-quote-mark) !important; }\n[data-gcv-dm-time] {\n  position: absolute !important;\n  width: 1px !important;\n  height: 1px !important;\n  padding: 0 !important;\n  overflow: hidden !important;\n  clip-path: inset(50%) !important;\n  white-space: nowrap !important;\n}\n[data-gcv-dm-footer] {\n  display: flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  margin: 0 !important;\n  padding: 0 !important;\n}\n[data-gcv-dm-footer]:not(:has(button, [role=\"button\"], img, svg)) { display: none !important; }\n[data-gcv-dm-native-menu] {\n  position: absolute !important;\n  top: 0 !important;\n  right: 4px !important;\n  width: 32px !important;\n  height: 32px !important;\n  opacity: 0 !important;\n  pointer-events: none !important;\n}\n[data-gcv-dm-native-menu]:focus-within {\n  opacity: 1 !important;\n  pointer-events: auto !important;\n  background: var(--gcv-action-surface) !important;\n  border-radius: 20px !important;\n}\n[data-gcv-dm-native-menu]:has([role=\"menuitem\"]) {\n  opacity: 1 !important;\n  pointer-events: auto !important;\n}\n[data-gcv-dm-native-menu]:has([role=\"menuitem\"]):not(:focus-within) > button { opacity: 0 !important; }\n.MuiMenu-paper, .MuiPopover-paper { border-radius: 16px !important; }\n.MuiMenuItem-root { font: 500 14px/20px var(--gcv-font) !important; }\n\n/* Keep the editor native, with the same rounded compose surface as threads. */\n.MuiBox-root:has(> form .ProseMirror) {\n  background: var(--gcv-pane) !important;\n  padding: 12px clamp(12px, 3vw, 32px) !important;\n}\nform:has(.ProseMirror) {\n  background: var(--gcv-compose-bg) !important;\n  border: 0 !important;\n  border-radius: 32px !important;\n  box-shadow: none !important;\n}\nform:has(.ProseMirror) > .MuiBox-root { padding: 6px 12px !important; }\nform:has(.ProseMirror) > .MuiBox-root > .MuiBox-root {\n  display: flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  min-height: 40px !important;\n}\nform:has(.ProseMirror) > .MuiBox-root > .MuiBox-root > .MuiBox-root:has(.ProseMirror) {\n  order: 0 !important;\n  flex: 1 1 0 !important;\n  min-width: 0 !important;\n}\nform:has(.ProseMirror) > .MuiBox-root > .MuiBox-root > button:first-child { order: 2 !important; }\nform:has(.ProseMirror) > .MuiBox-root > .MuiBox-root > .MuiBox-root:not(:has(.ProseMirror)) {\n  order: 3 !important;\n}\nform:has(.ProseMirror) > .MuiBox-root > .MuiBox-root > button:last-child { order: 4 !important; }\n.MuiBox-root:has(> form .ProseMirror) > .MuiTypography-root {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\nform:has(.ProseMirror) .MuiIconButton-root { color: var(--gcv-muted) !important; }\n.ProseMirror {\n  color: var(--gcv-fg) !important;\n  caret-color: var(--gcv-accent) !important;\n  font-size: 14px !important;\n  line-height: 20px !important;\n}\n.ProseMirror .is-editor-empty:first-child::before { color: var(--gcv-muted) !important; }\n";

  // The chat editor belongs to GYE. Annotate its message elements without
  // replacing React children, and delegate actions to the native menu.
  function decorateNativeChat(shadow) {
    const tools = element('div', 'gcv-direct-tools');
    tools.hidden = true;
    tools.setAttribute('role', 'toolbar');
    tools.setAttribute('aria-label', 'Message actions');
    let active = null, hideTimer = 0, actionTimer = 0, frame = 0;
    let marks = new Map();
    const hide = () => {
      clearTimeout(hideTimer);
      tools.hidden = true;
      active = null;
    };
    const laterHide = () => {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, 150);
    };
    const nativeTrigger = bubble => bubble?.querySelector(
      '[data-gcv-dm-native-menu] > button.MuiIconButton-root'
    );
    const openMenu = () => {
      const trigger = nativeTrigger(active);
      if (trigger?.isConnected) trigger.click();
    };
    const reply = () => {
      const bubble = active;
      const trigger = nativeTrigger(bubble);
      if (!trigger?.isConnected) return;
      const previousItems = new Set([
        ...shadow.querySelectorAll('[role="menuitem"]'),
        ...document.querySelectorAll('[role="menuitem"]')
      ]);
      trigger.click();
      clearTimeout(actionTimer);
      let attempts = 0;
      const findReply = () => {
        if (!bubble.isConnected || ++attempts > 20) return;
        const menu = bubble.querySelector('[data-gcv-dm-native-menu]');
        const items = [
          ...(menu?.querySelectorAll('[role="menuitem"]') || []),
          ...shadow.querySelectorAll('[role="menuitem"]'),
          ...document.querySelectorAll('[role="menuitem"]')
        ];
        const item = items.find(node => !previousItems.has(node) && /^reply$/i.test(node.textContent.trim()));
        if (item) { item.click(); hide(); return; }
        actionTimer = setTimeout(findReply, 30);
      };
      actionTimer = setTimeout(findReply, 30);
    };
    const actions = element('div', 'gcv-direct-tool-actions');
    actions.append(
      button('Reply', 'reply', reply),
      button('More message actions', 'more', openMenu)
    );
    tools.append(button('Add reaction', 'emoji', openMenu), actions);
    directPaneBody.append(tools);
    const show = bubble => {
      if (!nativeTrigger(bubble)) return;
      clearTimeout(hideTimer);
      active = bubble;
      tools.hidden = false;
      tools.firstElementChild.hidden = bubble.hasAttribute('data-gcv-dm-mine');
      const bounds = bubble.getBoundingClientRect();
      const pane = directPaneBody.getBoundingClientRect();
      const width = tools.offsetWidth || 112;
      const edge = bubble.hasAttribute('data-gcv-dm-mine') ? bounds.right - width : bounds.left;
      tools.style.left = Math.max(4, Math.min(edge - pane.left, pane.width - width - 4)) + 'px';
      tools.style.top = Math.max(0, bounds.top - pane.top - 36) + 'px';
    };
    const over = event => {
      const bubble = event.target.closest?.('[data-gcv-dm-bubble]');
      if (bubble && bubble !== active) show(bubble);
      else if (bubble) clearTimeout(hideTimer);
    };
    const out = event => {
      if (event.pointerType === 'touch') return;
      if (active && !active.contains(event.relatedTarget) && !tools.contains(event.relatedTarget)) laterHide();
    };
    const touch = event => { if (event.pointerType === 'touch') over(event); };
    const outside = event => {
      if (active && !event.composedPath().includes(active) && !event.composedPath().includes(tools)) hide();
    };
    const enterTools = () => clearTimeout(hideTimer);
    const leaveTools = event => {
      if (!active?.contains(event.relatedTarget) && !tools.contains(event.relatedTarget)) laterHide();
    };
    const annotate = () => {
      frame = 0;
      const next = new Map();
      const mark = (node, attr, value = '') => {
        if (!node) return;
        if (!next.has(node)) next.set(node, new Set());
        next.get(node).add(attr);
        if (node.getAttribute(attr) !== value) node.setAttribute(attr, value);
      };
      let previous = null;
      for (const bubble of shadow.querySelectorAll(
        '[data-testid="virtuoso-item-list"] .MuiBox-root > .MuiPaper-root'
      )) {
        const row = bubble.parentElement;
        const body = bubble.firstElementChild;
        if (!body) continue;
        const footer = [...body.children].find(child => child.querySelector(':scope > .MuiTypography-caption'));
        const time = footer?.querySelector(':scope > .MuiTypography-caption');
        if (!time) continue;
        const menu = [...body.children].find(child => child.querySelector(':scope > button.MuiIconButton-root'));
        const content = footer.previousElementSibling;
        if (!content || content === menu) continue;
        const avatar = row.querySelector(':scope > .UserAvatarWithOnlineIndicator-root');
        const mine = !avatar;
        const name = mine ? 'You' : avatar.getAttribute('aria-label') ||
          avatar.querySelector('[aria-label], img[alt]')?.getAttribute('aria-label') ||
          avatar.querySelector('img[alt]')?.getAttribute('alt') || directPaneTitle.textContent;
        const portrait = avatar?.querySelector('img[src]');
        if (portrait && directPaneAvatar && !directPaneAvatar.querySelector('img')) {
          const image = document.createElement('img');
          image.src = portrait.src;
          image.alt = '';
          directPaneAvatar.replaceChildren(image);
        }
        mark(row, 'data-gcv-dm-row');
        mark(bubble, 'data-gcv-dm-bubble');
        mark(bubble, 'data-gcv-dm-heading', name + ' · ' + time.textContent.trim());
        if (mine) mark(bubble, 'data-gcv-dm-mine');
        const item = bubble.closest('[data-item-index], [data-index]') || row;
        const stamp = time.textContent.trim();
        if (previous && item.previousElementSibling === previous.item &&
            name === previous.name && stamp && stamp === previous.stamp) {
          mark(bubble, 'data-gcv-dm-continuation');
          mark(previous.bubble, 'data-gcv-dm-continues');
        }
        previous = { bubble, item, name, stamp };
        mark(content, 'data-gcv-dm-content');
        mark(footer, 'data-gcv-dm-footer');
        mark(time, 'data-gcv-dm-time');
        if (menu) mark(menu, 'data-gcv-dm-native-menu');
        const quote = content.previousElementSibling;
        if (quote && quote !== menu && quote.querySelector('.MuiTypography-root')) mark(quote, 'data-gcv-dm-quote');
      }
      for (const [node, attrs] of marks) {
        for (const attr of attrs) if (!next.get(node)?.has(attr)) node.removeAttribute(attr);
      }
      marks = next;
      if (active && (!active.isConnected || !nativeTrigger(active))) hide();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(annotate);
    };
    const observer = new MutationObserver(records => {
      if (records.some(record => record.target.closest?.('[data-testid="virtuoso-item-list"]') ||
        [...record.addedNodes].some(node => node.nodeType === 1 &&
          (node.matches('[data-testid="virtuoso-item-list"]') || node.querySelector('[data-testid="virtuoso-item-list"]'))))) schedule();
    });
    observer.observe(shadow, { childList: true, subtree: true, characterData: true });
    shadow.addEventListener('pointerover', over);
    shadow.addEventListener('pointerout', out);
    shadow.addEventListener('pointerdown', touch);
    shadow.addEventListener('scroll', hide, true);
    document.addEventListener('pointerdown', outside, true);
    tools.addEventListener('pointerenter', enterTools);
    tools.addEventListener('pointerleave', leaveTools);
    tools.addEventListener('focusin', enterTools);
    tools.addEventListener('focusout', leaveTools);
    window.addEventListener('resize', hide);
    annotate();
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(hideTimer);
      clearTimeout(actionTimer);
      shadow.removeEventListener('pointerover', over);
      shadow.removeEventListener('pointerout', out);
      shadow.removeEventListener('pointerdown', touch);
      shadow.removeEventListener('scroll', hide, true);
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('resize', hide);
      tools.remove();
    };
  }

  function closeDirectConversation(restoreFocus = false) {
    if (!directPane || directPane.hidden) return;
    directPane.hidden = true;
    directPaneRoute = '';
    refreshDirectRail();
    if (restoreFocus) {
      [...rail.querySelectorAll('.gcv-direct-link')].find(link => link.dataset.conversationId === directPaneId)
        ?.focus({ preventScroll: true });
    }
  }

  function destroyDirectConversation() {
    clearTimeout(directWatch);
    directWatch = 0;
    directDecorCleanup?.();
    directDecorCleanup = null;
    directPane?.remove();
    directPane = directNativeHost = null;
    directPaneId = directPaneRoute = '';
  }

  function ensureDirectPane() {
    if (directPane) return;
    directPane = element('section', 'gcv-direct-pane');
    directPane.setAttribute('aria-label', 'Direct message');
    directPane.hidden = true;
    const header = element('div', 'gcv-direct-pane-header');
    directPaneBack = button('Back to forum', 'back', () => closeDirectConversation(true));
    directPaneAvatar = element('span', 'gcv-pane-avatar');
    directPaneAvatar.setAttribute('aria-hidden', 'true');
    directPaneTitle = element('span', 'gcv-pane-title gcv-direct-pane-title');
    header.append(directPaneBack, directPaneAvatar, directPaneTitle);
    directPaneBody = element('div', 'gcv-direct-pane-body');
    directPaneStatus = element('div', 'gcv-direct-pane-status');
    directPaneStatus.setAttribute('role', 'status');
    directPaneFallback = element('a', 'gcv-direct-pane-fallback', 'Open in GYE chats');
    directPaneFallback.hidden = true;
    directPaneBody.append(directPaneStatus, directPaneFallback);
    directPane.append(header, directPaneBody);
    shell.append(directPane);
  }

  function loadNativeChat() {
    if (document.querySelector('[data-gcv-native-chat-loader]')) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://chat.app.guardyoureyes.com/chat-full-page-loader.js';
    script.setAttribute('data-gcv-native-chat-loader', '');
    script.addEventListener('error', () => script.remove(), { once: true });
    (document.head || document.documentElement).append(script);
  }

  function watchNativeChat(host, deadline) {
    if (directNativeHost !== host || !host.isConnected) return;
    const shadow = host.shadowRoot;
    if (shadow?.querySelector('.ViewLayout-middleArea')) {
      // The native element adopts its own stylesheet asynchronously. An
      // adopted sheet keeps our scoped adjustments in place across renders.
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(nativeChatStyle);
        shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
      } catch (_) {
        const style = document.createElement('style');
        style.textContent = nativeChatStyle;
        shadow.append(style);
      }
      directDecorCleanup?.();
      directDecorCleanup = decorateNativeChat(shadow);
      directPaneStatus.hidden = directPaneFallback.hidden = true;
      directWatch = 0;
      return;
    }
    if (Date.now() >= deadline) {
      directPaneStatus.textContent = 'Chat could not load here.';
      directPaneStatus.hidden = false;
      directPaneFallback.hidden = false;
      host.remove();
      directNativeHost = null;
      directWatch = 0;
      return;
    }
    directWatch = setTimeout(() => watchNativeChat(host, deadline), 100);
  }

  function openDirectConversation(conversation) {
    if (!shell || !directToken) return;
    if (directPaneId !== conversation.id && directNativeHost?.shadowRoot) {
      const editor = directNativeHost.shadowRoot.querySelector('[contenteditable="true"], textarea');
      const form = editor?.closest('form');
      const hasDraft = !!(editor && ((editor.value || editor.textContent || '').trim() ||
        editor.querySelector('img, video, audio, [data-type="attachment"], [data-type="mention"]'))) ||
        [...(form?.querySelectorAll('input[type="file"]') || [])].some(input => input.files?.length);
      if (hasDraft &&
          !window.confirm('Discard the unsent draft and switch chats?')) return;
    }
    ensureDirectPane();
    const name = directConversationName(conversation.participants);
    directPaneTitle.textContent = name;
    if (directPaneId !== conversation.id) directPaneAvatar.textContent = name[0].toUpperCase();
    directPaneRoute = location.pathname + location.search;
    directPane.hidden = false;
    directPaneFallback.href = '/chats?conversationId=' + encodeURIComponent(conversation.id);
    closeMobileRail();
    if (directPaneId === conversation.id && directNativeHost) {
      refreshDirectRail();
      directPaneBack.focus({ preventScroll: true });
      return;
    }
    clearTimeout(directWatch);
    directDecorCleanup?.();
    directDecorCleanup = null;
    directNativeHost?.remove();
    directNativeHost = null;
    directPaneId = conversation.id;
    directPaneStatus.textContent = 'Loading chat…';
    directPaneStatus.hidden = false;
    directPaneFallback.hidden = true;
    if (!/^\d+$/.test(conversation.id)) {
      directPaneStatus.textContent = 'Chat could not load here.';
      directPaneFallback.hidden = false;
      refreshDirectRail();
      directPaneBack.focus({ preventScroll: true });
      return;
    }
    const host = document.createElement('chat-full-page');
    host.setAttribute('token', directToken);
    host.setAttribute('conversation-id', conversation.id);
    host.setAttribute('init-view', 'Conversation');
    host.setAttribute('open-request-key', String(Date.now()));
    host.setAttribute('locale', document.documentElement.lang || 'en');
    host.setAttribute('is-rtl', String(document.documentElement.dir === 'rtl'));
    directNativeHost = host;
    directPaneBody.append(host);
    if (!globalThis.customElements?.get('chat-full-page')) loadNativeChat();
    watchNativeChat(host, Date.now() + 20000);
    refreshDirectRail();
    directPaneBack.focus({ preventScroll: true });
  }

  // The native full-page component announces its canonical URL. This
  // embedded view keeps the forum route and its back navigation intact.
  window.addEventListener('chat-canonicalize-url-action', event => {
    if (directPane && !directPane.hidden && directNativeHost) event.stopImmediatePropagation();
  }, true);

  function directMessagesGroup() {
    const details = element('details', 'gcv-group');
    details.open = true;
    details.append(element('summary', '', 'Messages'));
    for (const conversation of directConversations.slice(0, directVisible)) {
      const link = element('a', 'gcv-rail-link gcv-direct-link');
      link.href = '/chats?conversationId=' + encodeURIComponent(conversation.id);
      link.dataset.conversationId = conversation.id;
      const name = directConversationName(conversation.participants);
      const avatar = element('span', 'gcv-space-avatar', name[0].toUpperCase());
      avatar.setAttribute('aria-hidden', 'true');
      link.append(avatar, element('span', 'gcv-link-label', name));
      if (conversation.unread) link.append(element('span', 'gcv-direct-unread', String(conversation.unread)));
      if (directPane && !directPane.hidden && directPaneId === conversation.id) link.setAttribute('aria-current', 'page');
      link.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openDirectConversation(conversation);
      });
      details.append(link);
    }
    if (directState === 'error') {
      const retry = button('Retry loading messages', null, () => {
        syncDirectConversations(directToken, true, directFailedOffset);
      }, 'gcv-direct-retry');
      retry.textContent = 'Retry loading messages';
      retry.title = directError;
      details.append(retry);
      details.append(element('small', 'gcv-direct-error', directError));
    }
    if (directWarning && directState === 'ready') {
      const retry = button('Retry loading messages', null, () => {
        syncDirectConversations(directToken, true, 0);
      }, 'gcv-direct-retry');
      retry.textContent = 'Retry loading messages';
      details.append(element('small', 'gcv-direct-error', directWarning), retry);
    }
    if (directConversations.length > directVisible || directHasMore) {
      const more = button('Load more chats', null, () => {
        if (directState === 'loading') return;
        directVisible += directBatchSize;
        if (directVisible > directConversations.length && directHasMore) {
          syncDirectConversations(directToken, true, directOffset);
        }
        refreshDirectRail();
      }, 'gcv-direct-retry');
      more.disabled = directState === 'loading';
      more.textContent = more.disabled ? 'Loading chats…' : 'Load more chats';
      details.append(more);
    }
    if (!directConversations.length) {
      const link = element('a', 'gcv-rail-link');
      link.href = '/chats';
      link.append(icon('chat'), element('span', 'gcv-link-label',
        directState === 'loading' ? 'Loading chats…' : 'Open chats'));
      details.append(link);
    }
    return details;
  }

  // Routes and labels follow the site's More menu.
  function nativeMoreLinks() {
    const language = (document.documentElement.lang || 'en').toLowerCase();
    const links = [
      ['/mini-courses', 'Mini-courses', 'courses', 'teal'],
      ['/videos/categories', 'Videos', 'videos', 'blue'],
      ['/toolbox', 'Toolbox', 'toolbox', 'sky']
    ];
    if (directToken && !language.startsWith('es')) {
      links.push(['/leaderboard/90-day-chart', '90 Day Chart', 'chart', 'purple']);
    }
    if (language.startsWith('he')) links.push(['/course', 'Course', 'library', 'yellow']);
    else if (language.startsWith('en')) {
      links.push(['https://guardyoureyes.com/articles/featured/category/features', 'Library', 'library', 'yellow']);
    }
    if (directToken) links.push(['/chats', 'Chats', 'chats', 'neutral']);
    return links;
  }

  function nativeAppLink(href, label, glyph, color, compact) {
    const link = element('a', compact ? 'gcv-tool-link' : 'gcv-tools-item');
    link.href = href;
    link.title = label;
    link.setAttribute('aria-label', label);
    link.dataset.color = color;
    const badge = element('span', 'gcv-native-app-icon');
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    for (const part of gyeMenuIcons[glyph] || []) {
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', part.d);
      path.setAttribute('fill', 'currentColor');
      path.setAttribute('fill-rule', part.rule);
      svg.append(path);
    }
    badge.append(svg);
    link.append(badge);
    if (!compact) link.append(element('span', '', label));
    link.addEventListener('click', () => closeHeaderMenus());
    return link;
  }

  function renderRail(nav) {
    const links = [...(nav?.querySelectorAll('a[href]') || [])].map(link => {
      const url = new URL(link.href, location.href);
      return { href: url.pathname + url.search, label: (link.querySelector('p')?.textContent || link.textContent).trim() };
    }).filter(item => item.href.startsWith('/forum/'));
    const signature = JSON.stringify([links, location.pathname, location.search, !!nativeButton('Create New Thread')]);
    if (signature === navSignature) return;
    navSignature = signature;
    const openGroups = new Map([...rail.querySelectorAll('details')].map(d => [d.querySelector('summary').textContent, d.open]));
    const content = document.createDocumentFragment();
    if (nativeButton('Create New Thread')) {
      const create = button('New chat', 'new', () => {
        nativeButton('Create New Thread')?.click();
        closeMobileRail();
      }, 'gcv-new');
      create.append(element('span', '', 'New chat'));
      content.append(create);
    }
    const has = href => links.some(item => item.href === href);
    const shortcuts = [
      ['/forum/threads', 'Home', 'home'],
      ['/forum/threads?filter=unread', 'Unread', 'unread'],
      ['/forum/threads?filter=mine', 'My threads', 'chat'],
      ['/forum/posts', 'Recent posts', 'chat'],
      ['/forum/posts?filter=mine', 'My posts', 'chat']
    ].filter(entry => !nav || has(entry[0]));
    shortcuts.splice(Math.min(2, shortcuts.length), 0, ['/forum/threads?gcv=tracked', 'Tracked threads', 'starOutline']);
    const spaces = links.filter(item => item.href.startsWith('/forum/categories/'))
      .map(item => [item.href, item.label, 'space', true]);
    if (has('/forum/categories')) spaces.push(['/forum/categories', 'Browse spaces', 'space']);
    for (const [name, entries] of [['Shortcuts', shortcuts], ['Messages', null], ['Spaces', spaces]]) {
      if (entries && !entries.length) continue;
      const section = entries ? group(name, entries) : directMessagesGroup();
      if (openGroups.has(name)) section.open = openGroups.get(name);
      content.append(section);
    }
    rail.replaceChildren(content);
    const moreLinks = nativeMoreLinks();
    toolRail.replaceChildren(...moreLinks.map(entry => nativeAppLink(...entry, true)));
    const collapsed = toolRail.hasAttribute('data-collapsed');
    const toolToggle = button(collapsed ? 'Show shortcuts' : 'Hide shortcuts', 'chevronRight', () => {
      const hidden = toolRail.toggleAttribute('data-collapsed');
      toolToggle.title = hidden ? 'Show shortcuts' : 'Hide shortcuts';
      toolToggle.setAttribute('aria-label', toolToggle.title);
      toolToggle.setAttribute('aria-expanded', String(!hidden));
    }, 'gcv-tool-home');
    toolToggle.setAttribute('aria-expanded', String(!collapsed));
    toolRail.append(toolToggle);
    toolsMenu.replaceChildren(...moreLinks.map(entry => nativeAppLink(...entry, false)));
    const profile = (nav && findLink('/forum/profile', nav)) || findLink('/forum/profile');
    const profileEl = shell.querySelector('.gcv-profile');
    profileEl.hidden = !!nav && !profile;
    if (profile) {
      const label = profile.querySelector('p, h6')?.textContent || profile.textContent;
      profileEl.textContent = (label.trim()[0] || 'P').toUpperCase();
    }
  }

  function locateLayout() {
    if (nativeNav?.isConnected && nativeLayout?.isConnected && nativeShell?.isConnected &&
        nativeHeader?.isConnected && nativeLayout.contains(nativeShell) && nativeShell.contains(nativeNav)) {
      return { nav: nativeNav, layout: nativeLayout, navShell: nativeShell, header: nativeHeader };
    }
    // The shell works before the forum mounts. Native landmarks only refine
    // integration when they are available.
    const nav = forumQueryAll('nav, [role="navigation"]').find(n =>
      !n.closest('#gcv-shell') && findLink('/forum/threads', n) && findLink('/forum/search', n)
    );
    const header = document.querySelector('header.MuiAppBar-root');
    let layout = nav?.parentElement || null;
    while (layout && layout !== document.body && getComputedStyle(layout).display !== 'grid') {
      layout = layout.parentElement;
    }
    if (!layout || layout === document.body || layout === root) layout = null;
    let navShell = nav || null;
    if (layout) {
      while (navShell.parentElement && navShell.parentElement !== layout) navShell = navShell.parentElement;
    }
    return { nav, layout, navShell, header };
  }

  function viewName() {
    const path = location.pathname;
    if (path.startsWith('/forum/threads/')) return 'thread';
    if (path === '/forum' || path === '/forum/' || path === '/forum/threads') return 'threads';
    if (path === '/forum/posts') return 'posts';
    if (path.startsWith('/forum/categories')) return 'categories';
    if (path === '/forum/search') return 'search';
    return 'other';
  }

  // The forum uses a MUI tooltip for its interactive profile card. Its
  // default placement above the avatar can put the card behind our app bar
  // or outside the viewport on a long thread. Keep the native card and its
  // links, and position it beside the avatar instead.
  function forgetProfileCard(card) {
    card.querySelectorAll('[data-gcv-profile-details]').forEach(node => node.remove());
    for (const name of ['data-gcv-profile-layout', 'data-gcv-profile-avatar', 'data-gcv-profile-identity',
      'data-gcv-profile-message', 'data-gcv-profile-facts', 'data-gcv-profile-streak']) {
      card.querySelectorAll('[' + name + ']').forEach(node => node.removeAttribute(name));
    }
    card.removeAttribute('data-gcv-profile-card');
    card.removeAttribute('data-gcv-card-side');
    card.removeAttribute('data-gcv-profile-expanded');
    card.style.removeProperty('--gcv-card-left');
    card.style.removeProperty('--gcv-card-top');
    profileCards.delete(card);
  }

  // The native card includes forum statistics and a streak chart. Keep both
  // available behind a disclosure so the first view reads like a contact card.
  // Leave unfamiliar card structures untouched.
  function prepareProfileCard(card) {
    const avatar = card.querySelector('.UserAvatarWithOnlineIndicator-root');
    const layout = avatar?.parentElement;
    const message = layout?.querySelector(':scope > .MuiButton-root');
    if (!layout || !layout.matches('.MuiBox-root') || !avatar.nextElementSibling || !message) return;
    const facts = avatar.nextElementSibling.nextElementSibling;
    if (!facts?.matches('.MuiBox-root')) return;
    const streak = facts.nextElementSibling?.matches('.MuiPaper-root') ? facts.nextElementSibling : null;
    layout.setAttribute('data-gcv-profile-layout', '');
    avatar.setAttribute('data-gcv-profile-avatar', '');
    avatar.nextElementSibling.setAttribute('data-gcv-profile-identity', '');
    message.setAttribute('data-gcv-profile-message', '');
    facts.setAttribute('data-gcv-profile-facts', '');
    streak?.setAttribute('data-gcv-profile-streak', '');
    if (layout.querySelector(':scope > [data-gcv-profile-details]')) return;
    const details = button('Forum details', 'next', () => {
      const expanded = card.toggleAttribute('data-gcv-profile-expanded');
      details.setAttribute('aria-expanded', String(expanded));
      queueProfilePosition();
    }, 'gcv-profile-details');
    details.setAttribute('data-gcv-profile-details', '');
    details.setAttribute('aria-expanded', String(card.hasAttribute('data-gcv-profile-expanded')));
    details.append(element('span', '', 'Forum details'));
    layout.append(details);
  }

  function positionProfileCard(card, anchor) {
    if (!card.isConnected || !anchor.isConnected) return;
    const rect = anchor.getBoundingClientRect();
    const size = card.getBoundingClientRect();
    const width = document.documentElement.clientWidth || window.innerWidth;
    const height = document.documentElement.clientHeight || window.innerHeight;
    const cardWidth = size.width || Math.min(336, width - 16);
    const cardHeight = size.height || Math.min(400, height - 80);
    const topEdge = 72;
    let left = rect.right + 8;
    if (left + cardWidth > width - 8) left = rect.left - cardWidth - 8;
    left = Math.max(8, Math.min(left, width - cardWidth - 8));
    card.setAttribute('data-gcv-card-side', left < rect.left ? 'left' : 'right');
    const top = Math.max(topEdge, Math.min(rect.top, height - cardHeight - 8));
    for (const [name, value] of [['--gcv-card-left', left], ['--gcv-card-top', top]]) {
      const pixels = Math.round(value) + 'px';
      if (card.style.getPropertyValue(name) !== pixels) card.style.setProperty(name, pixels);
    }
  }

  function queueProfilePosition() {
    if (scrollActive || !profileCards.size || profileFrame) return;
    profileFrame = requestAnimationFrame(() => {
      profileFrame = 0;
      if (scrollActive) return;
      for (const [card, anchor] of profileCards) {
        if (!card.isConnected || !anchor.isConnected) forgetProfileCard(card);
        else positionProfileCard(card, anchor);
      }
      revealScrollHiddenCards();
    });
  }

  function markProfileCards() {
    const cards = forumQueryAll('.MuiTooltip-popper')
      .filter(card => card.querySelector('.UserAvatarWithOnlineIndicator-root'));
    for (const card of profileCards.keys()) {
      if (!cards.includes(card)) forgetProfileCard(card);
    }
    for (const card of cards) {
      if (!card.id) continue;
      const anchor = forumQueryAll('[aria-labelledby], [aria-describedby]')
        .find(node => ['aria-labelledby', 'aria-describedby'].some(attr =>
          (node.getAttribute(attr) || '').split(/\s+/).includes(card.id)));
      if (!anchor) continue;
      card.setAttribute('data-gcv-profile-card', '');
      profileCards.set(card, anchor);
      prepareProfileCard(card);
      positionProfileCard(card, anchor);
    }
  }

  function markTransientUi() {
    markProfileCards();
    const loading = new Set();
    for (const spinner of forumQueryAll('.MuiCircularProgress-root, #loader')) {
      const inline = spinner.closest('button, [role="button"], [role="dialog"], .MuiDialog-root, .ExpandableModal-root, [data-gcv-message], [data-gcv-row], #gcv-shell');
      if (inline) continue;
      const loader = spinner.closest('#loader');
      if (loader) {
        if (loader.querySelector('svg, [role="progressbar"], .MuiCircularProgress-root')) loading.add(loader);
      } else if (forumRoot?.contains(spinner) || spinner.closest('main, [data-gcv-layout]')) {
        loading.add(spinner);
      }
    }
    for (const node of forumQueryAll('[data-gcv-page-loading]')) {
      if (!loading.has(node)) node.removeAttribute('data-gcv-page-loading');
    }
    for (const node of loading) node.setAttribute('data-gcv-page-loading', '');
  }

  function clearTransientUi() {
    for (const card of scrollHiddenCards) card.removeAttribute('data-gcv-scroll-hidden');
    scrollHiddenCards.clear();
    for (const card of [...profileCards.keys()]) forgetProfileCard(card);
    if (profileFrame) cancelAnimationFrame(profileFrame);
    profileFrame = 0;
    for (const spinner of forumQueryAll('[data-gcv-page-loading]')) spinner.removeAttribute('data-gcv-page-loading');
  }

  // Keep the native title link and its handlers. A real text node provides the
  // second line, so it participates in layout and accessibility like Chat's list.
  function updateListPreview(cell, preview) {
    let line = cell.querySelector(':scope > [data-gcv-list-preview]');
    if (!preview || !cell.firstElementChild?.querySelector('a[href]')) {
      line?.remove();
      cell.removeAttribute('data-gcv-list-ready');
      return;
    }
    if (!line) {
      line = element('span');
      line.setAttribute('data-gcv-list-preview', '');
      cell.append(line);
    }
    if (line.textContent !== preview) line.textContent = preview;
    cell.setAttribute('data-gcv-list-ready', '');
  }

  function ensureRowHighlight(row) {
    if (row.querySelector(':scope > [data-gcv-row-highlight]')) return;
    const highlight = element('span');
    highlight.setAttribute('data-gcv-row-highlight', '');
    highlight.setAttribute('aria-hidden', 'true');
    row.append(highlight);
  }

  function clearViewTransition() {
    if (transitionTimer) clearTimeout(transitionTimer);
    transitionTimer = 0;
    transitionContent?.removeAttribute('data-gcv-enter');
    shell?.removeAttribute('data-gcv-enter');
    transitionContent = null;
  }

  function startViewTransition(content, direction) {
    clearViewTransition();
    if (!content || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    transitionContent = content;
    content.setAttribute('data-gcv-enter', direction);
    shell?.setAttribute('data-gcv-enter', direction);
    transitionTimer = setTimeout(clearViewTransition, 260);
  }

  // Start only once the destination has mounted. Ordinary DOM updates, typing,
  // theme changes and scroll do not replay the navigation animation.
  function presentView() {
    const content = forumQueryAll('[data-gcv-content]')[0];
    const view = viewName();
    const route = location.pathname + location.search;
    if (!content || content.querySelector('.MuiCircularProgress-root, #loader') ||
        (view === 'thread' && !content.querySelector('[data-gcv-thread-header]'))) return;
    if (route === presentedRoute) return;
    let previous = presentedView;
    try {
      const intent = JSON.parse(sessionStorage.getItem(navigationKey) || 'null');
      if (intent && (intent.route === route || Date.now() - intent.at > 15000)) {
        sessionStorage.removeItem(navigationKey);
        if (intent.route === route && Date.now() - intent.at <= 15000) previous ||= intent.from;
      }
    } catch (_) { /* Navigation still works without storage. */ }
    presentedRoute = route;
    presentedView = view;
    if (!previous) return;
    const direction = view === 'thread' ? 'forward' : previous === 'thread' ? 'back' : 'replace';
    startViewTransition(content, direction);
  }

  function closeListMenu(restoreFocus = false) {
    if (!activeListMenu) return;
    const { trigger, menu } = activeListMenu;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    activeListMenu = null;
    if (restoreFocus && trigger.isConnected) trigger.focus();
  }

  async function copyThreadLink(href, control) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(href);
      control.textContent = 'Link copied';
    } catch (_) {
      control.textContent = 'Could not copy link';
    }
    setTimeout(() => {
      if (activeListMenu?.menu.contains(control)) closeListMenu();
      control.textContent = 'Copy link';
    }, 1200);
  }

  // Only add list controls when the forum does not supply its own. The
  // original link remains the source of the destination.
  function ensureListTools(row, link) {
    if (!link?.href) return;
    let tools = row.querySelector(':scope > [data-gcv-list-tools]');
    if (tools) {
      tools.querySelector('[data-gcv-open-thread]').href = link.href;
      return;
    }
    tools = element('div');
    tools.setAttribute('data-gcv-list-tools', '');
    const open = element('a');
    open.setAttribute('data-gcv-open-thread', '');
    open.href = link.href;
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.title = 'Open thread in a new tab';
    open.setAttribute('aria-label', open.title);
    open.append(icon('open'));
    const menu = element('div');
    menu.setAttribute('data-gcv-list-menu', '');
    menu.hidden = true;
    const trigger = button('More thread options', 'more', event => {
      event.stopPropagation();
      if (activeListMenu?.trigger === trigger) { closeListMenu(); return; }
      closeListMenu();
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      activeListMenu = { trigger, menu };
      copy.focus();
    });
    trigger.setAttribute('aria-expanded', 'false');
    const copy = button('Copy link', null, event => {
      event.stopPropagation();
      copyThreadLink(open.href, copy);
    });
    copy.textContent = 'Copy link';
    menu.append(copy);
    tools.append(open, trigger, menu);
    row.append(tools);
  }

  function updateDetailsButton() {
    if (!paneDetails) return;
    const open = root.hasAttribute('data-gcv-details-open');
    const label = (open ? 'Hide ' : 'Show ') + (detailsLabel || 'details');
    paneDetails.hidden = !hasDetails;
    paneDetails.title = label;
    paneDetails.setAttribute('aria-label', label);
    paneDetails.setAttribute('aria-expanded', String(open && hasDetails));
    if (listDetails) {
      listDetails.hidden = !hasDetails || !root.hasAttribute('data-gcv-list-filters');
      listDetails.title = label;
      listDetails.setAttribute('aria-label', label);
      listDetails.setAttribute('aria-expanded', String(open && hasDetails));
    }
  }

  function markPane() {
    const marks = ['data-gcv-content', 'data-gcv-page-body', 'data-gcv-view', 'data-gcv-welcome',
      'data-gcv-support', 'data-gcv-support-grid', 'data-gcv-list-title', 'data-gcv-filterbar',
      'data-gcv-thread-header', 'data-gcv-thread-more',
      'data-gcv-reply-trigger', 'data-gcv-list-breadcrumb', 'data-gcv-thread-subheader'];
    const finishMarks = retainMarks(marks);
    try {
      const route = location.pathname + location.search;
      if (directPaneRoute && route !== directPaneRoute) closeDirectConversation();
      if (route !== paneRoute) {
        paneRoute = route;
        root.removeAttribute('data-gcv-details-open');
        root.removeAttribute('data-gcv-list-filters');
        closeThreadSearch();
      }
      const view = viewName();
      const content = nativeLayout && nativeShell && [...nativeLayout.children]
        .find(node => node !== nativeShell && node.tagName !== 'STYLE');
      const listing = view === 'threads' || (view !== 'thread' && !!content?.querySelector('[id^="cell-Threads-"]'));
      listHeader.hidden = !content || !listing;
      paneHeader.hidden = !content || listing;
      paneSearch.hidden = !content || view !== 'thread';
      composeLaunch.hidden = true;
      hasDetails = false;
      detailsLabel = '';
      if (!content) {
        root.removeAttribute('data-gcv-composing');
        syncHostTheme();
        updateDetailsButton();
        return;
      }
      updateThreadSearch();
      markAttribute(nativeLayout, 'data-gcv-view', view);
      nativeLayout.toggleAttribute('data-gcv-thread-list', listing);
      markAttribute(content, 'data-gcv-content', '');
      const body = content.firstElementChild;
      if (body && !body.matches('h1,h2,h3,section,table')) markAttribute(body, 'data-gcv-page-body', '');
      const threadHeader = view === 'thread' ? content.querySelector('header:has(h1)') : null;
      const threadTitle = threadHeader?.querySelector('h1')?.textContent.trim();
      if (threadHeader) {
        markAttribute(threadHeader, 'data-gcv-thread-header', '');
        markAttribute(threadHeader.querySelector('button[aria-label="More actions"]'), 'data-gcv-thread-more');
        // The native thread repeats its title in a separate, brightly colored bar.
        const duplicate = threadHeader.nextElementSibling;
        const buttons = duplicate?.querySelectorAll('button');
        if (threadTitle && buttons?.length === 1 && buttons[0].textContent.trim() === threadTitle) {
          markAttribute(duplicate, 'data-gcv-thread-subheader', '');
        }
      }
      const crumb = threadHeader?.querySelector('nav a[href*="/forum/categories/"]');
      paneBackHref = crumb?.getAttribute('href') || '/forum/threads';
      const backLabel = crumb ? 'Back to space' : 'Back to threads';
      paneBack.title = backLabel;
      paneBack.setAttribute('aria-label', backLabel);
      paneHeader.classList.toggle('gcv-thread-header', view === 'thread' && !!threadHeader?.querySelector('[data-gcv-thread-more]'));
      const filterTitle = view === 'thread' ? null : [...content.querySelectorAll('h2,h3,h4')]
        .find(n => /^(Recent Threads|Unread Threads|My Threads|Recent Posts|My Posts|Search|All Categories)$/i.test(n.textContent.trim()) ||
          (listing && !!n.parentElement?.querySelector('[role="tablist"]')));
      if (filterTitle && filterTitle.parentElement?.querySelector('[role="tablist"], button, [role="combobox"]')) {
        markAttribute(filterTitle, 'data-gcv-list-title', '');
        markAttribute(filterTitle.parentElement, 'data-gcv-filterbar', '');
      }
      if (listing) markAttribute(body?.querySelector(':scope > nav.MuiBreadcrumbs-root'), 'data-gcv-list-breadcrumb');
      const params = new URLSearchParams(location.search);
      const filter = params.get('filter');
      const tracked = view === 'threads' && params.get('gcv') === 'tracked';
      const homeGroups = view === 'threads' && !filter && !tracked ? listGroupPlan(content) : null;
      const listLabel = tracked ? 'Tracked threads' : filter === 'mine' ? 'My threads' : filter === 'unread' ? 'Unread threads'
        : view === 'threads' ? homeGroups?.[0] || 'Recent threads' : filterTitle?.textContent.trim() || content.querySelector('h1, h2, h3')?.textContent.trim() || 'Threads';
      if (listTitle.textContent !== listLabel) listTitle.textContent = listLabel;
      unreadSwitch.hidden = tracked || view !== 'threads' || !findLink('/forum/threads?filter=unread', nativeNav);
      unreadSwitch.setAttribute('aria-checked', String(filter === 'unread'));
      listFilters.hidden = tracked || !content.querySelector('[data-gcv-filterbar]');
      listFilters.setAttribute('aria-expanded', String(root.hasAttribute('data-gcv-list-filters')));
      const titles = {
        threads: location.search.includes('filter=mine') ? 'My threads' : location.search.includes('filter=unread') ? 'Unread' : 'Home',
        posts: location.search.includes('filter=mine') ? 'My posts' : 'Recent posts',
        categories: 'Spaces', search: 'Search', other: 'Forum'
      };
      const title = threadTitle || titles[view] || 'Conversation';
      if (paneTitle.textContent !== title) paneTitle.textContent = title;
      paneBack.hidden = view !== 'thread';
      paneAvatar.hidden = view !== 'thread';
      const image = view === 'thread' && content.querySelector('.PostRow-root .UserAvatarWithOnlineIndicator-root img, .PostRow-root .MuiAvatar-root img');
      const imageUrl = image && (image.currentSrc || image.src);
      const initial = title[0]?.toUpperCase() || 'C';
      if (imageUrl) {
        let avatarImage = paneAvatar.querySelector('img');
        if (!avatarImage) {
          avatarImage = element('img');
          avatarImage.alt = '';
          paneAvatar.replaceChildren(avatarImage);
        }
        if (avatarImage.src !== imageUrl) avatarImage.src = imageUrl;
      } else if (paneAvatar.children.length || paneAvatar.textContent !== initial) {
        paneAvatar.textContent = initial;
      }
      paneAvatar.dataset.gcvColor = String(colorIndex(title));
      const welcome = content.querySelector('section:has(.InfoCard-root)');
      if (view === 'threads' && welcome && !new URLSearchParams(location.search).has('filter')) {
        markAttribute(welcome, 'data-gcv-welcome', '');
        hasDetails = true;
        detailsLabel = 'forum information';
      }
      const post = content.querySelector('.PostContent-root');
      if (post && (view === 'thread' || view === 'posts')) {
        for (let n = post.parentElement; n && n !== content; n = n.parentElement) {
          if (n.matches('section, .PostRow-root, [data-gcv-structured]')) continue;
          const children = [...n.children];
          if (children.length !== 2 || !children[0].contains(post)) continue;
          if (!n.hasAttribute('data-gcv-support-grid') && getComputedStyle(n).display !== 'grid') continue;
          const side = children[1];
          const isHelpful = [...side.querySelectorAll('h2,h3,h4,h5,h6')].some(h => h.textContent.trim() === 'Most helpful');
          if (view === 'thread' || isHelpful) {
            markAttribute(n, 'data-gcv-support-grid', '');
            markAttribute(side, 'data-gcv-support', '');
            hasDetails = true;
            detailsLabel = view === 'thread' ? 'thread navigation' : 'most helpful';
          }
          break;
        }
      }
      if (!hasDetails) root.removeAttribute('data-gcv-details-open');
      updateDetailsButton();
      const reply = view === 'thread' && nativeButton('Reply to thread');
      if (reply) {
        markAttribute(reply, 'data-gcv-reply-trigger', '');
        composeLaunch.hidden = false;
      }
    } finally { finishMarks(); }
  }

  function onComposerClick(event) {
    const toggle = event.target.closest?.('.ExpandableModal-header button');
    const panel = toggle?.closest('.ExpandableModal-root');
    if (panel?.querySelector('.tiptap')) {
      const expanded = panel.toggleAttribute('data-gcv-expanded');
      root.toggleAttribute('data-gcv-composer-expanded', expanded);
      syncHostTheme();
    }
  }

  function updateComposeEmpty(panel) {
    const editor = panel?.querySelector('.tiptap');
    if (!editor) return;
    const hasContent = !!editor.textContent.trim() ||
      !!editor.querySelector('img, video, audio, iframe, [data-type="mention"], [data-type="attachment"]') ||
      [...panel.querySelectorAll('input[type="file"]')].some(input => input.files?.length);
    panel.toggleAttribute('data-gcv-compose-empty', !hasContent);
  }

  function onEditorInput(event) {
    const panel = event.target.closest?.('.ExpandableModal-root');
    if (panel) updateComposeEmpty(panel);
  }

  function onRowClick(event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    const row = target.closest?.('[data-gcv-row]');
    if (!row || target.closest('a, button, input, select, textarea, [role="button"], [data-gcv-participant-cell], [data-gcv-list-tools], .UserAvatarWithOnlineIndicator-root')) return;
    const selection = window.getSelection?.();
    if (selection && !selection.isCollapsed) return;
    row.querySelector('[data-gcv-thread-cell] a[href]')?.click();
  }

  function markActionGroup(part) {
    const group = [part, ...part.querySelectorAll('div')].find(node =>
      [...node.children].filter(child => child.matches('button, a[aria-label], [role="button"]') ||
        child.querySelector(':scope > button')).length >= 2);
    if (!group) {
      markAttribute(part, 'data-gcv-actions', '');
      return;
    }
    markAttribute(group, 'data-gcv-actions', '');
    for (let node = group.parentElement; node && part.contains(node); node = node.parentElement) {
      markAttribute(node, 'data-gcv-action-wrap', '');
      if (node === part) break;
    }
    for (const text of part.querySelectorAll('p')) {
      if (/^The following users? liked this post/i.test(text.textContent.trim())) {
        markAttribute(text, 'data-gcv-reactions', '');
      }
    }
  }

  function messageMoment(time) {
    if (!time) return null;
    const stamp = time.getAttribute('datetime') || time.getAttribute('title');
    if (stamp) {
      const parsed = Date.parse(stamp);
      if (Number.isFinite(parsed)) return { kind: 'date', value: parsed };
    }
    const label = time.textContent.trim().toLowerCase();
    if (label === 'just now') return { kind: 'relative', value: 0 };
    const match = label.match(/^(\d+|a|an) (second|minute)s? ago$/);
    if (!match) return null;
    const amount = /^\d+$/.test(match[1]) ? Number(match[1]) : 1;
    return { kind: 'relative', value: amount * (match[2] === 'minute' ? 60000 : 1000) };
  }

  // Use the forum's activity dates without changing the order of its rows.
  function activityDayGroup(cell, now) {
    if (!cell) return '';
    const time = cell.querySelector('time');
    const stamp = time?.getAttribute('datetime') || time?.getAttribute('title') || cell.getAttribute('title');
    let value = stamp ? Date.parse(stamp) : NaN;
    const label = cell.textContent.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!Number.isFinite(value)) {
      if (label === 'today' || label === 'just now') return 'Today';
      if (label === 'yesterday') return 'Earlier';
      const relative = label.match(/^(\d+|a|an)\s*(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|months?|mo|years?|y)(?:\s+ago)?$/);
      if (relative) {
        const units = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000, mo: 2629800000, y: 31557600000 };
        const unit = relative[2].startsWith('mo') ? 'mo' : relative[2][0];
        const amount = /^\d+$/.test(relative[1]) ? Number(relative[1]) : 1;
        value = now.getTime() - amount * units[unit];
      } else if (/[a-z]{3}/i.test(label) && /\d/.test(label)) value = Date.parse(label);
    }
    if (!Number.isFinite(value)) return '';
    return new Date(value).toDateString() === now.toDateString() ? 'Today' : 'Earlier';
  }

  function listGroupPlan(content) {
    if (content.querySelector('[role="tab"][aria-selected="true"]')?.textContent.trim().toLowerCase() === 'top') return null;
    const rows = [...content.querySelectorAll('[role="row"][id^="row-"]')]
      .filter(row => row.querySelector('[id^="cell-Threads-"]'));
    if (!rows.length) return null;
    const now = new Date();
    const groups = rows.map(row => activityDayGroup(row.querySelector('[id^="cell-Activity-"]'), now));
    if (!groups[0]) return null;
    let last = groups[0];
    for (let index = 1; index < groups.length; index++) {
      if (!groups[index]) groups[index] = last;
      if (last === 'Earlier' && groups[index] === 'Today') return null;
      last = groups[index];
    }
    return groups;
  }

  function actionKind(label) {
    const known = {
      Like: 'like', Unlike: 'like', Reply: 'reply', Quote: 'quote',
      Report: 'report', 'Copy link': 'link', 'More actions': 'more', 'Jump to post': 'reply'
    };
    return known[label] || (/^[\d,.]+\s+repl(?:y|ies)$/i.test(label) ? 'replies' : '');
  }

  function closeMessageMenu(restoreFocus = false) {
    if (!activeMessageMenu) return;
    const { trigger, menu } = activeMessageMenu;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    activeMessageMenu = null;
    if (restoreFocus && trigger.isConnected) trigger.focus();
  }

  function isLikedControl(control) {
    return !!control && (control.getAttribute('aria-label') === 'Unlike' ||
      control.getAttribute('aria-pressed') === 'true' || control.getAttribute('aria-checked') === 'true' ||
      (control.matches('input[type="checkbox"]') && control.checked));
  }

  // The forum already includes the likers in its hidden reaction summary.
  // Read that summary so the card follows the site's actual reaction state.
  function reactionPeople(message) {
    const summary = message.querySelector('[data-gcv-reactions]');
    if (!summary) return [];
    const people = [];
    const seen = new Set();
    for (const link of summary.querySelectorAll('a[href]')) {
      let url;
      try { url = new URL(link.getAttribute('href'), location.href); } catch (_) { continue; }
      if (url.origin !== location.origin || !/^\/forum\/users\/[^/]+\/?$/.test(url.pathname)) continue;
      const name = link.textContent.trim();
      const href = url.pathname;
      if (!name || seen.has(href)) continue;
      seen.add(href);
      people.push({ name, href, you: isCurrentAuthor(name, link) });
    }
    if (!people.length && !summary.querySelector('a, button')) {
      const names = summary.textContent.trim().replace(/^The following users? liked this post[:\s]*/i, '');
      for (const name of names.split(/,\s*/).map(value => value.trim()).filter(Boolean)) {
        people.push({ name, href: '', you: isCurrentAuthor(name) });
      }
    }
    return people;
  }

  function reactionAvatarGraphic(message, person) {
    if (!person.href) return null;
    const tree = message.getRootNode();
    for (const link of tree.querySelectorAll('[data-gcv-author-identity] a[href]')) {
      let path;
      try { path = new URL(link.getAttribute('href'), location.href).pathname.replace(/\/$/, ''); }
      catch (_) { continue; }
      if (path !== person.href.replace(/\/$/, '')) continue;
      const avatar = link.closest('[data-gcv-message]')?.querySelector('[data-gcv-avatar] img, [data-gcv-avatar] svg');
      if (!avatar) continue;
      const copy = avatar.cloneNode(true);
      const nodes = [copy, ...copy.querySelectorAll('*')];
      const ids = new Map();
      const prefix = 'gcv-liker-' + (++reactionAvatarId) + '-';
      for (const node of nodes) {
        if (node.id) { ids.set(node.id, prefix + ids.size); node.id = ids.get(node.id); }
      }
      for (const node of nodes) {
        for (const attr of [...node.attributes]) {
          if (/^on/i.test(attr.name) || attr.name === 'tabindex') node.removeAttribute(attr.name);
          else {
            let value = attr.value;
            for (const [oldId, newId] of ids) {
              value = value.replaceAll('url(#' + oldId + ')', 'url(#' + newId + ')');
              if (value === '#' + oldId) value = '#' + newId;
            }
            if (value !== attr.value) node.setAttribute(attr.name, value);
          }
        }
      }
      copy.setAttribute('aria-hidden', 'true');
      if (copy.tagName.toLowerCase() === 'img') copy.setAttribute('alt', '');
      else copy.setAttribute('focusable', 'false');
      return copy;
    }
    return null;
  }

  function closeReactionCard(restoreFocus = false) {
    clearTimeout(reactionOpenTimer);
    clearTimeout(reactionCloseTimer);
    const previous = activeReactionCard;
    if (!previous) return;
    activeReactionCard = null;
    previous.node.remove();
    previous.toggle.removeAttribute('aria-controls');
    previous.toggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus && previous.toggle.isConnected) {
      restoringReactionFocus = true;
      previous.toggle.focus({ preventScroll: true });
      restoringReactionFocus = false;
    }
  }

  function placeReactionCard() {
    if (!activeReactionCard) return;
    const { node, toggle } = activeReactionCard;
    if (!toggle.isConnected) { closeReactionCard(); return; }
    const anchor = toggle.getBoundingClientRect();
    const card = node.getBoundingClientRect();
    const width = document.documentElement.clientWidth || window.innerWidth;
    const height = document.documentElement.clientHeight || window.innerHeight;
    const left = Math.max(8, Math.min(anchor.left + (anchor.width - card.width) / 2, width - card.width - 8));
    const above = anchor.top - card.height - 8;
    const top = above >= 8 ? above : Math.max(8, Math.min(anchor.bottom + 8, height - card.height - 8));
    node.style.left = left + 'px';
    node.style.top = top + 'px';
    node.style.visibility = 'visible';
  }

  function renderReactionCard(card, people) {
    const signature = JSON.stringify(people);
    if (card.signature === signature) return;
    card.signature = signature;
    const header = element('div', 'gcv-liker-heading');
    header.append(element('span', 'gcv-liker-emoji', '👍'), element('span', '', ':thumbs-up:'));
    const list = element('div', 'gcv-liker-list');
    list.setAttribute('role', 'list');
    for (const person of people) {
      const row = element('div', 'gcv-liker-row');
      row.setAttribute('role', 'listitem');
      const content = person.href ? element('a', 'gcv-liker-person') : element('span', 'gcv-liker-person');
      if (person.href) content.href = person.href;
      const avatar = element('span', 'gcv-liker-avatar');
      avatar.setAttribute('aria-hidden', 'true');
      const graphic = reactionAvatarGraphic(card.message, person);
      if (graphic) avatar.append(graphic);
      else {
        avatar.textContent = (Array.from(person.name)[0] || '?').toLocaleUpperCase();
        const colors = ['#315b82', '#73518a', '#396b59', '#875635', '#52649b'];
        const hash = Array.from(person.name).reduce((sum, char) => sum + char.codePointAt(0), 0);
        avatar.style.backgroundColor = colors[hash % colors.length];
      }
      content.append(avatar, element('span', 'gcv-liker-name', person.you ? 'You' : person.name));
      row.append(content);
      list.append(row);
    }
    card.node.replaceChildren(header, list);
    placeReactionCard();
  }

  function openReactionCard(toggle, message, pinned = false) {
    clearTimeout(reactionOpenTimer);
    clearTimeout(reactionCloseTimer);
    if (!toggle.isConnected) return;
    if (activeReactionCard?.pinned && activeReactionCard.toggle !== toggle && !pinned) return;
    const people = reactionPeople(message);
    if (!people.length) return;
    if (activeReactionCard?.toggle !== toggle) {
      closeReactionCard();
      const node = element('div', 'gcv-liker-card');
      node.id = 'gcv-reaction-card';
      node.setAttribute('data-gcv-reaction-card', '');
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-label', 'People who liked this post');
      node.tabIndex = -1;
      node.style.visibility = 'hidden';
      const tree = message.getRootNode();
      (tree === document ? document.body : tree).append(node);
      activeReactionCard = { node, toggle, message, pinned: false, signature: '' };
      toggle.setAttribute('aria-controls', node.id);
      toggle.setAttribute('aria-expanded', 'true');
      node.addEventListener('pointerenter', () => clearTimeout(reactionCloseTimer));
      node.addEventListener('pointerleave', () => scheduleReactionClose());
      node.addEventListener('focusout', event => {
        if (!node.contains(event.relatedTarget) && event.relatedTarget !== toggle) closeReactionCard();
      });
    }
    activeReactionCard.pinned ||= pinned;
    renderReactionCard(activeReactionCard, people);
    if (pinned) (activeReactionCard.node.querySelector('a') || activeReactionCard.node).focus({ preventScroll: true });
  }

  function scheduleReactionClose() {
    clearTimeout(reactionCloseTimer);
    reactionCloseTimer = setTimeout(() => {
      if (!activeReactionCard || activeReactionCard.pinned) return;
      const { node, toggle } = activeReactionCard;
      if (node.matches(':hover') || toggle.matches(':hover, :focus-visible') ||
          node.contains(node.getRootNode().activeElement)) return;
      closeReactionCard();
    }, 200);
  }

  function bindReactionCard(toggle, message) {
    let pressTimer = 0, suppressClick = false;
    toggle.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      clearTimeout(reactionOpenTimer);
      clearTimeout(reactionCloseTimer);
      reactionOpenTimer = setTimeout(() => openReactionCard(toggle, message), 250);
    });
    toggle.addEventListener('pointerleave', event => {
      clearTimeout(reactionOpenTimer);
      if (event.pointerType !== 'touch') scheduleReactionClose();
    });
    toggle.addEventListener('focus', () => {
      if (!restoringReactionFocus && toggle.matches(':focus-visible')) openReactionCard(toggle, message);
    });
    toggle.addEventListener('blur', event => {
      if (!activeReactionCard?.node.contains(event.relatedTarget)) scheduleReactionClose();
    });
    toggle.addEventListener('keydown', event => {
      if (event.shiftKey && event.key === 'Enter' && reactionPeople(message).length) {
        event.preventDefault();
        event.stopPropagation();
        openReactionCard(toggle, message, true);
      }
    });
    toggle.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch') return;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        if (!reactionPeople(message).length) return;
        suppressClick = true;
        openReactionCard(toggle, message, true);
        setTimeout(() => { suppressClick = false; }, 1200);
      }, 500);
    });
    for (const name of ['pointerup', 'pointercancel']) {
      toggle.addEventListener(name, () => clearTimeout(pressTimer));
    }
    toggle.addEventListener('click', event => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    toggle.addEventListener('contextmenu', event => {
      if (activeReactionCard?.toggle === toggle && activeReactionCard.pinned) event.preventDefault();
    });
  }

  function syncMessageReaction(message) {
    const native = message.querySelector('[data-gcv-actions] [data-gcv-action-kind="like"]');
    const selected = isLikedControl(native);
    const hover = message.querySelector('[data-gcv-proxy-kind="like"]');
    if (hover) {
      hover.setAttribute('aria-pressed', String(selected));
      hover.setAttribute('aria-label', selected ? 'Unlike' : 'Like');
    }
    const summary = message.querySelector('[data-gcv-reactions]');
    let bar = message.querySelector(':scope > [data-gcv-reaction-bar]');
    if (!native || (!summary && !selected)) {
      if (activeReactionCard?.message === message) closeReactionCard();
      bar?.remove();
      return;
    }
    if (!bar) {
      bar = element('div');
      bar.setAttribute('data-gcv-reaction-bar', '');
      const toggle = button('Like post', null, () => {
        const action = message.querySelector('[data-gcv-actions] [data-gcv-action-kind="like"]');
        if (!action || action.disabled || action.getAttribute('aria-disabled') === 'true') return;
        action.click();
        setTimeout(() => { if (message.isConnected) syncMessageReaction(message); }, 0);
      }, 'gcv-reaction-toggle');
      toggle.setAttribute('data-gcv-reaction-toggle', '');
      toggle.append(element('span', 'gcv-reaction-emoji', '👍'), element('span', 'gcv-reaction-number'));
      bindReactionCard(toggle, message);
      bar.append(toggle);
      message.append(bar);
    }
    const toggle = bar.firstElementChild;
    const people = reactionPeople(message);
    const count = people.length || Number(summary?.getAttribute('data-gcv-reaction-count')) || (summary || selected ? 1 : 0);
    toggle.querySelector('.gcv-reaction-number').textContent = String(count);
    toggle.setAttribute('aria-pressed', String(selected));
    toggle.setAttribute('aria-label', selected ? 'Unlike post' : 'Like post');
    toggle.removeAttribute('title');
    toggle.setAttribute('aria-disabled', String(!!native.disabled || native.getAttribute('aria-disabled') === 'true'));
    if (people.length) {
      toggle.setAttribute('aria-keyshortcuts', 'Shift+Enter');
      toggle.setAttribute('aria-description', count + (count === 1 ? ' like. ' : ' likes. ') + 'Press Shift+Enter to view people who liked this post.');
    } else {
      toggle.removeAttribute('aria-keyshortcuts');
      toggle.removeAttribute('aria-description');
    }
    if (activeReactionCard?.message === message) {
      if (people.length) renderReactionCard(activeReactionCard, people);
      else closeReactionCard();
    }
  }

  // Keep the forum's controls as the source of truth. The Chat toolbar calls
  // them directly, including for actions that open the site's own dialogs.
  function ensureMessageTools(message) {
    const wrap = message.querySelector('[data-gcv-bubble-wrap]');
    const native = message.querySelector('[data-gcv-actions]');
    const existing = wrap?.querySelector(':scope > [data-gcv-message-tools]');
    const reply = message.querySelector(':scope > [data-gcv-message-reply]');
    const controls = native ? [...native.querySelectorAll('button, a[href], [role="button"]')] : [];
    const kinds = controls.map(control => control.dataset.gcvActionKind);
    const usable = wrap?.querySelector(':scope > .PostContent-root') && kinds.some(kind => kind !== 'replies') &&
      kinds.every(kind => ['like', 'reply', 'quote', 'link', 'report', 'replies'].includes(kind));
    if (!usable) {
      if (activeMessageMenu && existing?.contains(activeMessageMenu.menu)) closeMessageMenu();
      existing?.remove();
      reply?.remove();
      message.removeAttribute('data-gcv-tools-ready');
      return;
    }
    const entries = new Map(controls.map(control => [control.dataset.gcvActionKind, control]));
    const labels = { like: 'Like', reply: 'Reply', quote: 'Quote', link: 'Copy link', report: 'Report' };
    const signature = JSON.stringify(controls.map(control => [control.dataset.gcvActionKind,
      control.getAttribute('aria-label') || control.title || control.textContent.trim(),
      control.disabled || control.getAttribute('aria-disabled') === 'true', control.getAttribute('aria-pressed')]));
    if (existing?.dataset.gcvSignature === signature && (!entries.has('replies') || reply)) {
      message.setAttribute('data-gcv-tools-ready', '');
      return;
    }
    if (activeMessageMenu && existing?.contains(activeMessageMenu.menu)) closeMessageMenu();
    existing?.remove();
    reply?.remove();
    const tools = element('div');
    tools.setAttribute('data-gcv-message-tools', '');
    tools.dataset.gcvSignature = signature;
    const actions = element('div');
    actions.setAttribute('data-gcv-message-actions', '');
    const activate = kind => {
      const target = message.querySelector(`[data-gcv-actions] [data-gcv-action-kind="${kind}"]`);
      closeMessageMenu();
      if (target && !target.disabled && target.getAttribute('aria-disabled') !== 'true') target.click();
    };
    for (const kind of ['like', 'reply', 'quote']) {
      const target = entries.get(kind);
      if (!target) continue;
      const label = target.getAttribute('aria-label') || labels[kind];
      const control = button(label, kind === 'like' ? null : kind, () => activate(kind));
      control.removeAttribute('title');
      control.dataset.gcvTooltip = label;
      control.dataset.gcvProxyKind = kind;
      control.disabled = !!target.disabled || target.getAttribute('aria-disabled') === 'true';
      if (kind === 'like') {
        control.textContent = '👍';
        const selected = isLikedControl(target);
        control.setAttribute('aria-pressed', String(selected));
      }
      (kind === 'like' ? tools : actions).append(control);
    }
    const extraKinds = ['link', 'report'].filter(kind => entries.has(kind));
    if (extraKinds.length) {
      const menu = element('div');
      menu.setAttribute('data-gcv-message-menu', '');
      menu.setAttribute('role', 'menu');
      menu.hidden = true;
      const trigger = button('More message actions', 'more', () => {
        if (activeMessageMenu?.trigger === trigger) { closeMessageMenu(true); return; }
        closeMessageMenu();
        menu.hidden = false;
        const rect = trigger.getBoundingClientRect();
        menu.toggleAttribute('data-gcv-menu-up', rect.bottom + menu.offsetHeight + 8 > window.innerHeight);
        trigger.setAttribute('aria-expanded', 'true');
        activeMessageMenu = { trigger, menu };
        menu.querySelector('button:not(:disabled)')?.focus();
      });
      trigger.dataset.gcvProxyKind = 'more';
      trigger.removeAttribute('title');
      trigger.dataset.gcvTooltip = 'More message actions';
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', 'false');
      for (const kind of extraKinds) {
        const item = button(labels[kind], kind, () => { closeMessageMenu(true); activate(kind); });
        item.setAttribute('role', 'menuitem');
        item.append(element('span', '', labels[kind]));
        item.disabled = !!entries.get(kind).disabled || entries.get(kind).getAttribute('aria-disabled') === 'true';
        menu.append(item);
      }
      menu.addEventListener('keydown', event => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape'].includes(event.key)) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'Escape') { closeMessageMenu(true); return; }
        const items = [...menu.querySelectorAll('button:not(:disabled)')];
        const index = items.indexOf(event.composedPath()[0]);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
      });
      actions.append(trigger, menu);
    }
    if (actions.children.length) tools.append(actions);
    if (tools.children.length) wrap.append(tools);
    const count = entries.get('replies');
    if (count) {
      const label = count.getAttribute('aria-label') || count.textContent.trim();
      const countButton = button(label, 'filter', () => activate('replies'));
      countButton.setAttribute('data-gcv-message-reply', '');
      countButton.append(element('span', '', label));
      countButton.disabled = !!count.disabled || count.getAttribute('aria-disabled') === 'true';
      message.append(countButton);
    }
    message.setAttribute('data-gcv-tools-ready', '');
  }

  function markMessage(node, previousMessage = null) {
    markAttribute(node, 'data-gcv-message', '');
    const children = [...node.children];
    if (node.matches('.PostRow-root') && children.length >= 3) {
      markAttribute(node, 'data-gcv-structured', '');
      markAttribute(children[0], 'data-gcv-avatar', '');
      markAttribute(children[1], 'data-gcv-author', '');
      markAttribute(children[2], 'data-gcv-bubble-wrap', '');
      children.slice(3).filter(n => !n.matches('[data-gcv-message-reply], [data-gcv-reaction-bar]')).forEach(n => {
        if (n.querySelector('button, [role="button"], a[aria-label]')) markActionGroup(n);
        else markAttribute(n, 'data-gcv-extra', '');
      });
    } else {
      const body = children[0];
      const meta = body?.firstElementChild;
      if (body?.querySelector(':scope > .PostContent-root') && meta?.children.length >= 2) {
        markAttribute(node, 'data-gcv-structured', '');
        markAttribute(body, 'data-gcv-message-body', '');
        markAttribute(meta, 'data-gcv-message-meta', '');
        markAttribute(meta.children[0], 'data-gcv-avatar', '');
        markAttribute(meta.children[1], 'data-gcv-author', '');
        for (const part of [...body.children].slice(2).concat(children.slice(1))) {
          if (part.querySelector('button, [role="button"], a[aria-label]')) markActionGroup(part);
          else markAttribute(part, 'data-gcv-extra', '');
        }
      }
    }
    const authorBox = node.querySelector('[data-gcv-author]');
    const heading = authorBox?.querySelector('h4, h5, h6');
    const line = heading?.parentElement;
    // The heading always links to the post author. The adjacent avatar
    // button, when present, points to the parent post's author.
    const replyReference = heading?.nextElementSibling?.matches('button:has(.Button-label)')
      ? heading.nextElementSibling : null;
    let time = null;
    if (line && authorBox?.contains(line)) {
      markAttribute(line, 'data-gcv-author-line', '');
      markAttribute(heading, 'data-gcv-author-identity', '');
      markAttribute(replyReference, 'data-gcv-reply-reference', '');
      time = [...line.children].find(n => n.matches('p, small, time, .MuiTypography-body2'));
      markAttribute(time, 'data-gcv-author-time', '');
    }
    const author = heading?.querySelector('a[href]');
    const authorName = heading?.textContent.trim();
    markBoolean(node, 'data-gcv-mine', isCurrentAuthor(authorName, author));
    const moment = messageMoment(time);
    if (viewName() === 'thread' && authorName && moment && previousMessage?.name === authorName &&
        previousMessage.moment?.kind === moment.kind && Math.abs(previousMessage.moment.value - moment.value) <= 300000) {
      markAttribute(node, 'data-gcv-continuation', '');
      markAttribute(previousMessage.node, 'data-gcv-continues', '');
    }
    const nextMessage = { name: authorName, moment, node };
    for (const action of node.querySelectorAll('button, a[href], [role="button"]')) {
      const label = (action.getAttribute('aria-label') || action.title || action.textContent).trim();
      const kind = actionKind(label);
      if (!kind || !action.closest('[data-gcv-actions]')) {
        action.removeAttribute('data-gcv-action');
        action.removeAttribute('data-gcv-action-kind');
        action.removeAttribute('data-gcv-action-label');
      } else {
        markAttribute(action, 'data-gcv-action', '');
        markAttribute(action, 'data-gcv-action-kind', kind);
        if (kind === 'replies') markAttribute(action, 'data-gcv-action-label', label);
        for (let parent = action.parentElement; parent && !parent.hasAttribute('data-gcv-actions'); parent = parent.parentElement) {
          markAttribute(parent, 'data-gcv-action-item-wrap', '');
        }
      }
    }
    if (node.hasAttribute('data-gcv-structured')) ensureMessageTools(node);
    for (const head of node.querySelectorAll('.QuoteFrame-head')) {
      if (head.querySelector('button, a, input')) continue;
      const match = head.textContent.trim().match(/^Quote by\s+@?(.+?)(?:\s+on\s+.+)?$/i);
      if (match) markAttribute(head, 'data-gcv-quote-author', match[1]);
    }
    for (const paragraph of node.querySelectorAll('p')) {
      if (!paragraph.closest('.PostContent-root') && /^The following users? liked this post/i.test(paragraph.textContent.trim())) {
        markAttribute(paragraph, 'data-gcv-reactions', '');
        const names = paragraph.textContent.trim().replace(/^The following users? liked this post[:\s]*/i, '');
        const links = paragraph.querySelectorAll('a[href]');
        if (links.length) markAttribute(paragraph, 'data-gcv-reaction-count', String(links.length));
        else if (names && !paragraph.querySelector('button')) markAttribute(paragraph, 'data-gcv-reaction-text', names);
        if (node.querySelector('[aria-label="Unlike"], [aria-label="Like"][aria-checked="true"], input[aria-label="Like"]:checked')) {
          markAttribute(paragraph, 'data-gcv-reacted', '');
        }
      }
    }
    if (node.hasAttribute('data-gcv-structured')) syncMessageReaction(node);
    return nextMessage;
  }

  function markListRow(row) {
    const cell = row.querySelector('[id^="cell-Threads-"]');
    if (!cell) return;
    markAttribute(row, 'data-gcv-row');
    ensureRowHighlight(row);
    const title = cell.querySelector('a')?.textContent.trim() || 'T';
    cell.dataset.gcvInitial = (title.match(/[\p{L}\p{N}]/u)?.[0] || 'T').toLocaleUpperCase();
    cell.dataset.gcvColor = String(colorIndex(title));
    markAttribute(cell, 'data-gcv-thread-cell');
    const chip = cell.querySelector('.MuiChip-root');
    const interactiveChip = chip && (chip.matches('a, button, [role="button"], .MuiChip-clickable') ||
      !!chip.querySelector('a, button, [role="button"]'));
    markBoolean(cell, 'data-gcv-native-chip', !!interactiveChip);
    const space = chip?.querySelector('.MuiChip-label')?.textContent.trim();
    const replies = row.querySelector('[id^="cell-Replies-"]')?.textContent.trim();
    const count = replies && /^[\d,.]+k?$/i.test(replies)
      ? `${replies} ${replies === '1' ? 'reply' : 'replies'}` : '';
    const preview = interactiveChip ? '' : [viewName() === 'categories' ? '' : space, count].filter(Boolean).join(' · ');
    if (preview) cell.dataset.gcvPreview = preview;
    else delete cell.dataset.gcvPreview;
    updateListPreview(cell, preview);
    const participants = row.querySelector('[id^="cell-Participants-"]');
    const avatar = participants?.querySelector('.UserAvatarWithOnlineIndicator-root');
    if (avatar) {
      markAttribute(participants, 'data-gcv-participant-cell', '');
      markAttribute(avatar, 'data-gcv-list-avatar', '');
      markAttribute(cell, 'data-gcv-has-avatar', '');
      // The native group nests several avatars and a count inside the cell.
      // Keep the first avatar's trigger intact and hide its group siblings.
      let item = avatar, group = avatar.parentElement;
      while (group && group !== participants &&
        group.querySelectorAll('.UserAvatarWithOnlineIndicator-root').length < 2) {
        item = group;
        group = group.parentElement;
      }
      if (group && participants.contains(group)) {
        markAttribute(group, 'data-gcv-list-avatar-group', '');
        markAttribute(item, 'data-gcv-list-avatar-item', '');
      }
    }
    const table = row.closest('[role="table"]');
    markAttribute(table, 'data-gcv-list');
    const actions = [...row.children].find(node => node !== cell && node !== participants &&
      !node.hasAttribute('data-gcv-list-tools') && node.querySelector('button'));
    markAttribute(actions, 'data-gcv-row-actions', '');
    if (actions) row.querySelector(':scope > [data-gcv-list-tools]')?.remove();
    else ensureListTools(row, cell.querySelector('a[href]'));
  }

  function finishAppendedListRow(row) {
    const prior = row.previousElementSibling;
    if (!prior?.matches('[data-gcv-row][data-gcv-list-last]') || !row.closest('[data-gcv-list]')) return false;
    if (prior.hasAttribute('data-gcv-group-end')) {
      const now = new Date();
      const before = activityDayGroup(prior.querySelector('[id^="cell-Activity-"]'), now);
      const after = activityDayGroup(row.querySelector('[id^="cell-Activity-"]'), now);
      // Fall back to the full grouping pass for ambiguous or reordered dates.
      if (!before || !after || (before === 'Earlier' && after === 'Today')) return false;
      prior.removeAttribute('data-gcv-group-last');
      if (before === after) prior.removeAttribute('data-gcv-group-end');
      else markAttribute(row, 'data-gcv-group-start', after);
      markAttribute(row, 'data-gcv-group-end');
      markAttribute(row, 'data-gcv-group-last');
    }
    prior.removeAttribute('data-gcv-list-last');
    markAttribute(row, 'data-gcv-list-last');
    return true;
  }

  function markViews() {
    const parts = ['data-gcv-structured', 'data-gcv-message-body', 'data-gcv-message-meta',
      'data-gcv-avatar', 'data-gcv-author', 'data-gcv-bubble-wrap', 'data-gcv-extra', 'data-gcv-actions',
      'data-gcv-author-line', 'data-gcv-author-identity', 'data-gcv-author-time', 'data-gcv-reply-reference',
      'data-gcv-participant-cell', 'data-gcv-list-avatar', 'data-gcv-list-avatar-group', 'data-gcv-list-avatar-item',
      'data-gcv-has-avatar', 'data-gcv-native-chip', 'data-gcv-continues',
      'data-gcv-action-wrap', 'data-gcv-reactions', 'data-gcv-reaction-count', 'data-gcv-reacted', 'data-gcv-continuation',
      'data-gcv-editor-toolbar', 'data-gcv-editor-frame', 'data-gcv-action-kind',
      'data-gcv-quote-author', 'data-gcv-action-item-wrap', 'data-gcv-action-label', 'data-gcv-reaction-text',
      'data-gcv-editor-icon', 'data-gcv-group-start', 'data-gcv-group-first', 'data-gcv-group-end', 'data-gcv-group-last',
      'data-gcv-list-first', 'data-gcv-list-last', 'data-gcv-mine', 'data-gcv-message', 'data-gcv-action',
      'data-gcv-composer', 'data-gcv-composer-position', 'data-gcv-compose-send', 'data-gcv-compose-cancel',
      'data-gcv-compose-draft', 'data-gcv-compose-status', 'data-gcv-compose-controls', 'data-gcv-list-panel',
      'data-gcv-list-frame', 'data-gcv-row-actions', 'data-gcv-row', 'data-gcv-thread-cell', 'data-gcv-list'];
    const finishMarks = retainMarks(parts);
    try {
      const posts = new Set();
      for (const body of forumQueryAll('.PostContent-root')) {
        const node = body.closest('.PostRow-root, section');
        if (node) posts.add(node);
      }
      let previousMessage = null;
      for (const node of posts) previousMessage = markMessage(node, previousMessage);
      if (activeMessageMenu && !activeMessageMenu.menu.isConnected) closeMessageMenu();
      const composers = forumQueryAll('.ExpandableModal-root:has(.tiptap)');
      for (const panel of composers) {
        markAttribute(panel, 'data-gcv-composer', '');
        updateComposeEmpty(panel);
        markAttribute(panel.parentElement, 'data-gcv-composer-position', '');
        const toolbar = panel.querySelector('button[aria-label="Bold"]')?.parentElement;
        const frame = panel.querySelector('.tiptap')?.closest('.MuiPaper-root');
        markAttribute(toolbar, 'data-gcv-editor-toolbar', '');
        if (frame && frame !== panel) markAttribute(frame, 'data-gcv-editor-frame', '');
        const editorIcons = {
          'Text style': 'format', Bold: 'bold', Italic: 'italic', Underline: 'underline',
          Strikethrough: 'strike', 'Bullet list': 'bullets', 'Numbered list': 'numbers',
          Emoji: 'emoji', 'Insert image': 'image', Link: 'link', Spoiler: 'spoiler', 'Attach file': 'attach'
        };
        for (const control of toolbar?.querySelectorAll('button') || []) {
          const name = editorIcons[control.getAttribute('aria-label') || control.title];
          if (name) markAttribute(control, 'data-gcv-editor-icon', name);
        }
        for (const control of panel.querySelectorAll('.ExpandableModal-footer button')) {
          const label = control.textContent.trim().toLowerCase();
          const accessible = (control.getAttribute('aria-label') || '').trim().toLowerCase();
          if ([label, accessible].some(value => /^(reply|post|send)(?: (reply|post|message|thread))?$/.test(value))) {
            markAttribute(control, 'data-gcv-compose-send');
          }
          if (label === 'cancel') markAttribute(control, 'data-gcv-compose-cancel', '');
          if (label === 'save as a draft') markAttribute(control, 'data-gcv-compose-draft', '');
        }
        const footer = panel.querySelector('.ExpandableModal-footer');
        const send = footer?.querySelector('[data-gcv-compose-send]');
        for (const child of footer?.children || []) {
          if (send && child.contains(send)) markAttribute(child, 'data-gcv-compose-controls');
          else if (child.textContent.trim() && !child.matches('button, a[href], input, [role="button"]') &&
            !child.querySelector('button, a[href], input, [role="button"]')) {
            // The forum may insert a draft status between the editor and send button.
            markAttribute(child, 'data-gcv-compose-status');
          }
        }
      }
      root.toggleAttribute('data-gcv-composing', composers.length > 0);
      root.toggleAttribute('data-gcv-can-format', composers.some(panel => !!panel.querySelector('[data-gcv-editor-toolbar]')));
      root.toggleAttribute('data-gcv-can-emoji', !!nativeComposerButton('Emoji'));
      root.toggleAttribute('data-gcv-can-image', !!nativeComposerButton('Insert image'));
      root.toggleAttribute('data-gcv-can-attach', !!nativeComposerButton('Attach file'));
      const addItems = [...(composeAddMenu?.querySelectorAll('[data-native-tool]') || [])];
      for (const item of addItems) item.hidden = !nativeComposerButton(item.dataset.nativeTool);
      const optionItems = [...(composeOptionsMenu?.querySelectorAll('[data-native-option]') || [])];
      for (const item of optionItems) item.hidden = !nativeComposerOption(item.dataset.nativeOption);
      const canAdd = addItems.some(item => !item.hidden);
      root.toggleAttribute('data-gcv-can-add', canAdd);
      root.toggleAttribute('data-gcv-composer-expanded', composers.some(panel => panel.hasAttribute('data-gcv-expanded')));
      composeFormat?.setAttribute('aria-pressed', String(root.hasAttribute('data-gcv-tools-open')));
      if (composers.length && pendingComposerTool) {
        const tool = pendingComposerTool;
        pendingComposerTool = '';
        const panel = composers[0];
        if (tool === 'emoji') {
          if (nativeComposerButton('Emoji')) useComposerTool('Emoji');
          else panel.querySelector('.tiptap')?.focus({ preventScroll: true });
        } else if (tool === 'add' && canAdd) {
          toggleComposerAddMenu(true);
        } else if (tool === 'options') {
          toggleComposerOptions(true);
        } else if (tool === 'format') {
          panel.querySelector('button[aria-label="Bold"]')?.focus({ preventScroll: true });
        } else panel.querySelector('.tiptap')?.focus({ preventScroll: true });
      }
      if (!composers.length) {
        root.removeAttribute('data-gcv-tools-open');
        closeComposerAddMenu();
        closeComposerOptions();
        composeFormat?.setAttribute('aria-pressed', 'false');
      }
      syncHostTheme();
      for (const row of forumQueryAll('[role="row"][id^="row-"]')) markListRow(row);
      if (activeListMenu && !activeListMenu.menu.isConnected) closeListMenu();
      if (viewName() === 'threads' && !new URLSearchParams(location.search).has('filter')) {
        for (const table of forumQueryAll('[data-gcv-list]')) {
          const groups = listGroupPlan(table.closest('[data-gcv-content]') || table);
          const rows = [...table.querySelectorAll('[data-gcv-row]')];
          if (!groups || groups.length !== rows.length) continue;
          rows.forEach((row, index) => {
            if (!index || groups[index] !== groups[index - 1]) markAttribute(row, 'data-gcv-group-start', groups[index]);
            if (!index) markAttribute(row, 'data-gcv-group-first', '');
            if (index === rows.length - 1 || groups[index] !== groups[index + 1]) markAttribute(row, 'data-gcv-group-end', '');
            if (index === rows.length - 1) markAttribute(row, 'data-gcv-group-last', '');
          });
        }
      }
      for (const table of forumQueryAll('[data-gcv-list]')) {
        const rows = [...table.querySelectorAll('[data-gcv-row]')];
        markAttribute(rows[0], 'data-gcv-list-first', '');
        markAttribute(rows.at(-1), 'data-gcv-list-last');
        let panel = table.parentElement;
        while (panel && !panel.hasAttribute('data-gcv-content') && !panel.querySelector('.rdt_pagination')) panel = panel.parentElement;
        if (panel?.querySelector('.rdt_pagination')) {
          markAttribute(panel, 'data-gcv-list-panel', '');
          if (panel.parentElement?.children.length === 1 && !panel.parentElement.hasAttribute('data-gcv-content')) {
            markAttribute(panel.parentElement, 'data-gcv-list-frame', '');
          }
        }
      }
    } finally { finishMarks(); }
  }

  function clearMarks() {
    clearTransientUi();
    closeMessageMenu();
    for (const node of forumQueryAll('[data-gcv-list-preview], [data-gcv-row-highlight], [data-gcv-message-tools], [data-gcv-message-reply], [data-gcv-reaction-bar]')) node.remove();
    for (const attr of ['data-gcv-layout', 'data-gcv-native-nav', 'data-gcv-native-header',
      'data-gcv-app', 'data-gcv-fallback', 'data-gcv-page', 'data-gcv-row', 'data-gcv-thread-cell', 'data-gcv-initial', 'data-gcv-list', 'data-gcv-post',
      'data-gcv-content', 'data-gcv-page-body', 'data-gcv-view', 'data-gcv-welcome', 'data-gcv-support',
      'data-gcv-support-grid', 'data-gcv-list-title', 'data-gcv-filterbar', 'data-gcv-thread-header',
      'data-gcv-message', 'data-gcv-mine', 'data-gcv-action', 'data-gcv-reply-trigger',
      'data-gcv-composer', 'data-gcv-composer-position', 'data-gcv-expanded', 'data-gcv-structured', 'data-gcv-thread-more',
      'data-gcv-editor-toolbar', 'data-gcv-editor-frame',
      'data-gcv-message-body', 'data-gcv-message-meta', 'data-gcv-avatar', 'data-gcv-author',
      'data-gcv-bubble-wrap', 'data-gcv-extra', 'data-gcv-actions', 'data-gcv-thread-list', 'data-gcv-search-current',
      'data-gcv-list-panel', 'data-gcv-list-frame', 'data-gcv-list-breadcrumb', 'data-gcv-thread-subheader',
      'data-gcv-author-line', 'data-gcv-author-identity', 'data-gcv-author-time', 'data-gcv-reply-reference',
      'data-gcv-action-wrap', 'data-gcv-reactions', 'data-gcv-reaction-count', 'data-gcv-reacted', 'data-gcv-continuation',
      'data-gcv-participant-cell', 'data-gcv-list-avatar', 'data-gcv-list-avatar-group', 'data-gcv-list-avatar-item',
      'data-gcv-has-avatar', 'data-gcv-preview', 'data-gcv-list-ready', 'data-gcv-native-chip', 'data-gcv-continues',
      'data-gcv-row-actions', 'data-gcv-color', 'data-gcv-compose-send', 'data-gcv-compose-cancel', 'data-gcv-compose-draft',
      'data-gcv-action-kind', 'data-gcv-quote-author', 'data-gcv-action-item-wrap',
      'data-gcv-action-label', 'data-gcv-reaction-text', 'data-gcv-editor-icon', 'data-gcv-compose-empty',
      'data-gcv-compose-status', 'data-gcv-compose-controls',
      'data-gcv-group-start', 'data-gcv-group-first', 'data-gcv-group-end', 'data-gcv-group-last',
      'data-gcv-list-first', 'data-gcv-list-last', 'data-gcv-tools-ready']) {
      for (const node of forumQueryAll('[' + attr + ']')) node.removeAttribute(attr);
    }
  }

  function showUnavailable() {
    if (document.getElementById('gcv-status')) return;
    const status = element('details');
    status.id = 'gcv-status';
    status.append(element('summary', '', 'Chat view 0.14.18 could not start'));
    const message = element('p', '', layoutStatus);
    const retry = button('Retry', null, () => {
      status.remove();
      sync();
    });
    retry.textContent = 'Retry';
    status.append(message, retry);
    document.body.append(status);
  }

  function deactivate() {
    syncDirectConversations(null);
    closeReactionCard();
    closeListMenu();
    closeMessageMenu();
    clearViewTransition();
    presentedRoute = presentedView = '';
    for (const tools of forumQueryAll('[data-gcv-list-tools]')) tools.remove();
    closeThreadSearch();
    currentAccount = currentAccountToken = null;
    accountRequest++;
    clearTimeout(accountRetryTimer);
    pendingComposerTool = '';
    closeComposerAddMenu();
    closeComposerOptions();
    delete root.dataset.gcvActive;
    delete root.dataset.gcvTheme;
    delete root.dataset.gcvOpen;
    delete root.dataset.gcvCollapsed;
    delete root.dataset.gcvDetailsOpen;
    delete root.dataset.gcvComposing;
    delete root.dataset.gcvComposerExpanded;
    delete root.dataset.gcvCanFormat;
    delete root.dataset.gcvCanEmoji;
    delete root.dataset.gcvCanAdd;
    delete root.dataset.gcvCanImage;
    delete root.dataset.gcvCanAttach;
    delete root.dataset.gcvToolsOpen;
    delete root.dataset.gcvListFilters;
    delete root.dataset.gcvThreadSearch;
    syncHostTheme();
    shell?.remove();
    shell = null;
    navSignature = '';
    clearMarks();
    nativeNav = nativeLayout = nativeShell = nativeHeader = appRoot = null;
  }

  function deliverSearch() {
    if (!pendingSearch) return;
    if (Date.now() > pendingUntil) { pendingSearch = null; return; }
    if (location.pathname !== '/forum/search') return;
    const input = forumQueryAll('input[placeholder="Search threads and posts..."]')[0];
    if (!input) return;
    const value = pendingSearch;
    pendingSearch = null;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    if (!setter) return;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.focus();
    // Leave submission to the native Search button if the site does not accept
    // the input event or changes its form.
    setTimeout(() => {
      const searchButton = nativeButton('Search');
      if (searchButton) searchButton.click();
    }, 100);
  }

  function syncLayout() {
    if (!document.body) return;
    attachForumRoot();
    if (!isForum()) {
      restoreTabIdentity();
      if (shell || root.hasAttribute('data-gcv-active')) deactivate();
      document.getElementById('gcv-restore')?.remove();
      document.getElementById('gcv-status')?.remove();
      return;
    }
    if (settings.tabDisguise) applyTabIdentity();
    else restoreTabIdentity();
    if (!settings.enabled) {
      if (shell) deactivate();
      document.getElementById('gcv-status')?.remove();
      document.getElementById('gcv-restore')?.remove();
      return;
    }
    syncCurrentAccount();
    document.getElementById('gcv-restore')?.remove();
    markAttribute(root, 'data-gcv-active');
    buildShell();
    applyTheme();
    const found = locateLayout();
    if (nativeLayout !== found.layout || nativeShell !== found.navShell || nativeHeader !== found.header) clearMarks();
    nativeNav = found.nav;
    nativeLayout = found.layout;
    nativeShell = found.navShell;
    nativeHeader = found.header;
    appRoot = document.querySelector('#root, #app');
    markAttribute(nativeLayout, 'data-gcv-layout');
    markAttribute(nativeShell, 'data-gcv-native-nav');
    markAttribute(nativeHeader, 'data-gcv-native-header');
    const page = forumHost?.closest('main') || (!forumHost && document.querySelector('main'));
    markAttribute(page, 'data-gcv-page');
    if (!page && appRoot && !nativeLayout) markAttribute(appRoot, 'data-gcv-fallback');
    else appRoot?.removeAttribute('data-gcv-fallback');
    renderRail(nativeNav);
    markPane();
    markViews();
    presentView();
    markTransientUi();
    deliverSearch();
    document.getElementById('gcv-status')?.remove();
  }

  const threadTracker = createThreadTracker({
    data: trackerData, api, isUserscript, navigate,
    getAccountId: async token => String((await fetchForumAccount(token)).id)
  });

  function sync() {
    try {
      syncLayout();
      syncNativeSettingsMenu();
      threadTracker.sync({ host: forumHost, root: forumRoot, chat: settings.enabled, paneHeader });
    } catch (error) {
      layoutStatus = 'The userscript encountered an error (' + (error?.name || 'Error') + ').';
      if (shell || root.hasAttribute('data-gcv-active')) deactivate();
      if (isForum() && settings.enabled && document.body) showUnavailable();
    }
  }

  function schedule() {
    if (!settingsReady) return;
    if (scrollActive) { deferredSync = true; return; }
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      if (scrollActive) { deferredSync = true; return; }
      sync();
    }, 16);
  }

  document.addEventListener('pointerdown', event => {
    if (!activeReactionCard) return;
    const path = event.composedPath();
    if (!path.includes(activeReactionCard.node) && !path.includes(activeReactionCard.toggle)) closeReactionCard();
  });
  addEventListener('resize', placeReactionCard);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeReactionCard) {
      const path = event.composedPath();
      const focused = path.includes(activeReactionCard.node) || path.includes(activeReactionCard.toggle);
      closeReactionCard(focused);
      if (focused) { event.preventDefault(); return; }
    }
    if (event.key === 'Escape' && activeMessageMenu) {
      closeMessageMenu(true);
      event.preventDefault();
      return;
    }
    if (event.key === 'Escape' && activeListMenu) {
      closeListMenu(true);
      event.preventDefault();
      return;
    }
    const composerMenu = composeAddMenu && !composeAddMenu.hidden ? composeAddMenu
      : composeOptionsMenu && !composeOptionsMenu.hidden ? composeOptionsMenu : null;
    if (composerMenu && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      const items = [...composerMenu.querySelectorAll('button:not([hidden])')];
      const index = items.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      event.preventDefault();
      items[next]?.focus();
    }
    if (themeMenu && !themeMenu.hidden && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      const items = [...themeMenu.querySelectorAll('button')];
      const index = items.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
        : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      event.preventDefault();
      items[next]?.focus();
    }
    if (event.key === 'Escape') {
      if (composeAddMenu && !composeAddMenu.hidden) { closeComposerAddMenu(true); return; }
      if (composeOptionsMenu && !composeOptionsMenu.hidden) { closeComposerOptions(true); return; }
      if (themeMenu && !themeMenu.hidden) { closeThemeMenu(); themeOpener?.focus(); return; }
      if (helpMenu && !helpMenu.hidden) { closeHeaderMenus(); helpButton.focus(); return; }
      if (toolsMenu && !toolsMenu.hidden) { closeHeaderMenus(); toolsButton.focus(); return; }
      if (root.hasAttribute('data-gcv-open')) { closeMobileRail(); menuButton?.focus(); }
    }
  });
  document.addEventListener('click', event => {
    if (activeMessageMenu && !event.composedPath().includes(activeMessageMenu.trigger.parentElement)) closeMessageMenu();
    if (activeListMenu && !event.composedPath().includes(activeListMenu.menu.parentElement)) closeListMenu();
    if (!event.target.closest('.gcv-actions')) closeHeaderMenus();
    if (composeAddMenu && !composeAddMenu.hidden && !event.target.closest('.gcv-compose-add-menu, .gcv-compose-plus')) closeComposerAddMenu();
    if (composeOptionsMenu && !composeOptionsMenu.hidden && !event.target.closest('.gcv-compose-options-menu, .gcv-compose-options')) closeComposerOptions();
  });
  document.addEventListener('click', onComposerClick, true);
  document.addEventListener('click', onNavigationIntent, true);
  document.addEventListener('input', onEditorInput);
  document.addEventListener('change', onEditorInput);
  document.addEventListener('click', onRowClick);
  media.addEventListener('change', applyTheme);
  addEventListener('popstate', schedule);
  addEventListener('pageshow', event => {
    if (!event.persisted || !root.hasAttribute('data-gcv-active')) return;
    const content = forumQueryAll('[data-gcv-content]')[0];
    startViewTransition(content, viewName() === 'thread' ? 'forward' : 'back');
    schedule();
  });
  addEventListener('scroll', onScroll, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && root.hasAttribute('data-gcv-active') && directToken) {
      syncDirectConversations(directToken);
    }
  });
  addEventListener('resize', () => {
    queueProfilePosition();
    closeMobileRail();
    menuButton?.setAttribute('aria-expanded', matchMedia('(max-width: 780px)').matches
      ? String(root.hasAttribute('data-gcv-open')) : String(!root.hasAttribute('data-gcv-collapsed')));
  });
  new MutationObserver(onForumMutations).observe(root, { childList: true, subtree: true });
  // Some client-side route changes do not replace the navigation nodes.
  let lastUrl = location.href;
  setInterval(() => {
    if (lastUrl !== location.href) { lastUrl = location.href; schedule(); }
    if ((document.querySelector('forum-page')?.shadowRoot || null) !== forumRoot) schedule();
    if (settings.enabled && isForum() && location.origin === 'https://app.guardyoureyes.com' &&
        (document.querySelector('forum-page')?.getAttribute('token') || null) !== currentAccountToken) schedule();
  }, 1000);

  const storage = api?.storage?.local;
  function readSettings(values) {
    if (typeof values?.enabled === 'boolean') settings.enabled = values.enabled;
    if (['light', 'dark', 'system'].includes(values?.theme)) settings.theme = values.theme;
    // Preserve the previous tab appearance until the user chooses independently.
    settings.tabDisguise = typeof values?.tabDisguise === 'boolean' ? values.tabDisguise : settings.enabled;
  }
  if (isUserscript) {
    let values = {};
    try { values = GM_getValue('settings', {}); } catch (_) { /* Use defaults. */ }
    readSettings(values);
    settingsReady = true;
    sync();
  } else if (storage) {
    try {
      const receive = values => {
        readSettings(values);
        settingsReady = true;
        sync();
      };
      if (globalThis.browser?.storage?.local) storage.get(['enabled', 'theme', 'tabDisguise']).then(receive, () => receive({}));
      else storage.get(['enabled', 'theme', 'tabDisguise'], receive);
    } catch (_) { settingsReady = true; sync(); }
  } else { settingsReady = true; sync(); }
})();
