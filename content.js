(() => {
  if (globalThis.__wideChatPagesLoaded) return;
  globalThis.__wideChatPagesLoaded = true;
  const STYLE_ID = 'wide-chat-pages-style';
  const DEFAULT_WIDTH = 76;
  const host = location.hostname;
  const site = host.includes('gemini.google.com') ? 'gemini' : 'chatgpt';
  const storageKey = `width_${site}`;

  const selectors = site === 'gemini'
    ? [
        'chat-window .conversation-container',
        'chat-window .input-area-container',
        'chat-window .zero-state-container',
        '.conversation-container',
        '.input-area-container',
        '.response-container',
        'message-content',
        'main .content-container'
      ]
    : [
        'main [class*="max-w-"][class*="mx-auto"]',
        'main [class*="max-w-"][class*="w-full"]',
        'main .mx-auto[class*="max-w-"]',
        'main article [class*="max-w-"]',
        'main form [class*="max-w-"]'
      ];

  function ensureStyle() {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = `
        html.wide-chat-pages-enabled ${selectors.join(',\nhtml.wide-chat-pages-enabled ')} {
          width: var(--wide-chat-pages-width) !important;
          max-width: calc(100% - 2rem) !important;
          margin-inline-start: auto !important;
          margin-inline-end: auto !important;
        }
        html.wide-chat-pages-enabled pre,
        html.wide-chat-pages-enabled pre code {
          max-width: 100% !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    }
  }

  function applyWidth(width) {
    const safe = Math.max(50, Math.min(100, Number(width) || DEFAULT_WIDTH));
    ensureStyle();
    document.documentElement.classList.add('wide-chat-pages-enabled');
    document.documentElement.style.setProperty('--wide-chat-pages-width', `${safe}vw`);
    document.documentElement.dataset.wideChatPages = String(safe);
  }

  function disable() {
    document.documentElement.classList.remove('wide-chat-pages-enabled');
    document.documentElement.style.removeProperty('--wide-chat-pages-width');
    delete document.documentElement.dataset.wideChatPages;
  }

  chrome.storage.local.get({ [storageKey]: DEFAULT_WIDTH, [`enabled_${site}`]: true }, values => {
    if (values[`enabled_${site}`]) applyWidth(values[storageKey]);
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'wide-chat-set') {
      if (message.enabled === false) disable();
      else applyWidth(message.width);
      sendResponse({ ok: true, site });
    }
    if (message?.type === 'wide-chat-get') {
      sendResponse({
        ok: true,
        site,
        width: Number(document.documentElement.dataset.wideChatPages || DEFAULT_WIDTH),
        enabled: document.documentElement.classList.contains('wide-chat-pages-enabled')
      });
    }
  });
})();
