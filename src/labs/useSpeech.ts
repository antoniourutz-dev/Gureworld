import { hush, microphone, speak as read } from '../systems/sound';
import { useEffect, useRef, useState } from 'react';
import { translator } from '../valley/puzzles';
import type { AppLanguage } from '../types/world';

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type Browser = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export function useSpeech(lang: AppLanguage, accept: (s: string) => void, tongue: 'en-GB' | 'fr-FR' = 'en-GB') {
  const t = translator(lang),
    api = window as Browser;
  const ASR = api.SpeechRecognition || api.webkitSpeechRecognition;
  const [status, set] = useState<'ready' | 'speaking' | 'listening' | 'recording' | 'asking'>('ready');
  const [note, say] = useState(''),
    [audio, save] = useState('');
  const cancel = useRef(() => {}),
    end = useRef(() => {}),
    file = useRef(''),
    serial = useRef(0);
  function erase() {
    if (file.current) URL.revokeObjectURL(file.current);
    file.current = '';
    save('');
  }
  function reset() {
    serial.current++;
    cancel.current();
    cancel.current = () => {};
    end.current = () => {};
    say('');
    set('ready');
  }
  useEffect(
    () => () => {
      serial.current++;
      cancel.current();
      if (file.current) URL.revokeObjectURL(file.current);
    },
    [],
  );
  const unavailable = t(
    'No se pudo usar el micrófono. Puedes escribir o montar la frase.',
    'Ezin da mikrofonoa erabili. Idatzi edo osatu esaldia.',
    'Microphone unavailable. Type or build the sentence.',
  );
  const retry = t(
    'No he oído la frase. Vuelve a probar o escríbela.',
    'Ez dut esaldia entzun. Saiatu berriro edo idatzi.',
    'I did not hear you. Try again or type your reply.',
  );
  function speak(line: string, slow = false) {
    reset();
    const fail = () =>
      say(
        t(
          'No hay voz disponible. Puedes leer el texto.',
          'Ez dago ahotsik. Testua irakur dezakezu.',
          'Voice unavailable. You can read the text.',
        ),
      );
    const id = serial.current;
    const over = (failed: boolean) => {
      clearTimeout(timer);
      if (id !== serial.current) return;
      cancel.current = () => {};
      set('ready');
      if (failed) fail();
    };
    const timer = setTimeout(() => {
      if (id !== serial.current) return;
      hush();
      over(true);
    }, 15000);
    cancel.current = () => {
      clearTimeout(timer);
      hush();
    };
    set('speaking');
    if (!read(line, tongue, { rate: slow ? 0.64 : 0.91, end: () => over(false), fail: () => over(true) })) over(true);
  }
  function listen() {
    reset();
    if (!ASR) return say(unavailable);
    const id = serial.current;
    let got = false;
    const release = microphone();
    try {
      const a = new ASR();
      a.lang = tongue;
      a.continuous = false;
      a.interimResults = false;
      a.maxAlternatives = 1;
      const timer = setTimeout(() => {
        if (serial.current === id) {
          reset();
          say(retry);
        }
      }, 13000);
      cancel.current = () => {
        clearTimeout(timer);
        release();
        a.onend = null;
        a.onerror = null;
        a.onresult = null;
        try {
          a.abort();
        } catch {}
      };
      end.current = () => {
        try {
          a.stop();
        } catch {
          reset();
        }
      };
      a.onresult = (e) => {
        if (serial.current !== id) return;
        const s = e.results[0]?.[0]?.transcript?.trim();
        if (s) {
          got = true;
          accept(s.slice(0, 200));
        }
      };
      a.onerror = (e) => {
        if (serial.current === id) {
          reset();
          say(e.error === 'no-speech' ? retry : unavailable);
        }
      };
      a.onend = () => {
        if (serial.current === id) {
          reset();
          if (!got) say(retry);
        }
      };
      set('listening');
      a.start();
    } catch {
      release();
      reset();
      say(unavailable);
    }
  }
  async function record() {
    reset();
    erase();
    const id = serial.current;
    let stream: MediaStream | undefined;
    const release = microphone();
    const close = () => {
      stream?.getTracks().forEach((track) => track.stop());
      release();
    };
    try {
      set('asking');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== serial.current) {
        close();
        return;
      }
      const rec = new MediaRecorder(stream);
      const data: Blob[] = [];
      const stop = () => {
        if (rec.state !== 'inactive') rec.stop();
        close();
      };
      const timer = setTimeout(stop, 10000);
      cancel.current = () => {
        clearTimeout(timer);
        rec.onstop = null;
        rec.onerror = null;
        rec.ondataavailable = null;
        stop();
      };
      end.current = stop;
      rec.ondataavailable = (e) => {
        if (e.data.size) data.push(e.data);
      };
      rec.onerror = () => {
        if (id === serial.current) {
          reset();
          say(unavailable);
        }
      };
      rec.onstop = () => {
        clearTimeout(timer);
        close();
        if (id !== serial.current) return;
        set('ready');
        if (!data.length) return say(retry);
        file.current = URL.createObjectURL(new Blob(data, { type: rec.mimeType }));
        save(file.current);
      };
      rec.start();
      set('recording');
    } catch {
      close();
      if (id === serial.current) {
        reset();
        say(unavailable);
      }
    }
  }
  return {
    status,
    note,
    speak,
    listen,
    record,
    reset,
    audio,
    erase,
    stop: () => end.current(),
    recognition: !!ASR,
    canRecord: !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined',
  };
}
