import { describe, expect, it, vi } from 'vitest'

vi.unmock('../german/packs')
import { KO_LEVELS } from '../korean'
import { LEVELS } from '../german/types'
import { ALL_WORD_IDS } from '../../lang/allCourses'
import { LESSON_ICON_NAMES } from '../../components/german/iconNames'
import { PACK_RULES } from './rules'
import { validatePacks } from './validate'
import { packsToCourse } from './toCourse'
import type { ContentPack } from './types'

/** Repodagi barcha paketlar (src/content/packs/<til>/<soha>.json). Hozircha ilovaga ulanmagan. */
const files = import.meta.glob<ContentPack>('../packs/*/*.json', { eager: true, import: 'default' })
const byCourse = new Map<string, ContentPack[]>()
for (const [path, pack] of Object.entries(files)) {
  const course = path.split('/').slice(-2)[0]
  byCourse.set(course, [...(byCourse.get(course) ?? []), pack])
}

describe('kasbiy kontent paketlari', () => {
  it('har bir paket qoidalarga mos (rasm/audio fayllari content:check skriptida tekshiriladi)', () => {
    for (const [course, packs] of byCourse) {
      const rules = PACK_RULES[course]
      expect(rules, `nomaʼlum til papkasi: ${course}`).toBeDefined()
      expect(validatePacks(packs, rules).filter((i) => i.level === 'error')).toEqual([])
    }
  })

  it('paket soʻzlari oʻzaro takrorlanmaydi', () => {
    const ids = [...byCourse.values()].flat().flatMap((p) => p.words.map((w) => w.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('ilovaga chiqqan paket soʻzlari lugʻatda aynan paket id si bilan (progress shu id bilan saqlanadi)', () => {
    const live = [...byCourse.values()].flat().flatMap((p) => p.words.filter((w) => w.status !== 'draft').map((w) => w.id))
    expect(live.filter((id) => !ALL_WORD_IDS.has(id))).toEqual([])
  })

  it('dialoglar: har birida savol chiqadi (soʻzlovchi almashadi), ilovada vaziyatning oxirgi darsida', () => {
    const course = packsToCourse([...byCourse.values()].flat().filter((p) => p.course === 'de'))
    for (const p of byCourse.get('de') ?? []) {
      for (const s of p.situations.filter((x) => x.dialog && x.dialog.status !== 'draft')) {
        const lessons = course.lessons.filter((l) => l.moduleId === `${p.field}-${s.id}`)
        const last = course.exercises[lessons[lessons.length - 1].id]
        const d = last[last.length - 1]
        expect(d.type, `${p.field}-${s.id}`).toBe('dialog')
        if (d.type === 'dialog') expect(d.check, `${p.field}-${s.id}: savol yoʻq`).toBeDefined()
        // 2-dialog (0.24.0): modulda 2 ta dialog, ikkalasida savol
        const all = lessons.flatMap((l) => course.exercises[l.id]).filter((e) => e.type === 'dialog')
        const want = s.dialog2 && s.dialog2.status !== 'draft' ? 2 : 1
        expect(all.length, `${p.field}-${s.id}: dialoglar soni`).toBe(want)
        for (const e of all) if (e.type === 'dialog') expect(e.check, `${p.field}-${s.id} ${e.id}: savol yoʻq`).toBeDefined()
      }
    }
  })

  it('dialog savolida toʻgʻri javob doim bir joyda turmaydi', () => {
    const course = packsToCourse([...byCourse.values()].flat().filter((p) => p.course === 'de'))
    const at = Object.values(course.exercises).flat().flatMap((e) => (e.type === 'dialog' && e.check ? [e.check.options.indexOf(e.check.answer)] : []))
    expect(at.length).toBeGreaterThan(0)
    for (const pos of [0, 1, 2]) expect(at.filter((x) => x === pos).length, `${pos}-joy`).toBeLessThan(at.length * 0.6)
    if (at.length >= 6) expect(new Set(at).size).toBe(3)
  })

  it('ikonkalar darslar roʻyxatida bor (aks holda umumiy belgi chiqadi)', () => {
    const bad = [...byCourse.values()].flat().flatMap((p) => p.words.filter((w) => w.icon && !LESSON_ICON_NAMES.has(w.icon)).map((w) => `${w.id}: ${w.icon}`))
    expect(bad).toEqual([])
  })
})

describe('import qoidalari kurslar bilan mos', () => {
  it('nemis darajalari: kursdagi A1, A2, B1 + Pflege uchun B2', () => {
    expect(PACK_RULES.de.levels).toEqual([...LEVELS, 'B2'])
  })
  it('koreys darajalari KO_LEVELS bilan bir xil', () => {
    expect(PACK_RULES.ko.levels).toEqual(KO_LEVELS.map((l) => l.id))
  })
  it('nemischa id prefikssiz, koreyscha "ko-" (registry.courseIdOfWord bilan mos)', () => {
    expect(PACK_RULES.de.prefix).toBe('')
    expect(PACK_RULES.ko.prefix).toBe('ko-')
  })
})
