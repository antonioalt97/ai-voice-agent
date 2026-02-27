// content.js — Content Script: Question Detection + Mic Click + Audio Injection

(function () {
  'use strict';

  let agentConfig = null;
  let agentRunning = false;
  let scanInterval = null;
  let lastQuestion = '';

  // ─── Selectors for common interview/recording platforms ──────────────────
  // These cover HireVue, Spark Hire, Karat, Codility, and generic patterns
  const QUESTION_SELECTORS = [
    // HireVue
    '[data-testid="question-text"]',
    '.question-text',
    '.interview-question',
    // Spark Hire
    '.question-content',
    '.question-prompt',
    // Generic
    '[class*="question"]',
    '[class*="prompt"]',
    '[class*="interview"]',
    'h1', 'h2', 'h3',
    '[role="heading"]',
    '.title',
    'p.question',
    // Video interview platforms
    '[data-question]',
    '.video-question',
    '.recording-prompt',
    '.prompt-text',
    '.question-display',
    // Fallback: largest visible text block
    'main p:first-of-type',
    'article p:first-of-type'
  ];

  const MIC_BUTTON_SELECTORS = [
    // Common mic/record button patterns
    '[aria-label*="record" i]',
    '[aria-label*="microphone" i]',
    '[aria-label*="mic" i]',
    '[aria-label*="start" i]',
    '[title*="record" i]',
    '[title*="microphone" i]',
    '[title*="mic" i]',
    // Class-based
    '[class*="record"]',
    '[class*="microphone"]',
    '[class*="mic-btn"]',
    '[class*="start-record"]',
    // Button text
    'button',
    // SVG mic icons inside buttons
    'button svg',
    // Data attributes
    '[data-action="record"]',
    '[data-testid*="record"]',
    '[data-testid*="mic"]',
    // Generic start buttons
    '[class*="start"]',
    '[class*="begin"]'
  ];

  // ─── Utility: Send log to popup ───────────────────────────────────────────
  function sendLog(message, type = 'info') {
    try {
      chrome.runtime.sendMessage({ action: 'AGENT_LOG', message, type });
    } catch (e) {}
  }

  // ─── Detect Question on Page ──────────────────────────────────────────────
  function detectQuestion() {
    for (const selector of QUESTION_SELECTORS) {
      try {
        const elements = document.querySelectorAll(selector);
        for (const el of elements) {
          const text = el.innerText?.trim();
          if (text && text.length > 15 && text.length < 1000) {
            // Filter out navigation/UI text
            if (!isUIText(text)) {
              return text;
            }
          }
        }
      } catch (e) {}
    }
    // Fallback: find the most prominent text block
    return findProminentText();
  }

  function isUIText(text) {
    const uiPatterns = [
      /^(home|about|contact|menu|login|sign|next|back|submit|cancel|ok|yes|no|close)$/i,
      /^[\d\s\W]+$/,
      /copyright/i,
      /privacy policy/i,
      /terms of service/i
    ];
    return uiPatterns.some(p => p.test(text.trim()));
  }

  function findProminentText() {
    // Find largest font-size text that looks like a question
    let best = null;
    let bestSize = 0;
    const allElements = document.querySelectorAll('p, h1, h2, h3, h4, div, span, label');
    for (const el of allElements) {
      const text = el.innerText?.trim();
      if (!text || text.length < 20 || text.length > 500) continue;
      if (isUIText(text)) continue;
      const style = window.getComputedStyle(el);
      const size = parseFloat(style.fontSize) || 0;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      // Prefer question-like text
      const isQuestion = /\?|tell me|describe|explain|what|how|why|when|where|who/i.test(text);
      const score = size * (isQuestion ? 2 : 1);
      if (score > bestSize) {
        bestSize = score;
        best = text;
      }
    }
    return best;
  }

  // ─── Find Microphone / Record Button ─────────────────────────────────────
  function findMicButton() {
    for (const selector of MIC_BUTTON_SELECTORS) {
      try {
        const elements = document.querySelectorAll(selector);
        for (const el of elements) {
          if (!isVisible(el)) continue;
          const text = (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '').toLowerCase();
          const cls  = (el.className || '').toLowerCase();
          const id   = (el.id || '').toLowerCase();
          const combined = text + ' ' + cls + ' ' + id;
          if (/record|mic|microphone|start|begin|answer|speak/i.test(combined)) {
            return el;
          }
          // Check for mic SVG icon inside
          const svgUse = el.querySelector('use');
          if (svgUse) {
            const href = svgUse.getAttribute('href') || svgUse.getAttribute('xlink:href') || '';
            if (/mic|record/i.test(href)) return el;
          }
        }
      } catch (e) {}
    }
    return null;
  }

  function isVisible(el) {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    );
  }

  // ─── Click Mic Button ─────────────────────────────────────────────────────
  function clickMicButton() {
    const btn = findMicButton();
    if (btn) {
      sendLog('🎙️ Haciendo click en botón de micrófono', 'success');
      btn.click();
      // Also dispatch mouse events for React/Vue apps
      btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      btn.dispatchEvent(new MouseEvent('mouseup',   { bubbles: true }));
      btn.dispatchEvent(new MouseEvent('click',     { bubbles: true }));
      return true;
    }
    sendLog('⚠️ No se encontró botón de micrófono', 'warn');
    return false;
  }

  // ─── Generate AI Answer via OpenAI ───────────────────────────────────────
  async function generateAnswer(question, apiKey) {
    sendLog('🧠 Generando respuesta con GPT-4...', 'info');
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Eres un candidato profesional respondiendo preguntas de entrevista de trabajo. 
Responde de forma natural, conversacional y segura. 
La respuesta debe durar entre 30 segundos y 1 minuto cuando se lee en voz alta (aproximadamente 80-150 palabras).
Habla en primera persona. Sé específico y usa ejemplos concretos.
NO uses listas con viñetas. Habla como si fuera una conversación real.`
          },
          {
            role: 'user',
            content: `Pregunta de entrevista: "${question}"\n\nResponde de forma natural y profesional.`
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(`OpenAI error: ${err.error?.message || response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  }

  // ─── Convert Text to Speech via ElevenLabs ───────────────────────────────
  async function textToSpeech(text, apiKey, voiceId) {
    sendLog('🔊 Convirtiendo texto a voz con ElevenLabs...', 'info');
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.8,
          style: 0.3,
          use_speaker_boost: true
        }
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(`ElevenLabs error: ${err.detail?.message || response.status}`);
    }

    const audioBlob = await response.blob();
    return audioBlob;
  }

  // ─── Fallback: Web Speech API TTS ────────────────────────────────────────
  function speakWithWebSpeech(text) {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      utterance.onend = resolve;
      utterance.onerror = resolve;
      window.speechSynthesis.speak(utterance);
    });
  }

  // ─── Virtual Microphone Injection ────────────────────────────────────────
  // This injects audio into the page's microphone stream using AudioContext
  async function injectAudioToMicrophone(audioBlob, duration) {
    try {
      sendLog('🔧 Inyectando audio en micrófono virtual...', 'info');

      const audioContext = new AudioContext();
      const arrayBuffer  = await audioBlob.arrayBuffer();
      const audioBuffer  = await audioContext.decodeAudioData(arrayBuffer);

      // Create a MediaStreamDestination to capture the audio
      const destination = audioContext.createMediaStreamDestination();
      const source      = audioContext.createBufferSource();
      source.buffer     = audioBuffer;
      source.connect(destination);
      source.connect(audioContext.destination); // Also play through speakers

      // Override getUserMedia to return our virtual stream
      const virtualStream = destination.stream;
      const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);

      navigator.mediaDevices.getUserMedia = async (constraints) => {
        if (constraints && constraints.audio) {
          sendLog('🎙️ Interceptando getUserMedia — usando audio virtual', 'success');
          // Restore after use
          setTimeout(() => {
            navigator.mediaDevices.getUserMedia = originalGetUserMedia;
          }, (duration + 5) * 1000);
          return virtualStream;
        }
        return originalGetUserMedia(constraints);
      };

      source.start(0);
      sendLog(`▶️ Audio virtual iniciado (${Math.round(audioBuffer.duration)}s)`, 'success');

      return new Promise((resolve) => {
        source.onended = () => {
          sendLog('✅ Audio virtual completado', 'success');
          audioContext.close();
          resolve();
        };
        // Safety timeout
        setTimeout(resolve, (duration + 5) * 1000);
      });
    } catch (err) {
      sendLog(`⚠️ Error en micrófono virtual: ${err.message}`, 'warn');
      throw err;
    }
  }

  // ─── Play Audio Through Speakers (for monitoring) ────────────────────────
  async function playAudioBlob(audioBlob) {
    const url    = URL.createObjectURL(audioBlob);
    const audio  = new Audio(url);
    audio.volume = 0.8;
    await audio.play();
    return new Promise((resolve) => {
      audio.onended = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
    });
  }

  // ─── Main Agent Flow ──────────────────────────────────────────────────────
  async function runAgentCycle() {
    if (!agentRunning || !agentConfig) return;

    try {
      // Step 1: Detect question
      sendLog('🔍 Escaneando pregunta...', 'info');
      const question = detectQuestion();

      if (!question) {
        sendLog('No se detectó pregunta aún...', 'info');
        return;
      }

      if (question === lastQuestion) {
        return; // Same question, skip
      }

      lastQuestion = question;
      sendLog(`❓ Pregunta: "${question.substring(0, 80)}..."`, 'info');

      // Notify popup
      chrome.runtime.sendMessage({
        action: 'QUESTION_DETECTED',
        question
      });

      // Step 2: Generate AI answer
      const answer = await generateAnswer(question, agentConfig.openaiKey);
      sendLog(`💬 Respuesta generada (${answer.split(' ').length} palabras)`, 'success');

      // Step 3: Convert to speech
      let audioBlob = null;
      if (agentConfig.elevenKey && agentConfig.voiceId) {
        try {
          audioBlob = await textToSpeech(answer, agentConfig.elevenKey, agentConfig.voiceId);
          sendLog('🎵 Audio de voz clonada listo', 'success');
        } catch (err) {
          sendLog(`⚠️ ElevenLabs falló: ${err.message} — usando voz del sistema`, 'warn');
        }
      }

      // Step 4: Click mic button
      if (agentConfig.autoClick) {
        const clicked = clickMicButton();
        if (!clicked) {
          sendLog('⚠️ Intentando click en 3 segundos...', 'warn');
          await sleep(3000);
          clickMicButton();
        }
        await sleep(1000); // Wait for recording to start
      }

      // Notify popup: recording started
      chrome.runtime.sendMessage({
        action: 'RECORDING_STARTED',
        duration: agentConfig.duration
      });

      // Step 5: Inject audio or use Web Speech
      if (audioBlob && agentConfig.virtualMic) {
        // Inject into virtual mic AND play through speakers
        await Promise.all([
          injectAudioToMicrophone(audioBlob, agentConfig.duration),
          playAudioBlob(audioBlob)
        ]);
      } else if (audioBlob) {
        await playAudioBlob(audioBlob);
      } else {
        // Fallback: Web Speech API
        await speakWithWebSpeech(answer);
      }

      // Wait for recording duration
      const audioDuration = audioBlob
        ? await getAudioDuration(audioBlob)
        : estimateSpeechDuration(answer);

      const waitTime = Math.max(audioDuration * 1000, agentConfig.duration * 1000);
      await sleep(Math.min(waitTime, agentConfig.duration * 1000));

      // Step 6: Stop recording (click mic button again)
      if (agentConfig.autoClick) {
        await sleep(500);
        clickMicButton(); // Toggle off
        sendLog('⏹ Grabación detenida', 'info');
      }

      // Notify popup: recording stopped
      chrome.runtime.sendMessage({ action: 'RECORDING_STOPPED' });

      sendLog('✅ Ciclo completado exitosamente', 'success');

    } catch (err) {
      sendLog(`❌ Error en ciclo: ${err.message}`, 'error');
      chrome.runtime.sendMessage({ action: 'ERROR', message: err.message });
    }
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function getAudioDuration(blob) {
    return new Promise((resolve) => {
      const url   = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve(audio.duration || 30);
      };
      audio.onerror = () => resolve(30);
    });
  }

  function estimateSpeechDuration(text) {
    // Average speaking rate: ~130 words per minute
    const words = text.split(/\s+/).length;
    return (words / 130) * 60;
  }

  // ─── Message Listener ─────────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    switch (msg.action) {
      case 'START_AGENT':
        agentConfig  = msg.config;
        agentRunning = true;
        lastQuestion = '';
        sendLog('🚀 Agente iniciado en esta página', 'success');

        if (agentConfig.autoDetect) {
          // Scan every 5 seconds
          scanInterval = setInterval(runAgentCycle, 5000);
          // Run immediately
          runAgentCycle();
        }
        sendResponse({ status: 'started' });
        break;

      case 'STOP_AGENT':
        agentRunning = false;
        clearInterval(scanInterval);
        sendLog('⏹ Agente detenido', 'warn');
        sendResponse({ status: 'stopped' });
        break;

      case 'DETECT_QUESTION':
        const q = detectQuestion();
        sendResponse({ question: q });
        break;

      case 'ANSWER_QUESTION':
        agentConfig = msg.config;
        agentRunning = true;
        lastQuestion = ''; // Force re-run
        runAgentCycle().then(() => {
          agentRunning = false;
        });
        sendResponse({ status: 'answering' });
        break;
    }
    return true; // Keep channel open for async
  });

  sendLog('Content script cargado ✓', 'success');
})();
