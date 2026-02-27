# 🤖 AI Voice Agent — Chrome Extension

Extensión de Chrome que actúa como un agente de voz inteligente para entrevistas de video. Lee automáticamente las preguntas de la página, genera respuestas con tu proveedor de IA preferido (incluyendo opciones **gratuitas**), clona tu voz con ElevenLabs y las reproduce inyectando el audio en el micrófono virtual.

---

## 🎯 ¿Qué hace?

1. **Detecta preguntas** automáticamente en la página web
2. **Genera respuestas** inteligentes usando el proveedor de IA que elijas (OpenAI, Groq, Gemini, OpenRouter)
3. **Clona tu voz** con ElevenLabs y convierte la respuesta a audio
4. **Hace click** automáticamente en el botón de micrófono/grabación
5. **Inyecta el audio** en el micrófono virtual del navegador
6. **Responde** en grabaciones de 30 segundos a 1 minuto

---

## 🤖 Proveedores de IA Soportados

Elige entre **4 proveedores** — incluyendo 3 con **tier gratuito**:

| Proveedor | Modelo | Costo | Obtener API Key |
|-----------|--------|-------|-----------------|
| **OpenAI** | `gpt-4o-mini` | De pago (~$0.01/respuesta) | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **Groq** | `llama-3.3-70b-versatile` | ✅ **Gratis** (tier generoso) | [console.groq.com/keys](https://console.groq.com/keys) |
| **Google Gemini** | `gemini-1.5-flash` | ✅ **Gratis** | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| **OpenRouter** | `meta-llama/llama-3.1-8b-instruct:free` | ✅ **Modelos gratuitos** | [openrouter.ai/keys](https://openrouter.ai/keys) |

> **Recomendación**: Empieza con **Groq** (gratis, rápido, alta calidad) o **Google Gemini** (gratis, confiable).

---

## 📋 Requisitos

### APIs necesarias:
| Servicio | Para qué | Costo |
|----------|----------|-------|
| **Proveedor de IA** (elige uno) | Generar respuestas | Opciones gratuitas disponibles |
| **ElevenLabs API** | Clonar tu voz y generar audio | Plan gratuito disponible |

### Cómo obtener las APIs:

#### 🆓 Groq API Key (Gratis — Recomendado)
1. Ve a [console.groq.com](https://console.groq.com)
2. Crea una cuenta gratuita
3. Ve a **API Keys** → **Create API Key**
4. Copia la key (empieza con `gsk_...`)

#### 🆓 Google Gemini API Key (Gratis)
1. Ve a [aistudio.google.com](https://aistudio.google.com)
2. Inicia sesión con tu cuenta de Google
3. Haz click en **Get API Key** → **Create API key**
4. Copia la key (empieza con `AIza...`)

#### 🆓 OpenRouter API Key (Modelos gratuitos)
1. Ve a [openrouter.ai](https://openrouter.ai)
2. Crea una cuenta gratuita
3. Ve a **Keys** → **Create Key**
4. Copia la key (empieza con `sk-or-...`)

#### 🔑 OpenAI API Key (De pago)
1. Ve a [platform.openai.com](https://platform.openai.com)
2. Crea una cuenta o inicia sesión
3. Ve a **API Keys** → **Create new secret key**
4. Copia la key (empieza con `sk-...`)

#### 🔑 ElevenLabs API Key + Voice ID:
1. Ve a [elevenlabs.io](https://elevenlabs.io)
2. Crea una cuenta gratuita
3. Ve a **Profile** → copia tu **API Key**
4. Para clonar tu voz:
   - Ve a **Voices** → **Add Voice** → **Instant Voice Cloning**
   - Sube 1-3 minutos de audio de tu voz
   - Copia el **Voice ID** de tu voz clonada

---

## 🚀 Instalación

### Paso 1: Descargar la extensión
```
Descarga o clona esta carpeta `chrome-extension/`
```

### Paso 2: Instalar en Chrome
1. Abre Chrome y ve a `chrome://extensions/`
2. Activa **"Modo desarrollador"** (esquina superior derecha)
3. Haz click en **"Cargar descomprimida"**
4. Selecciona la carpeta `chrome-extension/`
5. ✅ La extensión aparecerá en tu barra de herramientas

### Paso 3: Configurar
1. Haz click en el ícono 🤖 de la extensión
2. Selecciona tu **Proveedor de IA** en el dropdown (Groq o Gemini recomendados para uso gratuito)
3. Ingresa la **API Key** del proveedor seleccionado (el campo se actualiza automáticamente)
4. Opcionalmente ingresa tu **ElevenLabs API Key** y **Voice ID**
5. Selecciona la duración de respuesta (30s, 45s, o 60s)
6. Haz click en **"💾 Guardar Configuración"**

> **Nota**: Puedes guardar keys de múltiples proveedores y cambiar entre ellos en cualquier momento.

---

## 🎮 Uso

### Modo Automático:
1. Ve a la página de entrevista (HireVue, Spark Hire, etc.)
2. Abre la extensión y haz click en **"▶ Activar Agente"**
3. El agente escaneará la página cada 5 segundos
4. Cuando detecte una pregunta:
   - Generará una respuesta con el proveedor de IA seleccionado
   - Convertirá la respuesta a tu voz clonada (o voz del sistema como fallback)
   - Hará click en el botón de micrófono
   - Inyectará el audio en el micrófono virtual

### Modo Manual:
1. Activa el agente
2. Haz click en **"🔍 Detectar Ahora"** para detectar la pregunta
3. Haz click en **"🎤 Responder Ahora"** para responder

---

## ⚙️ Opciones de Configuración

| Opción | Descripción |
|--------|-------------|
| **Proveedor de IA** | Elige entre OpenAI, Groq (gratis), Gemini (gratis), OpenRouter (gratis) |
| **Auto-detectar preguntas** | Escanea la página automáticamente cada 5s |
| **Auto-click micrófono** | Hace click automático en el botón de grabación |
| **Inyectar audio virtual** | Inyecta el audio en el micrófono del navegador |

---

## 🔧 Arquitectura Técnica

```
chrome-extension/
├── manifest.json          # Configuración de la extensión (MV3)
├── background.js          # Service Worker — coordinación
├── content.js             # Script en la página — detección + inyección
├── popup.html             # Interfaz de usuario
├── popup.js               # Lógica del popup
├── audio-processor.js     # AudioWorklet para micrófono virtual
├── generate-icons.js      # Generador de íconos (Node.js)
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Flujo de datos:
```
Popup UI
   ↓ START_AGENT (con aiProvider + todas las keys)
Content Script
   ↓ detectQuestion()     → Escanea DOM
   ↓ generateAnswer()     → Despacha al proveedor seleccionado:
   │                          • OpenAI      → api.openai.com (gpt-4o-mini)
   │                          • Groq        → api.groq.com (llama-3.3-70b-versatile)
   │                          • Gemini      → generativelanguage.googleapis.com
   │                          • OpenRouter  → openrouter.ai (llama-3.1-8b-instruct:free)
   ↓ textToSpeech()       → ElevenLabs API
   ↓ clickMicButton()     → Click en botón de grabación
   ↓ injectAudioToMic()   → AudioContext + getUserMedia override
   ↓ RECORDING_STOPPED
Popup UI (actualiza estado)
```

---

## 🎙️ Cómo funciona la inyección de micrófono

La extensión usa una técnica avanzada de **Web Audio API**:

1. Descarga el audio de ElevenLabs como `AudioBlob`
2. Crea un `AudioContext` y decodifica el audio
3. Crea un `MediaStreamDestination` (stream virtual)
4. **Intercepta `navigator.mediaDevices.getUserMedia`** temporalmente
5. Cuando la página pide acceso al micrófono, devuelve el stream virtual
6. El audio de tu voz clonada se reproduce como si fuera el micrófono real

---

## 🌐 Plataformas Compatibles

| Plataforma | Estado |
|------------|--------|
| HireVue | ✅ Compatible |
| Spark Hire | ✅ Compatible |
| Karat | ✅ Compatible |
| Codility | ✅ Compatible |
| Zoom (grabación) | ⚠️ Parcial |
| Google Meet | ⚠️ Parcial |
| Cualquier página con botón de micrófono | ✅ Compatible |

---

## ⚠️ Notas Importantes

1. **Permisos de micrófono**: Chrome debe tener permiso de micrófono para la página
2. **HTTPS requerido**: La inyección de audio solo funciona en páginas HTTPS
3. **Primer uso**: Acepta el permiso de micrófono cuando Chrome lo solicite
4. **Sin ElevenLabs**: Si no configuras ElevenLabs, usará la voz del sistema (Web Speech API)
5. **Retrocompatible**: Si no hay proveedor guardado, usa OpenAI por defecto

---

## 🐛 Solución de Problemas

| Problema | Solución |
|----------|----------|
| "No se encontró pregunta" | Haz click en "🔍 Detectar Ahora" manualmente |
| "No se encontró botón de micrófono" | Haz click manualmente en el botón y luego en "🎤 Responder Ahora" |
| Error de API key | Verifica que tu key sea válida; usa el link de ayuda en el popup para obtener una key gratuita |
| Error de ElevenLabs | Verifica el API key y el Voice ID |
| Audio no se inyecta | Asegúrate de que la página tenga permiso de micrófono |
| Quieres usar un proveedor gratuito | Cambia a **Groq**, **Google Gemini** o **OpenRouter** en el dropdown |

---

## 📝 Licencia

MIT — Uso personal y educativo.
