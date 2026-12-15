import type { ChoiceExercise, DialogExercise, Direction, Exercise, L3, Lesson, MatchExercise, Module, WordExercise } from '../german/types'
import type { ContentPack, PackDialog, PackWord } from './types'

/**
 * Paketlar → kurs modullari, darslari va mashqlari. Shu bilan kasbiy soʻzlar mavjud tizimga toʻliq ulanadi:
 * Lugʻat, takrorlash (SRS), barcha mashq usullari, modul yakuniy testi — yangi yodlash tizimi yoʻq.
 *
 * - Bitta vaziyat = bitta modul: id "<soha>-<vaziyat>", yoʻnalish = soha (general — hammaga, qolgani — tanlangan yoʻnalishga).
 * - Darslar: soʻzlar WORDS_PER_LESSON tadan; id "<modul>-l<n>". Har darsda soʻz kartalari + juftlash (≥ 3 soʻz).
 * - Lugʻat id'si (buildVocab: "<modul>-<slug>") paketdagi soʻz id'siga teng — progress shu id bilan saqlanadi.
 * - Qoralama (draft) soʻzlar ilovaga chiqmaydi (CLAUDE.md 5-qoida). Qolgan soʻzi yoʻq vaziyat — modul yoʻq.
 */
export const WORDS_PER_LESSON = 6
/** Paket modullari asosiy kurs modullaridan keyin: order = soha tartibi × 100 + vaziyat tartibi. */
export const PACK_ORDER_BASE = 100
export const FALLBACK_ICON = 'abc'

const PART: L3 = { uz: '{n}-qism', 'uz-Cyrl': '{n}-қисм', ru: 'Часть {n}' }
const MATCH_PROMPT: L3 = {
  uz: 'Juftlarni toping: avval chapdan, keyin oʻngdan tanlang',
  'uz-Cyrl': 'Жуфтларни топинг: аввал чапдан, кейин ўнгдан танланг',
  ru: 'Найдите пары: сначала слева, потом справа'
}

const FILL: L3 = { uz: 'Boʻshliqni toʻldiring', 'uz-Cyrl': 'Бўшлиқни тўлдиринг', ru: 'Заполните пропуск' }
/** Bir darsda nechta "boʻshliqni toʻldiring" mashqi. */
export const CHOICES_PER_LESSON = 2

/** Artikl bilan yozilgan ot ("der Hammer") → "Hammer"; boshqa soʻz — null. */
const nounOf = (w: PackWord) => (w.article ? w.term.slice(w.article.length + 1) : null)
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Misol gapdan "boʻshliqni toʻldiring": ot misolda aynan shu shaklda (butun soʻz) boʻlsa, oʻrniga ___.
 * Tarjima koʻrsatiladi — toʻgʻri javob bir maʼnoli. Chalgʻituvchilar — shu darsdagi boshqa otlar.
 * Ot boʻlmasa, misol boʻlmasa yoki shakl oʻzgargan boʻlsa (Nägel, Sicherheitsschuhe) — mashq yoʻq.
 */
export function choicesFrom(chunk: readonly PackWord[], lessonId: string, startIndex: number): ChoiceExercise[] {
  const nouns = chunk.flatMap((w) => {
    const n = nounOf(w)
    return n ? [{ w, n }] : []
  })
  const out: ChoiceExercise[] = []
  for (const { w, n } of nouns) {
    if (out.length >= CHOICES_PER_LESSON || !w.example) continue
    const re = new RegExp(`(^|[^\\p{L}])${escapeRe(n)}(?=$|[^\\p{L}])`, 'u')
    if (!re.test(w.example.term)) continue
    const others = nouns.filter((x) => x.n !== n && !w.example!.term.includes(x.n)).map((x) => x.n)
    if (others.length < 2) continue
    const k = out.length
    const distract = [others[k % others.length], others[(k + 1) % others.length]]
    const answer = (startIndex + k) % 3
    const options = [...distract]
    options.splice(answer, 0, n)
    const id = `${lessonId}-e${startIndex + k}`
    out.push({
      type: 'choice',
      id,
      prompt: FILL,
      sentence: w.example.term.replace(re, (_m, pre: string) => `${pre}___`),
      full: w.example.term,
      translation: w.example.tr,
      options: options.map((text, i) => ({ id: `${id}-o${i + 1}`, text, correct: i === answer })),
      explain: { uz: `«${n}» — ${w.tr.uz}.`, 'uz-Cyrl': `«${n}» — ${w.tr['uz-Cyrl']}.`, ru: `«${n}» — ${w.tr.ru}.` }
    })
  }
  return out
}

/**
 * Dialog → mashq. Birinchi soʻzlovchi (usta, xodim) chapda, oʻrganuvchi oʻngda. Savol: soʻzlovchi almashadigan juft,
 * javobni oʻrganuvchi (birinchi soʻzlovchi emas) aytadi, birinchi juftdan keyingisi (salomlashuvdan keyingi asosiy gap).
 * Variantlar: toʻgʻri javob + shu dialogning boshqa 2 replikasi (avval javob bergan kishiniki).
 * Toʻgʻri javob joyi mashq id'sidan (har dialogda boshqacha, lekin har safar bir xil) — doim bir joyda turmasin.
 */
/** Satrdan 0, 1 yoki 2 (barqaror). */
export const slot = (s: string): number => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h % 3
}

