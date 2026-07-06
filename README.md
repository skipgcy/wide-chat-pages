# Wide Chat Pages

ChatGPT and Gemini both leave a lot of unused space on wide monitors. That is usually fine for prose, but it gets irritating when a long command or code block still needs a horizontal scrollbar while half the browser window is empty.

Wide Chat Pages adds a simple width control for both sites. The conversation stays centered and grows evenly toward both sides.

## Features

- Adjustable content width from 50% to 100%
- Comfort, Wide, and Ultra Wide presets
- Separate settings for ChatGPT and Gemini
- One-click restore to the website's original layout
- Chinese and English popup interface
- Works in Chrome and Edge

## Install

For now, the extension is installed as an unpacked extension.

### Chrome

1. Download and unzip the latest release.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the unzipped extension folder.

### Edge

Use the same steps at `edge://extensions`.

After installing it, pin **Wide Chat Pages** to the toolbar. Open ChatGPT or Gemini, click the icon, and move the slider. If the site was already open during installation, refresh it once.

## Privacy

The extension does not read conversation text, make network requests, or collect analytics. It changes local page CSS and stores width and language preferences in browser extension storage.

Permissions are deliberately limited to storage, script injection, the active tab, and the ChatGPT/Gemini domains.

## A note about site updates

ChatGPT and Gemini change their page structure from time to time. The extension uses a combination of stable container names and layout rules, but a major redesign may require an update. If the slider stops changing the page, please open an issue and mention which site and browser you are using.

## License

MIT
