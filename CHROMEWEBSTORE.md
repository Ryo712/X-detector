# Chrome Web Store Metadata

## Overview
**Name**: AI Ad Close Button Detector
**Summary**: Detects and highlights hidden or small ad close buttons on web pages.
**Version**: 1.0.0
**Category**: Accessibility / Productivity

## Description
Current web ecosystem suffers from "dark patterns" where ad close buttons are intentionally hidden, made extremely small, or blended with the background. This extension uses DOM analysis to detect these hidden "Close" buttons and visually highlights them with a bright neon border, making it easy for users to find and dismiss ads.

**Features:**
- Real-time detection of hidden or obfuscated close buttons.
- Highlights buttons with a clear, scaled-up neon border.
- Works across iframes and shadow DOM.
- No data is sent to external servers; 100% local processing.

## Privacy & Data Use
This extension does NOT collect, store, or transmit any user data. All processing (DOM analysis) is performed locally on the user's device. No browsing history, personal data, or network requests are monitored or collected.

## Permissions Justification

The following permissions are required for the extension to function:

- **Host Permissions (`<all_urls>`)**: Required to inject the content script (DOM analysis and highlighting CSS) into any webpage the user visits, as ads can appear on any domain.

## Assets
- [ ] Icon 128x128 (Pending)
- [ ] Promotional Image 1280x800 or 640x400 (Pending)
- [ ] Screenshots (Pending)

## Version History
- **1.0.0** (YYYY-MM-DD): Initial release. DOM-based heuristic detection (MVP).