export function dialogExercise(d: PackDialog, id: string): DialogExercise {
  const lines = d.lines.map((l) => ({ speaker: l.speaker, text: l.de, tr: l.tr }))
  const pairs: number[] = []
  for (let i = 0; i + 1 < lines.length; i++) if (lines[i].speaker.uz !== lines[i + 1].speaker.uz) pairs.push(i)
  const ex: DialogExercise = { type: 'dialog', id, lines }
  if (pairs.length === 0) return ex
  const mine = pairs.filter((i) => lines[i + 1].speaker.uz !== lines[0].speaker.uz)
  const ask = mine.find((i) => i > 0) ?? mine[0] ?? pairs[Math.min(1, pairs.length - 1)]
  const answer = ask + 1
  const rest = lines.map((_, i) => i).filter((i) => i !== ask && i !== answer && lines[i].text !== lines[answer].text)
  const same = rest.filter((i) => lines[i].speaker.uz === lines[answer].speaker.uz)
  const distract = [...same, ...rest.filter((i) => !same.includes(i))].slice(0, 2)
  if (distract.length < 2) return ex
  const options = [...distract]
  options.splice(slot(id), 0, answer)
  return { ...ex, check: { ask, answer, options } }
}

export type PackCourse = { modules: Module[]; lessons: Lesson[]; exercises: Record<string, Exercise[]> }

/** Bitta darsli vaziyatda dars nomi = vaziyat nomi; koʻp darsli boʻlsa "1-qism", "2-qism" (modul nomi tepada koʻrinib turadi). */
const partTitle = (title: L3, n: number, total: number): L3 =>
  total === 1 ? title : { uz: PART.uz.replace('{n}', String(n)), 'uz-Cyrl': PART['uz-Cyrl'].replace('{n}', String(n)), ru: PART.ru.replace('{n}', String(n)) }

function toWord(w: PackWord, id: string, icons?: ReadonlySet<string>): WordExercise {
  return {
    type: 'word',
    id,
    term: w.term,
    slug: w.slug,
    tr: w.tr,
    pron: w.pron ?? { uz: '', 'uz-Cyrl': '', ru: '' },
    icon: w.icon && (!icons || icons.has(w.icon)) ? w.icon : FALLBACK_ICON,
    ...(w.example && { example: w.example }),
    ...(w.audio && { audioUrl: w.audio }),
    ...(w.plural && { plural: w.plural }),
    ...(w.image && { image: w.image }),
    ...(w.safety && { safety: true })
  }
}

/** prefix — kurs id prefiksi (koreyscha "ko-"): modul va dars id'lari nemischa bilan toʻqnashmasin (src/lang/types.ts). */
export function packsToCourse(packs: readonly ContentPack[], opts: { icons?: ReadonlySet<string>; prefix?: string } = {}): PackCourse {
  const out: PackCourse = { modules: [], lessons: [], exercises: {} }
  for (const p of [...packs].sort((a, b) => a.order - b.order)) {
    for (const s of [...p.situations].sort((a, b) => a.order - b.order)) {
      const words = p.words.filter((w) => w.situation === s.id && w.status !== 'draft')
      if (words.length === 0) continue
      const moduleId = `${opts.prefix ?? ''}${p.field}-${s.id}`
      const dialog = s.dialog && s.dialog.status !== 'draft' ? s.dialog : undefined
      const dialog2 = dialog && s.dialog2 && s.dialog2.status !== 'draft' ? s.dialog2 : undefined
      out.modules.push({
        id: moduleId,
        level: s.level,
        direction: p.field as Direction,
        order: p.order * PACK_ORDER_BASE + s.order,
        status: words.every((w) => w.status === 'approved') && (!dialog || dialog.status === 'approved') && (!dialog2 || dialog2.status === 'approved') ? 'approved' : 'review',
        title: s.title
      })
      const chunks: PackWord[][] = []
      for (let i = 0; i < words.length; i += WORDS_PER_LESSON) chunks.push(words.slice(i, i + WORDS_PER_LESSON))
      // Oxirgi dars juda kichik boʻlsa (1–2 soʻz), oldingisiga qoʻshiladi
      if (chunks.length > 1 && chunks[chunks.length - 1].length < 3) chunks[chunks.length - 2].push(...chunks.pop()!)
      // 2-dialog — 2-darsning oxirida (3+ darsli vaziyatda); kamroq darsda — oxirgi darsda 1-dialogdan keyin
      const dialog2At = chunks.length >= 3 ? 1 : chunks.length - 1
      chunks.forEach((chunk, i) => {
        const lessonId = `${moduleId}-l${i + 1}`
        out.lessons.push({ id: lessonId, moduleId, title: partTitle(s.title, i + 1, chunks.length), kind: 'words', minutes: Math.max(3, Math.ceil(chunk.length * 0.8)), order: i + 1 })
        const ex: Exercise[] = chunk.map((w, k) => toWord(w, `${lessonId}-e${k + 1}`, opts.icons))
        if (chunk.length >= 3) {
          const m: MatchExercise = {
            type: 'match',
            id: `${lessonId}-e${chunk.length + 1}`,
            prompt: MATCH_PROMPT,
            pairs: chunk.slice(0, 5).map((w, k) => ({ id: `${lessonId}-e${chunk.length + 1}-p${k + 1}`, term: w.term, tr: w.tr }))
          }
          ex.push(m)
        }
        ex.push(...choicesFrom(chunk, lessonId, ex.length + 1))
        // Dialog — vaziyatning oxirgi darsi oxirida (soʻzlar oʻrganilgach)
        if (dialog && i === chunks.length - 1) ex.push(dialogExercise(dialog, `${lessonId}-e${ex.length + 1}`))
        if (dialog2 && i === dialog2At) ex.push(dialogExercise(dialog2, `${lessonId}-e${ex.length + 1}`))
        out.exercises[lessonId] = ex
      })
    }
  }
  return out
}
