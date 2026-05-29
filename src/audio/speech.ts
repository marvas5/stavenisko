let muted = false;

export function setSpeechMuted(value: boolean): void {
  muted = value;
}

export function speak(text: string): void {
  if (muted || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'sk-SK';
  utter.rate = 0.9;
  utter.pitch = 1.1;
  const voices = window.speechSynthesis.getVoices();
  const sk = voices.find((v) => v.lang.startsWith('sk'));
  if (sk) utter.voice = sk;
  window.speechSynthesis.speak(utter);
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    /* preload voices */
  };
}
