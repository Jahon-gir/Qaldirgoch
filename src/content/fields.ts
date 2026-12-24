import { effectiveDirection, isDirection } from '../german/direction'
import type { Direction } from './german/types'

/*
 * Qaysi soha paketlari yuklanadi (0.35.0). Hammasi emas: "umumiy" + foydalanuvchi yoʻnalishi + progressi bor sohalar
 * Kurs boʻlagi (packs.ts) yuklanayotganda localStorage dan oʻqiladi — profil va progress keshi shu yerda saqlanadi
 * (ProfileProvider, LessonsProvider, WordsProvider).
 * Boshqa soha ochilsa — faqat uning paketi olinadi va kursga joyida qoʻshiladi (loadField, 0.35.3); sahifa qayta yuklanmaydi.
 */
export type FieldCourse = 'de' | 'ko'
type Wanted = ReadonlySet<string> | 'all'

const KEYS = { profile: 'qaldirgoch.profile', lessons: 'qaldirgoch.lessons', words: 'qaldirgoch.words' }

function read(key: string): unknown {
  try {
    const s = localStorage.getItem(key)
    return s ? JSON.parse(s) : null
  } catch {
    return null
  }
}

/** Natija yoki soʻz id'sidan soha: "care-parvarish-l1", "test:field-care", "ko-care-…", "test:ko-field-care". */
export function fieldOfId(id: string, course: FieldCourse): string | undefined {
  let s = id.startsWith('test:') ? id.slice(5) : id
  if (course === 'ko') {
    if (!s.startsWith('ko-')) return undefined
    s = s.slice(3)
  } else if (s.startsWith('ko-')) return undefined
  if (s.startsWith('field-')) s = s.slice(6)
  const f = s.split('-')[0]
  return isDirection(f) ? f : undefined
}

/** Shu kurs uchun yuklanadigan sohalar. Testlarda va localStorage boʻlmasa — hammasi. */
export function wantedFields(course: FieldCourse): Wanted {
  if (import.meta.env.MODE === 'test' || typeof localStorage === 'undefined') return 'all'
  const set = new Set<string>(['general'])
  const p = read(KEYS.profile) as { profession?: unknown; germanDirection?: unknown } | null
  type Prof = Parameters<typeof effectiveDirection>[0]
  set.add(effectiveDirection(p && typeof p === 'object' ? ({ profession: p.profession, germanDirection: isDirection(p.germanDirection) ? (p.germanDirection as Direction) : undefined } as Prof) : null))
  for (const key of [KEYS.lessons, KEYS.words]) {
    const o = read(key)
    if (o && typeof o === 'object') for (const id of Object.keys(o)) { const f = fieldOfId(id, course); if (f) set.add(f) }
  }
  return set
}

const LOADED: Partial<Record<FieldCourse, Set<string> | 'all'>> = {}
/** packs.ts chaqiradi: qaysi sohalar yuklangani. */
export function markLoaded(course: FieldCourse, w: Wanted) {
  LOADED[course] = w === 'all' ? 'all' : new Set(w)
}
/** Soha yuklanganmi (kurs hali yuklanmagan boʻlsa — ha deb hisoblanadi: tekshiruv kurs ichida qilinadi). */
export function isFieldLoaded(course: FieldCourse, field: string): boolean {
  const w = LOADED[course]
  return !w || w === 'all' || w.has(field)
}
/** Faylning paket nomi: "../packs/de/care.json" → "care". */
export const packFieldOf = (path: string) => path.split('/').pop()!.replace(/\.json$/, '')

/* ---------- Sohani joyida qoʻshish ---------- */

const loaders: Partial<Record<FieldCourse, (field: string) => Promise<void>>> = {}
/** Kurs (lang/de.ts, lang/ko.ts) oʻzi beradi: paketni olib, kursga qoʻshadi. */
export const setFieldLoader = (course: FieldCourse, load: (field: string) => Promise<void>) => void (loaders[course] = load)

let version = 0
const listeners = new Set<() => void>()
/** Soha qoʻshilganda oʻzgaradi — ekranlar yangi kurs bilan qayta chiziladi (CourseScope). */
export const fieldsVersion = () => version
export function onFieldsChange(fn: () => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

const pending = new Map<string, Promise<void>>()
/** Sohani yuklash (bir marta). Tarmoq xatosida rad etiladi — keyin qayta urinsa boʻladi. */
export function loadField(course: FieldCourse, field: string): Promise<void> {
  const load = loaders[course]
  if (isFieldLoaded(course, field) || !isDirection(field) || !load) return Promise.resolve()
  const key = `${course}:${field}`
  const running = pending.get(key)
  if (running) return running
  const p = load(field)
    .then(() => {
      const w = LOADED[course]
      if (w && w !== 'all') w.add(field)
      version++
      listeners.forEach((fn) => fn())
    })
    .finally(() => pending.delete(key))
  pending.set(key, p)
  return p
}

/** Manzildan kerakli soha: "/til/kasblar/care", "/til/dars/care-dori-l1", "/til/ko/test/ko-field-care". */
export function fieldOfPath(pathname: string, course: FieldCourse): string | undefined {
  const m = /\/(kasblar|modul|dars|lugat|test)\/([^/]+)/.exec(pathname)
  if (!m) return undefined
  if (m[1] === 'kasblar') return isDirection(m[2]) ? m[2] : undefined
  return fieldOfId(decodeURIComponent(m[2]), course)
}
