const DEFAULT_WIDTH = 76;
const supported = /^(chatgpt\.com|chat\.openai\.com|gemini\.google\.com)$/;
const translations = {
  zh: {
    title: '页面宽度', detecting: '正在检测当前页面…', enable: '启用宽屏布局',
    contentWidth: '内容占浏览器宽度', narrow: '窄', full: '全宽', comfortable: '舒适',
    wide: '宽屏', ultrawide: '超宽', reset: '恢复网站默认布局',
    unsupported: '请先打开 ChatGPT 或 Gemini 页面，然后再点击此扩展。',
    footer: '设置会按网站分别保存在本机', retry: '请刷新页面后重试', unsupportedTitle: '不支持当前页面'
  },
  en: {
    title: 'Page width', detecting: 'Detecting the current page…', enable: 'Enable wide layout',
    contentWidth: 'Content width', narrow: 'Narrow', full: 'Full', comfortable: 'Comfort',
    wide: 'Wide', ultrawide: 'Ultra wide', reset: 'Restore website default',
    unsupported: 'Open ChatGPT or Gemini, then click this extension.',
    footer: 'Settings are stored locally for each website', retry: 'Refresh the page and try again', unsupportedTitle: 'Unsupported page'
  }
};

const siteLabel = document.getElementById('site');
const controls = document.getElementById('controls');
const unsupported = document.getElementById('unsupported');
const enabled = document.getElementById('enabled');
const width = document.getElementById('width');
const value = document.getElementById('value');
const widthControls = document.getElementById('width-controls');
const language = document.getElementById('language');
const reset = document.getElementById('reset');

let tabId;
let site;
let saveTimer;
let currentLanguage = 'zh';

function t(key) { return translations[currentLanguage][key]; }

function applyLanguage(code) {
  currentLanguage = code === 'en' ? 'en' : 'zh';
  language.value = currentLanguage;
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });
  if (site) siteLabel.textContent = site === 'gemini' ? 'Gemini' : 'ChatGPT';
}

function displayWidth(number) {
  width.value = String(number);
  value.textContent = `${number}%`;
}

async function deliver(message) {
  try {
    await chrome.tabs.sendMessage(tabId, message);
  } catch {
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
      await chrome.tabs.sendMessage(tabId, message);
    } catch {
      siteLabel.textContent = t('retry');
    }
  }
}

function sendSetting() {
  const number = Number(width.value);
  const isEnabled = enabled.checked;
  displayWidth(number);
  widthControls.classList.toggle('disabled', !isEnabled);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    await chrome.storage.local.set({ [`width_${site}`]: number, [`enabled_${site}`]: isEnabled });
    await deliver({ type: 'wide-chat-set', width: number, enabled: isEnabled });
  }, 40);
}

chrome.storage.local.get({ uiLanguage: 'zh' }, settings => applyLanguage(settings.uiLanguage));

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  let url;
  try { url = new URL(tab.url); } catch { /* unsupported internal page */ }
  if (!url || !supported.test(url.hostname)) {
    siteLabel.textContent = t('unsupportedTitle');
    unsupported.hidden = false;
    return;
  }

  tabId = tab.id;
  site = url.hostname.includes('gemini') ? 'gemini' : 'chatgpt';
  siteLabel.textContent = site === 'gemini' ? 'Gemini' : 'ChatGPT';
  controls.hidden = false;

  chrome.storage.local.get({ [`width_${site}`]: DEFAULT_WIDTH, [`enabled_${site}`]: true }, settings => {
    displayWidth(settings[`width_${site}`]);
    enabled.checked = settings[`enabled_${site}`];
    widthControls.classList.toggle('disabled', !enabled.checked);
  });
});

width.addEventListener('input', sendSetting);
enabled.addEventListener('change', sendSetting);
language.addEventListener('change', () => {
  applyLanguage(language.value);
  chrome.storage.local.set({ uiLanguage: currentLanguage });
});
reset.addEventListener('click', async () => {
  clearTimeout(saveTimer);
  enabled.checked = false;
  widthControls.classList.add('disabled');
  await chrome.storage.local.set({ [`enabled_${site}`]: false });
  await deliver({ type: 'wide-chat-set', enabled: false });
});
document.querySelectorAll('[data-width]').forEach(button => {
  button.addEventListener('click', () => {
    enabled.checked = true;
    displayWidth(Number(button.dataset.width));
    sendSetting();
  });
});
