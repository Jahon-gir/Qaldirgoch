import type { GapItem } from '../content/german/gaps'
import type { PackCourse } from '../content/pack/toCourse'
import type { Course, CourseDef } from './types'
import { buildVocab, lessonWordIds } from './words'

type Internals = {
  modules: Map<string, Course['modules'][number]>
  lessons: Map<string, Course['lessons'][number]>
  words: Map<string, Course['vocab'][number]>
  byExercise: Map<string, Course['vocab'][number]>
  gaps: Map<string, GapItem>
}
const internals = new WeakMap<Course, Internals>()

/** Kurs taʼrifiga qidiruv funksiyalarini qoʻshadi (bir marta, Map bilan). */
export function makeCourse(def: CourseDef): Course {
  const modules = new Map(def.modules.map((m) => [m.id, m]))
  const lessons = new Map(def.lessons.map((l) => [l.id, l]))
  const words = new Map(def.vocab.map((w) => [w.id, w]))
  const byExercise = new Map(def.vocab.map((w) => [w.exerciseId, w]))
  const gaps = new Map(def.gaps.map((g) => [g.id, g]))
  const course: Course = {
    ...def,
    moduleById: (id) => modules.get(id),
    lessonById: (id) => lessons.get(id),
    wordById: (id) => words.get(id),
    wordOfExercise: (id) => byExercise.get(id),
    gapById: (id) => gaps.get(id),
    wordIdsOfLesson: (id) => lessonWordIds(def, id)
  }
  internals.set(course, { modules, lessons, words, byExercise, gaps })
  return course
}

/** Yangi soha paketini kursga joyida qoʻshadi (0.35.3): massivlar va qidiruv jadvallari toʻldiriladi. Mashqlarni kontent oʻzi qoʻshadi. */
export function extendCourse(course: Course, part: PackCourse, gapsOf: (part: PackCourse, vocab: Course['vocab']) => GapItem[] = () => []) {
  const x = internals.get(course)
  if (!x || part.modules.every((m) => x.modules.has(m.id))) return
  const vocab = buildVocab({ lessons: part.lessons, exercisesOf: (id) => part.exercises[id] ?? [] })
  const gaps = gapsOf(part, vocab)
  ;(course.modules as Course['modules'][number][]).push(...part.modules)
  ;(course.lessons as Course['lessons'][number][]).push(...part.lessons)
  ;(course.vocab as Course['vocab'][number][]).push(...vocab)
  ;(course.gaps as GapItem[]).push(...gaps)
  for (const m of part.modules) x.modules.set(m.id, m)
  for (const l of part.lessons) x.lessons.set(l.id, l)
  for (const w of vocab) {
    x.words.set(w.id, w)
    x.byExercise.set(w.exerciseId, w)
  }
  for (const g of gaps) x.gaps.set(g.id, g)
}
