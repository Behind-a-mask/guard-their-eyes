/* Guard Their Eyes. All forum actions are delegated to the site's own controls.
 * Visual patterns adapted from the MIT-licensed gchat-archive and
 * google-chat-takeout-html-exporter projects. See THIRD_PARTY_NOTICES.md.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const api = globalThis.browser ?? globalThis.chrome;
  const isUserscript = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const settings = { enabled: true, theme: 'system' };
  const media = matchMedia('(prefers-color-scheme: dark)');
  const shadowCss = "/* Adapted from the MIT-licensed gchat-archive web/styles.css (.msg, .avatar,\n   .meta, .who, .time, .text, .quoted) and Google Chat Takeout HTML Exporter\n   renderer.js (.message-content, .message-sender, .message-time,\n   .quoted-message, .conversation-item). See THIRD_PARTY_NOTICES.md.\n   Selectors and color tokens are adapted to the forum's native elements. */\n\n:host([data-gcv-active]) [data-gcv-message] {\n  position: relative;\n  padding: 6px 8px !important;\n  margin: 0 !important;\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n  scroll-margin-top: calc(var(--gcv-top) + var(--gcv-pane-head) + 12px);\n}\n:host([data-gcv-active]) [data-gcv-message]:hover {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-structured] {\n  display: grid !important;\n  grid-template-columns: 36px minmax(0, 1fr) !important;\n  align-items: start !important;\n  gap: 2px 10px !important;\n}\n:host([data-gcv-active]) :is([data-gcv-message-body], [data-gcv-message-meta]) {\n  display: contents !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar] {\n  grid-column: 1 !important;\n  grid-row: 2 !important;\n  width: 36px !important;\n  height: 36px !important;\n  margin-top: 2px !important;\n  display: grid !important;\n  place-items: center !important;\n  flex: none !important;\n  border-radius: 50% !important;\n  overflow: hidden;\n  font-size: 13px;\n  font-weight: 700;\n  letter-spacing: .02em;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n}\n:host([data-gcv-active]) [data-gcv-avatar] :is(img, .MuiAvatar-root) {\n  width: 36px !important;\n  height: 36px !important;\n  border-radius: 50% !important;\n  object-fit: cover;\n}\n:host([data-gcv-active]) [data-gcv-author] {\n  grid-column: 2 !important;\n  grid-row: 1 !important;\n  display: flex !important;\n  flex-wrap: wrap;\n  align-items: baseline !important;\n  gap: 4px 8px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-author] :is(h4, h5, h6) {\n  margin: 0 !important;\n  font: 600 13px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-author] a {\n  color: var(--gcv-fg) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-author] a:hover { text-decoration: underline !important; }\n:host([data-gcv-active]) [data-gcv-author] :is(small, .MuiTypography-caption) {\n  font: 400 12px/1.4 var(--gcv-font) !important;\n  color: var(--gcv-muted) !important;\n  font-variant-numeric: tabular-nums;\n}\n:host([data-gcv-active]) [data-gcv-bubble-wrap] {\n  grid-column: 2 !important;\n  grid-row: 2 !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message-body] > .PostContent-root {\n  grid-column: 2 !important;\n  grid-row: 2 !important;\n}\n\n/* The exporter uses rounded message content and a small lower corner.\n   The narrower padding and colors match the live Chat conversation pane. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  box-sizing: border-box !important;\n  width: fit-content !important;\n  max-width: min(760px, 88%) !important;\n  padding: 8px 12px !important;\n  margin: 4px 0 !important;\n  background-color: var(--gcv-bubble) !important;\n  color: var(--gcv-fg) !important;\n  border: 0 !important;\n  border-radius: 20px 20px 20px 4px !important;\n  word-wrap: break-word;\n  overflow-wrap: anywhere;\n  font: 400 14px/1.5 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p, li, span) {\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n  font-size: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p { margin: 0 0 8px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root a { color: var(--gcv-accent) !important; }\n:host([data-gcv-active]) [data-gcv-search-current] {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n  scroll-margin-top: calc(var(--gcv-top) + var(--gcv-pane-head) + 64px);\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote, .quoted-message) {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  margin: 5px 0 8px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-left: 3px solid var(--gcv-accent) !important;\n  background-color: var(--gcv-surface) !important;\n  border-radius: 0 8px 8px 0 !important;\n  font-size: 12px;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(img, video) {\n  max-width: 100% !important;\n  height: auto;\n  border-radius: 8px;\n}\n:host([data-gcv-active]) [data-gcv-message] .MuiDivider-root { display: none !important; }\n:host([data-gcv-active]) :is([data-gcv-extra], [data-gcv-actions]) {\n  grid-column: 2 !important;\n  min-width: 0 !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-actions] {\n  display: flex !important;\n  flex-wrap: wrap;\n  align-items: center !important;\n  gap: 4px 8px !important;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-structured] [data-gcv-actions] {\n    position: absolute !important;\n    top: 0 !important;\n    right: 8px !important;\n    z-index: 2;\n    padding: 2px 6px !important;\n    border-radius: 20px;\n    background: var(--gcv-surface) !important;\n    box-shadow: 0 2px 8px #0003;\n    opacity: 0;\n    pointer-events: none;\n  }\n  :host([data-gcv-active]) [data-gcv-message]:is(:hover, :focus-within) [data-gcv-actions] {\n    opacity: 1;\n    pointer-events: auto;\n  }\n}\n:host([data-gcv-active]) [data-gcv-action] {\n  min-width: 34px !important;\n  width: 34px !important;\n  height: 34px !important;\n  padding: 0 !important;\n  border: 0 !important;\n  border-radius: 50% !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n  font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-action]:hover { background: var(--gcv-raised) !important; }\n:host([data-gcv-active]) [data-gcv-action] :is(.MuiButton-icon, .MuiButton-startIcon, .MuiButton-endIcon) {\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-avatar] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-mine] :is([data-gcv-author], [data-gcv-bubble-wrap],\n  [data-gcv-extra], [data-gcv-actions], .PostContent-root) {\n  grid-column: 1 !important;\n  justify-self: end;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-bubble-wrap] { width: 100% !important; }\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root {\n  margin-left: auto !important;\n  background-color: var(--gcv-own-bubble) !important;\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root,\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root :is(p, li, span) {\n  color: var(--gcv-selected-fg) !important;\n}\n\n/* Conversation item structure follows the exporter’s title and preview. */\n:host([data-gcv-active]) [data-gcv-row] { cursor: pointer; }\n:host([data-gcv-active]) [data-gcv-thread-cell] > :first-child {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n  gap: 2px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-icon { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-label {\n  padding: 0 !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n  color: var(--gcv-muted) !important;\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n  :host([data-gcv-active]) [data-gcv-structured] {\n    grid-template-columns: 32px minmax(0, 1fr) !important;\n    gap: 2px 8px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n    grid-template-columns: minmax(0, 1fr) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-avatar],\n  :host([data-gcv-active]) [data-gcv-avatar] :is(img, .MuiAvatar-root) {\n    width: 32px !important;\n    height: 32px !important;\n  }\n}\n\n/* Visual patterns adapted from gchat-archive (MIT) and\n   google-chat-takeout-html-exporter (MIT). See THIRD_PARTY_NOTICES.md. */\n:host([data-gcv-active]) {\n  --gcv-bg: #f0f4f9;\n  --gcv-pane: #fff;\n  --gcv-surface: #fff;\n  --gcv-raised: #eef2f8;\n  --gcv-hover: #e7ebf1;\n  --gcv-line: #d9dee5;\n  --gcv-fg: #1f1f1f;\n  --gcv-muted: #444746;\n  --gcv-accent: #0b57d0;\n  --gcv-selected: #c2e7ff;\n  --gcv-selected-fg: #001d35;\n  --gcv-bubble: #f0f4f9;\n  --gcv-own-bubble: #d3e3fd;\n  --gcv-rail: 250px;\n  --gcv-top: 64px;\n  --gcv-pane-head: 64px;\n  --gcv-font: \"Google Sans\", Roboto, Arial, sans-serif;\n  color-scheme: light;\n  background: var(--gcv-bg) !important;\n}\n\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1b1b1b;\n  --gcv-pane: #0e0e0e;\n  --gcv-surface: #1f1f1f;\n  --gcv-raised: #303030;\n  --gcv-hover: #282828;\n  --gcv-line: #3c4043;\n  --gcv-fg: #e3e3e3;\n  --gcv-muted: #c4c7c5;\n  --gcv-accent: #8ab4f8;\n  --gcv-selected: #004a77;\n  --gcv-selected-fg: #c2e7ff;\n  --gcv-bubble: #303030;\n  --gcv-own-bubble: #004a77;\n  color-scheme: dark;\n}\n\n:host([data-gcv-active][data-gcv-collapsed]) { --gcv-rail: 0px; }\n:host([data-gcv-active]) body { background: var(--gcv-bg) !important; }\n/* The forum's outer main already reserves space for its fixed header. */\n:host([data-gcv-active]) [data-gcv-page] {\n  padding-top: var(--gcv-top) !important;\n  background: var(--gcv-bg) !important;\n}\n:host([data-gcv-active]) [data-gcv-fallback] {\n  box-sizing: border-box !important;\n  padding-top: var(--gcv-top) !important;\n  padding-left: var(--gcv-rail) !important;\n}\n:host([data-gcv-active]) [data-gcv-native-header],\n:host([data-gcv-active]) [data-gcv-native-nav] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-layout] {\n  display: grid !important;\n  grid-template-columns: var(--gcv-rail) minmax(0, 1fr) !important;\n  width: 100% !important;\n  max-width: none !important;\n  box-sizing: border-box !important;\n  padding: var(--gcv-pane-head, 64px) 12px 12px 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-layout] > :not([data-gcv-native-nav]) {\n  grid-column: 2 !important;\n  min-width: 0 !important;\n  min-height: calc(100dvh - var(--gcv-top) - var(--gcv-pane-head, 64px) - 12px);\n  background-color: var(--gcv-pane) !important;\n  border-radius: 0 0 24px 24px;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) {\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiPaper-root,\n:host([data-gcv-active]) [role=\"dialog\"].MuiPaper-root,\n:host([data-gcv-active]) [role=\"dialog\"] .MuiPaper-root,\n:host([data-gcv-active]) .MuiMenu-paper,\n:host([data-gcv-active]) .MuiPopover-paper {\n  background-color: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :is(h1,h2,h3,h4,h5,h6,p,.MuiTypography-root),\n:host([data-gcv-active]) [role=\"dialog\"] :is(h1,h2,h3,h4,h5,h6,p,.MuiTypography-root) {\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiLink-root { color: var(--gcv-accent) !important; }\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :is(.MuiDivider-root,.MuiTableCell-root,.MuiOutlinedInput-notchedOutline),\n:host([data-gcv-active]) [role=\"dialog\"] .MuiOutlinedInput-notchedOutline {\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :is(input,textarea,.MuiInputBase-root),\n:host([data-gcv-active]) [role=\"dialog\"] :is(input,textarea,.MuiInputBase-root) {\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) :is(.MuiModal-root, .MuiPopover-root, .MuiMenu-root, .MuiDialog-root) {\n  z-index: 2147483001 !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiChip-root {\n  background: var(--gcv-raised) !important;\n  color: var(--gcv-muted) !important;\n  border-radius: 8px !important;\n}\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiButton-text,\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) .MuiIconButton-root,\n:host([data-gcv-active]) [role=\"dialog\"] :is(.MuiButton-text,.MuiIconButton-root) {\n  color: var(--gcv-accent) !important;\n}\n\n#gcv-shell, #gcv-restore {\n  box-sizing: border-box;\n  font-family: var(--gcv-font, \"Google Sans\", Roboto, Arial, sans-serif);\n  font-size: 14px;\n}\n#gcv-shell *, #gcv-shell *::before, #gcv-shell *::after { box-sizing: border-box; }\n#gcv-shell button, #gcv-shell input { font: inherit; }\n#gcv-shell button { cursor: pointer; }\n#gcv-shell :is(button,a,input,summary):focus-visible,\n:host([data-gcv-active]) :is(main,[data-gcv-layout]) :focus-visible {\n  outline: 2px solid var(--gcv-accent) !important;\n  outline-offset: 2px;\n}\n#gcv-shell [hidden] { display: none !important; }\n\n/* The header and rail follow the arrangement of the Chat web app. */\n#gcv-shell .gcv-top {\n  position: fixed;\n  z-index: 2147483000;\n  inset: 0 0 auto;\n  height: var(--gcv-top);\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 0 20px 0 16px;\n  background: var(--gcv-bg);\n  color: var(--gcv-fg);\n}\n@media (min-width: 781px) {\n  #gcv-shell .gcv-top {\n    display: grid;\n    grid-template-columns: 40px 238px minmax(140px, 560px) 1fr auto;\n    gap: 12px;\n  }\n  #gcv-shell .gcv-top .gcv-brand { margin: 0; justify-self: start; }\n  #gcv-shell .gcv-top .gcv-actions { grid-column: 5; }\n}\n#gcv-shell .gcv-icon-button,\n#gcv-shell .gcv-search-submit {\n  border: 0;\n  background: transparent;\n  color: var(--gcv-muted);\n  display: inline-grid;\n  place-items: center;\n  flex: 0 0 auto;\n  padding: 0;\n}\n#gcv-shell .gcv-icon-button {\n  width: 40px;\n  height: 40px;\n  border-radius: 50%;\n}\n#gcv-shell .gcv-icon-button:hover,\n#gcv-shell .gcv-search-submit:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--gcv-fg);\n  font-size: 22px;\n  font-weight: 500;\n  text-decoration: none;\n  white-space: nowrap;\n  margin-right: 22px;\n}\n#gcv-shell .gcv-search {\n  display: flex;\n  align-items: center;\n  flex: 1 1 540px;\n  max-width: 570px;\n  min-width: 80px;\n  height: 48px;\n  border-radius: 28px;\n  background: var(--gcv-raised);\n  color: var(--gcv-muted);\n  padding: 0 12px;\n  gap: 8px;\n  margin: 0;\n}\n#gcv-shell .gcv-search:focus-within { box-shadow: inset 0 0 0 2px var(--gcv-accent); }\n#gcv-shell .gcv-search-submit {\n  width: 32px;\n  height: 32px;\n  border-radius: 50%;\n}\n#gcv-shell .gcv-search input {\n  width: 100%;\n  min-width: 0;\n  border: 0;\n  outline: 0 !important;\n  color: var(--gcv-fg);\n  background: transparent;\n  font-size: 16px;\n  padding: 0;\n}\n#gcv-shell .gcv-search input::placeholder { color: var(--gcv-muted); opacity: 1; }\n#gcv-shell .gcv-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  margin-left: auto;\n  position: relative;\n}\n#gcv-shell .gcv-profile {\n  display: grid;\n  place-items: center;\n  width: 36px;\n  height: 36px;\n  border-radius: 50%;\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n  text-decoration: none;\n  font-size: 17px;\n  font-weight: 600;\n  margin-left: 6px;\n}\n#gcv-shell .gcv-theme-menu {\n  position: absolute;\n  right: 0;\n  top: 46px;\n  min-width: 140px;\n  padding: 6px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 12px;\n  background: var(--gcv-surface);\n  box-shadow: 0 4px 16px #0003;\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-theme-menu button {\n  display: block;\n  width: 100%;\n  text-align: left;\n  border: 0;\n  border-radius: 8px;\n  color: inherit;\n  background: transparent;\n  padding: 10px 12px;\n}\n#gcv-shell .gcv-theme-menu button:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-theme-menu button[aria-checked=\"true\"] {\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-theme-menu .gcv-menu-action {\n  margin-top: 4px;\n  border-top: 1px solid var(--gcv-line);\n  border-radius: 0 0 8px 8px;\n  white-space: nowrap;\n}\n#gcv-shell .gcv-theme-menu [role=\"menuitemcheckbox\"][aria-checked=\"true\"]::after {\n  content: \"✓\";\n  float: right;\n  margin-left: 12px;\n  color: var(--gcv-accent);\n}\n#gcv-shell .gcv-rail {\n  position: fixed;\n  z-index: 2147482999;\n  top: var(--gcv-top);\n  left: 0;\n  bottom: 0;\n  width: var(--gcv-rail);\n  overflow-y: auto;\n  overflow-x: hidden;\n  background: var(--gcv-bg);\n  color: var(--gcv-fg);\n  padding: 0 12px 20px 16px;\n  scrollbar-width: thin;\n}\n:host([data-gcv-collapsed]) #gcv-shell .gcv-rail { display: none; }\n#gcv-shell .gcv-new {\n  display: inline-flex;\n  align-items: center;\n  gap: 12px;\n  margin: 2px 0 16px;\n  min-height: 56px;\n  padding: 0 18px;\n  border: 0;\n  border-radius: 16px;\n  background: var(--gcv-raised);\n  color: var(--gcv-fg);\n  font-size: 15px;\n  font-weight: 500;\n}\n#gcv-shell .gcv-new:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-group { margin: 0 0 12px; }\n#gcv-shell .gcv-group summary {\n  cursor: pointer;\n  color: var(--gcv-muted);\n  font-size: 13px;\n  font-weight: 600;\n  padding: 7px 4px;\n  list-style-position: inside;\n  user-select: none;\n}\n#gcv-shell .gcv-rail-link {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 38px;\n  padding: 4px 12px 4px 16px;\n  border-radius: 22px;\n  color: var(--gcv-fg);\n  text-decoration: none;\n  font-size: 14px;\n  font-weight: 500;\n}\n#gcv-shell .gcv-rail-link svg { flex: 0 0 auto; color: var(--gcv-muted); }\n#gcv-shell .gcv-rail-link:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-rail-link[aria-current] {\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n  font-weight: 600;\n}\n#gcv-shell .gcv-rail-link[aria-current] svg { color: inherit; }\n#gcv-shell .gcv-link-label {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n#gcv-shell .gcv-space-avatar {\n  flex: 0 0 auto;\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  border-radius: 7px;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-accent);\n  font-size: 13px;\n  font-weight: 600;\n}\n#gcv-shell .gcv-scrim { display: none; }\n\n/* The conversation toolbar follows the live Chat pane. */\n#gcv-shell .gcv-pane-header {\n  position: fixed;\n  z-index: 2147482997;\n  top: var(--gcv-top);\n  left: var(--gcv-rail);\n  right: 12px;\n  height: var(--gcv-pane-head);\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 12px;\n  border-radius: 24px 24px 0 0;\n  border-bottom: 1px solid var(--gcv-line);\n  background: var(--gcv-pane);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-pane-title {\n  flex: 1;\n  min-width: 0;\n  margin: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--gcv-fg);\n  font: 500 20px/1.3 var(--gcv-font);\n}\n#gcv-shell .gcv-pane-header .gcv-icon-button {\n  width: 32px;\n  height: 32px;\n  color: var(--gcv-muted);\n}\n#gcv-shell .gcv-pane-header .gcv-icon-button:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-pane-avatar {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 32px;\n  height: 32px;\n  border-radius: 50%;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n  font-size: 16px;\n  font-weight: 500;\n}\n#gcv-shell .gcv-compose-launch {\n  position: fixed;\n  z-index: 2147482997;\n  bottom: 24px;\n  left: calc(var(--gcv-rail) + 24px);\n  right: 36px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 48px;\n  padding: 0 18px;\n  border: 0;\n  border-radius: 26px;\n  background: var(--gcv-raised);\n  color: var(--gcv-muted);\n  font: 500 14px var(--gcv-font);\n  text-align: left;\n}\n#gcv-shell .gcv-compose-launch:hover { background: var(--gcv-hover); color: var(--gcv-fg); }\n:host([data-gcv-composing]) #gcv-shell .gcv-compose-launch { display: none; }\n#gcv-shell .gcv-thread-search {\n  position: fixed;\n  z-index: 2147482997;\n  top: calc(var(--gcv-top) + var(--gcv-pane-head));\n  left: var(--gcv-rail);\n  right: 12px;\n  height: 52px;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 4px 12px;\n  background: var(--gcv-pane);\n  color: var(--gcv-muted);\n  border-bottom: 1px solid var(--gcv-line);\n}\n#gcv-shell .gcv-thread-search input {\n  flex: 1;\n  min-width: 0;\n  height: 36px;\n  padding: 0 12px;\n  border: 0;\n  border-radius: 20px;\n  background: var(--gcv-raised);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-thread-search-count { font-size: 12px; white-space: nowrap; padding: 0 4px; }\n#gcv-shell .gcv-thread-search button:disabled { opacity: .4; cursor: default; }\n:host([data-gcv-active][data-gcv-thread-search]) [data-gcv-layout] {\n  padding-top: calc(var(--gcv-pane-head) + 52px) !important;\n}\n/* Thread rows become compact conversation entries while retaining native links. */\n:host([data-gcv-active]) [data-gcv-list] {\n  overflow: hidden;\n  border-radius: 20px;\n  background: var(--gcv-surface) !important;\n  color: var(--gcv-fg);\n}\n:host([data-gcv-active]) [data-gcv-list] [role=\"rowgroup\"]:has([role=\"columnheader\"]) {\n  position: absolute !important;\n  width: 1px !important;\n  height: 1px !important;\n  padding: 0 !important;\n  overflow: hidden !important;\n  clip-path: inset(50%) !important;\n}\n:host([data-gcv-active]) [data-gcv-row] {\n  display: flex !important;\n  align-items: center !important;\n  min-height: 72px;\n  gap: 8px;\n  padding: 8px 14px !important;\n  border: 0 !important;\n  border-bottom: 1px solid var(--gcv-line) !important;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-row]:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-row] [role=\"cell\"] {\n  width: auto !important;\n  min-width: 0 !important;\n  flex: 0 0 auto !important;\n  padding: 0 !important;\n  color: var(--gcv-muted) !important;\n  font-size: 12px;\n}\n:host([data-gcv-active]) [data-gcv-row] [data-gcv-thread-cell] {\n  position: relative;\n  flex: 1 1 0 !important;\n  padding-left: 52px !important;\n  min-height: 46px;\n  display: flex;\n  align-items: center;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell]::before {\n  content: attr(data-gcv-initial);\n  position: absolute;\n  left: 0;\n  top: 50%;\n  transform: translateY(-50%);\n  display: grid;\n  place-items: center;\n  width: 40px;\n  height: 40px;\n  border-radius: 50%;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-accent);\n  font-size: 18px;\n  font-weight: 500;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important;\n  font-size: 15px !important;\n  font-weight: 600 !important;\n  text-decoration: none;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a:hover { text-decoration: underline; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Participants-\"] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::before { content: \"Replies \"; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Views-\"]::before { content: \"Views \"; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"]::before { content: \"Active \"; }\n\n#gcv-restore {\n  position: fixed;\n  right: 16px;\n  bottom: 16px;\n  z-index: 1200;\n  padding: 10px 18px;\n  border: 1px solid #747775;\n  border-radius: 24px;\n  background: #e8f0fe;\n  color: #142b48;\n  cursor: pointer;\n}\n#gcv-status {\n  position: fixed;\n  right: 16px;\n  bottom: 16px;\n  z-index: 1200;\n  max-width: 290px;\n  padding: 10px 16px;\n  border: 1px solid #747775;\n  border-radius: 16px;\n  background: #e8f0fe;\n  color: #142b48;\n  font: 14px/1.4 Arial, sans-serif;\n}\n#gcv-status summary, #gcv-status button { cursor: pointer; }\n#gcv-status p { margin: 8px 0; }\n@media (prefers-color-scheme: dark) {\n  #gcv-status, #gcv-restore { background: #303134; color: #e3e3e3; }\n}\n\n/* Chat keeps the conversation on one surface. The native controls remain in\n   place so filters, links, reactions and editor validation continue to work. */\n:host([data-gcv-active]) [data-gcv-content] { padding: 0 !important; }\n:host([data-gcv-active]) [data-gcv-page-body] {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  max-width: none !important;\n  padding: 12px 20px 88px !important;\n}\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiPaper-root, .PostRow-root, .rdt_Table,\n  .rdt_TableRow, .rdt_TableCell, .rdt_TableHead, .rdt_TableBody, .rdt_wrapper,\n  .rdt_responsiveWrapper) {\n  background: transparent !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) :is([data-gcv-list-title], [data-gcv-reply-trigger]) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] :is(nav, h1) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] > :not(nav):not(h1) { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  position: fixed !important;\n  z-index: 2147482998 !important;\n  top: calc(var(--gcv-top) + (var(--gcv-pane-head) - 36px) / 2) !important;\n  right: 20px !important;\n  width: 36px !important;\n  height: 36px !important;\n  padding: 0 !important;\n  border-radius: 50% !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more]:hover {\n  background: var(--gcv-hover) !important;\n}\n#gcv-shell .gcv-pane-header.gcv-thread-header { padding-right: 60px; }\n:host([data-gcv-active]) [data-gcv-filterbar] {\n  display: flex !important;\n  flex-wrap: wrap !important;\n  align-items: center !important;\n  gap: 8px 16px !important;\n  padding: 0 0 12px !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .MuiTabs-root { min-height: 40px !important; }\n:host([data-gcv-active]) [data-gcv-content] .MuiTab-root {\n  min-height: 40px !important;\n  padding: 0 14px !important;\n  color: var(--gcv-muted) !important;\n  text-transform: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .MuiTab-root.Mui-selected {\n  color: var(--gcv-accent) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .MuiTabs-indicator { background: var(--gcv-accent) !important; }\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiButton-outlined, .MuiSelect-select, .MuiIconButton-root) {\n  color: var(--gcv-muted) !important;\n  background-color: var(--gcv-raised) !important;\n  border-color: transparent !important;\n  border-radius: 24px !important;\n  text-transform: none !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiButton-outlined, .MuiIconButton-root):hover {\n  background-color: var(--gcv-hover) !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] :is(.MuiOutlinedInput-notchedOutline, .MuiDivider-root) {\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) [data-gcv-welcome] { display: none !important; }\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-welcome] {\n  display: flex !important;\n  flex-wrap: wrap !important;\n  gap: 12px !important;\n  padding: 16px !important;\n  margin: 0 0 16px !important;\n  background: var(--gcv-surface) !important;\n  border-radius: 16px !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-welcome] h1 {\n  width: 100%;\n  font: 500 18px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-welcome] .InfoCard-root {\n  flex: 1 1 130px;\n  padding: 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-support-grid] {\n  display: grid !important;\n  grid-template-columns: minmax(0, 1fr) !important;\n  gap: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-support] { display: none !important; }\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-support-grid] {\n  grid-template-columns: minmax(0, 1fr) minmax(180px, 240px) !important;\n  gap: 20px !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-support] {\n  display: block !important;\n  min-width: 0 !important;\n  padding: 12px !important;\n  color: var(--gcv-muted) !important;\n  background: var(--gcv-surface) !important;\n  border-radius: 16px !important;\n}\n\n/* Conversation list. The table's native links remain the click targets. */\n:host([data-gcv-active]) [data-gcv-list] {\n  background: var(--gcv-pane) !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  overflow: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-row] {\n  min-height: 64px !important;\n  padding: 8px 12px !important;\n  gap: 12px !important;\n  background: var(--gcv-pane) !important;\n  border-bottom: 1px solid var(--gcv-line) !important;\n}\n:host([data-gcv-active]) [data-gcv-row]:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-row] :is([role=\"cell\"], .rdt_TableCell) {\n  border: 0 !important;\n  box-shadow: none !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell]::before {\n  width: 40px;\n  height: 40px;\n  background: var(--gcv-own-bubble);\n  color: var(--gcv-selected-fg);\n  font-size: 16px;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important;\n  font: 500 15px/1.35 var(--gcv-font) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a:hover { text-decoration: underline !important; }\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-root {\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n  height: auto !important;\n  margin: 2px 0 0 !important;\n  padding: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-row] :is([id^=\"cell-Views-\"], [id^=\"cell-Participants-\"]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-row] :is([id^=\"cell-Replies-\"], [id^=\"cell-Activity-\"]) {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n  white-space: nowrap;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"]::before { content: none !important; }\n\n/* The site's expandable rich-text editor remains the actual composer. */\n:host([data-gcv-active]) [data-gcv-composer] {\n  background: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 22px !important;\n  box-shadow: 0 6px 24px #0003 !important;\n  overflow: hidden;\n}\n:host([data-gcv-active]) [data-gcv-composer-position] { z-index: 2147483001 !important; }\n:host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n  position: fixed !important;\n  top: auto !important;\n  bottom: 16px !important;\n  left: calc(var(--gcv-rail) + 24px) !important;\n  right: 36px !important;\n  width: auto !important;\n  height: auto !important;\n  max-width: none !important;\n  transform: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n  width: 100% !important;\n  height: auto !important;\n  max-height: min(55vh, 440px) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] :is(.ExpandableModal-header, .ExpandableModal-footer,\n  .MuiPaper-root, .MuiFormControl-root) {\n  background: var(--gcv-surface) !important;\n  color: var(--gcv-fg) !important;\n  border-color: var(--gcv-line) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .tiptap {\n  min-height: 88px !important;\n  color: var(--gcv-fg) !important;\n  font: 400 14px/1.5 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .tiptap p { color: var(--gcv-fg) !important; }\n:host([data-gcv-active]) [data-gcv-composer] :is(button, .MuiSvgIcon-root) { color: var(--gcv-muted) !important; }\n:host([data-gcv-active]) [data-gcv-composer] button:disabled { opacity: .5 !important; }\n\n@media (max-width: 900px) {\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-support-grid] {\n    grid-template-columns: minmax(0, 1fr) !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-support] {\n    position: fixed !important;\n    z-index: 20;\n    top: calc(var(--gcv-top) + var(--gcv-pane-head)) !important;\n    right: 12px !important;\n    bottom: 12px !important;\n    width: min(280px, 85vw) !important;\n    overflow: auto !important;\n    box-shadow: 0 3px 16px #0003 !important;\n  }\n}\n@media (max-width: 1000px) {\n  :host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Views-\"] { display: none !important; }\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) { --gcv-rail: 0px; }\n  #gcv-shell .gcv-top { gap: 6px; padding: 0 8px; }\n  #gcv-shell .gcv-pane-header { left: 0; right: 0; padding: 0 12px; border-radius: 16px 16px 0 0; }\n  :host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] { right: 8px !important; }\n  #gcv-shell .gcv-compose-launch { left: 12px; right: 12px; bottom: 12px; }\n  #gcv-shell .gcv-thread-search { left: 0; right: 0; }\n  :host([data-gcv-active]) [data-gcv-layout] { padding-right: 0 !important; }\n  :host([data-gcv-active]) [data-gcv-page-body] { padding: 8px 12px 80px !important; }\n  :host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: 8px !important;\n    right: 8px !important;\n    bottom: 8px !important;\n  }\n  #gcv-shell .gcv-brand { margin-right: 2px; }\n  #gcv-shell .gcv-rail {\n    display: none;\n    width: min(280px, 84vw);\n    padding-top: 8px;\n    box-shadow: 2px 0 12px #0003;\n  }\n  :host([data-gcv-open]) #gcv-shell .gcv-rail { display: block; }\n  :host([data-gcv-open]) #gcv-shell .gcv-scrim {\n    display: block;\n    position: fixed;\n    z-index: 2147482998;\n    inset: var(--gcv-top) 0 0;\n    border: 0;\n    background: #0006;\n  }\n  :host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::before { content: \"\"; }\n  :host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"] { display: none !important; }\n}\n@media (max-width: 460px) {\n  #gcv-shell .gcv-brand span { display: none; }\n  #gcv-shell .gcv-profile { display: none; }\n  #gcv-shell .gcv-search { height: 42px; padding: 0 6px; gap: 2px; }\n  #gcv-shell .gcv-search input { font-size: 14px; }\n  #gcv-shell .gcv-actions { gap: 0; }\n  #gcv-shell .gcv-icon-button { width: 34px; height: 34px; }\n}\n\n/* Chat's home view starts directly below the app bar. Keep the forum's\n   filtering and pagination controls on the same surface as the conversations. */\n:host([data-gcv-active]) {\n  --gcv-separator: #e0e3e7;\n  --gcv-action-bg: #0b57d0;\n  --gcv-action-fg: #fff;\n  --gcv-conversation-width: 944px;\n  --gcv-dock-width: min(var(--gcv-conversation-width), calc(100vw - var(--gcv-rail) - 32px));\n  --gcv-dock-left: calc(var(--gcv-rail) + (100vw - var(--gcv-rail) - var(--gcv-dock-width)) / 2);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-separator: #303030;\n  --gcv-action-bg: #a8c7fa;\n  --gcv-action-fg: #062e6f;\n}\n:host([data-gcv-active]) [data-gcv-layout] { background: var(--gcv-bg) !important; }\n:host([data-gcv-active]) [data-gcv-content] .Autocomplete-trigger {\n  min-height: 36px !important;\n  padding: 0 12px !important;\n  background: var(--gcv-raised) !important;\n  color: var(--gcv-fg) !important;\n  border: 0 !important;\n  border-radius: 20px !important;\n  font: 500 13px/1.4 var(--gcv-font) !important;\n  text-transform: none !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .Autocomplete-trigger:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-filterbar] .MuiIconButton-root {\n  width: 36px !important;\n  height: 36px !important;\n  padding: 6px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-panel] {\n  border: 0 !important;\n  border-radius: 16px !important;\n  overflow: visible !important;\n  background: var(--gcv-bg) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-list-panel] [data-gcv-list] {\n  background: transparent !important;\n  border-radius: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination {\n  min-height: 48px !important;\n  padding: 4px 8px !important;\n  background: var(--gcv-bg) !important;\n  color: var(--gcv-muted) !important;\n  border-top: 1px solid var(--gcv-separator) !important;\n  border-radius: 0 0 16px 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination :is(p,span,select) {\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root {\n  width: 34px !important;\n  height: 34px !important;\n  padding: 6px !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root:not(:disabled):hover {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root:disabled { opacity: .45; }\n\n/* Native table cells become a title, a space, and a compact activity column. */\n:host([data-gcv-active]) [data-gcv-content] [data-gcv-row] {\n  position: relative;\n  box-sizing: border-box !important;\n  display: grid !important;\n  grid-template-columns: minmax(0, 1fr) max-content !important;\n  grid-template-rows: auto auto !important;\n  align-items: center !important;\n  gap: 0 12px !important;\n  min-height: 64px !important;\n  padding: 8px 12px !important;\n  background: var(--gcv-bg) !important;\n  border-bottom: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] [data-gcv-row]:hover { background: var(--gcv-hover) !important; }\n:host([data-gcv-active]) [data-gcv-row] [data-gcv-thread-cell] {\n  grid-column: 1 !important;\n  grid-row: 1 / span 2 !important;\n  min-width: 0 !important;\n  min-height: 40px !important;\n  padding: 0 0 0 52px !important;\n  align-self: center;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] > :first-child {\n  width: 100% !important;\n  min-width: 0 !important;\n  gap: 2px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] a.MuiLink-root,\n:host([data-gcv-active]) [data-gcv-thread-cell] a {\n  display: block;\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--gcv-fg) !important;\n  font: 500 14px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell] .MuiChip-label {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font: 400 13px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Activity-\"] {\n  grid-column: 2 !important;\n  grid-row: 1 !important;\n  align-self: end;\n  text-align: right;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"] {\n  grid-column: 2 !important;\n  grid-row: 2 !important;\n  align-self: start;\n  text-align: right;\n}\n:host([data-gcv-active]) [data-gcv-row] :is([id^=\"cell-Activity-\"], [id^=\"cell-Replies-\"]) :is(p,span) {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::before { content: none !important; }\n:host([data-gcv-active]) [data-gcv-row] [id^=\"cell-Replies-\"]::after { content: \" replies\"; }\n:host([data-gcv-active]) [data-gcv-row-actions] {\n  position: absolute !important;\n  right: 8px;\n  top: 50%;\n  transform: translateY(-50%);\n  background: var(--gcv-hover) !important;\n  border-radius: 50%;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-row-actions] { opacity: 0; pointer-events: none; }\n  :host([data-gcv-active]) [data-gcv-row]:is(:hover, :focus-within) [data-gcv-row-actions] {\n    opacity: 1;\n    pointer-events: auto;\n  }\n}\n:host([data-gcv-active]) [data-gcv-color=\"0\"] { --gcv-avatar-bg: #d3e3fd; --gcv-avatar-fg: #0842a0; }\n:host([data-gcv-active]) [data-gcv-color=\"1\"] { --gcv-avatar-bg: #ceead6; --gcv-avatar-fg: #0d652d; }\n:host([data-gcv-active]) [data-gcv-color=\"2\"] { --gcv-avatar-bg: #fce8b2; --gcv-avatar-fg: #684e00; }\n:host([data-gcv-active]) [data-gcv-color=\"3\"] { --gcv-avatar-bg: #e8d8f4; --gcv-avatar-fg: #5b2a86; }\n:host([data-gcv-active]) [data-gcv-color=\"4\"] { --gcv-avatar-bg: #f9dedc; --gcv-avatar-fg: #8c1d18; }\n:host([data-gcv-active]) [data-gcv-color=\"5\"] { --gcv-avatar-bg: #c4eed0; --gcv-avatar-fg: #0b5738; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"0\"] { --gcv-avatar-bg: #174a78; --gcv-avatar-fg: #d3e3fd; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"1\"] { --gcv-avatar-bg: #164b31; --gcv-avatar-fg: #ceead6; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"2\"] { --gcv-avatar-bg: #584400; --gcv-avatar-fg: #fce8b2; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"3\"] { --gcv-avatar-bg: #4c3270; --gcv-avatar-fg: #e8d8f4; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"4\"] { --gcv-avatar-bg: #652a28; --gcv-avatar-fg: #f9dedc; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-color=\"5\"] { --gcv-avatar-bg: #184b40; --gcv-avatar-fg: #c4eed0; }\n:host([data-gcv-active]) [data-gcv-thread-cell]::before {\n  background: var(--gcv-avatar-bg, var(--gcv-own-bubble)) !important;\n  color: var(--gcv-avatar-fg, var(--gcv-selected-fg)) !important;\n}\n/* Keep messages and the reply dock aligned to a readable Chat column. */\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  max-width: var(--gcv-conversation-width) !important;\n  margin-inline: auto !important;\n  padding: 12px 16px 96px !important;\n}\n:host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  max-width: none !important;\n}\n:host([data-gcv-active]) [data-gcv-structured] {\n  grid-template-columns: 36px minmax(0, 1fr) !important;\n  gap: 2px 12px !important;\n  padding: 8px 4px !important;\n  margin: 4px 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message]:hover { background: transparent !important; }\n:host([data-gcv-active]) [data-gcv-avatar],\n:host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root) {\n  width: 32px !important;\n  height: 32px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a.MuiLink-root,\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a {\n  color: var(--gcv-fg) !important;\n  font: 500 14px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] :is(small,.MuiTypography-caption) {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  max-width: min(720px, 88%) !important;\n  padding: 8px 12px !important;\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message) {\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root :is(blockquote,.quoted-message) {\n  background: color-mix(in srgb, var(--gcv-own-bubble), var(--gcv-pane) 35%) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root a {\n  color: var(--gcv-accent) !important;\n  text-decoration: underline;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-author] :is(h4,h5,h6) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n#gcv-shell .gcv-compose-launch {\n  left: var(--gcv-dock-left);\n  right: auto;\n  width: var(--gcv-dock-width);\n  bottom: 16px;\n  min-height: 48px;\n  background: var(--gcv-bubble);\n  color: var(--gcv-muted);\n  font: 400 14px/1.4 var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n  left: var(--gcv-dock-left) !important;\n  right: auto !important;\n  width: var(--gcv-dock-width) !important;\n  bottom: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-header {\n  min-height: 40px !important;\n  padding: 4px 12px !important;\n  border-bottom: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-header :is(div,span,p) {\n  color: var(--gcv-fg) !important;\n  font: 500 14px/1.4 var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-content { padding: 8px 12px !important; }\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n  min-height: 48px !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer {\n  min-height: 44px !important;\n  padding: 4px 12px !important;\n  border-top: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer button {\n  min-height: 34px !important;\n  padding: 4px 12px !important;\n  border: 0 !important;\n  border-radius: 20px !important;\n  background: transparent !important;\n  color: var(--gcv-accent) !important;\n  text-transform: none !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer [data-gcv-compose-send] {\n  background: var(--gcv-action-bg) !important;\n  color: var(--gcv-action-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer button:not(:disabled):hover {\n  box-shadow: inset 0 0 0 1px var(--gcv-line) !important;\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding: 8px 12px 80px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-structured] { grid-template-columns: 32px minmax(0, 1fr) !important; gap: 2px 8px !important; }\n  :host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] { grid-template-columns: minmax(0, 1fr) !important; }\n  :host([data-gcv-active]) [data-gcv-avatar],\n  :host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root) {\n    width: 32px !important;\n    height: 32px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n  :host([data-gcv-active]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: 8px !important;\n    right: 8px !important;\n    width: auto !important;\n    bottom: 8px !important;\n  }\n  #gcv-shell .gcv-compose-launch { left: 12px; right: 12px; width: auto; bottom: 12px; }\n}\n\n/* Chat Home uses one full-width list. The forum's filters remain available\n   from the Thread button without taking up space in the default view. */\n#gcv-shell .gcv-list-header {\n  position: fixed;\n  z-index: 2147482997;\n  top: calc(var(--gcv-top) + 8px);\n  left: calc(var(--gcv-rail) + 8px);\n  right: 12px;\n  height: 44px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 0 8px 0 16px;\n  background: var(--gcv-bg);\n  color: var(--gcv-fg);\n}\n#gcv-shell .gcv-list-heading {\n  flex: 1;\n  min-width: 0;\n  margin: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font: 500 16px/1.4 var(--gcv-font);\n}\n#gcv-shell :is(.gcv-unread-switch,.gcv-list-filter-button) {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  border: 0;\n  background: transparent;\n  color: var(--gcv-muted);\n  font: 500 13px/1.4 var(--gcv-font);\n  white-space: nowrap;\n}\n#gcv-shell .gcv-unread-switch { min-height: 36px; padding: 0 2px 0 8px; border-radius: 20px; }\n#gcv-shell .gcv-switch-track {\n  position: relative;\n  display: inline-block;\n  width: 40px;\n  height: 24px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 14px;\n  background: var(--gcv-raised);\n}\n#gcv-shell .gcv-switch-track::after {\n  content: \"\";\n  position: absolute;\n  top: 3px;\n  left: 3px;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: var(--gcv-muted);\n}\n#gcv-shell .gcv-unread-switch[aria-checked=\"true\"] .gcv-switch-track { background: var(--gcv-action-bg); }\n#gcv-shell .gcv-unread-switch[aria-checked=\"true\"] .gcv-switch-track::after {\n  left: 19px;\n  background: var(--gcv-action-fg);\n}\n#gcv-shell .gcv-list-filter-button {\n  min-height: 32px;\n  padding: 0 12px;\n  border-radius: 20px;\n  background: var(--gcv-pane);\n}\n#gcv-shell :is(.gcv-unread-switch,.gcv-list-filter-button):hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-list-filter-button[aria-expanded=\"true\"] {\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-list-header .gcv-icon-button { width: 32px; height: 32px; color: var(--gcv-muted); }\n:host([data-gcv-active]) [data-gcv-layout][data-gcv-thread-list] { padding-top: 0 !important; }\n:host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] { background: var(--gcv-bg) !important; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] {\n  width: 100% !important;\n  max-width: none !important;\n  padding: 52px 8px 24px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] > .MuiPaper-root {\n  padding: 0 !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-filterbar] { display: none !important; }\n:host([data-gcv-active][data-gcv-list-filters]) [data-gcv-thread-list] [data-gcv-filterbar] {\n  display: flex !important;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px 12px !important;\n  padding: 8px 12px !important;\n  margin: 0 0 8px !important;\n  border-radius: 12px;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-title] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel],\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list] {\n  background: var(--gcv-pane) !important;\n  border-radius: 16px 16px 0 0 !important;\n  overflow: visible !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  min-height: 60px !important;\n  padding: 8px 16px !important;\n  background: var(--gcv-pane) !important;\n  border-bottom: 1px solid var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:first-child {\n  border-radius: 16px 16px 0 0;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  grid-row: 1 / span 2 !important;\n  align-self: center;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Replies-\"] {\n  position: absolute !important;\n  right: 56px;\n  top: 50%;\n  transform: translateY(-50%);\n  opacity: 0;\n  pointer-events: none;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:has([data-gcv-row-actions]):is(:hover,:focus-within) [id^=\"cell-Activity-\"] {\n    opacity: 0;\n  }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:is(:hover,:focus-within) [id^=\"cell-Replies-\"] {\n    opacity: 1;\n  }\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] { padding-right: 56px !important; }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n    grid-row: 1 !important;\n    align-self: end;\n  }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Replies-\"] {\n    position: static !important;\n    grid-column: 2 !important;\n    grid-row: 2 !important;\n    transform: none;\n    opacity: 1;\n  }\n}\n@media (max-width: 780px) {\n  #gcv-shell .gcv-list-header { left: 8px; right: 8px; padding-left: 8px; }\n}\n\n/* Fine details measured against the Chat home and conversation views.\n   Native forum controls remain the interactive elements. */\n:host([data-gcv-active]) {\n  --gcv-conversation-width: 1080px;\n  --gcv-dock-width: min(1000px, calc(100vw - var(--gcv-rail) - 64px));\n}\n\n/* The list and conversation share the rounded Chat content frame. */\n:host([data-gcv-active]) [data-gcv-layout] > [data-gcv-content] {\n  margin-left: 8px !important;\n  border-radius: 32px !important;\n  box-sizing: border-box !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] {\n  margin-top: 8px !important;\n  min-height: calc(100dvh - var(--gcv-top) - 20px) !important;\n  background: var(--gcv-bg) !important;\n}\n:host([data-gcv-active]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: calc(var(--gcv-pane-head) + 8px) !important;\n}\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n  min-height: calc(100dvh - var(--gcv-top) - var(--gcv-pane-head) - 20px) !important;\n  border-radius: 0 0 32px 32px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-subheader] { display: none !important; }\n#gcv-shell .gcv-pane-header {\n  top: calc(var(--gcv-top) + 8px);\n  left: calc(var(--gcv-rail) + 8px);\n  padding: 0 16px;\n  gap: 8px;\n  border-radius: 32px 32px 0 0;\n}\n#gcv-shell .gcv-pane-title { font: 400 22px/28px var(--gcv-font); }\n#gcv-shell .gcv-pane-avatar { width: 36px; height: 36px; }\n#gcv-shell .gcv-pane-header .gcv-icon-button { width: 36px; height: 36px; }\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  top: calc(var(--gcv-top) + 8px + (var(--gcv-pane-head) - 36px) / 2) !important;\n}\n#gcv-shell .gcv-list-header {\n  padding: 0 8px 0 16px;\n  border-radius: 32px 32px 0 0;\n}\n#gcv-shell .gcv-list-heading { font: 400 22px/28px var(--gcv-font); }\n:host([data-gcv-active][data-gcv-thread-search]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: calc(var(--gcv-pane-head) + 60px) !important;\n}\n#gcv-shell .gcv-thread-search {\n  top: calc(var(--gcv-top) + 8px + var(--gcv-pane-head));\n  left: calc(var(--gcv-rail) + 8px);\n}\n\n/* Hide duplicate page chrome until the user opens the native filters. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] {\n  padding: 52px 0 24px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-breadcrumb] { display: none !important; }\n:host([data-gcv-active][data-gcv-list-filters]) [data-gcv-list-breadcrumb] {\n  display: block !important;\n  padding: 4px 16px 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-frame] {\n  padding: 0 !important;\n  border: 0 !important;\n  background: transparent !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] {\n  box-sizing: border-box !important;\n  padding: 4px 0 2px !important;\n  overflow: hidden !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  position: relative;\n  min-height: 62px !important;\n  margin: 0 8px !important;\n  padding: 8px !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  content: \"\";\n  position: absolute;\n  left: 64px;\n  right: 8px;\n  bottom: 0;\n  height: 1px;\n  background: var(--gcv-separator);\n  pointer-events: none;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:last-child::after { display: none; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n  min-height: 44px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] > :first-child {\n  display: block !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] > :first-child > :first-child {\n  display: flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] > :first-child > :first-child > span {\n  min-width: 0 !important;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important;\n  font: 400 16px/22px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] svg {\n  flex: none;\n  width: 16px !important;\n  height: 16px !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview] > :first-child {\n  position: relative;\n  top: -10px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  content: attr(data-gcv-preview);\n  position: absolute;\n  left: 56px;\n  right: 0;\n  top: calc(50% + 2px);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--gcv-muted);\n  font: 400 15px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview] .MuiChip-root {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-native-chip] > :first-child {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-native-chip] .MuiChip-root {\n  height: 20px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Replies-\"] {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  align-self: center !important;\n  font: 400 13px/20px var(--gcv-font) !important;\n  padding-right: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] :is(p,span) {\n  font: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-has-avatar]::before {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  display: block !important;\n  position: absolute !important;\n  left: 8px;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 40px !important;\n  height: 40px !important;\n  overflow: hidden;\n  border-radius: 50%;\n  pointer-events: none;\n}\n:host([data-gcv-active]) [data-gcv-participant-cell] > :not(:first-child),\n:host([data-gcv-active]) [data-gcv-list-avatar] .MuiBadge-badge { display: none !important; }\n:host([data-gcv-active]) [data-gcv-list-avatar],\n:host([data-gcv-active]) [data-gcv-list-avatar] .UserAvatarWithOnlineIndicator-userAvatar {\n  width: 40px !important;\n  height: 40px !important;\n  border-radius: 50% !important;\n  object-fit: cover;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row-actions] {\n  right: 8px;\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination {\n  margin: 0 8px !important;\n  border-radius: 0 !important;\n}\n\n/* Align avatar, sender, time and bubble on the same grid as Chat. */\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  max-width: var(--gcv-conversation-width) !important;\n  padding: 16px 16px 96px !important;\n}\n:host([data-gcv-active]) [data-gcv-structured] {\n  grid-template-columns: 40px minmax(0, 1fr) !important;\n  gap: 0 16px !important;\n  padding: 4px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar],\n:host([data-gcv-active]) [data-gcv-avatar] :is(img, .MuiAvatar-root, .UserAvatarWithOnlineIndicator-root,\n  .UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 40px !important;\n  height: 40px !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar]:has(.UserAvatarWithOnlineIndicator-root) { background: transparent !important; }\n:host([data-gcv-active]) [data-gcv-author-line] {\n  display: flex !important;\n  align-items: baseline !important;\n  flex-wrap: wrap !important;\n  gap: 0 8px !important;\n  min-height: 0 !important;\n  height: auto !important;\n  padding: 0 !important;\n  margin: 0 !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-author-line] > span:empty { display: none !important; }\n:host([data-gcv-active]) [data-gcv-author-identity] {\n  order: 0;\n  margin: 0 !important;\n  padding: 0 !important;\n  min-width: 0 !important;\n  min-height: 0 !important;\n  height: auto !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n  text-transform: none !important;\n}\n:host([data-gcv-active]) button[data-gcv-author-identity] :is(svg,img) { display: none !important; }\n:host([data-gcv-active]) [data-gcv-author-identity] :is(.Button-label, .Button-label div, .Button-label p, a) {\n  margin: 0 !important;\n  padding: 0 !important;\n  color: inherit !important;\n  font: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  order: 1;\n  margin: 0 !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-reply-reference],\n:host([data-gcv-active]) [data-gcv-reply-reference] a {\n  color: var(--gcv-muted) !important;\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-reply-reference] { order: 2; }\n:host([data-gcv-active]) [data-gcv-reply-reference]::before { content: \"↪ \"; }\n:host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-author-line] { justify-content: flex-end !important; }\n:host([data-gcv-active]) [data-gcv-mine] :is([data-gcv-author-identity], [data-gcv-reply-reference]) {\n  display: none !important;\n}\n\n/* Chat uses a soft, fully rounded bubble and an inset quoted message. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  max-width: min(840px, 90%) !important;\n  margin: 2px 0 4px !important;\n  padding: 10px 14px !important;\n  border-radius: 22px !important;\n  font: 400 16px/24px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-family: var(--gcv-font) !important;\n  font-size: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p { margin: 0 0 8px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(h1,h2,h3,h4,h5,h6) {\n  margin: 0 0 8px !important;\n  color: inherit !important;\n  font: 500 18px/24px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message) {\n  margin: -6px -10px 8px !important;\n  padding: 8px 12px !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-pane) !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root .QuoteFrame-head {\n  color: var(--gcv-muted) !important;\n  font: 500 13px/18px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root .QuoteFrame-head :is(span,p) {\n  color: var(--gcv-muted) !important;\n  font: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-mine] .PostContent-root { border-radius: 22px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(img,video) { border-radius: 12px; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-actions] {\n  border-radius: 24px !important;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-action-wrap] { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-reactions]:not(:focus-within),\n:host([data-gcv-active]) [data-gcv-continuation] [data-gcv-author]:not(:focus-within) {\n  position: absolute !important;\n  width: 1px !important;\n  height: 1px !important;\n  padding: 0 !important;\n  margin: -1px !important;\n  overflow: hidden !important;\n  clip-path: inset(50%) !important;\n  white-space: nowrap !important;\n}\n:host([data-gcv-active]) [data-gcv-continuation] [data-gcv-avatar] { visibility: hidden !important; }\n:host([data-gcv-active]) [data-gcv-continuation] { padding-top: 0 !important; }\n:host([data-gcv-active]) [data-gcv-continuation] [data-gcv-author]:focus-within {\n  position: relative !important;\n  grid-row: 1 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action][aria-label=\"Like\"],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action][aria-label=\"Unlike\"] {\n  display: inline-flex !important;\n  align-items: center !important;\n  gap: 4px !important;\n  width: auto !important;\n  padding: 0 8px !important;\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n\n/* Keep the real editor compact, with all native formatting and send controls. */\n:host([data-gcv-active]) [data-gcv-composer] {\n  position: relative;\n  border-radius: 24px !important;\n  background: var(--gcv-surface) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n  min-height: 32px !important;\n  padding: 2px 12px !important;\n  border-bottom: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n  padding: 0 12px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-content .MuiPaper-root {\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-bubble) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n  min-height: 36px !important;\n  font: 400 16px/24px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n  min-height: 38px !important;\n  padding: 2px 12px !important;\n}\n#gcv-shell .gcv-compose-launch {\n  min-height: 56px;\n  border-radius: 30px;\n  padding: 0 16px;\n  font: 400 16px/24px var(--gcv-font);\n}\n\n/* On desktop the native editor, actions and formatting toggle share a dock. */\n:host([data-gcv-active]) { --gcv-compose-bg: #f0f4f9; }\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) { --gcv-compose-bg: #202327; }\n#gcv-shell .gcv-format-toggle { display: none; }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    position: fixed;\n    z-index: 2147483003;\n    left: calc(var(--gcv-dock-left) + 46px);\n    bottom: 24px;\n    display: grid;\n    place-items: center;\n    width: 36px;\n    height: 36px;\n    padding: 0;\n    border: 0;\n    border-radius: 50%;\n    background: transparent;\n    color: var(--gcv-muted);\n  }\n  #gcv-shell .gcv-format-toggle:is(:hover,[aria-pressed=\"true\"]) {\n    background: var(--gcv-selected);\n    color: var(--gcv-selected-fg);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    display: grid !important;\n    grid-template-columns: minmax(0, 1fr) auto !important;\n    align-items: end !important;\n    min-height: 54px !important;\n    padding: 0 !important;\n    border: 0 !important;\n    border-radius: 28px !important;\n    background: var(--gcv-compose-bg) !important;\n    box-shadow: 0 2px 8px #0002 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n    position: absolute !important;\n    left: 8px !important;\n    bottom: 8px !important;\n    display: flex !important;\n    align-items: center !important;\n    min-height: 0 !important;\n    padding: 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header > :first-child {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header button {\n    width: 36px !important;\n    height: 36px !important;\n    padding: 6px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    grid-column: 1 !important;\n    grid-row: 1 !important;\n    min-width: 0 !important;\n    padding: 8px 4px 8px 90px !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-frame] {\n    padding: 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active][data-gcv-composing]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-toolbar] {\n    display: none !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-toolbar] {\n    display: flex !important;\n    flex-wrap: wrap;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 36px !important;\n    padding: 6px 0 !important;\n    outline: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    grid-column: 2 !important;\n    grid-row: 1 !important;\n    display: flex !important;\n    align-items: center !important;\n    gap: 4px !important;\n    min-height: 0 !important;\n    padding: 6px 8px 6px 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button {\n    min-height: 36px !important;\n    padding: 4px 8px !important;\n    font: 500 13px/20px var(--gcv-font) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    display: flex !important;\n    align-items: center !important;\n    justify-content: center !important;\n    width: 40px !important;\n    height: 40px !important;\n    padding: 0 !important;\n    font-size: 0 !important;\n    line-height: 0 !important;\n    border-radius: 50% !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send] :is(span,div) {\n    font-size: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send]::after {\n    content: \"\";\n    width: 20px;\n    height: 20px;\n    background: currentColor;\n    clip-path: polygon(8% 12%, 96% 50%, 8% 88%, 8% 60%, 70% 50%, 8% 40%);\n  }\n}\n\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-layout] > [data-gcv-content] {\n    margin-left: 0 !important;\n    border-radius: 18px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] { margin-top: 4px !important; }\n  #gcv-shell .gcv-pane-header, #gcv-shell .gcv-thread-search { left: 0; right: 0; }\n  #gcv-shell .gcv-pane-header { border-radius: 18px 18px 0 0; }\n  :host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] { padding: 52px 0 16px !important; }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] { padding: 8px 8px 80px !important; }\n  :host([data-gcv-active]) [data-gcv-structured] { grid-template-columns: 32px minmax(0, 1fr) !important; gap: 0 8px !important; }\n  :host([data-gcv-active]) [data-gcv-avatar],\n  :host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root,.UserAvatarWithOnlineIndicator-root,.UserAvatarWithOnlineIndicator-userAvatar) {\n    width: 32px !important;\n    height: 32px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n  :host([data-gcv-active]) [data-gcv-mine][data-gcv-structured] { grid-template-columns: minmax(0, 1fr) !important; }\n}\n\n/* Google Material Icons, Apache 2.0. See third-party/material-icons and THIRD_PARTY_NOTICES.md. */\n:host([data-gcv-active]) {\n  --gcv-icon-menu: path(\"M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z\");\n  --gcv-icon-search: path(\"M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z\");\n  --gcv-icon-new: path(\"M22 4c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4zm-2 13.17L18.83 16H4V4h16v13.17zM13 5h-2v4H7v2h4v4h2v-4h4V9h-4z\");\n  --gcv-icon-home: path(\"M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z\");\n  --gcv-icon-homeoutline: path(\"M12 5.69l5 4.5V18h-2v-6H9v6H7v-7.81l5-4.5M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z\");\n  --gcv-icon-unread: path(\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z\");\n  --gcv-icon-chat: path(\"M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z\");\n  --gcv-icon-add: path(\"M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z\");\n  --gcv-icon-filter: path(\"M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z\");\n  --gcv-icon-format: path(\"M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3V9H3v3z\");\n  --gcv-icon-space: path(\"M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z\");\n  --gcv-icon-settings: path(\"M19.43 12.98c.04-.32.07-.64.07-.98 0-.34-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.09-.16-.26-.25-.44-.25-.06 0-.12.01-.17.03l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.06-.02-.12-.03-.18-.03-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98 0 .33.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.09.16.26.25.44.25.06 0 .12-.01.17-.03l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zm-1.98-1.71c.04.31.05.52.05.73 0 .21-.02.43-.05.73l-.14 1.13.89.7 1.08.84-.7 1.21-1.27-.51-1.04-.42-.9.68c-.43.32-.84.56-1.25.73l-1.06.43-.16 1.13-.2 1.35h-1.4l-.19-1.35-.16-1.13-1.06-.43c-.43-.18-.83-.41-1.23-.71l-.91-.7-1.06.43-1.27.51-.7-1.21 1.08-.84.89-.7-.14-1.13c-.03-.31-.05-.54-.05-.74s.02-.43.05-.73l.14-1.13-.89-.7-1.08-.84.7-1.21 1.27.51 1.04.42.9-.68c.43-.32.84-.56 1.25-.73l1.06-.43.16-1.13.2-1.35h1.39l.19 1.35.16 1.13 1.06.43c.43.18.83.41 1.23.71l.91.7 1.06-.43 1.27-.51.7 1.21-1.07.85-.89.7.14 1.13zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z\");\n  --gcv-icon-original: path(\"M8 16h8v2H8zm0-4h8v2H8zm6-10H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z\");\n  --gcv-icon-back: path(\"M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z\");\n  --gcv-icon-details: path(\"M2,4v16h20V4H2z M20,8.67h-2.5V6H20V8.67z M17.5,10.67H20v2.67h-2.5V10.67z M4,6h11.5v12H4V6z M17.5,18v-2.67H20V18H17.5z\");\n  --gcv-icon-previous: path(\"M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z\");\n  --gcv-icon-next: path(\"M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z\");\n  --gcv-icon-close: path(\"M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z\");\n  --gcv-icon-emoji: path(\"M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z\");\n  --gcv-icon-attach: path(\"M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z\");\n  --gcv-icon-link: path(\"M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z\");\n  --gcv-icon-send: path(\"M2.01 21L23 12 2.01 3 2 10l15 2-15 2z\");\n  --gcv-icon-like: path(\"M9 21h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.58 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2zM9 9l4.34-4.34L12 10h9v2l-3 7H9V9zM1 9h4v12H1z\");\n  --gcv-icon-reply: path(\"M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z\");\n  --gcv-icon-quote: path(\"M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z\");\n  --gcv-icon-report: path(\"M12.36 6l.4 2H18v6h-3.36l-.4-2H7V6h5.36M14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6L14 4z\");\n  --gcv-icon-more: path(\"M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z\");\n  --gcv-icon-bold: path(\"M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z\");\n  --gcv-icon-italic: path(\"M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z\");\n  --gcv-icon-underline: path(\"M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z\");\n  --gcv-icon-strike: path(\"M6.85,7.08C6.85,4.37,9.45,3,12.24,3c1.64,0,3,0.49,3.9,1.28c0.77,0.65,1.46,1.73,1.46,3.24h-3.01 c0-0.31-0.05-0.59-0.15-0.85c-0.29-0.86-1.2-1.28-2.25-1.28c-1.86,0-2.34,1.02-2.34,1.7c0,0.48,0.25,0.88,0.74,1.21 C10.97,8.55,11.36,8.78,12,9H7.39C7.18,8.66,6.85,8.11,6.85,7.08z M21,12v-2H3v2h9.62c1.15,0.45,1.96,0.75,1.96,1.97 c0,1-0.81,1.67-2.28,1.67c-1.54,0-2.93-0.54-2.93-2.51H6.4c0,0.55,0.08,1.13,0.24,1.58c0.81,2.29,3.29,3.3,5.67,3.3 c2.27,0,5.3-0.89,5.3-4.05c0-0.3-0.01-1.16-0.48-1.94H21V12z\");\n  --gcv-icon-bullets: path(\"M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z\");\n  --gcv-icon-numbers: path(\"M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z\");\n  --gcv-icon-image: path(\"M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z\");\n  --gcv-icon-spoiler: path(\"M12 6c3.79 0 7.17 2.13 8.82 5.5-.59 1.22-1.42 2.27-2.41 3.12l1.41 1.41c1.39-1.23 2.49-2.77 3.18-4.53C21.27 7.11 17 4 12 4c-1.27 0-2.49.2-3.64.57l1.65 1.65C10.66 6.09 11.32 6 12 6zm-1.07 1.14L13 9.21c.57.25 1.03.71 1.28 1.28l2.07 2.07c.08-.34.14-.7.14-1.07C16.5 9.01 14.48 7 12 7c-.37 0-.72.05-1.07.14zM2.01 3.87l2.68 2.68C3.06 7.83 1.77 9.53 1 11.5 2.73 15.89 7 19 12 19c1.52 0 2.98-.29 4.32-.82l3.42 3.42 1.41-1.41L3.42 2.45 2.01 3.87zm7.5 7.5l2.61 2.61c-.04.01-.08.02-.12.02-1.38 0-2.5-1.12-2.5-2.5 0-.05.01-.08.01-.13zm-3.4-3.4l1.75 1.75c-.23.55-.36 1.15-.36 1.78 0 2.48 2.02 4.5 4.5 4.5.63 0 1.23-.13 1.77-.36l.98.98c-.88.24-1.8.38-2.75.38-3.79 0-7.17-2.13-8.82-5.5.7-1.43 1.72-2.61 2.93-3.53z\");\n  --gcv-icon-formatcolor: path(\"M2,20h20v4H2V20z M5.49,17h2.42l1.27-3.58h5.65L16.09,17h2.42L13.25,3h-2.5L5.49,17z M9.91,11.39l2.03-5.79h0.12l2.03,5.79 H9.91z\");\n  --gcv-icon-upload: path(\"M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z\");\n}\n\n:host([data-gcv-active]) { --gcv-icon-help: path(\"M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z\"); }\n\n:host([data-gcv-active]) { --gcv-icon-apps: path(\"M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z\"); }\n\n:host([data-gcv-active]) { --gcv-icon-open: path(\"M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z\"); }\n\n/* Full-width Chat home and conversation details. The forum's own controls\n   remain in place, including the editor and message actions. */\n:host([data-gcv-active]) {\n  --gcv-font: \"Google Sans\", Roboto, Arial, sans-serif;\n  --gcv-rail-bg: #f8fafd;\n  --gcv-home: #f0f4f9;\n  --gcv-search-bg: #e9eef6;\n  --gcv-compose-bg: #f0f4f9;\n  --gcv-action-surface: #e8edf4;\n  --gcv-dock-left: calc(var(--gcv-rail) + 32px);\n  --gcv-dock-width: calc(100vw - var(--gcv-rail) - 76px);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-rail-bg: #1a1b1b;\n  --gcv-home: #202122;\n  --gcv-search-bg: #292a2b;\n  --gcv-compose-bg: #202327;\n  --gcv-action-surface: #27292c;\n}\n\n/* App bar and navigation */\n#gcv-shell .gcv-top { background: var(--gcv-bg); }\n#gcv-shell .gcv-top > .gcv-icon-button { width: 40px; height: 40px; }\n#gcv-shell .gcv-brand { gap: 8px; font: 400 22px/28px var(--gcv-font); }\n#gcv-shell .gcv-brand svg { width: 32px; height: 32px; }\n#gcv-shell .gcv-search { background: var(--gcv-search-bg); padding: 0 12px; }\n#gcv-shell .gcv-search input { font: 400 16px/24px var(--gcv-font); }\n#gcv-shell .gcv-search-submit svg, #gcv-shell .gcv-icon-button svg { width: 20px; height: 20px; }\n#gcv-shell .gcv-profile {\n  width: 40px; height: 40px; border: 3px solid var(--gcv-accent);\n  box-shadow: inset 0 0 0 2px var(--gcv-bg);\n  font: 500 18px/24px var(--gcv-font);\n}\n#gcv-shell .gcv-rail {\n  background: var(--gcv-rail-bg);\n  padding: 0 12px 20px 12px;\n}\n#gcv-shell .gcv-new {\n  margin: 2px 4px 16px;\n  min-height: 56px; padding: 0 16px; gap: 12px;\n  border-radius: 16px; font: 500 14px/20px var(--gcv-font);\n  background: var(--gcv-search-bg);\n}\n#gcv-shell .gcv-group { margin: 0 0 16px; }\n#gcv-shell .gcv-group summary {\n  display: flex; align-items: center; gap: 4px;\n  padding: 4px 6px; list-style: none;\n  font: 500 12px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-group summary::-webkit-details-marker { display: none; }\n#gcv-shell .gcv-group summary::before {\n  content: \"\"; width: 0; height: 0;\n  border: 4px solid transparent; border-top: 6px solid currentColor;\n  border-bottom: 0; margin-right: 2px;\n}\n#gcv-shell .gcv-group:not([open]) summary::before {\n  border: 4px solid transparent; border-left: 6px solid currentColor; border-right: 0;\n}\n#gcv-shell .gcv-rail-link {\n  margin: 0 4px; min-height: 28px; padding: 2px 12px; gap: 12px;\n  border-radius: 18px; font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-rail-link[aria-current] { font-weight: 500; }\n#gcv-shell .gcv-space-avatar {\n  width: 20px; height: 20px; border-radius: 6px;\n  font: 500 12px/16px var(--gcv-font);\n}\n\n/* Home uses the entire content frame, with one rounded list surface. */\n:host([data-gcv-active]) [data-gcv-thread-list] > [data-gcv-content] {\n  background: var(--gcv-home) !important;\n}\n#gcv-shell .gcv-list-header { background: var(--gcv-home); padding: 0 12px 0 16px; }\n#gcv-shell .gcv-list-heading, #gcv-shell .gcv-pane-title { font: 400 22px/28px var(--gcv-font); }\n#gcv-shell .gcv-unread-switch, #gcv-shell .gcv-list-filter-button {\n  font: 500 12px/16px var(--gcv-font);\n}\n#gcv-shell .gcv-list-filter-button { background: var(--gcv-pane); }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-page-body] {\n  padding: 44px 0 24px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] {\n  padding: 4px 0 2px !important; background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] :is(.rdt_responsiveWrapper, .rdt_wrapper, [data-gcv-list]) {\n  min-width: 0 !important; width: 100% !important; max-width: 100% !important;\n  overflow-x: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  box-sizing: border-box !important;\n  width: calc(100% - 16px) !important; max-width: calc(100% - 16px) !important;\n  min-height: 60px !important; margin: 0 8px !important; padding: 8px !important;\n  border: 0 !important; border-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 56px; right: 8px; background: var(--gcv-separator);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 48px !important; min-width: 0 !important; min-height: 40px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  color: var(--gcv-fg) !important; font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview] > :first-child {\n  top: -10px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  left: 48px; top: calc(50% + 1px);\n  color: var(--gcv-muted); font: 400 14px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell]::before {\n  width: 40px; height: 40px; font: 400 18px/24px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  font: 400 12px/16px var(--gcv-font) !important;\n  letter-spacing: .1px; padding-right: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row-actions] {\n  right: 6px; border-radius: 16px; background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  min-height: 40px !important; margin: 2px 12px !important; padding: 2px 0 !important;\n  background: var(--gcv-pane) !important; border: 0 !important;\n  color: var(--gcv-muted) !important; box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination :is(p,span,select) {\n  color: var(--gcv-muted) !important; font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root {\n  width: 28px !important; height: 28px !important; padding: 4px !important;\n  border: 0 !important; border-radius: 50% !important;\n  background: transparent !important; color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-content] .rdt_pagination .MuiIconButton-root:not(:disabled):hover {\n  background: var(--gcv-hover) !important;\n}\n\n/* Conversation header and the full-width message grid. */\n#gcv-shell .gcv-pane-header { gap: 8px; padding: 0 16px; }\n#gcv-shell .gcv-pane-avatar { width: 32px; height: 32px; font: 400 16px/20px var(--gcv-font); }\n#gcv-shell .gcv-pane-header .gcv-icon-button { width: 36px; height: 36px; }\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n  width: 100% !important; max-width: none !important; margin: 0 !important;\n  padding: 16px 64px 104px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] {\n  grid-template-columns: 32px minmax(0, 1fr) !important;\n  gap: 0 16px !important; padding: 4px 0 8px !important; margin: 0 !important;\n  border-radius: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured] {\n  grid-template-columns: minmax(0, 1fr) !important;\n}\n:host([data-gcv-active]) [data-gcv-avatar],\n:host([data-gcv-active]) [data-gcv-avatar] :is(img,.MuiAvatar-root,.UserAvatarWithOnlineIndicator-root,.UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 32px !important; height: 32px !important; border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-author-line] { gap: 0 6px !important; }\n:host([data-gcv-active]) [data-gcv-author] { padding-left: 12px !important; }\n:host([data-gcv-active]) [data-gcv-author-identity],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a {\n  font: 500 14px/20px var(--gcv-font) !important; color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  font: 400 12px/16px var(--gcv-font) !important; letter-spacing: .1px;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  box-sizing: border-box !important; width: fit-content !important;\n  max-width: 86% !important; margin: 2px 0 4px !important; padding: 8px 12px !important;\n  border: 0 !important; border-radius: 20px !important;\n  background: var(--gcv-bubble) !important;\n  color: var(--gcv-fg) !important; font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-family: var(--gcv-font) !important; font-size: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p { margin: 0 0 6px !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(h1,h2,h3,h4,h5,h6) {\n  font: 500 16px/22px var(--gcv-font) !important; margin: 0 0 6px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  margin-left: auto !important; border-radius: 20px !important; background: var(--gcv-own-bubble) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  margin: 0 0 8px !important; padding: 8px 10px !important;\n  border: 0 !important; border-radius: 16px !important;\n  background: var(--gcv-pane) !important; color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  background: var(--gcv-surface) !important; box-shadow: inset 0 0 0 1px var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  display: flex !important; align-items: center; gap: 6px;\n  margin: 0 0 6px !important; color: var(--gcv-muted) !important;\n  font-size: 0 !important; line-height: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-quote-author] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-quote-author]::before {\n  content: \"\"; display: inline-block; width: 20px; height: 20px;\n  background: currentColor; clip-path: var(--gcv-icon-quote);\n  transform: scale(.833333); margin: -2px;\n}\n:host([data-gcv-active]) [data-gcv-quote-author]::after {\n  content: attr(data-gcv-quote-author); font: 500 12px/16px var(--gcv-font);\n}\n\n/* Hover controls sit beneath the bubble. The reply count stays available. */\n:host([data-gcv-active]) [data-gcv-action-item-wrap] { display: contents !important; }\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n  position: absolute !important; top: calc(100% - 3px) !important; bottom: auto !important;\n  left: 48px !important; right: auto !important; z-index: 3;\n  display: flex !important; align-items: center !important; flex-wrap: nowrap !important;\n  gap: 2px !important; padding: 2px !important; min-width: 0 !important;\n  border: 1px solid var(--gcv-line) !important; border-radius: 16px !important;\n  background: var(--gcv-action-surface) !important; box-shadow: 0 1px 3px #0002 !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-actions] {\n  left: auto !important; right: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action] {\n  display: inline-flex !important; align-items: center !important; justify-content: center !important;\n  flex: 0 0 auto; width: 28px !important; min-width: 28px !important; height: 28px !important;\n  padding: 0 !important; border: 0 !important; border-radius: 14px !important;\n  background: transparent !important; color: var(--gcv-muted) !important;\n  font-size: 0 !important; text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action]::before {\n  content: \"\"; width: 24px; height: 24px; flex: none;\n  background: currentColor; clip-path: var(--gcv-action-icon);\n  transform: scale(.833333); margin: -2px;\n}\n:host([data-gcv-active]) [data-gcv-action-kind=\"like\"] { --gcv-action-icon: var(--gcv-icon-like); order: 0; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"reply\"] { --gcv-action-icon: var(--gcv-icon-reply); order: 1; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"quote\"] { --gcv-action-icon: var(--gcv-icon-quote); order: 2; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"link\"] { --gcv-action-icon: var(--gcv-icon-link); order: 3; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"report\"] { --gcv-action-icon: var(--gcv-icon-report); order: 4; }\n:host([data-gcv-active]) [data-gcv-action-kind=\"more\"] { --gcv-action-icon: var(--gcv-icon-more); order: 5; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action]:is(:hover,:focus-visible) {\n  background: var(--gcv-hover) !important; color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"] {\n  --gcv-action-icon: var(--gcv-icon-reply); order: 6;\n  width: auto !important; padding: 0 8px !important; gap: 4px !important;\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:has([data-gcv-action-kind=\"replies\"]) { padding-bottom: 32px !important; }\n  :host([data-gcv-active]) [data-gcv-message]:has([data-gcv-action-kind=\"replies\"]):not(:hover):not(:focus-within) [data-gcv-actions] {\n    top: auto !important; bottom: 0 !important; opacity: 1 !important; pointer-events: auto !important;\n    background: transparent !important; border: 0 !important; box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message]:not(:hover):not(:focus-within) [data-gcv-actions] [data-gcv-action]:not([data-gcv-action-kind=\"replies\"]) {\n    display: none !important;\n  }\n}\n\n/* The closed composer follows Chat's plus, input pill, tools and send layout. */\n#gcv-shell .gcv-compose-launch {\n  left: var(--gcv-dock-left); right: auto; width: var(--gcv-dock-width);\n  bottom: 20px; display: flex; align-items: center; gap: 8px;\n  min-height: 56px; padding: 0; border: 0; border-radius: 0;\n  background: transparent; color: var(--gcv-muted);\n}\n#gcv-shell .gcv-compose-launch:hover { background: transparent; }\n#gcv-shell .gcv-launch-add, #gcv-shell .gcv-launch-send, #gcv-shell .gcv-launch-tool {\n  display: grid; place-items: center; flex: 0 0 auto; border: 0; padding: 0;\n  color: var(--gcv-muted); background: transparent;\n}\n#gcv-shell .gcv-launch-add {\n  width: 36px; height: 48px; border-radius: 24px; background: var(--gcv-selected); color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-compose-input {\n  display: flex; align-items: center; flex: 1; min-width: 0; height: 56px;\n  padding: 0 12px 0 16px; border-radius: 28px; background: var(--gcv-compose-bg);\n}\n#gcv-shell .gcv-compose-entry {\n  flex: 1; min-width: 0; text-align: left; border: 0; padding: 0;\n  color: var(--gcv-muted); background: transparent; font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-launch-tool { width: 32px; height: 32px; border-radius: 50%; }\n#gcv-shell :is(.gcv-launch-tool,.gcv-launch-add):hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-launch-send {\n  width: 40px; height: 48px; border-radius: 6px 16px 16px 6px;\n  background: var(--gcv-compose-bg); color: var(--gcv-muted); opacity: .55; cursor: default;\n}\n:host([data-gcv-active]) [data-gcv-composer] {\n  border-radius: 24px !important; background: var(--gcv-compose-bg) !important;\n  box-shadow: 0 2px 8px #0002 !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-header,\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-footer,\n:host([data-gcv-active]) [data-gcv-composer] .ExpandableModal-content {\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-frame] {\n  border-radius: 16px !important; border: 1px solid var(--gcv-line) !important;\n  background: var(--gcv-pane) !important; box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] {\n  gap: 2px !important; padding: 4px !important; border-bottom: 1px solid var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] button {\n  min-width: 28px !important; width: 28px !important; height: 28px !important;\n  padding: 4px !important; border-radius: 14px !important;\n  color: var(--gcv-muted) !important; background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] button:hover {\n  background: var(--gcv-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] .tiptap {\n  font: 400 14px/20px var(--gcv-font) !important; color: var(--gcv-fg) !important;\n}\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding-left: 54px !important;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    left: calc(var(--gcv-dock-left) + 10px); bottom: 30px;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send]::after {\n    clip-path: var(--gcv-icon-send); width: 24px; height: 24px; transform: scale(.833333);\n  }\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] { padding: 12px 12px 88px !important; }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] { gap: 0 8px !important; }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 95% !important; }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] { left: 40px !important; }\n  #gcv-shell .gcv-compose-launch { left: 12px; right: 12px; width: auto; bottom: 12px; }\n}\n\n/* The thread menu keeps its native action and uses the same glyph as the\n   message menu. The title avatar uses the same color as its list row. */\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  display: grid !important; place-items: center !important; font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-more] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-thread-more]::before {\n  content: \"\"; width: 24px; height: 24px; background: currentColor;\n  clip-path: var(--gcv-icon-more); transform: scale(.833333);\n}\n#gcv-shell .gcv-pane-avatar[data-gcv-color] {\n  background: var(--gcv-avatar-bg); color: var(--gcv-avatar-fg);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"] {\n  position: relative; margin-right: 4px;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"]::before {\n  content: \"👍\"; background: none; clip-path: none; transform: none;\n  width: auto; height: auto; margin: 0; font: 16px/20px Arial, sans-serif;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"]::after {\n  content: \"\"; position: absolute; right: -3px; top: 6px; bottom: 6px;\n  border-right: 1px solid var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"like\"][aria-label=\"Unlike\"] {\n  background: var(--gcv-selected) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] {\n  position: static !important; width: fit-content !important; height: auto !important;\n  padding: 2px 8px !important; margin: 2px 0 4px !important;\n  overflow: visible !important; clip-path: none !important; white-space: normal !important;\n  border: 1px solid var(--gcv-line); border-radius: 14px;\n  color: var(--gcv-muted) !important; font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-reactions] { justify-self: end; }\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:not(:hover):not(:focus-within) [data-gcv-actions] [data-gcv-action]:not([data-gcv-action-kind=\"replies\"]) {\n    display: inline-flex !important; position: absolute !important; opacity: 0; pointer-events: none;\n  }\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n    position: static !important; grid-column: 2 !important; justify-self: start;\n    width: fit-content; margin: 4px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-actions] {\n    grid-column: 1 !important; justify-self: end;\n  }\n}\n\n/* Compact editing keeps the native draft, cancel and send actions available.\n   Formatting opens the native toolbar above the input. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n    left: auto !important; right: 8px !important; top: auto !important; bottom: 10px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header button {\n    width: 32px !important; height: 32px !important; padding: 6px !important;\n    border: 0 !important; border-radius: 50% !important;\n    background: transparent !important; color: var(--gcv-muted) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header button:hover {\n    background: var(--gcv-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding: 8px 44px 8px 16px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    gap: 2px !important; padding: 6px 48px 6px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button {\n    display: grid !important; place-items: center !important;\n    width: 32px !important; min-width: 32px !important; height: 32px !important;\n    min-height: 32px !important; padding: 0 !important; border: 0 !important;\n    border-radius: 50% !important; background: transparent !important;\n    font-size: 0 !important; color: var(--gcv-muted) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button > * {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button::before {\n    content: \"\"; width: 24px; height: 24px; background: currentColor;\n    clip-path: var(--gcv-footer-icon); transform: scale(.833333);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-draft] {\n    --gcv-footer-icon: var(--gcv-icon-original);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-cancel] {\n    --gcv-footer-icon: var(--gcv-icon-close);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    width: 40px !important; min-width: 40px !important; height: 48px !important;\n    border-radius: 6px 16px 16px 6px !important;\n    background: var(--gcv-action-bg) !important; color: var(--gcv-action-fg) !important;\n    --gcv-footer-icon: var(--gcv-icon-send);\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send]::after {\n    content: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send]:disabled {\n    background: var(--gcv-action-surface) !important; color: var(--gcv-muted) !important; opacity: .65 !important;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    left: auto; right: 204px; bottom: 30px; width: 32px; height: 32px;\n    border-radius: 50%; border: 0; padding: 0; background: transparent; color: var(--gcv-muted);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle:is(:hover,[aria-pressed=\"true\"]) {\n    background: var(--gcv-hover); color: var(--gcv-fg);\n  }\n}\n\n/* Absolutely positioned actions use the whole message grid as their\n   containing area, so they align with the start of the bubble. */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n  grid-column: 1 / -1 !important; grid-row: auto !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"] {\n  font-size: 0 !important; color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"]::after {\n  content: attr(data-gcv-action-label); font: 500 12px/16px var(--gcv-font);\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:not(:hover):not(:focus-within) [data-gcv-action-kind=\"replies\"] {\n    border: 1px solid var(--gcv-line) !important; background: var(--gcv-surface) !important;\n  }\n}\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  border: 0 !important; box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-text],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions]:has(a) {\n  font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-text]::before,\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions]:has(a)::before {\n  content: \"👍\"; font: 14px/16px Arial, sans-serif; margin-right: 4px;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-text]::after {\n  content: attr(data-gcv-reaction-text); font: 400 12px/16px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a {\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n    grid-column: 2 !important; grid-row: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine] [data-gcv-actions] { grid-column: 1 !important; }\n}\n\n/* Native rich-text controls use the same icon set as the app bar. */\n:host([data-gcv-active]) [data-gcv-editor-icon=\"format\"] { --gcv-tool-icon: var(--gcv-icon-format); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"bold\"] { --gcv-tool-icon: var(--gcv-icon-bold); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"italic\"] { --gcv-tool-icon: var(--gcv-icon-italic); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"underline\"] { --gcv-tool-icon: var(--gcv-icon-underline); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"strike\"] { --gcv-tool-icon: var(--gcv-icon-strike); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"bullets\"] { --gcv-tool-icon: var(--gcv-icon-bullets); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"numbers\"] { --gcv-tool-icon: var(--gcv-icon-numbers); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"emoji\"] { --gcv-tool-icon: var(--gcv-icon-emoji); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"image\"] { --gcv-tool-icon: var(--gcv-icon-image); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"link\"] { --gcv-tool-icon: var(--gcv-icon-link); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"spoiler\"] { --gcv-tool-icon: var(--gcv-icon-spoiler); }\n:host([data-gcv-active]) [data-gcv-editor-icon=\"attach\"] { --gcv-tool-icon: var(--gcv-icon-attach); }\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-toolbar] [data-gcv-editor-icon] {\n  display: inline-grid !important; place-items: center !important; flex: 0 0 auto;\n  width: 28px !important; min-width: 28px !important; height: 28px !important;\n  padding: 0 !important; font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon] > * { display: none !important; }\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon]::before {\n  content: \"\"; width: 24px; height: 24px; background: currentColor;\n  clip-path: var(--gcv-tool-icon); transform: scale(.833333); grid-area: 1 / 1;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"format\"] {\n  width: 42px !important; min-width: 42px !important; display: flex !important; justify-content: center;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"format\"]::after {\n  content: \"\"; width: 0; height: 0; border: 4px solid transparent;\n  border-top: 5px solid currentColor; border-bottom: 0;\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon]:is([aria-pressed=\"true\"],.Mui-selected) {\n  background: var(--gcv-selected) !important; color: var(--gcv-selected-fg) !important;\n}\n\n/* The add menu and emoji button call the corresponding native editor tools. */\n#gcv-shell :is(.gcv-compose-plus,.gcv-compose-emoji) { display: none; }\n#gcv-shell .gcv-compose-add-menu {\n  position: fixed; z-index: 2147483004; left: var(--gcv-dock-left); bottom: 84px;\n  min-width: 176px; padding: 6px; border: 1px solid var(--gcv-line); border-radius: 16px;\n  background: var(--gcv-surface); color: var(--gcv-fg); box-shadow: 0 4px 12px #0003;\n}\n#gcv-shell .gcv-compose-add-item {\n  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 36px;\n  padding: 6px 10px; border: 0; border-radius: 12px; color: var(--gcv-fg);\n  background: transparent; text-align: left; font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-compose-add-item:hover { background: var(--gcv-hover); }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-plus {\n    position: fixed; z-index: 2147483003; left: var(--gcv-dock-left); bottom: 24px;\n    display: grid; place-items: center; width: 36px; height: 48px; padding: 0; border: 0;\n    border-radius: 24px; background: var(--gcv-selected); color: var(--gcv-selected-fg);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: calc(var(--gcv-dock-left) + 44px) !important;\n    width: calc(var(--gcv-dock-width) - 44px) !important;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-emoji {\n    position: fixed; z-index: 2147483003; right: 204px; bottom: 30px;\n    display: grid; place-items: center; width: 32px; height: 32px; padding: 0;\n    border: 0; border-radius: 50%; background: transparent; color: var(--gcv-muted);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    right: 240px;\n  }\n  #gcv-shell .gcv-compose-emoji:hover { background: var(--gcv-hover) !important; }\n}\n/* Keep the hover controls near the reply chip when a message has replies. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:has([data-gcv-action-kind=\"replies\"]) [data-gcv-actions] {\n    top: auto !important; bottom: 0 !important;\n  }\n}\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"bullets\"],\n:host([data-gcv-active]) [data-gcv-composer] [data-gcv-editor-icon=\"emoji\"] {\n  margin-left: 4px !important; border-left: 1px solid var(--gcv-line) !important;\n  border-radius: 0 14px 14px 0 !important;\n}\n\n/* Live Chat uses a 64px input surface, a 32px add button and a separate\n   22px/38px send group. The forum's extra editor actions live in the options menu. */\n#gcv-shell .gcv-compose-launch { bottom: 16px; gap: 8px; min-height: 64px; }\n#gcv-shell .gcv-launch-add { width: 32px; height: 48px; }\n#gcv-shell .gcv-compose-input { height: 64px; border-radius: 28px; padding: 0 8px 0 16px; }\n#gcv-shell .gcv-launch-send-group { display: flex; align-items: center; gap: 2px; }\n#gcv-shell .gcv-launch-options, #gcv-shell .gcv-compose-options {\n  display: grid; place-items: center; width: 22px; height: 48px; padding: 0; border: 0;\n  border-radius: 16px 6px 6px 16px; background: var(--gcv-compose-bg); color: var(--gcv-muted);\n}\n#gcv-shell .gcv-launch-options svg, #gcv-shell .gcv-compose-options svg { transform: scale(.7); }\n#gcv-shell .gcv-launch-send {\n  width: 38px; height: 48px; border-radius: 6px 16px 16px 6px;\n}\n#gcv-shell .gcv-compose-options-menu {\n  position: fixed; z-index: 2147483004; right: 44px; bottom: 80px;\n  min-width: 176px; padding: 6px; border: 1px solid var(--gcv-line); border-radius: 16px;\n  background: var(--gcv-surface); color: var(--gcv-fg); box-shadow: 0 4px 12px #0003;\n}\n#gcv-shell :is(.gcv-compose-image,.gcv-compose-attach) { display: none; }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]) [data-gcv-composer-position]:has([data-gcv-composer]:not([data-gcv-expanded])) {\n    left: calc(var(--gcv-dock-left) + 40px) !important;\n    width: calc(var(--gcv-dock-width) - 40px) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    display: grid !important; grid-template-columns: minmax(0, 1fr) 38px !important;\n    align-items: end !important; gap: 32px !important; overflow: visible !important;\n    min-height: 64px !important; padding: 0 !important; border: 0 !important;\n    border-radius: 0 !important; background: transparent !important; box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-header {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    grid-column: 1 !important; grid-row: 1 !important; min-height: 64px !important;\n    padding: 0 152px 0 16px !important; border-radius: 28px !important;\n    background: var(--gcv-compose-bg) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-frame] {\n    background: transparent !important; border: 0 !important; box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    box-sizing: border-box !important; min-height: 64px !important; padding: 22px 0 !important;\n    font: 400 14px/20px var(--gcv-font) !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding: 8px 16px 0 !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 48px !important; padding: 12px 136px 16px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    grid-column: 2 !important; grid-row: 1 !important; display: flex !important;\n    align-items: center !important; justify-content: center !important;\n    min-height: 64px !important; padding: 0 !important; border: 0 !important; background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer button:not([data-gcv-compose-send]) {\n    display: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    display: grid !important; place-items: center !important; width: 38px !important; min-width: 38px !important;\n    height: 48px !important; border-radius: 6px 16px 16px 6px !important;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-plus {\n    width: 32px; height: 48px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-options {\n    position: fixed; z-index: 2147483003; right: 84px; bottom: 24px;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    right: 224px;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-emoji {\n    right: 190px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell :is(.gcv-compose-image,.gcv-compose-attach) {\n    position: fixed; z-index: 2147483003; bottom: 30px; display: grid; place-items: center;\n    width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%;\n    background: transparent; color: var(--gcv-muted);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-image]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-image {\n    right: 156px;\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-attach]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-attach {\n    right: 122px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell :is(.gcv-compose-image,.gcv-compose-attach):hover {\n    background: var(--gcv-hover);\n  }\n}\n#gcv-shell .gcv-compose-options { display: none; }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-options {\n    display: grid;\n  }\n}\n\n/* Dimensions and control states measured in the live Chat composer. */\n:host([data-gcv-active]) {\n  --gcv-dock-left: calc(var(--gcv-rail) + 34px);\n  --gcv-dock-width: calc(100vw - var(--gcv-rail) - 78px);\n  --gcv-disabled-fg: rgb(31 31 31 / 38%);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-compose-bg: #1a1d21;\n  --gcv-disabled-fg: #626263;\n}\n#gcv-shell .gcv-compose-input { gap: 2px; }\n#gcv-shell .gcv-launch-tool { border-radius: 12px; }\n#gcv-shell .gcv-launch-options, #gcv-shell .gcv-compose-options { border-radius: 12px 4px 4px 12px; }\n#gcv-shell .gcv-launch-send { border-radius: 4px 12px 12px 4px; opacity: 1; color: var(--gcv-disabled-fg); }\n@media (min-width: 781px) {\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-add]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-plus {\n    width: 32px; height: 48px;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell :is(.gcv-compose-emoji,.gcv-compose-image,.gcv-compose-attach,.gcv-format-toggle) {\n    border-radius: 12px;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    border-radius: 4px 12px 12px 4px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer][data-gcv-compose-empty]:not([data-gcv-expanded]) .ExpandableModal-footer [data-gcv-compose-send] {\n    background: var(--gcv-compose-bg) !important; color: var(--gcv-disabled-fg) !important; opacity: 1 !important;\n  }\n}\n\n/* Final adjustments for the full-width Chat home and conversation views. */\n:host([data-gcv-active]) {\n  --gcv-row-hover: #e8f0fe;\n  --gcv-quote-accent: #5f3b80;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-row-hover: #1e2226;\n  --gcv-quote-accent: #e5c7f5;\n}\n#gcv-shell .gcv-rail-link[href=\"/forum/categories\"]:not([aria-current]) {\n  color: var(--gcv-accent);\n}\n#gcv-shell .gcv-rail-link[href=\"/forum/categories\"]:not([aria-current]) svg {\n  color: inherit;\n}\n#gcv-shell .gcv-new {\n  box-shadow: 0 1px 2px #0002;\n}\n#gcv-shell .gcv-brand svg {\n  filter: drop-shadow(0 1px 1px #0002);\n}\n\n/* Home sections share the page surface. Each date has its own rounded list. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel],\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list] {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  min-width: 0 !important;\n  max-width: 100% !important;\n  background: transparent !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  overflow: visible !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_responsiveWrapper,\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_wrapper {\n  overflow: visible !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  box-sizing: border-box !important;\n  width: calc(100% - 16px) !important;\n  max-width: calc(100% - 16px) !important;\n  margin: 0 8px !important;\n  padding: 8px 12px !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-row-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 60px; right: 12px; bottom: 0;\n  background: var(--gcv-separator);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start] {\n  border-radius: 16px 16px 0 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-end] {\n  border-radius: 0 0 16px 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start][data-gcv-group-end] {\n  border-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-last] {\n  border-bottom-left-radius: 0 !important;\n  border-bottom-right-radius: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-end]::after {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first]) {\n  margin-top: 38px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first])::before {\n  content: attr(data-gcv-group-start);\n  position: absolute;\n  top: -30px; left: 16px;\n  color: var(--gcv-fg);\n  font: 500 14px/20px var(--gcv-font);\n  pointer-events: none;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  color: var(--gcv-muted) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  left: 56px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 12px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  color: var(--gcv-muted); font: 400 14px/20px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  box-sizing: border-box !important;\n  width: calc(100% - 16px) !important;\n  min-width: 0 !important; max-width: calc(100% - 16px) !important;\n  margin: 0 8px !important; padding: 4px 12px !important;\n  display: flex !important; flex-wrap: wrap !important;\n  justify-content: flex-end !important; align-items: center !important;\n  gap: 4px !important;\n  border-top: 1px solid var(--gcv-separator) !important;\n  border-radius: 0 0 16px 16px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination > * {\n  min-width: 0 !important; max-width: 100% !important;\n}\n\n/* The forum uses named grid areas. Reset them before placing Chat's rows. */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] {\n  grid-template-areas: none !important;\n  grid-template-rows: auto auto auto !important;\n  grid-auto-rows: auto !important;\n  align-items: start !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-avatar] {\n  grid-area: 2 / 1 / auto / auto !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-author] {\n  grid-area: 1 / 2 / auto / auto !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-bubble-wrap],\n:host([data-gcv-active]) [data-gcv-message-body] > .PostContent-root {\n  grid-area: 2 / 2 / auto / auto !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-bubble-wrap] {\n  padding: 0 !important; margin: 0 !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] :is([data-gcv-extra], [data-gcv-reactions]) {\n  grid-column: 2 !important; grid-row: auto !important;\n  min-width: 0 !important; max-width: 100% !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-reactions] {\n  grid-row: 3 !important;\n  overflow-wrap: anywhere; word-break: normal !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured] :is(\n  [data-gcv-author], [data-gcv-bubble-wrap], [data-gcv-extra], [data-gcv-reactions]) {\n  grid-column: 1 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] :is(span, .MuiTypography-root):not(a) {\n  font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a {\n  color: var(--gcv-muted) !important; text-decoration: none !important; white-space: normal !important;\n  margin-right: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a:hover {\n  text-decoration: underline !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] a:not(:last-of-type)::after {\n  content: \",\";\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  max-width: min(78%, 760px) !important;\n  overflow-wrap: anywhere;\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  padding: 10px 12px !important;\n  border-radius: 12px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  color: var(--gcv-quote-accent) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured] [data-gcv-actions] {\n  border-radius: 16px !important;\n  background: var(--gcv-action-surface) !important;\n  gap: 2px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action] {\n  width: 32px !important; min-width: 32px !important;\n  height: 32px !important; border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-action-kind=\"replies\"] {\n  width: auto !important;\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 3 / 2 / 4 / 3 !important;\n    top: -2px !important; bottom: auto !important;\n    left: 0 !important; right: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 3 / 1 / 4 / 2 !important;\n    left: auto !important; right: 0 !important;\n  }\n  /* Separate the native reaction from the other message controls. */\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    isolation: isolate; border: 0 !important; box-shadow: none !important;\n    background: transparent !important; padding: 2px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"])::before {\n    content: \"\"; position: absolute; inset: 0 0 0 42px; z-index: -1;\n    border: 1px solid var(--gcv-line); border-radius: 18px;\n    background: var(--gcv-action-surface); box-shadow: 0 1px 3px #0002;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0002;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"]:is(:hover,:focus-visible) {\n    background: var(--gcv-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"]::after {\n    content: none;\n  }\n}\n\n/* Native ProseMirror paragraphs have margins that enlarge an empty composer. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    grid-template-columns: minmax(0, 1fr) 38px !important;\n    column-gap: 48px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content,\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-frame] {\n    min-width: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap p {\n    margin: 0 !important; padding: 0 !important; line-height: 20px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 64px !important;\n    padding: 20px 0 !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    min-height: 48px !important;\n    padding: 12px 136px 16px 0 !important;\n  }\n}\n@media (max-width: 780px) {\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n}\n\n/* The page frame and spacing follow the full-width Chat views. */\n:host([data-gcv-active]) {\n  --gcv-font: \"Google Sans\", \"GCV Roboto\", Roboto, Arial, sans-serif;\n  --gcv-tool-rail: 0px;\n  --gcv-frame-inset: 12px;\n  --gcv-dock-left: calc(var(--gcv-rail) + 62px);\n  --gcv-dock-width: calc(100% - var(--gcv-rail) - var(--gcv-tool-rail) - 86px);\n  --gcv-dock-right: calc(var(--gcv-tool-rail) + 24px);\n  --gcv-list-fg: #444746;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-rail-bg: #1e1e1e;\n  --gcv-home: #202122;\n  --gcv-search-bg: #282a2c;\n  --gcv-list-fg: #a6aaa9;\n}\n@media (min-width: 1000px) {\n  :host([data-gcv-active]) { --gcv-tool-rail: 56px; --gcv-frame-inset: 0px; }\n}\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-layout] {\n    padding-right: calc(var(--gcv-tool-rail) + var(--gcv-frame-inset)) !important;\n  }\n  #gcv-shell :is(.gcv-pane-header,.gcv-list-header,.gcv-thread-search) {\n    right: calc(var(--gcv-tool-rail) + var(--gcv-frame-inset));\n  }\n  :host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n    right: calc(var(--gcv-tool-rail) + var(--gcv-frame-inset) + 8px) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding: 16px 48px 104px !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding-right: 16px !important;\n  }\n  :host([data-gcv-active][data-gcv-composing]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-options {\n    right: calc(var(--gcv-dock-right) + 40px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-format]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-format-toggle {\n    right: calc(var(--gcv-dock-right) + 180px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-emoji]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-emoji {\n    right: calc(var(--gcv-dock-right) + 146px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-image]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-image {\n    right: calc(var(--gcv-dock-right) + 112px);\n  }\n  :host([data-gcv-active][data-gcv-composing][data-gcv-can-attach]):not([data-gcv-composer-expanded]) #gcv-shell .gcv-compose-attach {\n    right: calc(var(--gcv-dock-right) + 78px);\n  }\n  #gcv-shell .gcv-compose-options-menu, #gcv-shell .gcv-compose-add-menu {\n    right: var(--gcv-dock-right);\n  }\n  :host([data-gcv-active]) [data-gcv-layout] > [data-gcv-content],\n  #gcv-shell :is(.gcv-pane-header,.gcv-list-header) { border-radius: 28px 28px 0 0 !important; }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n    border-radius: 0 0 28px 28px !important;\n  }\n}\n\n/* Header controls and the secondary shortcut rail. */\n#gcv-shell .gcv-actions { gap: 6px; }\n#gcv-shell .gcv-theme-chip {\n  display: inline-flex; align-items: center; gap: 8px;\n  height: 40px; padding: 0 12px; border: 0; border-radius: 22px;\n  color: var(--gcv-fg); background: var(--gcv-search-bg);\n  font: 500 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-theme-chip svg { width: 18px; height: 18px; }\n#gcv-shell .gcv-theme-dot {\n  display: block; width: 12px; height: 12px; border-radius: 50%;\n  background: var(--gcv-accent); border: 1px solid var(--gcv-muted);\n}\n#gcv-shell .gcv-theme-chip:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-theme-menu { right: 56px; top: 48px; }\n#gcv-shell .gcv-header-popover {\n  position: absolute; right: 0; top: 48px; width: 272px;\n  border: 1px solid var(--gcv-line); border-radius: 16px;\n  background: var(--gcv-surface); color: var(--gcv-fg);\n  box-shadow: 0 3px 12px #0003; padding: 16px;\n  font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-help-popover .gcv-icon-button {\n  float: right; width: 28px; height: 28px; margin: -6px -6px 0 4px;\n}\n#gcv-shell .gcv-help-popover p { margin: 8px 0 0; color: var(--gcv-muted); }\n#gcv-shell .gcv-tools-popover {\n  display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 8px;\n}\n#gcv-shell .gcv-tools-item {\n  display: flex; flex-direction: column; align-items: center; justify-content: center;\n  gap: 6px; min-height: 68px; border-radius: 12px;\n  color: var(--gcv-fg); text-decoration: none; font: 500 12px/16px var(--gcv-font);\n}\n#gcv-shell .gcv-tools-item:hover { background: var(--gcv-hover); }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"blue\"] { --gcv-tool-color: #669df6; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"amber\"] { --gcv-tool-color: #f9ab00; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"green\"] { --gcv-tool-color: #34a853; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item)[data-color=\"violet\"] { --gcv-tool-color: #a78bfa; }\n#gcv-shell :is(.gcv-tool-link,.gcv-tools-item) svg { color: var(--gcv-tool-color); }\n#gcv-shell .gcv-tool-rail {\n  position: fixed; z-index: 2147482996; top: var(--gcv-top); right: 0; bottom: 0;\n  width: 56px; display: flex; flex-direction: column; align-items: center;\n  gap: 12px; padding: 8px 0 12px; background: var(--gcv-bg);\n}\n#gcv-shell :is(.gcv-tool-link,.gcv-tool-home) {\n  display: grid; place-items: center; width: 40px; height: 40px; flex: none;\n  border: 0; border-radius: 50%; background: transparent;\n  color: var(--gcv-muted); text-decoration: none;\n}\n#gcv-shell :is(.gcv-tool-link,.gcv-tool-home):hover,\n#gcv-shell .gcv-tool-link[aria-current] { background: var(--gcv-hover); }\n#gcv-shell .gcv-tool-home { margin-top: auto; background: var(--gcv-hover); }\n#gcv-shell .gcv-tool-link svg { width: 22px; height: 22px; }\n#gcv-shell .gcv-tool-link svg {\n  box-sizing: content-box; padding: 3px; border-radius: 7px;\n  background: color-mix(in srgb, var(--gcv-tool-color) 12%, transparent);\n}\n@media (max-width: 999px) {\n  #gcv-shell :is(.gcv-tool-rail,.gcv-theme-chip,.gcv-help-popover,.gcv-tools-popover),\n  #gcv-shell .gcv-actions > :is([aria-label=\"Chat view help\"],[aria-label=\"Forum shortcuts\"]) { display: none !important; }\n}\n\n/* List names and previews use the quieter text color of Chat's home list. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  color: var(--gcv-list-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  padding: 6px 12px !important; border-radius: 0 0 16px 16px !important;\n}\n\n/* Names, quoted text and reactions have separate visual hierarchies. */\n:host([data-gcv-active]) [data-gcv-author-identity],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author] a {\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  color: var(--gcv-muted) !important; font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  padding: 8px 10px !important; margin: 0 0 8px !important;\n  border: 1px solid color-mix(in srgb, var(--gcv-muted) 23%, transparent) !important;\n  border-radius: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions][data-gcv-reaction-count] {\n  min-height: 24px; padding: 2px 8px !important; margin: 3px 0 4px !important;\n  border-radius: 8px; border: 1px solid var(--gcv-line);\n  color: var(--gcv-fg) !important; font-size: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]::after {\n  content: attr(data-gcv-reaction-count); font: 400 12px/16px var(--gcv-font);\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count] a {\n  font-size: 0 !important; margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]:is(:hover,:focus-within) a {\n  font: 400 12px/16px var(--gcv-font) !important; margin-right: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]:is(:hover,:focus-within)::after {\n  content: none;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions][data-gcv-reacted] {\n  border-color: var(--gcv-accent); background: var(--gcv-own-bubble);\n}\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 2 / 3 / 3 !important;\n    top: auto !important; bottom: calc(100% - 2px) !important;\n    left: 8px !important; right: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 1 / 3 / 2 !important; left: auto !important; right: 8px !important;\n  }\n}\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count] a {\n    font: 400 12px/16px var(--gcv-font) !important; margin-right: 4px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] [data-gcv-reaction-count]::after { content: none; }\n}\n\n/* Remove native editor outlines and separators from the compact composer.\n   The expanded editor keeps its native controls and focus indicators. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) :is(\n    .ExpandableModal-content, [data-gcv-editor-frame], .tiptap\n  ) {\n    border: 0 !important; box-shadow: none !important; outline: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    border: 0 !important; box-shadow: none !important;\n  }\n}\n\n/* Chat's full-width views. Keep native forum controls and content interactive. */\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-rail-bg: #1b1b1b;\n  --gcv-home: #1e1f20;\n  --gcv-search-bg: #282a2c;\n  --gcv-compose-bg: #1a1d21;\n  --gcv-action-surface: #282a2c;\n  --gcv-row-hover: #1a1d21;\n  --gcv-list-fg: #a0a2a1;\n  --gcv-line: #444746;\n}\n:host([data-gcv-active]) {\n  --gcv-card-surface: var(--gcv-surface);\n  --gcv-card-inset: var(--gcv-raised);\n  --gcv-quote-surface: var(--gcv-pane);\n  --gcv-control-hover: var(--gcv-hover);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-card-surface: #202124;\n  --gcv-card-inset: #282a2c;\n}\n\n/* The conversation bar meets the app bar and the message frame at its edges. */\n:host([data-gcv-active]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: var(--gcv-pane-head) !important;\n}\n:host([data-gcv-active][data-gcv-thread-search]) [data-gcv-layout][data-gcv-view=\"thread\"] {\n  padding-top: calc(var(--gcv-pane-head) + 52px) !important;\n}\n#gcv-shell .gcv-pane-header {\n  top: var(--gcv-top);\n  background: var(--gcv-pane);\n  border-bottom: 1px solid var(--gcv-line);\n  box-shadow: none;\n}\n#gcv-shell .gcv-thread-search {\n  top: calc(var(--gcv-top) + var(--gcv-pane-head));\n}\n:host([data-gcv-active]) [data-gcv-thread-header] [data-gcv-thread-more] {\n  top: calc(var(--gcv-top) + (var(--gcv-pane-head) - 36px) / 2) !important;\n}\n:host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n  border-radius: 0 0 28px 28px !important;\n}\n\n/* Profile cards are native interactive tooltips. Place them beside the\n   trigger, above the app bar, and keep their content usable in small windows. */\n:host([data-gcv-active]) :has(> [data-gcv-profile-card]) {\n  z-index: 2147483100 !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] {\n  position: fixed !important;\n  inset: auto !important;\n  left: var(--gcv-card-left) !important;\n  top: var(--gcv-card-top) !important;\n  transform: none !important;\n  width: min(336px, calc(100vw - 16px)) !important;\n  max-width: none !important;\n  z-index: 2147483101 !important;\n  pointer-events: auto !important;\n  font-family: var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip {\n  padding: 0 !important;\n  margin: 0 !important;\n  max-width: none !important;\n  background: transparent !important;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-arrow {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  max-height: calc(100dvh - var(--gcv-top) - 16px) !important;\n  overflow: auto !important;\n  padding: 12px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 16px !important;\n  background: var(--gcv-card-surface) !important;\n  color: var(--gcv-fg) !important;\n  box-shadow: 0 3px 12px #0004 !important;\n  text-align: start !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(h1,h2,h3,h4,h5,h6,.MuiTypography-root) {\n  color: var(--gcv-fg) !important;\n  font-family: var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(h4,.MuiTypography-h4) {\n  margin: 0 !important;\n  font-size: 18px !important;\n  font-weight: 500 !important;\n  line-height: 24px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(.MuiTypography-body2,.MuiTypography-caption) {\n  color: var(--gcv-muted) !important;\n  font-size: 12px !important;\n  line-height: 18px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .UserAvatarWithOnlineIndicator-root {\n  flex-shrink: 0;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiChip-root {\n  height: 24px !important;\n  border-radius: 12px !important;\n  background: var(--gcv-card-inset) !important;\n  color: var(--gcv-muted) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(.MuiButton-root,.MuiLink-root) {\n  color: var(--gcv-accent) !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiButton-root {\n  border-radius: 20px !important;\n  text-transform: none !important;\n}\n\n/* Incoming messages have a short lower-left corner. Outgoing messages\n   mirror it. Quotes sit inside the bubble without another visible outline. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  box-sizing: border-box !important;\n  padding: 10px 12px !important;\n  border: 0 !important;\n  border-radius: 20px 20px 20px 4px !important;\n  box-shadow: none !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p {\n  margin: 0 0 8px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child {\n  margin-bottom: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  padding: 8px 10px !important;\n  margin: 0 0 8px !important;\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: var(--gcv-quote-surface) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root)\n  :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  border: 1px solid var(--gcv-line) !important;\n  background: var(--gcv-card-inset) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author] {\n  display: flex !important;\n  align-items: center;\n  gap: 4px;\n  margin-bottom: 4px !important;\n  color: var(--gcv-quote-accent) !important;\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] :is([data-gcv-author-identity], [data-gcv-author-time]) {\n  line-height: 16px !important;\n}\n\n/* Hover controls use compact circular targets inside a single pill. The\n   forum's Like stays in its own target and still calls the native action. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    z-index: 5;\n    gap: 2px !important;\n    padding: 2px !important;\n    border-radius: 20px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    border-radius: 50% !important;\n    margin-right: 4px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action]:is(:hover,:focus-visible) {\n    background: var(--gcv-control-hover) !important;\n    color: var(--gcv-fg) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message] [data-gcv-action]:focus-visible {\n    outline: 2px solid var(--gcv-accent) !important;\n    outline-offset: 1px;\n  }\n}\n\n/* Chat's list rows have a quiet two-line label and an inset hover surface. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:is(:hover,:focus-within) {\n  border-radius: 14px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] a,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  font: 400 14px/20px var(--gcv-font) !important;\n  color: var(--gcv-list-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  right: 8px;\n  background: var(--gcv-line) !important;\n  opacity: .75;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  border: 0 !important;\n  border-top: 1px solid var(--gcv-line) !important;\n  color: var(--gcv-fg) !important;\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination button {\n  width: 36px !important;\n  min-width: 36px !important;\n  height: 36px !important;\n  border: 0 !important;\n  border-radius: 50% !important;\n  color: var(--gcv-muted) !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] .rdt_pagination button:not(:disabled):is(:hover,:focus-visible) {\n  background: var(--gcv-hover) !important;\n  color: var(--gcv-fg) !important;\n}\n\n/* App bar, navigation and the shortcuts rail use Chat-sized targets. */\n#gcv-shell .gcv-top { background: var(--gcv-bg); }\n#gcv-shell .gcv-rail { background: var(--gcv-rail-bg); }\n#gcv-shell .gcv-rail-link {\n  min-height: 28px;\n  border-radius: 16px;\n  font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-rail-link[aria-current] {\n  font-weight: 500;\n  background: var(--gcv-selected);\n  color: var(--gcv-selected-fg);\n}\n#gcv-shell .gcv-group summary {\n  color: var(--gcv-muted);\n  font: 500 12px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-new {\n  background: var(--gcv-search-bg);\n  border-radius: 16px;\n  box-shadow: 0 1px 2px #0003;\n}\n#gcv-shell .gcv-search {\n  border-radius: 28px;\n  background: var(--gcv-search-bg);\n}\n#gcv-shell .gcv-search input {\n  font: 400 16px/24px var(--gcv-font);\n}\n#gcv-shell :is(.gcv-icon-button,.gcv-search-submit,.gcv-tool-link,.gcv-tool-home):focus-visible {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n}\n#gcv-shell .gcv-tool-link svg {\n  box-sizing: content-box;\n  width: 20px;\n  height: 20px;\n  padding: 4px;\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--gcv-tool-color) 13%, transparent);\n}\n#gcv-shell .gcv-tool-link:hover svg {\n  background: color-mix(in srgb, var(--gcv-tool-color) 22%, transparent);\n}\n\n/* Page loading uses a thin indeterminate bar. Inline progress indicators\n   remain native so that actions still communicate their own state. */\n:host([data-gcv-active]) [data-gcv-page-loading] {\n  position: fixed !important;\n  inset: var(--gcv-top) calc(var(--gcv-tool-rail) + var(--gcv-frame-inset)) auto calc(var(--gcv-rail) + 8px) !important;\n  display: block !important;\n  width: auto !important;\n  height: 3px !important;\n  overflow: hidden !important;\n  border: 0 !important;\n  border-radius: 2px !important;\n  background: color-mix(in srgb, var(--gcv-accent) 25%, transparent) !important;\n  z-index: 2147482999 !important;\n  transform: none !important;\n  animation: none !important;\n}\n:host([data-gcv-active]) [data-gcv-page-loading] svg { display: none !important; }\n:host([data-gcv-active]) [data-gcv-page-loading]::before,\n:host([data-gcv-active]) [data-gcv-page-loading]::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: var(--gcv-accent);\n  transform-origin: left center;\n}\n:host([data-gcv-active]) [data-gcv-page-loading]::before {\n  animation: gcv-progress-primary 1.8s cubic-bezier(.4,0,.6,1) infinite;\n}\n:host([data-gcv-active]) [data-gcv-page-loading]::after {\n  animation: gcv-progress-secondary 1.8s cubic-bezier(.4,0,.6,1) infinite;\n}\n@keyframes gcv-progress-primary {\n  0% { transform: translateX(-100%) scaleX(.1); }\n  55% { transform: translateX(30%) scaleX(.7); }\n  100% { transform: translateX(100%) scaleX(.1); }\n}\n@keyframes gcv-progress-secondary {\n  0%, 35% { transform: translateX(-100%) scaleX(.1); }\n  75% { transform: translateX(20%) scaleX(.45); }\n  100% { transform: translateX(100%) scaleX(.1); }\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-page-loading]::before {\n    animation: none !important;\n    transform: scaleX(.35);\n  }\n  :host([data-gcv-active]) [data-gcv-page-loading]::after { display: none !important; }\n}\n@media (max-width: 780px) {\n  #gcv-shell .gcv-pane-header { border-radius: 16px 16px 0 0; }\n  :host([data-gcv-active]) [data-gcv-message] .PostContent-root { max-width: 100% !important; }\n}\n\n/* Native participant avatars must still receive hover and focus in lists. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-participant-cell] {\n  pointer-events: auto !important;\n  overflow: visible !important;\n}\n\n/* When a thread has no participant image, use Chat's outlined person\n   silhouette on a colored circle. Actual forum avatars take precedence. */\n:host([data-gcv-active]) [data-gcv-thread-cell]:not([data-gcv-has-avatar])::before {\n  content: \"\" !important;\n  background-color: var(--gcv-person-bg, #d3e3fd) !important;\n  background-image: var(--gcv-person-icon) !important;\n  background-size: 22px 22px !important;\n  background-position: center !important;\n  background-repeat: no-repeat !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"0\"] {\n  --gcv-person-bg: #d3e3fd;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%230b57d0%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"1\"] {\n  --gcv-person-bg: #d8eeec;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2300796b%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"2\"] {\n  --gcv-person-bg: #f7e9be;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%238d6400%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"3\"] {\n  --gcv-person-bg: #e8def8;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236750a4%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"4\"] {\n  --gcv-person-bg: #fad9d8;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23b3261e%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n:host([data-gcv-active]) [data-gcv-thread-cell][data-gcv-color=\"5\"] {\n  --gcv-person-bg: #d7eadf;\n  --gcv-person-icon: url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%230d652d%22%20stroke-width%3D%221.6%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%227.5%22%20r%3D%223.4%22%2F%3E%3Cpath%20d%3D%22M5%2018.2c0-2.4%203-4%207-4s7%201.6%207%204c0%201-3.1%201.7-7%201.7s-7-.7-7-1.7z%22%2F%3E%3C%2Fsvg%3E\");\n}\n\n/* The forum's profile card has a decorative cover and a wide native grid.\n   Reflow its existing content into the compact Chat contact card. */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root > .MuiBox-root:empty {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root >\n  .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) {\n  box-sizing: border-box !important;\n  display: grid !important;\n  grid-template-columns: 72px minmax(0, 1fr) !important;\n  grid-auto-rows: auto !important;\n  gap: 8px 12px !important;\n  width: 100% !important;\n  min-width: 0 !important;\n  padding: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) >\n  .UserAvatarWithOnlineIndicator-root {\n  grid-area: 1 / 1 / 3 / 2 !important;\n  width: 72px !important;\n  height: 72px !important;\n  align-self: center;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) >\n  .UserAvatarWithOnlineIndicator-root > :is(svg,img,.UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 72px !important;\n  height: 72px !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(2) {\n  grid-area: 1 / 2 / 2 / 3 !important;\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n  gap: 2px !important;\n  min-width: 0 !important;\n  align-self: end;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) {\n  grid-area: 3 / 1 / 4 / -1 !important;\n  display: grid !important;\n  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\n  gap: 8px 12px !important;\n  padding: 12px 0 4px !important;\n  border-top: 1px solid var(--gcv-line);\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiPaper-root {\n  grid-area: 4 / 1 / 5 / -1 !important;\n  width: 100% !important;\n  padding: 10px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 12px !important;\n  background: var(--gcv-card-inset) !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root {\n  grid-area: 2 / 2 / 3 / 3 !important;\n  justify-self: start;\n  width: auto !important;\n  min-width: 0 !important;\n  min-height: 32px !important;\n  padding: 4px 12px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 18px !important;\n  background: transparent !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root:hover {\n  background: var(--gcv-control-hover) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(.MuiTypography-h6,.MuiTypography-body1) {\n  font-size: 12px !important;\n  line-height: 16px !important;\n  font-weight: 400 !important;\n}\n:host([data-gcv-active]) #loader[data-gcv-page-loading] > * { display: none !important; }\n\n/* A reply count becomes the thread icon while the message toolbar is open.\n   The native count remains visible below the message at rest. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within)\n    [data-gcv-action-kind=\"replies\"] {\n    --gcv-action-icon: var(--gcv-icon-filter);\n    order: 1;\n    width: 32px !important;\n    min-width: 32px !important;\n    padding: 0 !important;\n    border: 0 !important;\n    background: transparent !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within)\n    [data-gcv-action-kind=\"replies\"]::after { content: none !important; }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within)\n    [data-gcv-action-kind=\"like\"] {\n    width: 36px !important;\n    min-width: 36px !important;\n    height: 32px !important;\n    border-radius: 16px 6px 6px 16px !important;\n  }\n}\n\n:host([data-gcv-active]) [data-gcv-profile-card] *,\n:host([data-gcv-active]) [data-gcv-profile-card] {\n  box-sizing: border-box !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  overflow-x: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) {\n  min-width: 0 !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(2) {\n  max-width: 100% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiButton-root {\n  display: inline-flex !important;\n  align-items: center;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiChip-root {\n  display: inline-flex !important;\n  align-items: center;\n  width: fit-content;\n  padding: 0 8px !important;\n}\n/* Bridge the small gap so the pointer can reach the interactive card. */\n:host([data-gcv-active]) [data-gcv-profile-card]::before {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  width: 8px;\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-card-side=\"right\"]::before { left: -8px; }\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-card-side=\"left\"]::before { right: -8px; }\n\n@media (min-width: 781px) {\n  :host([data-gcv-active]) {\n    --gcv-dock-left: calc(var(--gcv-rail) + 46px);\n    --gcv-dock-right: calc(var(--gcv-tool-rail) + 32px);\n    --gcv-dock-width: calc(100% - var(--gcv-rail) - var(--gcv-tool-rail) - 78px);\n  }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    max-width: none !important;\n    margin-inline: 0 !important;\n    padding: 16px 32px 104px !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding-right: 16px !important;\n  }\n}\n\n/* Measurements from the full-width Chat conversation and Home views. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  padding: 8px 12px !important;\n  border-radius: 20px !important;\n  font: 400 16px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  border-radius: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-size: 16px !important;\n  font-family: var(--gcv-font) !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root[data-gcv-multiline],\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation] .PostContent-root {\n  border-radius: 4px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 4px 20px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root[data-gcv-multiline],\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation] .PostContent-root {\n  border-radius: 20px 4px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 20px 4px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(blockquote,.quoted-message,.QuoteFrame-root) {\n  margin: 0 0 8px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 12px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author],\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author]::after {\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author] {\n  font-size: 0 !important;\n  color: var(--gcv-quote-accent) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-identity] {\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-author-time] {\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n\n/* The reaction target and the action capsule are separate in Chat. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 2 / 3 / 3 !important;\n    top: auto !important;\n    bottom: calc(100% - 2px) !important;\n    left: 8px !important;\n    right: auto !important;\n    padding: 4px !important;\n    gap: 0 !important;\n    border: 0 !important;\n    border-radius: 24px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n    z-index: 8;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions] {\n    grid-area: 2 / 1 / 3 / 2 !important;\n    left: auto !important;\n    right: 8px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    padding: 4px !important;\n    background: transparent !important;\n    box-shadow: none !important;\n    isolation: isolate;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"])::before {\n    content: \"\" !important;\n    position: absolute;\n    inset: 0 0 0 44px !important;\n    z-index: -1;\n    border: 0 !important;\n    border-radius: 24px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action] {\n    width: 32px !important;\n    min-width: 32px !important;\n    height: 32px !important;\n    border: 0 !important;\n    border-radius: 50% !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    width: 36px !important;\n    min-width: 36px !important;\n    margin-right: 8px !important;\n    border-radius: 20px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action]:is(:hover,:focus-visible) {\n    background: var(--gcv-control-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"]::after {\n    content: none !important;\n  }\n}\n\n/* The forum nests a cluster inside the participant cell. Keep its first\n   native hover target, and remove the remaining avatars from layout. */\n:host([data-gcv-active]) [data-gcv-list-avatar-group] > :not([data-gcv-list-avatar-item]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-list-avatar-group] {\n  display: block !important;\n  width: 40px !important;\n  height: 40px !important;\n}\n:host([data-gcv-active]) [data-gcv-list-avatar-item] {\n  display: block !important;\n  width: 40px !important;\n  height: 40px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-list-avatar] .MuiBadge-badge {\n  display: none !important;\n}\n\n/* Home uses one avatar, two text lines, and controls at the trailing edge. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  min-height: 60px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell] a {\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-preview]::after {\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [id^=\"cell-Activity-\"] {\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:has(> [data-gcv-list-tools]):is(:hover,:focus-within) [id^=\"cell-Activity-\"] {\n  visibility: hidden !important;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] {\n  position: absolute;\n  right: 8px;\n  top: 50%;\n  transform: translateY(-50%);\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  opacity: 0;\n  pointer-events: none;\n  z-index: 4;\n}\n:host([data-gcv-active]) [data-gcv-row]:is(:hover,:focus-within) > [data-gcv-list-tools] {\n  opacity: 1;\n  pointer-events: auto;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] > :is(a,button) {\n  display: grid;\n  place-items: center;\n  width: 32px;\n  height: 32px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--gcv-muted);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] > :is(a,button):is(:hover,:focus-visible) {\n  background: var(--gcv-control-hover);\n  color: var(--gcv-fg);\n}\n:host([data-gcv-active]) [data-gcv-list-menu] {\n  position: absolute;\n  top: 36px;\n  right: 0;\n  min-width: 140px;\n  padding: 4px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 12px;\n  background: var(--gcv-surface);\n  box-shadow: 0 2px 8px #0003;\n}\n:host([data-gcv-active]) [data-gcv-list-menu][hidden] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-list-menu] button {\n  width: 100%;\n  padding: 8px 12px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--gcv-fg);\n  text-align: start;\n  font: 400 14px/20px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-list-menu] button:is(:hover,:focus-visible) {\n  background: var(--gcv-control-hover);\n}\n:host([data-gcv-active]) [data-gcv-row]:has([data-gcv-list-menu]:not([hidden])) { z-index: 5; }\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-list-tools] { display: none; }\n}\n\n/* Let the forum's profile facts wrap in the contact card. The native\n   typography uses no-wrap ellipses that truncate both labels and values. */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) {\n  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\n  gap: 8px !important;\n  padding: 12px 0 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) > * {\n  min-width: 0 !important;\n  height: auto !important;\n  flex-wrap: wrap !important;\n  gap: 2px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > :nth-child(3) :is(p,span,.MuiTypography-root) {\n  min-width: 0 !important;\n  overflow: visible !important;\n  text-overflow: clip !important;\n  white-space: normal !important;\n  overflow-wrap: anywhere;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root {\n  min-height: 36px !important;\n  padding: 0 16px !important;\n  border: 0 !important;\n  background: #0b57d0 !important;\n  color: #fff !important;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root {\n  background: #a8c7fa !important;\n  color: #062e6f !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiButton-root :is(svg,span) {\n  color: inherit !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiButton-root:hover {\n  background: var(--gcv-accent) !important;\n  color: var(--gcv-pane) !important;\n}\n\n/* The Workspace rail uses small unboxed app glyphs with a larger hit area. */\n#gcv-shell .gcv-tool-link svg {\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border-radius: 0;\n  background: transparent;\n}\n#gcv-shell .gcv-tool-link:hover svg { background: transparent; }\n#gcv-shell .gcv-tool-link:is(:hover,:focus-visible) {\n  background: var(--gcv-hover);\n  border-radius: 50%;\n}\n\n/* The conversation bar meets the frame at the same left edge as Chat. */\n@media (min-width: 781px) {\n  #gcv-shell .gcv-pane-header {\n    left: var(--gcv-rail);\n    padding: 0 8px;\n    gap: 0;\n    border-radius: 28px 28px 0 0;\n  }\n  #gcv-shell .gcv-pane-header.gcv-thread-header { padding-right: 60px; }\n  #gcv-shell .gcv-pane-avatar { margin: 0 4px 0 6px; }\n  #gcv-shell .gcv-pane-title { font: 400 22px/28px var(--gcv-font); }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] > [data-gcv-content] {\n    margin-left: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding: 24px 72px 104px 28px !important;\n  }\n  :host([data-gcv-active][data-gcv-details-open]) [data-gcv-view=\"thread\"] [data-gcv-page-body] {\n    padding-right: 16px !important;\n  }\n  :host([data-gcv-active]) {\n    --gcv-dock-left: calc(var(--gcv-rail) + 34px);\n    --gcv-dock-width: calc(100% - var(--gcv-rail) - var(--gcv-tool-rail) - 66px);\n  }\n}\n\n#gcv-shell .gcv-rail-link {\n  margin-inline: 8px;\n  padding-left: 12px;\n  gap: 16px;\n  font: 400 14px/20px var(--gcv-font);\n}\n#gcv-shell .gcv-rail-link[aria-current] { font-weight: 400; }\n#gcv-shell .gcv-rail-link svg { width: 22px; height: 22px; }\n#gcv-shell .gcv-rail-link:has(.gcv-space-avatar) { gap: 14px; }\n#gcv-shell .gcv-space-avatar { width: 24px; height: 24px; border-radius: 8px; }\n#gcv-shell .gcv-group summary {\n  padding: 2px 6px;\n  color: var(--gcv-fg);\n  font: 500 12px/20px var(--gcv-font);\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) { --gcv-list-fg: #c4c7c5; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-line] [data-gcv-author-identity] {\n  font: 500 12px/16px var(--gcv-font) !important;\n}\n\n/* Chat's linear progress indicator runs on a 1.3 second cycle. */\n:host([data-gcv-active]) [data-gcv-page-loading] { height: 4px !important; }\n:host([data-gcv-active]) [data-gcv-page-loading]::before {\n  animation: gcv-chat-progress-first 1.3s linear infinite !important;\n}\n:host([data-gcv-active]) [data-gcv-page-loading]::after {\n  animation: gcv-chat-progress-second 1.3s linear infinite !important;\n}\n@keyframes gcv-chat-progress-first {\n  0%, 18% { transform: translateX(0) scaleX(0); }\n  61.538% { transform: translateX(0) scaleX(.5); animation-timing-function: cubic-bezier(.05,.7,.1,1); }\n  100% { transform: translateX(100%) scaleX(0); }\n}\n@keyframes gcv-chat-progress-second {\n  0%, 30% { transform: translateX(-100%) scaleX(.08); }\n  70% { transform: translateX(45%) scaleX(.32); }\n  100% { transform: translateX(100%) scaleX(.08); }\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-page-loading]::before {\n    animation: none !important;\n    transform: scaleX(.35) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-page-loading]::after { animation: none !important; }\n}\n\n/* Full-width Chat measurements. Keep native links and controls interactive. */\n:host([data-gcv-active]) {\n  --gcv-list-fg: var(--gcv-muted);\n  --gcv-row-hover: #f1f3f4;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-list-fg: var(--gcv-muted);\n  --gcv-row-hover: #1e2226;\n}\n\n/* Home rows span their group. Text is two real lines, aligned with the\n   avatar and a separate trailing time column. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  box-sizing: border-box !important;\n  width: 100% !important;\n  max-width: 100% !important;\n  min-height: 60px !important;\n  margin: 0 !important;\n  padding: 8px 16px !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first]) {\n  margin-top: 40px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-start] {\n  border-radius: 16px 16px 0 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-end] {\n  border-radius: 0 0 16px 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row][data-gcv-group-start][data-gcv-group-end] {\n  border-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row]:is(:hover,:focus-within) {\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] {\n  isolation: isolate;\n}\n:host([data-gcv-active]) [data-gcv-row-highlight] {\n  position: absolute;\n  inset: 3px 8px;\n  z-index: -1;\n  border-radius: 16px;\n  background: var(--gcv-row-hover);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 100ms linear;\n}\n:host([data-gcv-active]) [data-gcv-row]:is(:hover,:focus-within) > [data-gcv-row-highlight] {\n  opacity: 1;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-list-first] {\n  border-top-left-radius: 16px !important;\n  border-top-right-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-list-last] {\n  border-bottom-left-radius: 16px !important;\n  border-bottom-right-radius: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 72px !important;\n  right: 16px !important;\n  background: var(--gcv-separator) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-end]::after {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:is(:hover,:focus-within)::after,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]:has(+ [data-gcv-row]:is(:hover,:focus-within))::after {\n  content: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first])::before {\n  left: 16px !important;\n  top: -32px !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  min-width: 0 !important;\n  min-height: 40px !important;\n  padding: 0 0 0 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] {\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: stretch !important;\n  justify-content: center !important;\n  gap: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] > :first-child {\n  position: static !important;\n  top: auto !important;\n  min-width: 0 !important;\n  max-width: 100% !important;\n  height: 20px !important;\n  margin: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] a {\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n  text-decoration: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] a:focus-visible {\n  outline: 2px solid var(--gcv-accent) !important;\n  outline-offset: 2px;\n  border-radius: 3px;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready]::after,\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-thread-cell][data-gcv-list-ready] .MuiChip-root {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-preview] {\n  display: block !important;\n  min-width: 0 !important;\n  max-width: 100% !important;\n  overflow: hidden !important;\n  text-overflow: ellipsis !important;\n  white-space: nowrap !important;\n  color: var(--gcv-list-fg) !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"],\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] :is(p,span,time) {\n  color: var(--gcv-list-fg) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n/* Pagination belongs below the list, without the forum's bright rule. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  width: 100% !important;\n  max-width: 100% !important;\n  min-height: 48px !important;\n  margin: 8px 0 0 !important;\n  padding: 4px 12px !important;\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  box-shadow: none !important;\n}\n\n/* Chat rounds a standalone message on all four corners, regardless of\n   length. Only adjacent messages from the same sender tighten a corner. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root,\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine] .PostContent-root {\n  padding: 8px 12px !important;\n  border-radius: 20px !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n  margin-top: 0 !important;\n  margin-bottom: 2px !important;\n}\n#gcv-shell .gcv-pane-avatar:has(img) {\n  overflow: hidden;\n  background: transparent;\n}\n#gcv-shell .gcv-pane-avatar img {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(p,li,span) {\n  font-family: var(--gcv-font) !important;\n  font-size: 14px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation] .PostContent-root {\n  border-radius: 4px 20px 20px 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 4px 20px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continues] .PostContent-root {\n  border-radius: 20px 20px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation] .PostContent-root {\n  border-radius: 20px 4px 4px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-radius: 20px 4px 20px 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(.QuoteFrame-root,blockquote,.quoted-message) {\n  margin: 0 0 8px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 18px 18px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .QuoteFrame-head {\n  margin-bottom: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message):first-child {\n  margin: -6px -10px 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  font-size: 0 !important;\n  line-height: 16px !important;\n}\n\n/* Chat's hover toolbar is 36px tall with a separate reaction button.\n   Keep the site's actual buttons and their handlers. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message]:has([data-gcv-action-kind=\"replies\"]) {\n    padding-bottom: 24px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions],\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    grid-area: 2 / 2 / 3 / 3 !important;\n    top: auto !important;\n    bottom: calc(100% - 2px) !important;\n    left: 8px !important;\n    right: auto !important;\n    display: flex !important;\n    align-items: center !important;\n    gap: 0 !important;\n    padding: 2px !important;\n    border: 0 !important;\n    background: transparent !important;\n    box-shadow: none !important;\n    isolation: isolate;\n    z-index: 8 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions],\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"]) {\n    grid-area: 2 / 1 / 3 / 2 !important;\n    left: auto !important;\n    right: 8px !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:not(:has([data-gcv-action-kind=\"like\"])) {\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-actions]:has([data-gcv-action-kind=\"like\"])::before {\n    inset: 0 0 0 38px !important;\n    border: 0 !important;\n    border-radius: 20px !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action] {\n    width: 28px !important;\n    min-width: 28px !important;\n    height: 28px !important;\n    padding: 0 !important;\n    border: 0 !important;\n    border-radius: 50% !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"like\"] {\n    width: 32px !important;\n    min-width: 32px !important;\n    height: 32px !important;\n    margin-right: 4px !important;\n    border-radius: 50% !important;\n    background: var(--gcv-action-surface) !important;\n    box-shadow: 0 1px 3px #0003 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action]:is(:hover,:focus-visible) {\n    background: var(--gcv-control-hover) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-message][data-gcv-structured]:is(:hover,:focus-within) [data-gcv-action-kind=\"replies\"] {\n    width: auto !important;\n    min-width: 0 !important;\n    padding: 0 8px !important;\n    border-radius: 16px !important;\n  }\n}\n\n/* Keep fixed headers and composers out of transformed containing blocks. */\n@keyframes gcv-view-in {\n  from { opacity: .35; }\n  to { opacity: 1; }\n}\n@keyframes gcv-title-in {\n  from { opacity: .4; transform: translateX(var(--gcv-enter-x, 0px)); }\n  to { opacity: 1; transform: translateX(0); }\n}\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter] {\n  animation: gcv-view-in 190ms cubic-bezier(.2,0,0,1) both;\n}\n#gcv-shell[data-gcv-enter=\"forward\"] { --gcv-enter-x: 10px; }\n#gcv-shell[data-gcv-enter=\"back\"] { --gcv-enter-x: -10px; }\n#gcv-shell[data-gcv-enter] :is(.gcv-pane-title,.gcv-list-heading) {\n  animation: gcv-title-in 190ms cubic-bezier(.2,0,0,1) both;\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-row-highlight] { transition: none; }\n  :host([data-gcv-active]) [data-gcv-content][data-gcv-enter],\n  #gcv-shell[data-gcv-enter] :is(.gcv-pane-title,.gcv-list-heading) {\n    animation: none !important;\n  }\n}\n\n/* Component details for the full-width Chat layout. */\n:host([data-gcv-active]) {\n  --gcv-compose-bg: #f0f4f9;\n  --gcv-new-bg: #e7ebef;\n  --gcv-menu-surface: #fff;\n  --gcv-quote-mark: #74518c;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-bg: #1e1f20;\n  --gcv-rail-bg: #1b1b1b;\n  --gcv-home: #202122;\n  --gcv-pane: #111212;\n  --gcv-bubble: #303030;\n  --gcv-compose-bg: #1d2125;\n  --gcv-new-bg: #353739;\n  --gcv-menu-surface: #282a2c;\n  --gcv-quote-mark: #e5c7f5;\n  --gcv-action-surface: #282a2c;\n  --gcv-row-hover: #1e2226;\n}\n\n/* App bar and navigation */\n@media (min-width: 781px) {\n  #gcv-shell .gcv-top {\n    grid-template-columns: 40px 232px minmax(140px, 560px) minmax(0, 1fr) auto;\n    padding-inline: 24px 12px;\n  }\n}\n#gcv-shell .gcv-search { gap: 12px; padding-inline: 16px; }\n#gcv-shell .gcv-search-submit { width: 24px; height: 32px; }\n#gcv-shell .gcv-new {\n  min-width: 130px;\n  justify-content: flex-start;\n  background: var(--gcv-new-bg);\n  box-shadow: 0 1px 2px #0003;\n}\n#gcv-shell .gcv-new:hover { background: var(--gcv-hover); }\n#gcv-shell .gcv-rail-link { gap: 16px; }\n#gcv-shell .gcv-rail-link:has(.gcv-space-avatar) { gap: 14px; }\n#gcv-shell .gcv-group summary { letter-spacing: .1px; }\n#gcv-shell .gcv-rail-link:focus-visible,\n#gcv-shell .gcv-message-action:focus-visible {\n  outline: 2px solid var(--gcv-accent);\n  outline-offset: 2px;\n}\n\n/* Home list. Keep the two text baselines and the trailing time aligned even\n   when titles are long or a hover control appears. */\n#gcv-shell .gcv-list-header { padding-left: 20px; }\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  padding-inline: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-thread-cell] {\n  padding-left: 56px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 76px !important;\n  right: 20px !important;\n  opacity: 1;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row][data-gcv-group-start]:not([data-gcv-group-first])::before {\n  left: 20px !important;\n  color: var(--gcv-fg);\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [id^=\"cell-Activity-\"] {\n  padding-right: 0 !important;\n  text-align: end;\n  white-space: nowrap;\n}\n:host([data-gcv-active]) [data-gcv-list-tools] { right: 12px; }\n:host([data-gcv-active]) [data-gcv-list-tools] > :is(a,button) {\n  width: 32px;\n  height: 32px;\n  color: var(--gcv-muted);\n}\n\n/* Messages and quotations */\n:host([data-gcv-active]) [data-gcv-message][data-gcv-tools-ready] {\n  padding-bottom: 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-structured][data-gcv-tools-ready]:has([data-gcv-message-tools]) [data-gcv-actions] {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-bubble-wrap] {\n  position: relative;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  border: 0 !important;\n  outline: 0 !important;\n  box-shadow: none !important;\n  font: 400 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message) {\n  border: 0 !important;\n  box-shadow: none !important;\n  border-radius: 18px 18px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root :is(.QuoteFrame-root,blockquote,.quoted-message)\n  :is(.QuoteFrame-root,blockquote,.quoted-message) {\n  margin: 4px 0 8px !important;\n  padding: 0 0 0 10px !important;\n  border: 0 !important;\n  border-left: 2px solid var(--gcv-quote-mark) !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  box-shadow: none !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root [data-gcv-quote-author] {\n  color: var(--gcv-fg) !important;\n  margin-bottom: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-quote-author]::before {\n  background: var(--gcv-quote-mark) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p {\n  margin: 0 0 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-line] {\n  gap: 0 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-identity] {\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-author-time] {\n  font: 400 12px/20px var(--gcv-font) !important;\n}\n\n/* The reaction target and action capsule are independent surfaces. They\n   appear only over the message, and stay available while a menu has focus. */\n:host([data-gcv-active]) [data-gcv-message-tools] {\n  position: absolute;\n  bottom: calc(100% - 2px);\n  left: 8px;\n  z-index: 10;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 100ms linear;\n}\n:host([data-gcv-active]) [data-gcv-message-tools],\n:host([data-gcv-active]) [data-gcv-message-tools] *,\n:host([data-gcv-active]) [data-gcv-message-reply] {\n  box-sizing: border-box;\n}\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-message-tools] {\n  left: auto;\n  right: 8px;\n  flex-direction: row-reverse;\n}\n:host([data-gcv-active]) [data-gcv-message-tools]::after {\n  content: \"\";\n  position: absolute;\n  top: 100%;\n  left: 0;\n  width: 100%;\n  height: 5px;\n}\n:host([data-gcv-active]) [data-gcv-bubble-wrap]:has(> .PostContent-root:hover, > .PostContent-root:focus-within,\n  > [data-gcv-message-tools]:hover, > [data-gcv-message-tools]:focus-within) > [data-gcv-message-tools] {\n  opacity: 1;\n  pointer-events: auto;\n}\n:host([data-gcv-active]) [data-gcv-message-actions] {\n  position: relative;\n  display: flex;\n  align-items: center;\n  height: 36px;\n  padding: 2px 4px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 20px;\n  background: var(--gcv-action-surface);\n  box-shadow: 0 1px 3px #0003;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] > .gcv-icon-button,\n:host([data-gcv-active]) [data-gcv-message-actions] > .gcv-icon-button {\n  display: grid;\n  place-items: center;\n  width: 30px;\n  height: 30px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--gcv-muted);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] .gcv-icon-button svg {\n  width: 20px;\n  height: 20px;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-proxy-kind=\"like\"] {\n  width: 36px;\n  height: 36px;\n  border: 1px solid var(--gcv-line);\n  background: var(--gcv-action-surface);\n  box-shadow: 0 1px 3px #0003;\n  font: 18px/1 Arial, sans-serif;\n}\n:host([data-gcv-active]) [data-gcv-message-tools] > .gcv-icon-button:is(:hover,:focus-visible),\n:host([data-gcv-active]) [data-gcv-message-actions] > .gcv-icon-button:is(:hover,:focus-visible),\n:host([data-gcv-active]) [data-gcv-message-tools] [aria-pressed=\"true\"] {\n  background: var(--gcv-hover);\n}\n:host([data-gcv-active]) [data-gcv-message-tools] button:disabled { opacity: .45; cursor: default; }\n:host([data-gcv-active]) [data-gcv-message-menu] {\n  position: absolute;\n  top: calc(100% + 4px);\n  right: 0;\n  min-width: 160px;\n  padding: 4px;\n  border: 1px solid var(--gcv-line);\n  border-radius: 12px;\n  background: var(--gcv-menu-surface);\n  box-shadow: 0 3px 10px #0003;\n}\n:host([data-gcv-active]) [data-gcv-message-menu][data-gcv-menu-up] {\n  top: auto;\n  bottom: calc(100% + 4px);\n}\n:host([data-gcv-active]) [data-gcv-message-menu][hidden] { display: none !important; }\n:host([data-gcv-active]) [data-gcv-message-menu] button {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  min-height: 36px;\n  padding: 6px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--gcv-fg);\n  text-align: start;\n  font: 400 14px/20px var(--gcv-font);\n  white-space: nowrap;\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-message-menu] button:is(:hover,:focus-visible) { background: var(--gcv-hover); }\n:host([data-gcv-active]) [data-gcv-message-menu] svg { width: 20px; height: 20px; color: var(--gcv-muted); }\n:host([data-gcv-active]) [data-gcv-message-reply] {\n  grid-column: 2 !important;\n  grid-row: 4 !important;\n  justify-self: start;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  width: fit-content;\n  margin: 4px 0 0;\n  padding: 2px 4px;\n  border: 0;\n  border-radius: 12px;\n  background: transparent;\n  color: var(--gcv-accent);\n  font: 500 12px/16px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-message-reply] svg { width: 16px; height: 16px; }\n:host([data-gcv-active]) [data-gcv-mine] [data-gcv-message-reply] {\n  grid-column: 1 !important;\n  justify-self: end;\n}\n:host([data-gcv-active]) [data-gcv-message-reply]:hover { background: var(--gcv-hover); }\n@media (hover: none), (pointer: coarse) {\n  :host([data-gcv-active]) [data-gcv-message-tools] {\n    position: static;\n    width: fit-content;\n    margin-top: 4px;\n    opacity: 1;\n    pointer-events: auto;\n  }\n  :host([data-gcv-active]) [data-gcv-mine] [data-gcv-message-tools] { margin-left: auto; }\n  :host([data-gcv-active]) [data-gcv-message-tools]::after { content: none; }\n}\n\n/* Reaction summaries keep a compact pill and expose names on hover or focus. */\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions] {\n  min-height: 26px;\n  padding: 3px 8px !important;\n  border: 1px solid var(--gcv-line);\n  border-radius: 10px;\n  background: transparent;\n  color: var(--gcv-fg) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] [data-gcv-reactions][data-gcv-reacted] {\n  border-color: var(--gcv-accent);\n  background: color-mix(in srgb, var(--gcv-accent) 12%, transparent);\n}\n\n/* Profile cards and the compact reply dock */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  padding: 16px !important;\n  border-radius: 16px !important;\n  background: var(--gcv-menu-surface) !important;\n  box-shadow: 0 4px 12px #0004 !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] :is(h4,.MuiTypography-h4) {\n  font: 500 20px/26px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiBox-root:not([data-gcv-profile-layout]):has(> .UserAvatarWithOnlineIndicator-root) > .MuiPaper-root {\n  border: 0 !important;\n  border-radius: 0 !important;\n  background: transparent !important;\n  padding: 4px 0 !important;\n}\n#gcv-shell .gcv-compose-input {\n  height: 64px;\n  border-radius: 32px;\n  background: var(--gcv-compose-bg);\n  padding-right: 12px;\n}\n#gcv-shell .gcv-launch-tool { width: 34px; height: 34px; }\n#gcv-shell .gcv-launch-tool svg { width: 20px; height: 20px; }\n#gcv-shell .gcv-launch-add { background: var(--gcv-selected); }\n#gcv-shell .gcv-launch-add:hover { background: var(--gcv-own-bubble); }\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) {\n    position: relative !important;\n    isolation: isolate;\n    border-radius: 32px !important;\n    background: transparent !important;\n    box-shadow: none !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded])::before {\n    content: \"\";\n    position: absolute;\n    inset: 0 70px 0 0;\n    z-index: -1;\n    border-radius: 32px;\n    background: var(--gcv-compose-bg);\n    pointer-events: none;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-footer {\n    padding: 8px 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .ExpandableModal-content {\n    padding-top: 0 !important;\n    padding-bottom: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send] {\n    width: 38px !important;\n    height: 48px !important;\n    border-radius: 6px 16px 16px 6px !important;\n    background: var(--gcv-compose-bg) !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) .tiptap {\n    font: 400 14px/20px var(--gcv-font) !important;\n  }\n  :host([data-gcv-active][data-gcv-tools-open]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-editor-toolbar] {\n    gap: 4px !important;\n    padding: 4px 0 !important;\n    border: 0 !important;\n  }\n}\n\n/* Let the destination settle into place without retaining a transformed\n   containing block for fixed tooltips and the reply dock. */\n@keyframes gcv-screen-enter {\n  from { opacity: .4; transform: translateX(var(--gcv-screen-offset, 0px)); }\n  to { opacity: 1; transform: none; }\n}\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter=\"forward\"] { --gcv-screen-offset: 12px; }\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter=\"back\"] { --gcv-screen-offset: -12px; }\n:host([data-gcv-active]) [data-gcv-content][data-gcv-enter] {\n  animation: gcv-screen-enter 220ms cubic-bezier(.2,0,0,1) !important;\n}\n@media (prefers-reduced-motion: reduce) {\n  :host([data-gcv-active]) [data-gcv-message-tools] { transition: none; }\n  :host([data-gcv-active]) [data-gcv-content][data-gcv-enter] { animation: none !important; }\n}\n\n/* Measurements from the live Chat conversation, home list and contact card. */\n:host([data-gcv-active]) {\n  --gcv-contact-surface: #fff;\n  --gcv-toolbar-surface: #e8eaed;\n}\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) {\n  --gcv-contact-surface: #202122;\n  --gcv-toolbar-surface: #202122;\n}\n@media (min-width: 781px) {\n  #gcv-shell .gcv-top {\n    grid-template-columns: 40px 236px minmax(140px, 560px) minmax(0, 1fr) auto;\n  }\n  #gcv-shell .gcv-list-header { padding-left: 16px; }\n}\n#gcv-shell .gcv-group summary {\n  font: 500 12px/20px var(--gcv-font);\n  letter-spacing: 0;\n}\n#gcv-shell .gcv-rail-link { gap: 16px; }\n#gcv-shell .gcv-rail-link svg { width: 22px; height: 22px; }\n\n/* Chat places the list avatar 16px inside its surface. The forum's paging\n   controls sit below the rows, without a bright border across the page. */\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-content] [data-gcv-row] {\n  padding-inline: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row] [data-gcv-participant-cell] {\n  left: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-row]::after {\n  left: 72px !important;\n  right: 16px !important;\n}\n:host([data-gcv-active]) [data-gcv-thread-list] [data-gcv-list-panel] .rdt_pagination {\n  margin: 8px 8px 0 !important;\n  width: calc(100% - 16px) !important;\n  background: var(--gcv-pane) !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  box-shadow: none !important;\n}\n\n/* Standalone messages have a round outline. A quote is inset by 4px\n   inside the message surface, with a separate text inset below it. */\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root {\n  padding: 8px 12px !important;\n  border-radius: 18px !important;\n  text-align: start;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root:has(> :is(.QuoteFrame-root,blockquote,.quoted-message):first-child) {\n  padding: 4px 4px 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root > :is(.QuoteFrame-root,blockquote,.quoted-message):first-child {\n  margin: 0 0 6px !important;\n  padding: 8px 10px !important;\n  border: 0 !important;\n  border-radius: 14px 14px 8px 8px !important;\n  background: var(--gcv-pane) !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root:has(> :is(.QuoteFrame-root,blockquote,.quoted-message):first-child) > :is(p,ul,ol) {\n  margin-inline: 8px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p {\n  margin-block: 0 4px !important;\n  line-height: 20px !important;\n}\n:host([data-gcv-active]) [data-gcv-message] .PostContent-root p:last-child { margin-bottom: 0 !important; }\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continues] .PostContent-root {\n  border-bottom-left-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-continuation] .PostContent-root {\n  border-top-left-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continues] .PostContent-root {\n  border-bottom-left-radius: 18px !important;\n  border-bottom-right-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation] .PostContent-root {\n  border-top-left-radius: 18px !important;\n  border-top-right-radius: 4px !important;\n}\n:host([data-gcv-active]) [data-gcv-message][data-gcv-mine][data-gcv-continuation]:not([data-gcv-continues]) .PostContent-root {\n  border-bottom-right-radius: 18px !important;\n}\n\n/* The live toolbar uses 28px icon buttons in a shallow, rounded rectangle.\n   Only actions supported by the forum are shown. */\n@media (hover: hover) and (pointer: fine) {\n  :host([data-gcv-active]) [data-gcv-message-tools] {\n    gap: 4px;\n    bottom: calc(100% - 1px);\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] > .gcv-icon-button,\n  :host([data-gcv-active]) [data-gcv-message-actions] > .gcv-icon-button {\n    width: 28px;\n    height: 28px;\n    border: 0;\n    border-radius: 14px;\n    box-shadow: none;\n  }\n  :host([data-gcv-active]) [data-gcv-message-actions] {\n    height: 32px;\n    padding: 2px 4px;\n    border: 0;\n    border-radius: 8px;\n    background: var(--gcv-toolbar-surface);\n    box-shadow: none;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] > [data-gcv-proxy-kind=\"like\"] {\n    width: 32px;\n    height: 32px;\n    border-radius: 8px;\n    background: var(--gcv-toolbar-surface);\n    font: 18px/1 Arial, sans-serif;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-tooltip] {\n    position: relative;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-tooltip]::before {\n    content: attr(data-gcv-tooltip);\n    position: absolute;\n    bottom: calc(100% + 8px);\n    left: 50%;\n    transform: translateX(-50%);\n    padding: 4px 8px;\n    border-radius: 4px;\n    background: var(--gcv-fg);\n    color: var(--gcv-pane);\n    font: 400 12px/16px var(--gcv-font);\n    white-space: nowrap;\n    pointer-events: none;\n    opacity: 0;\n    transition: opacity 100ms linear;\n  }\n  :host([data-gcv-active]) [data-gcv-message-tools] [data-gcv-tooltip]:is(:hover,:focus-visible)::before {\n    opacity: 1;\n    transition-delay: 550ms;\n  }\n}\n\n/* Preserve the site's message link and forum details inside the contact card.\n   The extra facts and streak chart expand only when requested. */\n:host([data-gcv-active]) [data-gcv-profile-card] .MuiTooltip-tooltip > .MuiPaper-root {\n  padding: 12px !important;\n  border: 0 !important;\n  border-radius: 16px !important;\n  background: var(--gcv-contact-surface) !important;\n  box-shadow: 0 3px 10px #0004 !important;\n}\n/* The older native-card rules use high-specificity MUI selectors. These\n   markers keep the overrides scoped to the recognized card structure. */\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout][data-gcv-profile-layout] {\n  display: grid !important;\n  grid-template-columns: 80px minmax(0, 1fr) !important;\n  grid-template-rows: none !important;\n  grid-auto-rows: auto !important;\n  align-items: start !important;\n  gap: 8px 12px !important;\n  padding: 0 !important;\n  width: 100% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-avatar][data-gcv-profile-avatar] {\n  grid-area: 1 / 1 / 2 / 2 !important;\n  width: 80px !important;\n  height: 80px !important;\n  align-self: start !important;\n  border: 0 !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-avatar] > :is(img,svg,.UserAvatarWithOnlineIndicator-userAvatar) {\n  width: 80px !important;\n  height: 80px !important;\n  border-radius: 50% !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-identity][data-gcv-profile-identity] {\n  grid-area: 1 / 2 / 2 / 3 !important;\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: flex-start !important;\n  align-self: center !important;\n  gap: 2px !important;\n  min-width: 0 !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-identity] h4 {\n  font: 500 16px/24px var(--gcv-font) !important;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-identity] .MuiChip-root {\n  height: 20px !important;\n  padding: 0 !important;\n  background: transparent !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-message][data-gcv-profile-message] {\n  grid-area: 2 / 1 / 3 / -1 !important;\n  justify-self: start !important;\n  width: auto !important;\n  min-width: 0 !important;\n  min-height: 36px !important;\n  padding: 0 16px !important;\n  border: 0 !important;\n  border-radius: 18px !important;\n  background: var(--gcv-selected) !important;\n  color: var(--gcv-selected-fg) !important;\n  font: 500 14px/20px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-layout] > [data-gcv-profile-details] {\n  grid-area: 3 / 1 / 4 / -1 !important;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  min-height: 32px;\n  padding: 4px 8px;\n  border: 0;\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--gcv-fg) 5%, var(--gcv-contact-surface));\n  color: var(--gcv-accent);\n  text-align: start;\n  font: 500 13px/20px var(--gcv-font);\n  cursor: pointer;\n}\n:host([data-gcv-active]) [data-gcv-profile-card] [data-gcv-profile-details] svg {\n  width: 18px;\n  height: 18px;\n  transform: rotate(-90deg);\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-expanded] [data-gcv-profile-details] svg {\n  transform: rotate(0deg);\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-card] [data-gcv-profile-layout] > :is([data-gcv-profile-facts][data-gcv-profile-facts],[data-gcv-profile-streak][data-gcv-profile-streak]) {\n  display: none !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-expanded] [data-gcv-profile-layout] > [data-gcv-profile-facts][data-gcv-profile-facts] {\n  grid-area: 4 / 1 / 5 / -1 !important;\n  display: grid !important;\n  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;\n  gap: 8px 12px !important;\n  padding: 8px 0 !important;\n  border-top: 1px solid var(--gcv-line) !important;\n  color: var(--gcv-muted) !important;\n  font: 400 12px/16px var(--gcv-font) !important;\n}\n:host([data-gcv-active]) [data-gcv-profile-card][data-gcv-profile-expanded] [data-gcv-profile-layout] > [data-gcv-profile-streak][data-gcv-profile-streak] {\n  grid-area: 5 / 1 / 6 / -1 !important;\n  display: block !important;\n  box-sizing: border-box !important;\n  padding: 10px !important;\n  border: 1px solid var(--gcv-line) !important;\n  border-radius: 12px !important;\n  background: var(--gcv-card-inset) !important;\n  color: var(--gcv-fg) !important;\n  box-shadow: none !important;\n}\n\n/* Floating controls should never become the browser's scroll anchor. */\n:host([data-gcv-active]) :is(#gcv-shell, [data-gcv-message-tools], [data-gcv-profile-card],\n  [data-gcv-composer-position]) {\n  overflow-anchor: none;\n}\n\n/* The forum can insert a draft-status box between the editor and send controls.\n   Keep that status accessible without allowing it to size the send column. */\n@media (min-width: 781px) {\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]):has([data-gcv-compose-send]) {\n    grid-template-columns: minmax(0, 1fr) max-content !important;\n    grid-template-rows: auto !important;\n    align-items: end !important;\n    gap: 0 48px !important;\n    height: auto !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]):has([data-gcv-compose-send]) .ExpandableModal-content {\n    min-width: 0 !important;\n    min-height: 0 !important;\n    align-self: stretch !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]):has([data-gcv-compose-send]) .ExpandableModal-footer {\n    display: flex !important;\n    flex-flow: row nowrap !important;\n    align-items: center !important;\n    justify-content: flex-end !important;\n    width: max-content !important;\n    min-width: 0 !important;\n    min-height: 64px !important;\n    padding: 0 !important;\n    gap: 0 !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-controls] {\n    display: flex !important;\n    flex: 0 0 auto !important;\n    align-items: center !important;\n    width: max-content !important;\n    min-width: 0 !important;\n    white-space: nowrap !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-status] {\n    position: absolute !important;\n    width: 1px !important;\n    height: 1px !important;\n    padding: 0 !important;\n    margin: -1px !important;\n    overflow: hidden !important;\n    clip-path: inset(50%) !important;\n    white-space: nowrap !important;\n  }\n  :host([data-gcv-active]) [data-gcv-composer]:not([data-gcv-expanded]) [data-gcv-compose-send] {\n    flex: 0 0 38px !important;\n    width: 38px !important;\n    min-width: 38px !important;\n    height: 48px !important;\n    white-space: nowrap !important;\n  }\n}\n\n/* Profile cards can open as avatars pass under the pointer. Wait until the\n   scroll settles before measuring or displaying the card. */\n:host([data-gcv-active]) [data-gcv-scroll-hidden] {\n  visibility: hidden !important;\n  pointer-events: none !important;\n}\n\n/* Chat's rendered 2026 lockup and Workspace side-panel artwork. */\n#gcv-shell .gcv-brand { gap: 0; }\n#gcv-shell .gcv-brand .gcv-chat-lockup {\n  display: block;\n  width: 95px;\n  height: 40px;\n  flex: none;\n}\n#gcv-shell .gcv-chat-lockup img {\n  display: none;\n  width: 95px;\n  height: 40px;\n  max-width: none;\n}\n:host([data-gcv-active][data-gcv-theme=\"light\"]) #gcv-shell .gcv-chat-lockup-light,\n:host([data-gcv-active][data-gcv-theme=\"dark\"]) #gcv-shell .gcv-chat-lockup-dark {\n  display: block;\n}\n#gcv-shell .gcv-top :is(.gcv-icon-button, .gcv-search-submit) svg {\n  width: 24px;\n  height: 24px;\n}\n#gcv-shell .gcv-new svg { width: 24px; height: 24px; }\n#gcv-shell .gcv-workspace-icon {\n  display: block;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border-radius: 0;\n  background: none;\n  object-fit: contain;\n}\n#gcv-shell .gcv-tool-rail[data-collapsed] .gcv-tool-link { display: none; }\n#gcv-shell .gcv-tool-home { background: transparent; }\n#gcv-shell .gcv-tool-rail[data-collapsed] .gcv-tool-home svg { transform: rotate(180deg); }\n@media (max-width: 460px) {\n  #gcv-shell .gcv-brand .gcv-chat-lockup { width: 40px; overflow: hidden; }\n}\n";
  const artwork = {"chat-light":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAL4AAABQCAYAAACnOs9vAAAMqUlEQVR4AezBgQAAAACAoP2pF6kCAAAAAAAAAAAAAACA2TcL6DaSJAzPMSZWmGMtMzPrmO+WAwueMCcKc6LcMjMz89pZXs3IE0d2OFlm8DLv6pjv6v5atev1q6fIbxyPpfWq3/teNVSXuqO/Wz09TulT7fA9ndphSad2yAVO3ZAbIgWfkf+soQngVKhQjCiCxlmEIAeoRDSDG3gswKlQIULhHxmD5Z2XyozKAqgQmfATJdrhQ/wCHH8kcJgKFbY8wPLjl4rAyh6MFWOuUKFzi74i/goRCP9IFtIXkS/izU88n/YECWNjwKnQNtrUydzcNAPSxB9J0QH+DTQku5aSaz+geev/TKkN/6XUxv/S0g3Mf4yVOmlHWz5v/KQdlpE2YxldN27161TT9AyPgfo+NGdz4s/xwzhwyhUW+ODBgy+orq5+AtBmaAa18HVDfH8uSLVQEX4I9O3Nt5ePoH2962hU0yu0YP2/aP76fzKcNyC/rgVTZr8Wi3rG1EneWMB1AFbaGenL1uSV38TV79Buj19S8LYHOOUGCx5iDgCFpBkLZSlwioH4OrbzZSR0B7PbUwtbP3o6jWp8nWas+RPNXPtnEtawRR3sLCnbbQL6Avh+bqXckke96mMQXx1TgxhYlK/TTo9doI888XI6yojgt4xmcxRyClMRfluEL7v9N+tq6CD/Vhq/6j2auOoD8CFNWv0hdtgPGFP3Pupggd0GTP37kpf2VWxNLIA4jMlLGyOfK+0Sl5G8+PJYD8SYRfj3D7kQOKUGYjwS/7Y5QAXIof0GkAQuY/IXahHbsE9nFL45/gVCxwl/SPM36k6mnwWP0kmNL5Db+AqNaHoVGNsa7N/I+deK+FkxJb62rzEcS3xaGweP9WSM+efBY/SN5Sebs37JjzY1mxFuABLAaQVOqSLi71TCb6/xh93tE1+vO5EOqb+NjlrZRMdlN9CQ7CYamn2C4bxVRn4l8lxvt0u95afgeh1Xxzd9lR8oFMvyPx5jPirbhDncTt/AXPjviYBTCsxOT4pmEXw44txX/VLs2S7Crwh/WHKH9Dn0o4Y6+mWDR79tWEG/XdkAYBtgkf8dQD6P5HVZ/NhKHMtP6n+n+2p0/Ja4piyY8m8Qk8f+oxV1tEP6bN71kyXa6bVQmSe28JoyxjG06CvC30LhD04vvmG/4Go6LLiTfgjh/GTFg+Ah+mnDQ2zz+RUPMwXz2toglrQB7atiGZSftG3G92fmczB2zOEO2hdz2TqduhA4HQ3Oqje0r+iFWDs+3FaEHw/mxbevPzW3Z/0ldED9DXRIcBsdCvEcHtxluFPgMhaHolDdHWyFQ9lq6qW+KIcqq7DGdAePnedAPJftM6fm4kEqBpyOwlxZ6uMNJydSQgg/LqldX5RJimb8EQi/f2bmDdtkUrRL5lzaK3M57Vt/De1ffx24nq3AZbEZY22M335A9wN2PfLKP5DYYhkdR9cfEOi419DemAPPZZvMUhrozUoBp6PQX568gCqt8OUdgr5hMuXaNjx7xPjdgh1T8QTabyi6ENQLN308NPWaRLu8wOobjI/38adRtb+AtvdPg2DOo90yF9EemUtssINeapXz+d3tslggvqavapf+vvhIncStNz6qTfmr2Ox/Ec8BczmVqjMLqI+fxK6fjAEncpD0bl/Co0IOhHqHYITa6q8AC16LvRh6AeiFGgYWf7sIv0dmjNvLn0wD/Nm0lbeEtoNgdvTPpJ38s2HPhj0nbzN5izJga/JiGfFnbD/0t30UGWD6APGTGBlTx7FNm4knPtIfY+c5bO0voYGYU29/EnX3xiaBEzW8gxW+cizJjt9sP2SHICiysGKmnUIi4ykb4XfzRwc9/QnUF7v+QG8uxb1FtI23zPB72hbA2qBuGbDKPvAE6SegHfFM2Y5r+xTyZ7SfjIHz4sNwn629FOawmAZhLn39JPXMTKBu3ugAOFHDRwb1Je1ZSuEXuAK9EBwJEsbeGOYFmSV6/U4iZcVlkpsR9RPAMZRW+FXeyFw3fwz1ws7Y35sO8c+GaObTYG8BVYO4t5CqwWCG65QdsuFauufdJ2jms/dJvaD6W30Vpl61DUXsMU/dSgdnzyncV+JKDDCfBmAO/TCXXt4k4rnF/JE54ESN+qOzXOlvRYQnipy142rcTE4feUy5Vvm09ovm6iMR15X84TaWdves8kdQzBtFPbxx1NubTH3T07AAZoCZ1D89iwYAWGGAJ5YOyJ5Gdjr31TTquc9s6cvoPKPzEKvUcT757F0S9+2/f0Y7Bou53iD+8lkCxt7XS/JceE4Q/Sj6fI6PunHgRIkWW5kIv7mAiDUxLdAiD5GpkL9miRBHqQ4SvucmuvouC4OPAxDKeOrpTaRe6SnUx5sKplGfNAMhsVVMffY20ulHq8+2fKZSb2D1MeV8HRaZ5G27b3YZvfW3T8lO7pPXcrvpl8TYAMez+3r4PG8K7/Q8F54T7/aYn0s8V+BEif6Cy0H4Ia4XU+qB9ELgFCL0NagaF/cv7Y7vu0d29Vwyuz4LhR8EIf4J1CM9kXoq8nWTqBdgu039TPrDv/9Kdnrr759SYvXpdh/pB6S+l7GavbOLOQbptBfq7TGxuHVMBoLHHMZhLmMwJxb9COBSl4zrAicq+MssN+GjfEMIce4Zom9YXP1rUlrhQwxd/Rpq2fWrvPwCiKXHULf0WOoO8nacDdeBvD3xycupUDrrtQeND4MYYgvHZT+OpRcSpzNffcD203mOJfDiZfDsAlzi+VUBXuTAiZJyE37Iu/mY6lsX8m2ya0iYsjrutHrO79ijThULn+GdnxHxM6M5D2DTjMnboP2M15ZTofTm3z6hic9eT7tn57IYpX+VFbs6mELzX7yDsp+9VDDG7e81ya8RY8Zj4gGJy4wUeCHznMz8OuSoo87JzaUWftgjSZhrTZA0PlSEgEXOlJfwAzde5RtxeDWEPFuA3V8YqRhRkNNfq6NiCTs5xP0iPfTRJrrt3Sbi/Jt//7hon9vea6QqW8wyHoha8iAtdcAV0Xf1rR0fD/LAiRC51dHCi4gIhNO68M3unQMUntILX4Awcix4WIPJe8CIx4hbhGUjfmD8c9eKmMMmvUjmvXS7FrEZg2uj6mQOIngztxxwoobvydUXfGRnEr7+/wXqavMJELTAdWUtfIgjEJEAK2+EJCIz+RoLKQu7Ns6kW9/LUltT9rMXEGMWx7YEb/JGyHlqTFuNQYSvRc82AE7EhLi6i4YohR9HCvsfakzbjWUpfAgqKYLy1ALQQke5i/1MIHmD+Lu8APALcA0LuXWxf/oCjkq1NGjFBOsXR4SsMO22sBnlV2X1jfRGR1HgPjzeGXZ8/afW/DIrxLiOLDvh45wfM0eBlp0UnEwoh6ZLC54gi+KQNYvplxvOpGFPXsQLAvkziBfHQIi9i72w7AXEMeTWqegiQD8eM7AXrmnnZ5n/c3MGtg3CQBRlgpIRGCEjdIRsEI+QDcoGzQbpBkxgMUJGyAis0HP0I31Zv4hDyLip9ASEmjjK43LgM0ZTAjFVcHyHiO8/oSsXH1G/V1EUr3Hk1dE2QkDVhtvqbV7K4yjpkfJAdp3iPInhZjSl0KOgmxar4a9cxF8/RsG/FhWKz1GfpcJ6HtWFaBDXaBMkckti0/9AaN6fHWdWerUtiOepWLQnkugirz1vIf2r+CytFxS/Wys+9bky8YFFq4uOqrn8tA6Jcwkp5QDiRBFLakvk1xZaeoldvxjNHnBB1wt+KJQTcRsR8hcQX+yb/NHeK/766yN3A5NoEAIJwYLaL9IkITG9hlQFLBBZv6feF8NgNHtBk8PVoE7nnOn0PXdbsID4OLY7ffty3s78yQJFvyZIuBuklMdkui+XjglY6kjOfER9UuE4JLSRt6V9M327p89iNHuiSn7FqOZRyU7P15zm5Skmflj6C8aPSnSKzykilz4fjQ7tLttGfMDy10+10jM0sDXLg3A8RrCA+CLqizm7t4Sq7XeULBzU5/cWz/GGG4uo1/8nfrjWJj3JH7zTAIVAPZdBlBcf6Zuvz8f5IjVZJToVF59J1ZttPD+qF976SEVoVYMvfdxU+ALiM6k/CyNz56rOBGg3bj/18A1OAOT693Q3SkT56oHIJ6OHJIMxYv1KuW1TJeg/+jqAG/p92HDM4hMnyomOW0B8IlU4JtF2iupTG8PDZB+esv8R4X/bs2MbAEIgBoL9V0VrhJeDTIAnmJTIWr3+IPbwzXjT/9Yh9vDhZ8l6cUWF2MMqj+KrPIqv8gUUX+VR/N8rj+LPMUvl6Sn+XHJVnqbig+GD4YPhg+GD4YPhg+GD4YPhg+GD4YPhwwYQIK4RZIQgEgAAAABJRU5ErkJggg==","chat-dark":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAL4AAABQCAYAAACnOs9vAAAMUElEQVR4AezBgQAAAACAoP2pF6kCAAAAAAAAAAAAAACA2TcL4DaSLAzPMSZWmBMtMzPrmO+WAwueMCcKc6IsMzNpD0JHdpZXM/LEkR3GZWYmHfPdu/+VXrq6Xk3kndiKlJS66qv3uvv1U3f5757WKCl/qRt0uFM3MOnU9b/eqe+fLin4jMJnDUgAp0qVYpQiaZxFCPKAysSrIM1zAU6VKiUU/ukxWD55qcKoboAqJRN+okwnfIQnwLmnA6dKFab1CZafu6CCBa/AXDHnKlUqTPSVL/4qVeGfvsuJXtgV3/wQURwcDhJiY8DZMars0CB5c/MqIE38kRQd56epf24tJde+RzPX/5lSG/5LqY3/pQUbmP+INW2mH30FX+KkH1YwfbCCbhu5+hWqbX6S50DdH5q+PfHn+cs4cCoVEfj1YDNtv7wK6oAb4e/nghQJVeFHQL+9+fLywXS0dy8NbX6RZq//F81a/0+GfQH+um1IneO2WbQz0mZ8sYDbAKzpZ8xYtuKruDGr36JDHr859G0PcCoNEXxA0curYAFwiqNzV4Uf5bQngfZ89DIa2vQKTV7zJ5qy9s8CWMMWbbBTTV0QX8BYgNiCBWILPtrVGEH6VU6N5Bja/Aod8Nj1+soTr7CrTECtL6+Cw6vCL84On/ZfrK+lE/xf0ahV79CYVe+B92ns6vdxwr7HSNu7NFbqdh+Q9nfFt/pXsZVcDPIA8aVPkM81/SavIL6J5bkejzkb4f++/w3AKTdEdDrIU0iR9jRIAldg/4YWNkpyNxX+9SAw7Dzh93/1C/UX0veCR+mCpmfJbXqRBje/BMS2BMc3sf9ykTgrp8ovVsYD5JKYFufBc70Qc/5+8Bh9YfmFctcv+9WmlsJLABLAaYE4SEUQ/64n/BLMP+ppn/h8/fl0UsMiOmNlM52T20D9c5toQG4zw75Vh79yk7Tb/dJuxym4XefV+WWsigNhuaz4czHnM3LNWMNi+gLWwv+eCDjlQE56XV41go9GnMeqJ8XhVeG3ifAHJvfLXE3faqynHzZ69NPGFfTTlY0AthEW/s8A/ALG13WJEyt57DjT/jM1tggyF8krdYPUf4KcPPdvrain/TJX8amfLMdJr4UqZXMrX1PGJIeIvk2EUxV+38y89DHBXXRKsJS+CeF8Z8WD4CH6buNDbAv+ioeZUF9bG84lfUJorNQFFSd92439nnwO5o41LKGjsZY9M6kbgLOzIaJ0G4leE2vDL7dV4ceDmfF9Gy7JH95wMx3XkKaTgkV0MsRzarBMWGrgOjaHIqxtiV1HPlhNg2pX6LFiNdaclvDceQ3Ea9k3e0k+HqRiwNlZyFVGX2/iFSacuND6zahzgl1G+D2zU9J7ZVN0UPYaOiJ7Gx3dcDcd23AvuE+sgLqxWbGCHXsM0OOAtEuMjg+s3GIZnUe3HxfovHfTkVgDr2Wv7ALq7U1NAWcnEfbHcyvkxExIf17FcL1O+qM+fRaonPoplwbxCD+46ethKoREmwi/ezAq3s2fSP382bSvfykEcy0dkr2RDsvebIMT9BarXvAPtevGAhMrY1W/Ge9zm84heRskRvWpeJWb42/kNWAtl1C/7Gzq5idx6idjwCk1RBTXp30Zrwp5EPU3hPSnfAoskPwUIW88dL7RS6pNhN8pO9zt4o+jXv402sObT/tAMPv7V9AB/lWwV8FeXbDZgkUdwIovVjDxjB2H8VaMJgtkjPkM8aVf2pBb+iSfxNjjr+A10J7+fOqNNXX1x1JHb0QSOKVGTjC7JMsofLliwUYrQbFTPqpY9XwqRvgd/GFBZ380dcep39ubQXFvLu3lLRQuor0BW0HaFgKr7gPPIDGC9COf1O28dkxYPKPjrDn4YqWPx+zppbCGedQHa+nuJ6lzdjR18IYFwCk1cmWwy+FlFr5+BXoDOB0kxN7fyh/ISNpSVl4muZ3YzRUj/BpvSL6DP5y64GTs6U2C+KdBNLOorzeb+oG4N4f6gb4Mtynbf8M99Ju3N9OUp35n2gU93h6rkHbVNwC5h2/9FZ2Yuzp8rJVX+sEs6oU19MBaunhjidcW84fkgVNq5A+rrxplEb4WXJG7dlz6Sc09FnLa16mYlp5orsTZxS37l9tYxj28xh9MMW8odfJGUldvHHXPTMQGmAymUM/MVOoF2AoQlbF0XO5Ssss1L2W4HWOmmbGM9hntQ6ymjf3kU8tM3jf//gntH8zjdsHEm88yYO7dvSSvhdcE0Q8lXmPsUTcOnFKixVYhwn9ViTiMmBZokS+RqYhPs4R+QpRf+J6baO+7LAy+DkAoo6izN4a6ZMZTN28CmEjdMgyExFYx4alFpMu3Vl9lxUygrsAaI/VCW3cgvm3p6NxCeuNvH5Nd3C33SD+PS2JugPPZYz18njeeT3peC6+JT3uszyVeK3BKif4DV4LwI7xeTKlxNxTfKK2aV6y8wvfd09t7Lsmpz0LhL4IQ/2jqlBlDnRWFtrHUBbDdq2EK/eHffyW7vPH3jymx+jJ7jBkHTHsXsZojc/M4B+lyBNrtObG4dU4GgscaRmItw7GmIbw24FK7rOsCp0SIGCpO+OkIYw+PMDYqrn6alFf4EEN7v5bk1Kcar7ABYpnh1CEzgjqCgh1pw22gYM/fchuFlStffpBjGMkhNiyvxHEu3ki6XPHSA3ac9mU+AjYvg+8uwCVeXw3gTQ6cUlKBwk9EGKs3bn3EX5NdISH1Ytcdt+xXnRoWPsMnP2PEzwxjH8BmGPFt0H/5y8sprLz+t49ozFP30aG5GSxGM77Gyt0vGE+znltCuU+ep7Cy+J1m8zRiZD6SD5i8zBADb2Rek6xvZ1118mV8hx/hShFOlNeaRd7c6ByuUEHCD9x4jS/i8GqJfViA098wRCHtisterqdiBSc5xP0cPfTBJlr0djP79PrfP6RiZdE7TVRji9nMh0UtPpMxbSJ2tnzaWyc+vsgDp5SEvB2JlVn4TgmEnwB5il4qRPgChJFnwcMK4ntAxANR2cJSSBwY9fQ9IuboRW+Smc8v1iKWObg2qs1agwhe1pYHTqmRL4R2OX03E34thZe8bPrAIl/Rwoc4AiMSYPkiJCMy8WstVB0c3DSFfvVOjna05D55Fjmmcm5L8OIXhCzUSl+tYISvRc82AE6pCXt1txsJPx71P9RI3/0VKXwIKmkE5ekNoISNejv7O4HxBRPv8gbAE+BuFnLLYv/4WVyV6qjPitHWE8cIWSH9trAZFVdjjS3pGx1FyEkX302En1b9dRHynl5xwsc9PyZXAZKTFFxIqEem3TY8AbQXTlozj3644QoauOVG3hDwLyfeHL0h9nb2xhIr42Sj8byKbgKM4zkDvXFhscY4+D83Z2CjIAyFYTbgRugIjnITaEdgA9ng3IARGMAQRnAERmCFK+a/cL58XqppSjmSL6AVKPrxeJaWKgfQHj7+A/HxhN61+Ir6LUVRvWciL0TbQQLSOld+nz8H6CpE+w9Idk5x7gy+C1S5eHIXtEnd7z2j+CnuUXQliQ9R30ilZRPVQTSJq3xbrx9TjutK/TM35Q/b+VN6eE0MpzlHtLdIdDudEkk/CZdRfMdl8XUuT3wRolWDUVVzSi8kMUh41LKgE+Xp3KZZ9r8FSs9cfROotkA5sJ3O70tvmxElfwbxoWx+Ndq/Kb5LLz638PQgEAjmqRzSJJL4aNKlo4gQmffJZYPvA9VWrIPDsSXEvXhH9StAk88o/vhG+naOqreAFqA2i/hLyhNkukVKZ/CacyR/KBv4pKrtVWbBrmvKiOUYlmMJVFtCXX7hruYBZV+frznHyJNBfB9/BeNHJUaI38CVpdF35LRek1x8lr98ipGegRtbOE0r8Y8RzCI+bB/G7HbiBuU+UvyPiOPvEonPhIh62Z/4/lKK9CC/f3UYIAjUSo5qE/EhfYuo8yGqk5rQ5+e84kPvzXo4TcULH+rIndDKQz/6mEb4DOIzbWRkdhG9Mwmn/aceerj/E0C5/m1pjeIoXzYS+VM/ZKd0YdTy5VduWxWJ6q+69qILNAk75zmdNF770nZziG+GKi6ibRTV53rwU5C9v8v+JMJ/t2fHNgCEQAwE+6+K1ggvB5kATzApkbV6/UHs4Zvxpv+tQ+zhw8+S9eKKCrGHVR7FV3kUX+ULKL7Ko/i/Vx7Fn2OWytNT/LnkqjxNxQfDB8MHwwfDB8MHwwfDB8MHwwfDB8MHw4cNcwqNHI2DZIYAAAAASUVORK5CYII=","calendar":"data:image/png;base64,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","keep":"data:image/png;base64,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","tasks":"data:image/png;base64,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","contacts":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAADHElEQVR4AeyYPWhTURSAv3NfGomICaKigxpEByefv9jJdB/afdIdtI7Voe2gBZd2X8TZwXYf7CgiNQV3OjuldUiTJvfYCymXlGt8yS19EfLB4b2Qd+B8917uH3FMmCCcMA9XtGaVWYUakAIAdRHqBj5+X5DNsRSorWplr8kHhTkGILB+vsTzzVfSGBsBV/xuky9ASjZ2zggzXxdkh0gM8TBk8QDVlvIZIHeB+291CUgZntTl5i6gwsv43JwEHr3XFKgwOhU3a+Um0O1QIxKrpLkJoFSIRankJyA0iEVo5CaQFNgkEiPUc13I7r3TBlBmNHZ/vJYchxAgylp8bl494HuhDtxlOLYPWz8di61EuUQN2B6m+F4OYyHgdpauIISNDH2+4b51OeN7HoA5VWr4YbUtwqaB9ZM9D0yYMEEYgYcv9mZV5JkoVYWUHtcvFSmfKzBVEM4eRkuh1YV9C02FZgdaFtoKbQtWQQ0NLHVjWJ9SNgYcM+MFHszvzWFZBanioXq5yIOrRaYSaHddkdBS+gT2u9B0YV04AThQUBd4RFjaWpDlWIFAq/9eVFjiGI9vlrh/MaHVa9WWj/7fvngn5GToKHQsWADtq6ZeLjGTZa0wGYtfChU/favEk8sJAoiCEA4AEUiARKDQCwGMCbZi2rsoIFrADRuFRY5x+0qR6UsJfeiAbhYQAwYwPREjgPr/0cChP1bAjXkCzFwrDjcgFRQQ8T1jfN3BfBUWn6xodWQB1/og1VDrl6cYGtFjY13AHAkJQdrK3MgC2HDy7QsFgmj2acNk/F6JEBCkSoDzRRl9TlN86+NRSxi4O7KAwlMCXD8rRKGgXhiRge6VrALx6AiLj/wzb/f0BOTkZYF6rEA8ESIC6zkOoXiKcpoCwokiyrLbnf6vPbC99UYitxKiuwTYt6BkjICf4l+QuGsXM7h+WSPAt19dOpa+6LqnuqcLsEehPtQ9vVh4TVCW3YVX1msXybSVFp1HpYyHezdK3LmQkAgcKLQVDvxBhbY/eXHwt3d1QbNr+WmFT+cK/NmaQ6WM9xlGDhgFo2AUAAB9ImVSoHJjNwAAAABJRU5ErkJggg=="};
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

  let forumHost = null, forumRoot = null, shadowStyle = null, shadowObserver = null;
  const profileCards = new Map();
  const scrollHiddenCards = new Set();
  let profileFrame = 0, profileUpdateFrame = 0, profileDirty = false;
  let scrollActive = false, scrollSettleTimer = 0, deferredSync = false;
  // MUI inserts ripple nodes on interaction. They never change forum structure.
  const ownedUi = '#gcv-shell, #gcv-restore, #gcv-status, [data-gcv-styles], .MuiTouchRipple-root, ' +
    '[data-gcv-message-tools], [data-gcv-message-reply], [data-gcv-list-tools], ' +
    '[data-gcv-list-preview], [data-gcv-row-highlight], [data-gcv-profile-details]';
  const tooltipUi = '.MuiTooltip-popper, [role="tooltip"]';

  // Ignore our own decorations and handle tooltips independently. Hovering
  // successive avatars during a scroll must not reprocess the whole thread.
  function onForumMutations(records) {
    let needsLayout = false, needsProfiles = false;
    for (const record of records) {
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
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
      const tooltips = external.map(node => node.nodeType === 1 &&
        (node.matches(tooltipUi) ? node : node.children.length === 1 && node.firstElementChild.matches(tooltipUi) ? node.firstElementChild : null));
      if (tooltips.every(Boolean)) {
        if (scrollActive) for (const card of tooltips) {
          if (card.querySelector('.UserAvatarWithOnlineIndicator-root')) hideProfileDuringScroll(card);
        }
        if (profileCards.size || tooltips.some(node => node.querySelector('.UserAvatarWithOnlineIndicator-root'))) needsProfiles = true;
      } else needsLayout = true;
    }
    if (needsProfiles) queueProfileUpdate();
    if (needsLayout) schedule();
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

  function onScroll() {
    if (!root.hasAttribute('data-gcv-active')) return;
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
      for (const name of names) if (node.hasAttribute(name)) stale.get(name).add(node);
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

  function attachForumRoot() {
    const host = document.querySelector('forum-page');
    const next = host?.shadowRoot || null;
    if (next === forumRoot && host === forumHost) {
      if (next && shadowStyle && shadowStyle.parentNode !== next) next.append(shadowStyle);
      return;
    }
    shadowObserver?.disconnect();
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
    forumHost = host;
    forumRoot = next;
    shadowStyle = null;
    if (forumRoot) {
      // The forum is a custom element. Document styles cannot cross its shadow root.
      shadowStyle = element('style');
      shadowStyle.setAttribute('data-gcv-styles', '');
      shadowStyle.textContent = shadowCss;
      forumRoot.append(shadowStyle);
      shadowObserver = new MutationObserver(onForumMutations);
      shadowObserver.observe(forumRoot, { childList: true, subtree: true });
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
      if (link.closest('#gcv-shell')) return false;
      if (link.getAttribute('href') === href) return true;
      try {
        const url = new URL(link.href, location.href);
        return url.origin === location.origin && url.pathname + url.search === href;
      } catch (_) { return false; }
    });
  }

  function navigate(href) {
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
      current.searchParams.get('filter') === target.searchParams.get('filter');
  }

  let shell, rail, menuButton, themeMenu, themeButton, scrim, nativeNav, nativeLayout, nativeShell, nativeHeader, appRoot;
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
  let layoutStatus = '';
  let pendingComposerTool = '';

  // The forum custom element receives the same session token used by the
  // forum's GraphQL client. Keep it in memory and send it only to that client’s
  // fixed endpoint. Never persist it or include it in diagnostics.
  function syncCurrentAccount() {
    const token = location.origin === 'https://app.guardyoureyes.com'
      ? forumHost?.getAttribute('token') || null : null;
    if (token === currentAccountToken) return;
    currentAccountToken = token;
    currentAccount = null;
    const request = ++accountRequest;
    clearTimeout(accountRetryTimer);
    accountRetryDelay = 30000;
    if (token) loadCurrentAccount(token, request);
  }

  async function loadCurrentAccount(token, request) {
    try {
      const response = await fetch('https://app.forum.app.guardyoureyes.com/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token },
        body: JSON.stringify({ query: 'query ForumChatViewCurrentUser { currentUser { id username } }' }),
        credentials: 'omit', redirect: 'error'
      });
      if (!response.ok) throw new Error('Account lookup failed');
      const result = await response.json();
      if (result.errors?.length) throw new Error('Account lookup failed');
      if (request !== accountRequest || forumHost?.getAttribute('token') !== token) return;
      const user = result.data?.currentUser;
      currentAccount = user && typeof user.username === 'string' && user.username.trim()
        ? { id: user.id == null ? '' : String(user.id), username: user.username.trim() } : null;
      schedule();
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
      GM_setValue('settings', { enabled: settings.enabled, theme: settings.theme });
      return;
    }
    const storage = api?.storage?.local;
    if (!storage) return;
    try {
      const result = storage.set({ enabled: settings.enabled, theme: settings.theme });
      if (result?.catch) result.catch(() => {});
    } catch (_) { /* The theme still works for this page. */ }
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
    shell.dataset.gcvVersion = '0.14.4';
    const header = element('header', 'gcv-top');
    menuButton = button('Toggle navigation', 'menu', toggleRail);
    menuButton.setAttribute('aria-controls', 'gcv-rail');
    menuButton.setAttribute('aria-expanded', matchMedia('(max-width: 780px)').matches ? 'false' : 'true');
    const brand = element('a', 'gcv-brand');
    brand.href = '/forum/threads';
    brand.title = 'Guard Their Eyes 0.14.4';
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
    themeButton = button('Appearance', 'settings', () => toggleHeaderMenu(themeMenu, themeButton));
    themeButton.setAttribute('aria-haspopup', 'menu');
    themeButton.setAttribute('aria-expanded', 'false');
    themeMenu = element('div', 'gcv-theme-menu');
    themeMenu.setAttribute('role', 'menu');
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
    const original = button('Show original forum', 'original', () => {
      settings.enabled = false;
      saveSettings();
      sync();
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
      element('p', '', 'Search chat finds forum threads and posts. Use Thread on a list to show sorting and filters. Appearance changes colors or restores the original forum.'));
    toolsButton = button('Forum shortcuts', 'apps', () => toggleHeaderMenu(toolsMenu, toolsButton));
    toolsButton.setAttribute('aria-expanded', 'false');
    toolsMenu = element('div', 'gcv-header-popover gcv-tools-popover');
    toolsMenu.setAttribute('role', 'navigation');
    toolsMenu.setAttribute('aria-label', 'Forum shortcuts');
    toolsMenu.hidden = true;
    actions.append(themeChip, helpButton, themeButton, toolsButton, profile, themeMenu, helpMenu, toolsMenu);
    header.append(menuButton, brand, search, actions);
    rail = element('aside', 'gcv-rail');
    rail.id = 'gcv-rail';
    rail.setAttribute('aria-label', 'Chat navigation');
    toolRail = element('aside', 'gcv-tool-rail');
    toolRail.setAttribute('aria-label', 'Forum shortcuts');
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

  function shortcutLink(href, label, glyph, color, compact) {
    const link = element('a', compact ? 'gcv-tool-link' : 'gcv-tools-item');
    link.href = href;
    link.title = label;
    link.setAttribute('aria-label', label);
    link.dataset.color = color;
    if (isCurrentRoute(href)) link.setAttribute('aria-current', 'page');
    link.append(toolIcon(glyph, color));
    if (!compact) link.append(element('span', '', label));
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      closeHeaderMenus();
      navigate(href);
    });
    return link;
  }

  // These are the same product images used in Chat's side panel. The
  // destinations remain the forum links identified by each accessible label.
  function toolIcon(glyph, color) {
    const name = { blue: 'calendar', amber: 'keep', green: 'tasks', violet: 'contacts' }[color];
    const image = element('img', 'gcv-workspace-icon');
    image.src = artwork[name];
    image.alt = '';
    image.width = 24;
    image.height = 24;
    return image;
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
      ['/forum/threads?filter=mine', 'My threads', 'chat']
    ].filter(entry => !nav || has(entry[0]));
    const posts = [
      ['/forum/posts', 'Recent posts', 'chat'],
      ['/forum/posts?filter=mine', 'My posts', 'chat']
    ].filter(entry => !nav || has(entry[0]));
    const spaces = links.filter(item => item.href.startsWith('/forum/categories/'))
      .map(item => [item.href, item.label, 'space', true]);
    if (has('/forum/categories')) spaces.push(['/forum/categories', 'Browse spaces', 'space']);
    for (const [name, entries] of [['Shortcuts', shortcuts], ['Messages', posts], ['Spaces', spaces]]) {
      if (!entries.length) continue;
      const section = group(name, entries);
      if (openGroups.has(name)) section.open = openGroups.get(name);
      content.append(section);
    }
    rail.replaceChildren(content);
    const shortcutsForTools = [
      ['/forum/posts', 'Recent posts', 'original', 'blue'],
      ['/forum/posts?filter=mine', 'My posts', 'original', 'amber'],
      ['/forum/threads?filter=mine', 'My threads', 'chat', 'green'],
      ['/forum/categories', 'Browse spaces', 'space', 'violet']
    ].filter(entry => !nav || has(entry[0]));
    toolRail.replaceChildren(...shortcutsForTools.map(entry => shortcutLink(...entry, true)));
    const collapsed = toolRail.hasAttribute('data-collapsed');
    const toolToggle = button(collapsed ? 'Show shortcuts' : 'Hide shortcuts', 'chevronRight', () => {
      const hidden = toolRail.toggleAttribute('data-collapsed');
      toolToggle.title = hidden ? 'Show shortcuts' : 'Hide shortcuts';
      toolToggle.setAttribute('aria-label', toolToggle.title);
      toolToggle.setAttribute('aria-expanded', String(!hidden));
    }, 'gcv-tool-home');
    toolToggle.setAttribute('aria-expanded', String(!collapsed));
    toolRail.append(toolToggle);
    toolsMenu.replaceChildren(...shortcutsForTools.map(entry => shortcutLink(...entry, false)));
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
      const filter = new URLSearchParams(location.search).get('filter');
      const homeGroups = view === 'threads' && !filter ? listGroupPlan(content) : null;
      const listLabel = filter === 'mine' ? 'My threads' : filter === 'unread' ? 'Unread threads'
        : view === 'threads' ? homeGroups?.[0] || 'Recent threads' : filterTitle?.textContent.trim() || content.querySelector('h1, h2, h3')?.textContent.trim() || 'Threads';
      if (listTitle.textContent !== listLabel) listTitle.textContent = listLabel;
      unreadSwitch.hidden = view !== 'threads' || !findLink('/forum/threads?filter=unread', nativeNav);
      unreadSwitch.setAttribute('aria-checked', String(filter === 'unread'));
      listFilters.hidden = !content.querySelector('[data-gcv-filterbar]');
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
        const selected = label === 'Unlike' || target.getAttribute('aria-pressed') === 'true' ||
          target.getAttribute('aria-checked') === 'true';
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
      for (const node of posts) {
        markAttribute(node, 'data-gcv-message', '');
        const children = [...node.children];
        if (node.matches('.PostRow-root') && children.length >= 3) {
          markAttribute(node, 'data-gcv-structured', '');
          markAttribute(children[0], 'data-gcv-avatar', '');
          markAttribute(children[1], 'data-gcv-author', '');
          markAttribute(children[2], 'data-gcv-bubble-wrap', '');
          children.slice(3).filter(n => !n.hasAttribute('data-gcv-message-reply')).forEach(n => {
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
        previousMessage = { name: authorName, moment, node };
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
      }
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
      for (const row of forumQueryAll('[role="row"][id^="row-"]')) {
        const cell = row.querySelector('[id^="cell-Threads-"]');
        if (!cell) continue;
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
    for (const node of forumQueryAll('[data-gcv-list-preview], [data-gcv-row-highlight], [data-gcv-message-tools], [data-gcv-message-reply]')) node.remove();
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

  function showRestore() {
    let restore = document.getElementById('gcv-restore');
    if (restore) return;
    restore = button('Enable Chat view', null, () => {
      settings.enabled = true;
      saveSettings();
      restore.remove();
      sync();
    }, 'gcv-restore');
    restore.id = 'gcv-restore';
    restore.textContent = 'Chat view';
    document.body.append(restore);
  }

  function showUnavailable() {
    if (document.getElementById('gcv-status')) return;
    const status = element('details');
    status.id = 'gcv-status';
    status.append(element('summary', '', 'Chat view 0.14.4 could not start'));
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
      if (shell || root.hasAttribute('data-gcv-active')) deactivate();
      document.getElementById('gcv-restore')?.remove();
      document.getElementById('gcv-status')?.remove();
      return;
    }
    if (!settings.enabled) {
      if (shell) deactivate();
      document.getElementById('gcv-status')?.remove();
      showRestore();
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

  function sync() {
    try {
      syncLayout();
    } catch (error) {
      layoutStatus = 'The userscript encountered an error (' + (error?.name || 'Error') + ').';
      if (shell || root.hasAttribute('data-gcv-active')) deactivate();
      if (isForum() && settings.enabled && document.body) showUnavailable();
    }
  }

  function schedule() {
    if (scrollActive) { deferredSync = true; return; }
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      if (scrollActive) { deferredSync = true; return; }
      sync();
    }, 100);
  }

  document.addEventListener('keydown', event => {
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
  if (isUserscript) {
    let values = {};
    try { values = GM_getValue('settings', {}); } catch (_) { /* Use defaults. */ }
    if (typeof values?.enabled === 'boolean') settings.enabled = values.enabled;
    if (['light', 'dark', 'system'].includes(values?.theme)) settings.theme = values.theme;
    sync();
  } else if (storage) {
    try {
      const receive = values => {
        if (typeof values?.enabled === 'boolean') settings.enabled = values.enabled;
        if (['light', 'dark', 'system'].includes(values?.theme)) settings.theme = values.theme;
        sync();
      };
      if (globalThis.browser?.storage?.local) storage.get(['enabled', 'theme']).then(receive, () => sync());
      else storage.get(['enabled', 'theme'], receive);
    } catch (_) { sync(); }
  } else sync();
})();
