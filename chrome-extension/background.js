// background.js — Service Worker for AI Voice Agent Extension

// ─── Handle messages between popup and content scripts ───────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Forward messages from content scripts to popup
  if (sender.tab) {
    // Message from content script → forward to popup
    chrome.runtime.sendMessage(message).catch(() => {
      // Popup might be closed, that's OK
    });
  }
  sendResponse({ received: true });
  return true;
});

// ─── Handle extension install / update ───────────────────────────────────────
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[AI Voice Agent] Extension installed');
    // Set default config
    chrome.storage.local.set({
      autoDetect: true,
      autoClick:  true,
      virtualMic: true,
      duration:   '60'
    });
  }
});

// ─── Keep service worker alive during long operations ────────────────────────
chrome.runtime.onConnect.addListener((port) => {
  if (port.name === 'keepAlive') {
    port.onDisconnect.addListener(() => {
      // Reconnect if needed
    });
  }
});

// ─── Handle tab updates — re-inject content script if needed ─────────────────
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
    // Check if agent was active on this tab
    chrome.storage.local.get(['agentActiveTabId'], (data) => {
      if (data.agentActiveTabId === tabId) {
        // Re-inject content script after page reload
        chrome.scripting.executeScript({
          target: { tabId },
          files: ['content.js']
        }).catch(() => {});
      }
    });
  }
});

console.log('[AI Voice Agent] Background service worker started');
