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
  const shadowCss = /* @gcv-shadow-css */ '';
  const artwork = /* @gcv-artwork */ {};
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
