import { DE_COURSE } from './de'
import { KO_COURSE } from './ko'
import { unionResultIds, unionWordIds } from './registry'
import type { Course } from './types'

/**
 * BARCHA kurslar birga (statik import) — faqat testlar va id roʻyxatini yaratish uchun.
 * Ilovada kurslar alohida yuklanadi (registry.loadCourse); ishga tushganda provayderlar `ids.ts` (ids.gen.json) dan foydalanadi,
 * ids.test.ts ular tengligini tekshiradi.
 */
export const COURSES: readonly Course[] = [DE_COURSE, KO_COURSE]
export const ALL_RESULT_IDS: ReadonlySet<string> = unionResultIds(COURSES)
export const ALL_WORD_IDS: ReadonlySet<string> = unionWordIds(COURSES)
