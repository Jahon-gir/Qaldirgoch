import { effectiveDirection, isDirection } from '../german/direction'
import type { Direction } from './german/types'

/*
 * Qaysi soha paketlari yuklanadi (0.35.0). Hammasi emas: "umumiy" + foydalanuvchi yoʻnalishi + progressi bor sohalar
 * + u ochgan boshqa sohalar. Kurs boʻlagi (packs.ts) yuklanayotganda localStorage dan oʻqiladi — profil va progress keshi
 * shu yerda saqlanadi (ProfileProvider, LessonsProvider, WordsProvider).
 * Yuklanmagan soha kerak boʻlsa (yoʻnalish oʻzgardi, boshqa kasb ochildi) — u roʻyxatga qoʻshiladi va sahifa qayta yuklanadi:
 * kurs maʼlumotlari sinxron (top-level await) boʻlgani uchun bu eng ishonchli yoʻl; bu kamdan-kam boʻladi.
 */
export type FieldCourse = 'de' | 'ko'
type Wanted = ReadonlySet<string> | 'all'

const KEYS = { profile: 'qaldirgoch.profile', lessons: 'qaldirgoch.lessons', words: 'qaldirgoch.words' }
const extraKey = (c: FieldCourse) => `qaldirgoch.fields.${c}`
const RELOAD_KEY = 'qaldirgoch.fields.reload'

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
  const extra = read(extraKey(course))
  if (Array.isArray(extra)) for (const f of extra) if (isDirection(f)) set.add(f)
  return set
}

const LOADED: Partial<Record<FieldCourse, Wanted>> = {}
/** packs.ts chaqiradi: qaysi sohalar yuklangani. */
export function markLoaded(course: FieldCourse, w: Wanted) {
  LOADED[course] = w
  // Soʻralgan soha yuklandi — qayta yuklash belgisini tozalaymiz
  try {
    const tag = sessionStorage.getItem(RELOAD_KEY)
    if (tag?.startsWith(`${course}:`) && (w === 'all' || w.has(tag.slice(course.length + 1)))) sessionStorage.removeItem(RELOAD_KEY)
  } catch {
    /* sessionStorage yoʻq */
  }
}
/** Soha yuklanganmi (kurs hali yuklanmagan boʻlsa — ha deb hisoblanadi: tekshiruv kurs ichida qilinadi). */
export function isFieldLoaded(course: FieldCourse, field: string): boolean {
  const w = LOADED[course]
  return !w || w === 'all' || w.has(field)
}
/** Faylning paket nomi: "../packs/de/care.json" → "care". */
export const packFieldOf = (path: string) => path.split('/').pop()!.replace(/\.json$/, '')

/**
 * Yuklanmagan sohani soʻrash: roʻyxatga qoʻshib sahifani qayta yuklaydi (true). Shu soha uchun hozirgina qayta yuklangan
 * boʻlsa (masalan localStorage ishlamaydi) — qayta yuklamaydi (false), cheksiz aylanish boʻlmasin.
 */
export function requestField(course: FieldCourse, field: string): boolean {
  if (isFieldLoaded(course, field) || !isDirection(field)) return false
  const tag = `${course}:${field}`
  try {
    if (sessionStorage.getItem(RELOAD_KEY) === tag) return false
    const extra = read(extraKey(course))
    const list = Array.isArray(extra) ? extra.filter(isDirection) : []
    localStorage.setItem(extraKey(course), JSON.stringify([...new Set([...list, field])]))
    sessionStorage.setItem(RELOAD_KEY, tag)
  } catch {
    return false
  }
  window.location.reload()
  return true
}
