import type { ChoiceExercise, DialogExercise, DialogLine, Direction, Exercise, WordExercise } from '../content/german'
import { seededShuffle } from '../german/logic'
import type { Course } from '../lang/types'
import { STAGES } from './house'
import { isPhotoField } from './scenes'

/**
 * Oʻyinli dars rejasi (0.36.0): mavjud dars mashqlaridan (soʻz, misol gap, boʻshliq, dialog) yasaladi —
 * yangi nemischa gap yoki soʻz OʻYLAB TOPILMAYDI. Dars id'si, natija va takrorlash (SRS) eski dars bilan bir xil.
 */
export const UY_FIELD = 'technical'
/** Yangi koʻrinishdagi sohalar: qurilish (uy sahnasi) va realistik rasmli sohalar. */
export const playField = (id: string): Direction | null => {
  const f = id.slice(0, id.indexOf('-'))
  return f === UY_FIELD || isPhotoField(f) ? (f as Direction) : null
}
export const isUyLesson = (lessonId: string, courseId: string) => courseId === 'de' && playField(lessonId) !== null
export const uyModuleId = (stage: string) => `${UY_FIELD}-${stage}`

export type Word = WordExercise & { key: string }
export type Step =
  | { k: 'meet'; w: Word }
  | { k: 'hear'; w: Word; options: Word[] }
  | { k: 'order'; rounds: Word[]; shelf: Word[] }
  | { k: 'article'; words: Word[] }
  | { k: 'gap'; ex: ChoiceExercise }
  | { k: 'chat'; d: DialogExercise; key: string; wrong: Record<number, DialogLine> }

export const articleOf = (term: string) => /^(der|die|das) (.+)$/.exec(term)
const nounOf = (w: WordExercise) => articleOf(w.term)?.[2]

/** Ovoz fayli (public/content/de/audio/<key>.mp3): <soha>/<soʻz id'sining qolgani>. */
export const audioKeyOf = (wordId: string) => wordId.replace('-', '/')

/** Dialog ovozi: 1-dialog — vaziyatning oxirgi darsida, 2-dialog — 2-darsda (toCourse.ts). */
export function dialogKey(lessonId: string): string {
  const m = /^([a-z]+)-(.+)-l(\d+)$/.exec(lessonId)
  return m ? `${m[1]}/${m[2]}-d${m[3] === '2' ? 2 : 1}` : ''
}

export const isLearner = (l: DialogLine) => l.speaker.uz === 'Siz'
/** Boshqa suhbatga ham mos kelib qoladigan umumiy javoblar chalgʻituvchi boʻlmaydi. */
const GENERIC = /^(ja|nein|gut|gern|natürlich|klar|verstanden|alles|danke|okay|mache|noch nicht|leider)\b/i

/** Chalgʻituvchi javoblar: shu sohaning BOSHQA vaziyatlaridagi oʻrganuvchi gaplari. */
function strangers(lessonId: string, moduleId: string, course: Pick<Course, 'lessons' | 'exercisesOf'>): DialogLine[] {
  const pool = course.lessons
    .filter((l) => l.moduleId !== moduleId && playField(l.id) === playField(lessonId))
    .flatMap((l) => course.exercisesOf(l.id))
    .flatMap((e) => (e.type === 'dialog' ? e.lines : []))
    .filter((l) => isLearner(l) && !GENERIC.test(l.text) && l.text.length < 70)
  return seededShuffle(pool, `${lessonId}:chat`)
}

