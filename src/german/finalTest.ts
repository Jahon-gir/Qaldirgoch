import { testResultId, type Direction } from '../content/german'
import type { GapItem } from '../content/german/gaps'
import type { VocabWord } from '../content/german/words'
import { DE_COURSE } from '../lang/de'
import { ALL_RESULT_IDS } from '../lang/ids'
import { courseOf } from '../lang/registry'
import type { Course, CourseId } from '../lang/types'
import { hasArticle, type ExerciseKind } from './exercises'
import { lessonsOf, visibleModules, type Results } from './logic'

/**
 * Modul va daraja yakuniy testi (sof funksiyalar).
 * Modul: 8 soʻz savoli + 4 gap (3 tanlash, oxirgisi yozish) = 12. Daraja: 16 + 4 = 20.
 * Soha (kasb) yakuniy testi: shu sohaning barcha vaziyatlaridan aralash 20 soʻz + 4 gap (gap boʻlsa).
 * Har savolga BIR MARTA javob. Oʻtish: toʻgʻri / jami ≥ 11/12 (qisqa testda ham shu nisbat, yuqoriga yaxlitlab).
 * Natija user_lessons da "test:<scope>" id bilan saqlanadi (yangi jadval yoʻq).
 */

export type Scope = string // modul id (masalan "a1-m1") yoki "level-A1" (boshqa kurs: "ko-t1-m1", "level-ko-T1")
export type Question = { kind: 'word'; method: ExerciseKind; wordId: string } | { kind: 'gap'; mode: 'choice' | 'write'; gapId: string }

export const LEVEL_PREFIX = 'level-'
/** Soha yakuniy testi: "field-<yoʻnalish>" (masalan "field-care"); natija "test:field-care". Boshqa kurs — prefiks bilan: "ko-field-care". */
export const FIELD_PREFIX = 'field-'
const fieldPrefixOf = (courseId: CourseId) => `${courseId === 'de' ? '' : `${courseId}-`}${FIELD_PREFIX}`
export const fieldScope = (d: Direction, courseId: CourseId = 'de') => `${fieldPrefixOf(courseId)}${d}`
/** lv — daraja id'si (nemischa "A1"; boshqa kurslar "ko-T1"). */
export const levelScope = (lv: string) => `${LEVEL_PREFIX}${lv}`
export const testId = (scope: Scope) => testResultId(scope)
export const isTestId = (id: string) => id.startsWith('test:') && ALL_RESULT_IDS.has(id)

export const PASS_RATIO = 11 / 12
export const passMark = (total: number) => Math.ceil(total * PASS_RATIO - 1e-9)
export const isPassed = (score: number, total: number) => total > 0 && score >= passMark(total)

/** Soʻz savollari usullari (8 ta uchun): test 2, tinglash 2, yigʻish 1, yozish 2, artikl 1. */
const PATTERN: ExerciseKind[] = ['test', 'test', 'listen', 'listen', 'build', 'write', 'write', 'article']

/* ---------- Seeded tasodif ---------- */

