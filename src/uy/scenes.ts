/**
 * Realistik sohalar (0.37.0): har vaziyatga ish joyining rasmi. Rasm: public/content/de/scene/<soha>/<nom>.webp
 * (720 px) va <nom>-s.webp (roʻyxat uchun 176 px). Rasmlar AI yordamida yaratilgan (ChatGPT, 2026-12-24).
 */
const PHOTOS: Record<string, Record<string, string>> = {
  care: {
    parvarish: 'xona', kiyinish: 'xona', gigiyena: 'xona', tana: 'mashq', harakat: 'mashq', ovqat: 'oshxona',
    olchash: 'idora', dori: 'idora', topshirish: 'idora', 'hisobot-yozish': 'idora', 'shifokor-telefon': 'idora',
    muloqot: 'suhbat', demenz: 'suhbat', favqulodda: 'muolaja', 'yara-parvarish': 'muolaja',
    qarindoshlar: 'bog', 'qabul-chiqish': 'bog', palliativ: 'kitob'
  }
}
/** Suhbatdosh yuzi (faqat rasmdagi odamning oʻzi boʻlgan rol); qolganlar — bosh harf. */
const FACES: Record<string, Record<string, string>> = { care: { Hamshira: 'yuz' } }

const base = (field: string, name: string) => `content/de/scene/${field}/${name}.webp`
const split = (moduleId: string) => {
  const i = moduleId.indexOf('-')
  return [moduleId.slice(0, i), moduleId.slice(i + 1)] as const
}
export const isPhotoField = (field: string) => field in PHOTOS
export function photoOf(moduleId: string, small = false): string | null {
  const [field, sit] = split(moduleId)
  const p = PHOTOS[field]?.[sit]
  return p ? base(field, small ? `${p}-s` : p) : null
}
export function faceOf(field: string, role: string): string | null {
  const f = FACES[field]?.[role]
  return f ? base(field, f) : null
}
