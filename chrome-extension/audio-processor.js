// audio-processor.js — AudioWorklet Processor for Virtual Microphone
// This runs in the AudioWorklet thread to process and inject audio

class VirtualMicProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = [];
    this._playing = false;
    this._position = 0;

    this.port.onmessage = (event) => {
      if (event.data.type === 'LOAD_AUDIO') {
        this._buffer = event.data.samples;
        this._position = 0;
        this._playing = true;
        this.port.postMessage({ type: 'READY' });
      } else if (event.data.type === 'STOP') {
        this._playing = false;
        this._position = 0;
      }
    };
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    if (!output || !output[0]) return true;

    const channel = output[0];

    if (this._playing && this._buffer.length > 0) {
      for (let i = 0; i < channel.length; i++) {
        if (this._position < this._buffer.length) {
          channel[i] = this._buffer[this._position++];
        } else {
          channel[i] = 0;
          this._playing = false;
          this.port.postMessage({ type: 'ENDED' });
          break;
        }
      }
    } else {
      // Silence
      for (let i = 0; i < channel.length; i++) {
        channel[i] = 0;
      }
    }

    return true;
  }
}

registerProcessor('virtual-mic-processor', VirtualMicProcessor);