export function seeded(seed: string | number): () => number {
  let h = 2166136261
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ---------- Doira (scope) ---------- */

/** course — qaysi kursning testi (soʻzlar, gaplar va darslar shu kursdan olinadi). */
export type ScopeInfo = {
  scope: Scope
  type: 'module' | 'level' | 'field'
  /** Soha testida — sohaning birinchi darajasi (faqat maʼlumot uchun). */
  level: string
  moduleIds: string[]
  wordCount: number
  gapCount: number
  course: CourseId
  /** Faqat soha testida: qaysi soha. */
  field?: Direction
}

/** Doiradagi modullar: modul — oʻzi; daraja — shu darajadagi koʻrinadigan modullar (soni kontentdan). */
export function scopeInfo(scope: Scope, direction: Direction, course: Course = DE_COURSE): ScopeInfo | null {
  const fp = fieldPrefixOf(course.id)
  if (scope.startsWith(fp)) {
    const field = scope.slice(fp.length) as Direction
    if (field === 'general' || !course.directions?.includes(field)) return null
    const mods = visibleModules(field, course.modules).filter((m) => m.direction === field)
    if (!mods.length) return null
    return { scope, type: 'field', level: mods[0].level, moduleIds: mods.map((m) => m.id), wordCount: 20, gapCount: 4, course: course.id, field }
  }
  if (scope.startsWith(LEVEL_PREFIX)) {
    const level = scope.slice(LEVEL_PREFIX.length)
    const mods = visibleModules(direction, course.modules).filter((m) => m.level === level)
    if (!mods.length) return null
    return { scope, type: 'level', level, moduleIds: mods.map((m) => m.id), wordCount: 16, gapCount: 4, course: course.id }
  }
  const m = course.moduleById(scope)
  if (!m) return null
  return { scope, type: 'module', level: m.level, moduleIds: [m.id], wordCount: 8, gapCount: 4, course: course.id }
}

const wordsOf = (moduleIds: string[], vocab: readonly VocabWord[]) => vocab.filter((w) => moduleIds.includes(w.moduleId))
const gapsOf = (moduleIds: string[], gaps: readonly GapItem[]) => gaps.filter((g) => moduleIds.includes(g.moduleId))

/** Soʻz va gap savollari soni: yetmasa — qisqaroq. */
export function testParts(info: ScopeInfo, vocab: readonly VocabWord[] = courseOf(info.course).vocab, gaps: readonly GapItem[] = courseOf(info.course).gaps) {
  return { words: Math.min(info.wordCount, wordsOf(info.moduleIds, vocab).length), gaps: Math.min(info.gapCount, gapsOf(info.moduleIds, gaps).length) }
}

/** Savollar soni (kartochka uchun): soʻz va gap yetmasa — qisqaroq. */
export function testSize(info: ScopeInfo, vocab: readonly VocabWord[] = courseOf(info.course).vocab, gaps: readonly GapItem[] = courseOf(info.course).gaps) {
  const p = testParts(info, vocab, gaps)
  return p.words + p.gaps
}

/** Ochilganmi: modul — barcha darslari tugagan; daraja — barcha koʻrinadigan modullarning barcha darslari (darsi yoʻq modul — tugamagan). */
export function isScopeUnlocked(info: ScopeInfo, results: Results): boolean {
  const lessons = courseOf(info.course).lessons
  return info.moduleIds.every((id) => {
    const ls = lessonsOf(id, lessons)
    return ls.length > 0 && ls.every((l) => l.id in results)
  })
}

/* ---------- Usullar ketma-ketligi ---------- */

/**
 * Usullar sanogʻi n ta soʻz uchun; ovoz yoʻq — tinglash Test; ot yetmasa — artikl Test; kursda yozish yoʻq (write = false) — yozish yigʻishga;
 * Test juda koʻp boʻlsa — yigʻishga (yozish boʻlsa navbat bilan yozishga ham).
 */
export function methodCounts(n: number, canListen: boolean, nouns: number, write = true): Map<ExerciseKind, number> {
  const list: ExerciseKind[] = Array.from({ length: n }, (_, i) => PATTERN[i % PATTERN.length])
  const c = new Map<ExerciseKind, number>()
  let art = 0
  for (const k of list) {
    let m = k
    if (m === 'listen' && !canListen) m = 'test'
    if (m === 'article' && ++art > nouns) m = 'test'
    if (m === 'write' && !write) m = 'build'
    c.set(m, (c.get(m) ?? 0) + 1)
  }
  // Ketma-ket bir xil usul boʻlmasligi uchun birorta usul yarmidan oshmasin
  const cap = Math.ceil(n / 2)
  const swap: ExerciseKind[] = write ? ['build', 'write'] : ['build']
  let i = 0
  while ((c.get('test') ?? 0) > cap) {
    c.set('test', c.get('test')! - 1)
    const to = swap[i++ % swap.length]
    c.set(to, (c.get(to) ?? 0) + 1)
  }
  return c
}

/** Ketma-ket bir xil usul yoʻq: har qadamda eng koʻp qolgan (oldingisidan boshqa) usul; tenglikda tasodif. */
export function arrange(counts: Map<ExerciseKind, number>, rand: () => number): ExerciseKind[] {
  const left = new Map(counts)
  const total = [...left.values()].reduce((a, b) => a + b, 0)
  const out: ExerciseKind[] = []
  for (let i = 0; i < total; i++) {
    const prev = out[out.length - 1]
    const opts = shuffle([...left.entries()].filter(([k, v]) => v > 0 && k !== prev), rand).sort((a, b) => b[1] - a[1])
    const pick = (opts[0] ?? [...left.entries()].find(([, v]) => v > 0)!)[0]
    out.push(pick)
    left.set(pick, left.get(pick)! - 1)
  }
  return out
}

/** Test savollari: soʻzlar aralash (usullar ketma-ket takrorlanmaydi), keyin gap-tanlash, eng oxirida gap-yozish. */
export function buildTest(info: ScopeInfo, opts: { canListen: boolean; seed: string | number; vocab?: readonly VocabWord[]; gaps?: readonly GapItem[]; course?: Pick<Course, 'features'> }): Question[] {
  const own = courseOf(info.course)
  const course = opts.course ?? own
  const rand = seeded(opts.seed)
  const words = shuffle(wordsOf(info.moduleIds, opts.vocab ?? own.vocab), rand).slice(0, info.wordCount)
  const nouns = words.filter((w) => hasArticle(w, course))
  const methods = arrange(methodCounts(words.length, opts.canListen, nouns.length, course.features.write), rand)
  // Artikl — faqat ot soʻzga; qolganlari tasodifiy
  const nounPool = [...nouns]
  const restPool = words.filter((w) => !nounPool.includes(w))
  const used = new Set<string>()
  const wordQs: Question[] = methods.map((method) => {
    let w: VocabWord | undefined
    if (method === 'article') w = nounPool.find((x) => !used.has(x.id))
    else w = restPool.find((x) => !used.has(x.id)) ?? nounPool.find((x) => !used.has(x.id))
    used.add(w!.id)
    return { kind: 'word', method, wordId: w!.id }
  })
  // Artikl uchun otlar ishlatilgan boʻlsa (otga boshqa usul tushgan) — tartib saqlanadi, chunki otlar soni artikl sonidan kam emas
  const gaps = shuffle(gapsOf(info.moduleIds, opts.gaps ?? own.gaps), rand).slice(0, info.gapCount)
  const gapQs: Question[] = gaps.map((g, i) => ({ kind: 'gap', mode: i === gaps.length - 1 ? 'write' : 'choice', gapId: g.id }))
  return [...wordQs, ...gapQs]
}

/** Natija kartasi qatori: ism · sana · ball. Ism boʻlmasa (mehmon) — ism qismi umuman yoʻq. Ism oldindan tozalangan boʻlishi kerak. */
export const resultLine = (name: string | undefined, date: string, score: number, total: number) => [name, date, `${score}/${total}`].filter(Boolean).join(' · ')
