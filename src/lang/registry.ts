import { DE_COURSE } from './de'
import { testResultId } from './courseIds'
import type { Course, CourseId } from './types'

/*
 * Kurslar alohida yuklanadi: nemis kursini ochgan foydalanuvchi koreys paketlarini (~400 KB gzip) yuklamaydi.
 * Koreys kursi faqat loadCourse('ko') chaqirilganda (koreys marshruti, til tanlashda koreys progressi boʻlsa) olinadi.
 * Ikkala kurs birga kerak boʻlsa (testlar, id roʻyxati) — allCourses.ts.
 */
const loaded = new Map<CourseId, Course>([['de', DE_COURSE]])
const loaders: Record<CourseId, () => Promise<Course>> = {
  de: async () => DE_COURSE,
  ko: () => import('./ko').then((m) => m.KO_COURSE)
}

/** Kursni yuklash (bir marta; keyingi chaqiruvlar keshdan). */
export async function loadCourse(id: CourseId): Promise<Course> {
  const ready = loaded.get(id)
  if (ready) return ready
  const c = await loaders[id]()
  loaded.set(id, c)
  return c
}

/** Yuklangan kurs (yuklanmagan boʻlsa — undefined). */
export const loadedCourse = (id: CourseId): Course | undefined => loaded.get(id)

/** Kurs (oldin loadCourse bilan yuklangan boʻlishi kerak — kurs marshrutlari shuni taʼminlaydi; boʻlmasa — nemis kursi). */
export const courseOf = (id: CourseId): Course => loaded.get(id) ?? DE_COURSE

export { courseIdOfLesson, courseIdOfWord, testResultId } from './courseIds'

type ResultSource = Pick<Course, 'lessons' | 'modules' | 'levels'> & Partial<Pick<Course, 'directions' | 'id'>>

/** Kursning saqlanadigan natija id'lari: darslar + modul testlari + daraja testlari + soha testlari ("test:field-care"). */
export function resultIdsOf(c: ResultSource): string[] {
  // Soha testi: nemischa "test:field-care", boshqa kurs "test:ko-field-care" (finalTest.fieldScope bilan bir xil)
  const pre = !c.id || c.id === 'de' ? '' : `${c.id}-`
  const fields = (c.directions ?? []).filter((d) => d !== 'general').map((d) => testResultId(`${pre}field-${d}`))
  return [...c.lessons.map((l) => l.id), ...c.modules.map((m) => testResultId(m.id)), ...c.levels.map((lv) => testResultId(`level-${lv.id}`)), ...fields]
}
export const wordIdsOf = (c: Pick<Course, 'vocab'>): string[] => c.vocab.map((w) => w.id)

/** Bir nechta kurs id'lari birlashmasi (sanitize va record tekshiruvi uchun; testda soxta kurs bilan ham chaqiriladi). */
export const unionResultIds = (courses: readonly ResultSource[]): ReadonlySet<string> => new Set(courses.flatMap(resultIdsOf))
export const unionWordIds = (courses: readonly Pick<Course, 'vocab'>[]): ReadonlySet<string> => new Set(courses.flatMap(wordIdsOf))
