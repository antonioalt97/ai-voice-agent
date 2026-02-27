// popup.js — UI Controller for AI Voice Agent Extension

let agentActive = false;
let timerInterval = null;
let timerSeconds = 0;
let maxDuration = 60;

// ─── DOM Elements ───────────────────────────────────────────────────────────
const statusDot    = document.getElementById('statusDot');
const statusText   = document.getElementById('statusText');
const openaiKey    = document.getElementById('openaiKey');
const elevenKey    = document.getElementById('elevenKey');
const voiceId      = document.getElementById('voiceId');
const duration     = document.getElementById('duration');
const saveConfig   = document.getElementById('saveConfig');
const startAgent   = document.getElementById('startAgent');
const stopAgent    = document.getElementById('stopAgent');
const detectNow    = document.getElementById('detectNow');
const answerNow    = document.getElementById('answerNow');
const questionBox  = document.getElementById('questionBox');
const logBox       = document.getElementById('logBox');
const timer        = document.getElementById('timer');
const progressFill = document.getElementById('progressFill');
const autoDetect   = document.getElementById('autoDetect');
const autoClick    = document.getElementById('autoClick');
const virtualMic   = document.getElementById('virtualMic');
const bars         = document.querySelectorAll('.bar');

// ─── Logging ─────────────────────────────────────────────────────────────────
function log(msg, type = 'info') {
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  const time = new Date().toLocaleTimeString('es', { hour12: false });
  entry.textContent = `[${time}] ${msg}`;
  logBox.appendChild(entry);
  logBox.scrollTop = logBox.scrollHeight;
}

// ─── Status Update ────────────────────────────────────────────────────────────
function setStatus(text, state = 'idle') {
  statusText.textContent = text;
  statusDot.className = 'status-dot';
  if (state === 'active') statusDot.classList.add('active');
  if (state === 'listening') statusDot.classList.add('listening');
}

// ─── Timer ────────────────────────────────────────────────────────────────────
function startTimer(max) {
  timerSeconds = 0;
  maxDuration = max;
  progressFill.style.width = '0%';
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timerSeconds++;
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const s = String(timerSeconds % 60).padStart(2, '0');
    timer.textContent = `${m}:${s}`;
    const pct = Math.min((timerSeconds / maxDuration) * 100, 100);
    progressFill.style.width = pct + '%';
    if (timerSeconds >= maxDuration) {
      clearInterval(timerInterval);
      stopVisualizer();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timer.textContent = '00:00';
  progressFill.style.width = '0%';
}

// ─── Visualizer ───────────────────────────────────────────────────────────────
function startVisualizer() {
  bars.forEach(b => b.classList.add('active'));
}
function stopVisualizer() {
  bars.forEach(b => b.classList.remove('active'));
}

// ─── Load Saved Config ────────────────────────────────────────────────────────
chrome.storage.local.get(['openaiKey', 'elevenKey', 'voiceId', 'duration', 'autoDetect', 'autoClick', 'virtualMic'], (data) => {
  if (data.openaiKey) openaiKey.value = data.openaiKey;
  if (data.elevenKey) elevenKey.value = data.elevenKey;
  if (data.voiceId)   voiceId.value   = data.voiceId;
  if (data.duration)  duration.value  = data.duration;
  if (data.autoDetect !== undefined) autoDetect.checked = data.autoDetect;
  if (data.autoClick  !== undefined) autoClick.checked  = data.autoClick;
  if (data.virtualMic !== undefined) virtualMic.checked = data.virtualMic;
  log('Configuración cargada', 'success');
});

// ─── Save Config ──────────────────────────────────────────────────────────────
saveConfig.addEventListener('click', () => {
  const config = {
    openaiKey: openaiKey.value.trim(),
    elevenKey: elevenKey.value.trim(),
    voiceId:   voiceId.value.trim(),
    duration:  duration.value,
    autoDetect: autoDetect.checked,
    autoClick:  autoClick.checked,
    virtualMic: virtualMic.checked
  };
  chrome.storage.local.set(config, () => {
    log('✅ Configuración guardada', 'success');
    saveConfig.textContent = '✅ Guardado!';
    setTimeout(() => { saveConfig.textContent = '💾 Guardar Configuración'; }, 2000);
  });
});

// ─── Start Agent ──────────────────────────────────────────────────────────────
startAgent.addEventListener('click', async () => {
  const config = {
    openaiKey: openaiKey.value.trim(),
    elevenKey: elevenKey.value.trim(),
    voiceId:   voiceId.value.trim(),
    duration:  parseInt(duration.value),
    autoDetect: autoDetect.checked,
    autoClick:  autoClick.checked,
    virtualMic: virtualMic.checked
  };

  if (!config.openaiKey) {
    log('❌ Falta OpenAI API Key', 'error');
    return;
  }
  if (!config.elevenKey || !config.voiceId) {
    log('⚠️ Sin ElevenLabs: se usará voz del sistema', 'warn');
  }

  agentActive = true;
  startAgent.disabled = true;
  stopAgent.disabled  = false;
  detectNow.disabled  = false;
  answerNow.disabled  = false;
  setStatus('Agente activo — Escaneando página...', 'active');
  log('🚀 Agente iniciado', 'success');

  // Send message to content script
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, {
    action: 'START_AGENT',
    config
  }, (response) => {
    if (chrome.runtime.lastError) {
      log('⚠️ Recargando content script...', 'warn');
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      }, () => {
        setTimeout(() => {
          chrome.tabs.sendMessage(tab.id, { action: 'START_AGENT', config });
        }, 500);
      });
    } else {
      log('Content script conectado ✓', 'success');
    }
  });
});

