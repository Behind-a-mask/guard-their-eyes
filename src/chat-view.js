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
  const shadowCss = /* @gcv-shadow-css */ '';
  const artwork = /* @gcv-artwork */ {};
  const gyeMenuIcons = /* @gcv-gye-menu-icons */ {};
  const trackerData = /* @gcv-tracker-data */ null;
  const createThreadTracker = /* @gcv-thread-tracker */ null;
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
  const nativeChatStyle = /* @gcv-direct-css */ '';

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
