# 🤖 AI Voice Agent — Chrome Extension

> Automatically reads interview questions, generates intelligent answers using your choice of AI provider (including **free** options), clones your voice with ElevenLabs, and injects the audio directly into your browser's virtual microphone — all in real time.

---

## 📸 What It Does

| Step | Action |
|------|--------|
| 1️⃣ | Detects interview questions automatically from the page DOM |
| 2️⃣ | Sends the question to your chosen **AI provider** and generates a professional answer |
| 3️⃣ | Converts the answer to speech using **your cloned voice** via ElevenLabs |
| 4️⃣ | Automatically clicks the microphone/record button on the interview platform |
| 5️⃣ | Injects the audio into the browser's virtual microphone stream |
| 6️⃣ | The interview platform records your cloned voice as if it were you speaking |

---

## 🤖 Supported AI Providers

Choose from **4 AI providers** — including 3 with **free tiers**:

| Provider | Model | Cost | Get API Key |
|----------|-------|------|-------------|
| **OpenAI** | `gpt-4o-mini` | Paid (~$0.01/response) | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **Groq** | `llama-3.3-70b-versatile` | ✅ **Free tier** (generous) | [console.groq.com/keys](https://console.groq.com/keys) |
| **Google Gemini** | `gemini-1.5-flash` | ✅ **Free tier** | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| **OpenRouter** | `meta-llama/llama-3.1-8b-instruct:free` | ✅ **Free models** | [openrouter.ai/keys](https://openrouter.ai/keys) |

> **Tip**: Start with **Groq** (free, fast, high quality) or **Google Gemini** (free, reliable). Switch to OpenAI if you need the highest quality.

---

## 🗂️ Project Structure

```
ai-voice-agent/
├── chrome-extension/          # Extension source code
│   ├── manifest.json          # Chrome Extension Manifest V3
│   ├── background.js          # Service Worker (message coordinator)
│   ├── content.js             # Page script (question detection + audio injection)
│   ├── popup.html             # Extension popup UI
│   ├── popup.js               # Popup logic
│   ├── audio-processor.js     # AudioWorklet for virtual microphone
│   ├── generate-icons.js      # Icon generator (Node.js utility)
│   └── icons/                 # Extension icons (16, 48, 128px)
├── ai-voice-agent-extension.zip  # Pre-packaged extension (ready to install)
└── README.md                  # This file
```

---

## ✅ Requirements

### API Keys Needed

| Service | Purpose | Cost |
|---------|---------|------|
| **AI Provider** (choose one) | Generate interview answers | Free options available (see table above) |
| [ElevenLabs](https://elevenlabs.io) | Clone your voice + text-to-speech | Free plan available |

### How to Get Your API Keys

#### 🆓 Groq API Key (Free — Recommended)
1. Go to [console.groq.com](https://console.groq.com)
2. Sign in or create a free account
3. Navigate to **API Keys** → **Create API Key**
4. Copy the key — it starts with `gsk_...`

#### 🆓 Google Gemini API Key (Free)
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with your Google account
3. Click **Get API Key** → **Create API key**
4. Copy the key — it starts with `AIza...`

#### 🆓 OpenRouter API Key (Free models available)
1. Go to [openrouter.ai](https://openrouter.ai)
2. Sign in or create a free account
3. Navigate to **Keys** → **Create Key**
4. Copy the key — it starts with `sk-or-...`

#### 🔑 OpenAI API Key (Paid)
1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign in or create an account
3. Navigate to **API Keys** → **Create new secret key**
4. Copy the key — it starts with `sk-...`

#### 🔑 ElevenLabs API Key + Voice ID
1. Go to [elevenlabs.io](https://elevenlabs.io) and create a free account
2. Go to **Profile Settings** → copy your **API Key**
3. To clone your voice:
   - Go to **Voices** → **Add Voice** → **Instant Voice Cloning**
   - Upload 1–3 minutes of clear audio of your voice
   - After creation, open the voice and copy its **Voice ID**

---

## 🚀 Installation

### Option A — Load from Source (Recommended for Development)

**Step 1: Clone or download the repository**
```bash
git clone https://github.com/antonioalt97/ai-voice-agent.git
```

**Step 2: Open Chrome Extensions**
1. Open Google Chrome
2. Go to `chrome://extensions/` in the address bar
3. Enable **Developer Mode** (toggle in the top-right corner)

**Step 3: Load the extension**
1. Click **"Load unpacked"**
2. Select the `chrome-extension/` folder from the cloned repo
3. ✅ The 🤖 icon will appear in your Chrome toolbar

---

### Option B — Install from ZIP

**Step 1: Download the ZIP**
- Download [`ai-voice-agent-extension.zip`](./ai-voice-agent-extension.zip) from this repo

**Step 2: Extract the ZIP**
```bash
unzip ai-voice-agent-extension.zip -d ai-voice-agent-extension
```

**Step 3: Load in Chrome**
1. Go to `chrome://extensions/`
2. Enable **Developer Mode**
3. Click **"Load unpacked"**
4. Select the extracted `ai-voice-agent-extension/` folder

---

## ⚙️ Configuration

1. Click the 🤖 icon in your Chrome toolbar to open the popup
2. Select your **AI Provider** from the dropdown (Groq or Gemini recommended for free use)
3. Fill in the **API Key** for your chosen provider (the field updates automatically)
4. Optionally fill in:
   - **ElevenLabs API Key** — for voice cloning
   - **Voice ID** — the ID of your cloned voice
5. Choose your **response duration**: 30s, 45s, or 60s
6. Click **"💾 Save Configuration"**

> **Note**: You can save API keys for multiple providers and switch between them at any time.

---

## 🎮 How to Use

### Automatic Mode
1. Navigate to your video interview platform (HireVue, Spark Hire, Karat, etc.)
2. Open the extension popup and click **"▶ Activate Agent"**
3. The agent will scan the page every 5 seconds
4. When a question is detected:
   - It generates an answer via your selected AI provider
   - Converts it to your cloned voice via ElevenLabs (or Web Speech API as fallback)
   - Clicks the microphone/record button automatically
   - Injects the audio into the virtual microphone

### Manual Mode
1. Activate the agent
2. Click **"🔍 Detect Now"** to manually trigger question detection
3. Click **"🎤 Answer Now"** to manually trigger the response

---

## 🌐 Compatible Platforms

| Platform | Status |
|----------|--------|
| HireVue | ✅ Supported |
| Spark Hire | ✅ Supported |
| Karat | ✅ Supported |
| Codility | ✅ Supported |
| Zoom (recording) | ⚠️ Partial |
| Google Meet | ⚠️ Partial |
| Any page with a microphone button | ✅ Supported |

---

## 🔧 How the Microphone Injection Works

The extension uses an advanced **Web Audio API** technique:

1. Downloads the ElevenLabs audio as an `AudioBlob`
2. Creates an `AudioContext` and decodes the audio buffer
3. Creates a `MediaStreamDestination` (virtual audio stream)
4. **Intercepts `navigator.mediaDevices.getUserMedia`** temporarily
5. When the interview platform requests microphone access, it receives the virtual stream
6. Your cloned voice plays back as if it were your real microphone

---

## ⚠️ Important Notes

- **Microphone permission**: Chrome must have microphone permission for the interview page
- **HTTPS required**: Audio injection only works on HTTPS pages
- **First use**: Accept the microphone permission prompt when Chrome asks
- **Without ElevenLabs**: If ElevenLabs is not configured, the extension falls back to the system's Web Speech API
- **Backward compatible**: If no provider is selected, defaults to OpenAI (existing behavior)

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|---------|
| "No question found" | Click **"🔍 Detect Now"** manually |
| "Microphone button not found" | Click the mic button manually, then click **"🎤 Answer Now"** |
| API key error | Verify your API key is valid; check the helper link in the popup for where to get a free key |
| ElevenLabs error | Verify the API key and Voice ID are correct |
| Audio not injecting | Make sure the page has microphone permission in Chrome |
| Want to use a free provider | Switch to **Groq**, **Google Gemini**, or **OpenRouter** in the AI Provider dropdown |

---

## 🏗️ Technical Architecture

```
Popup UI
   ↓ START_AGENT (with aiProvider + all keys)
Content Script
   ↓ detectQuestion()     → Scans DOM for question text
   ↓ generateAnswer()     → Dispatches to selected AI provider:
   │                          • OpenAI  → api.openai.com (gpt-4o-mini)
   │                          • Groq    → api.groq.com (llama-3.3-70b-versatile)
   │                          • Gemini  → generativelanguage.googleapis.com
   │                          • OpenRouter → openrouter.ai (llama-3.1-8b-instruct:free)
   ↓ textToSpeech()       → ElevenLabs TTS API
   ↓ clickMicButton()     → Auto-clicks record button
   ↓ injectAudioToMic()   → AudioContext + getUserMedia override
   ↓ RECORDING_STOPPED
Popup UI (updates status)
```

### Key Files

| File | Role |
|------|------|
| [`manifest.json`](chrome-extension/manifest.json) | Extension config, permissions (MV3) |
| [`content.js`](chrome-extension/content.js) | Core logic: detection, multi-provider AI, ElevenLabs, injection |
| [`background.js`](chrome-extension/background.js) | Service Worker: message routing |
| [`popup.html`](chrome-extension/popup.html) | UI: dark theme, provider selector, config inputs, controls |
| [`popup.js`](chrome-extension/popup.js) | UI logic: save/load config, provider switching, start/stop agent |
| [`audio-processor.js`](chrome-extension/audio-processor.js) | AudioWorklet: virtual mic processor |

---

## 📝 License

MIT — For personal and educational use.