// ─── Stop Agent ───────────────────────────────────────────────────────────────
stopAgent.addEventListener('click', async () => {
  agentActive = false;
  startAgent.disabled = false;
  stopAgent.disabled  = true;
  detectNow.disabled  = true;
  answerNow.disabled  = true;
  setStatus('Agente detenido', 'idle');
  stopTimer();
  stopVisualizer();
  log('⏹ Agente detenido', 'warn');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { action: 'STOP_AGENT' });
});

// ─── Detect Now ───────────────────────────────────────────────────────────────
detectNow.addEventListener('click', async () => {
  log('🔍 Detectando pregunta manualmente...', 'info');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { action: 'DETECT_QUESTION' }, (response) => {
    if (response && response.question) {
      updateQuestion(response.question);
    } else {
      log('No se encontró pregunta en la página', 'warn');
    }
  });
});

// ─── Answer Now ───────────────────────────────────────────────────────────────
answerNow.addEventListener('click', async () => {
  const question = questionBox.textContent;
  if (!question || questionBox.classList.contains('empty')) {
    log('❌ No hay pregunta para responder', 'error');
    return;
  }
  log('🎤 Iniciando respuesta manual...', 'info');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, {
    action: 'ANSWER_QUESTION',
    question,
    config: {
      openaiKey: openaiKey.value.trim(),
      elevenKey: elevenKey.value.trim(),
      voiceId:   voiceId.value.trim(),
      duration:  parseInt(duration.value),
      virtualMic: virtualMic.checked,
      autoClick:  autoClick.checked
    }
  });
});

// ─── Update Question Display ──────────────────────────────────────────────────
function updateQuestion(q) {
  questionBox.textContent = q;
  questionBox.classList.remove('empty');
  log(`❓ Pregunta: "${q.substring(0, 60)}..."`, 'info');
}

// ─── Listen for messages from content script ──────────────────────────────────
chrome.runtime.onMessage.addListener((msg) => {
  switch (msg.action) {
    case 'QUESTION_DETECTED':
      updateQuestion(msg.question);
      setStatus('Pregunta detectada — Generando respuesta...', 'listening');
      break;
    case 'RECORDING_STARTED':
      setStatus('🔴 Grabando respuesta...', 'listening');
      startVisualizer();
      startTimer(msg.duration || 60);
      log('🔴 Grabación iniciada', 'success');
      break;
    case 'RECORDING_STOPPED':
      setStatus('✅ Respuesta enviada', 'active');
      stopVisualizer();
      stopTimer();
      log('✅ Respuesta completada', 'success');
      break;
    case 'AGENT_LOG':
      log(msg.message, msg.type || 'info');
      break;
    case 'ERROR':
      log(`❌ ${msg.message}`, 'error');
      setStatus('Error — Ver log', 'idle');
      break;
  }
});
