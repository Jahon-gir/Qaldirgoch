import { useCallback, useEffect } from 'react'
import { useSpeech } from '../german/useSpeech'

/**
 * Oldindan yozilgan nemischa ovoz (public/content/de/audio/<soha>/*.mp3; Piper "thorsten" va "kerstin", CC0).
 * Bitta Audio elementi: birinchi bosishda "ochiladi" va keyin avtomatik oʻqiy oladi (Safari). Fayl boʻlmasa yoki
 * internet yoʻq boʻlsa — telefonning oʻz ovozi. Blob orqali: service worker keshidan ham ishlaydi (Range soʻrovsiz).
 */
const url = (key: string) => `content/de/audio/${key}.mp3`
const cache = new Map<string, Promise<string>>()
let el: HTMLAudioElement | null = null
let turn = 0

function clip(key: string): Promise<string> {
  let p = cache.get(key)
  if (!p) {
    p = fetch(url(key)).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status))
      return URL.createObjectURL(await r.blob())
    })
    p.catch(() => cache.delete(key))
    cache.set(key, p)
  }
  return p
}
function stop() {
  turn++
  el?.pause()
}

export function useVoice() {
  const { speak } = useSpeech('de-DE')
  useEffect(() => stop, [])
  return useCallback(
    (key: string, text: string) => {
      const mine = ++turn
      el?.pause()
      if (typeof fetch === 'undefined' || typeof URL.createObjectURL !== 'function') return speak(text)
      void clip(key)
        .then((src) => {
          if (mine !== turn) return
          el ??= new Audio()
          el.src = src
          return el.play()
        })
        .catch((e: unknown) => {
          // Avtomatik oʻqish taqiqlangan boʻlsa (hali bosilmagan) — jim; fayl yoʻq boʻlsa — telefon ovozi
          if (mine === turn && (e as Error)?.name !== 'NotAllowedError' && (e as Error)?.name !== 'AbortError') speak(text)
        })
    },
    [speak]
  )
}

/** Dars ovozlarini oldindan (ketma-ket, tarmoqni band qilmasdan) olish. */
export async function preloadVoice(keys: readonly string[], alive: () => boolean) {
  if (typeof fetch === 'undefined' || typeof URL.createObjectURL !== 'function') return
  for (const k of keys) {
    if (!alive()) return
    await clip(k).catch(() => undefined)
  }
}