export function planLesson(lessonId: string, moduleId: string, exercises: readonly Exercise[], course: Pick<Course, 'lessons' | 'exercisesOf' | 'wordOfExercise'>): Step[] {
  const words = exercises.flatMap((e): Word[] => (e.type === 'word' ? [{ ...e, key: audioKeyOf(course.wordOfExercise(e.id)?.id ?? '') }] : []))
  const steps: Step[] = []
  // 1) Tanishuv ikkitadan, orasida eshitib topish
  for (let i = 0; i < words.length; i += 2) {
    const pair = words.slice(i, i + 2)
    pair.forEach((w) => steps.push({ k: 'meet', w }))
    const w = pair[(i / 2) % pair.length]
    const others = seededShuffle(words.filter((x) => x !== w), `${w.id}:o`).slice(0, 3)
    steps.push({ k: 'hear', w, options: seededShuffle([w, ...others], `${w.id}:h`) })
  }
  // 2) Misol gapni eshitib, u haqidagi rasmni topish: gapda darsning boshqa oti boʻlmasin
  const nouns = words.flatMap((w) => nounOf(w) ?? [])
  const clear = words.filter((w) => {
    const n = nounOf(w)
    const s = w.example?.term
    return !!w.image && !!n && !!s && s.includes(n) && !nouns.some((o) => o !== n && !n.includes(o) && s.includes(o))
  })
  const rounds = seededShuffle(clear, `${lessonId}:r`).slice(0, 3)
  const pictured = words.filter((w) => w.image)
  if (rounds.length >= 2 && pictured.length >= 4) {
    // Tokchada avval otlar (faqat rasm yetarli); feʼl va sifatda tarjima ham yoziladi
    const rest = pictured.filter((w) => !rounds.includes(w))
    const shelf = [...rounds, ...rest.filter((w) => nounOf(w)), ...rest.filter((w) => !nounOf(w))].slice(0, 6)
    steps.push({ k: 'order', rounds, shelf: seededShuffle(shelf, `${lessonId}:s`) })
  }
  // 3) der / die / das
  const withArticle = words.filter((w) => nounOf(w))
  if (withArticle.length >= 3) steps.push({ k: 'article', words: seededShuffle(withArticle, `${lessonId}:a`).slice(0, 6) })
  // 4) Boʻshliqni toʻldirish va suhbat — darsning oʻzidagi mashqlar
  for (const ex of exercises) if (ex.type === 'choice') steps.push({ k: 'gap', ex })
  for (const d of exercises) {
    if (d.type !== 'dialog') continue
    const pool = strangers(lessonId, moduleId, course)
    const mine = d.lines.flatMap((l, i) => (isLearner(l) ? [i] : []))
    steps.push({ k: 'chat', d, key: dialogKey(lessonId), wrong: Object.fromEntries(mine.flatMap((i, n) => (pool[n] ? [[i, pool[n]]] : []))) })
  }
  return steps
}

/** Tugagan mavzular: barcha darslari natijada bor. */
export const stageDone = (stage: string, has: (lessonId: string) => boolean, lessons: Course['lessons']) => {
  const ls = lessons.filter((l) => l.moduleId === uyModuleId(stage))
  return ls.length > 0 && ls.every((l) => has(l.id))
}
export const builtCount = (has: (lessonId: string) => boolean, lessons: Course['lessons']) => STAGES.filter((s) => stageDone(s, has, lessons)).length
/** Keyingi dars: birinchi tugallanmagan mavzuning birinchi tugallanmagan darsi. */
export function nextOf(moduleIds: readonly string[], has: (lessonId: string) => boolean, lessons: Course['lessons']) {
  for (const id of moduleIds) {
    const l = lessons.filter((x) => x.moduleId === id).sort((a, b) => a.order - b.order).find((x) => !has(x.id))
    if (l) return l
  }
  return null
}
export const nextUyLesson = (has: (lessonId: string) => boolean, lessons: Course['lessons']) => nextOf(STAGES.map(uyModuleId), has, lessons)

/** Realistik soha mavzulari: daraja (A1 → B1), keyin paketdagi tartib. */
const LEVELS = ['A1', 'A2', 'B1', 'B2']
export const fieldModules = (field: string, modules: Course['modules']) =>
  modules.filter((m) => m.id.startsWith(`${field}-`)).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.order - b.order)
