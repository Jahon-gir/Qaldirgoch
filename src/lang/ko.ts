import { setFieldLoader } from '../content/fields'
import { loadKoPack } from '../content/korean/packs'
import { DIRECTIONS } from '../content/german/types'
import { addKoExercises, KO_LESSONS, KO_LEVELS, KO_MODULES, koExercisesOf } from '../content/korean'
import { normalizeKo } from '../german/answer'
import { extendCourse, makeCourse } from './course'
import { buildVocab } from './words'

/** Koreys tili kursi: Hangul, TOPIK 1–2 kasbiy soʻzlari (nemis kursi sohalari boʻyicha, yoʻnalish profildan). Yozish va artikl yoʻq, yigʻish — boʻgʻinlardan. */
export const KO_COURSE = makeCourse({
  id: 'ko',
  flag: 'kr',
  speechLang: 'ko-KR',
  levels: KO_LEVELS,
  directions: DIRECTIONS,
  modules: KO_MODULES,
  lessons: KO_LESSONS,
  exercisesOf: koExercisesOf,
  vocab: buildVocab({ lessons: KO_LESSONS, exercisesOf: koExercisesOf }),
  gaps: [],
  features: { article: false, write: false, build: 'syllables', pron: true },
  normalize: normalizeKo,
  letterLocale: 'ko'
})

setFieldLoader('ko', async (field) => {
  const part = await loadKoPack(field)
  addKoExercises(part)
  extendCourse(KO_COURSE, part)
})
