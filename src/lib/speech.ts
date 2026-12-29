import type { Settings } from './db'

export const canSpeak = 'speechSynthesis' in globalThis

export function speak(text: string, accent: Settings['accent']) {
  speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = accent
  const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-') === accent)
  if (voice) utterance.voice = voice
  utterance.rate = 0.9
  speechSynthesis.speak(utterance)
}
