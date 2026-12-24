import { describe, expect, it, vi } from 'vitest'

vi.unmock('../content/german/packs')
import { DE_COURSE as C } from '../lang/de'
import { houseSvg, STAGE_COUNT, STAGES } from './house'
import { faceOf, photoOf } from './scenes'
import { articleOf, builtCount, dialogKey, fieldModules, isLearner, isUyLesson, nextOf, nextUyLesson, planLesson, uyModuleId } from './plan'

const mods = C.modules.filter((m) => m.direction === 'technical' && m.id !== 'a1-m3')
const lessons = C.lessons.filter((l) => isUyLesson(l.id, 'de'))
const plans = lessons.map((l) => ({ l, ex: C.exercisesOf(l.id), steps: planLesson(l.id, l.moduleId, C.exercisesOf(l.id), C) }))
const files = new Set(Object.keys(import.meta.glob('../../public/content/de/audio/*/*.mp3')).map((f) => f.split('/audio/')[1]))
const audio = (k: string) => files.has(`${k}.mp3`)

describe('Uy quramiz: reja', () => {
  it('uyning har qismi — bitta mavzu, hammasi bor', () => {
    expect(STAGE_COUNT).toBe(14)
    expect([...STAGES].map(uyModuleId).sort()).toEqual(mods.map((m) => m.id).sort())
    expect(lessons.filter((l) => l.id.startsWith('technical-'))).toHaveLength(42)
    expect(lessons.filter((l) => l.id.startsWith('care-'))).toHaveLength(54)
  })
  it('har darsda barcha soʻzlar tanishtiriladi, boʻshliq va suhbat mashqlari saqlanadi', () => {
    for (const { l, ex, steps } of plans) {
      const n = (t: string) => ex.filter((e) => e.type === t).length
      expect(steps.filter((s) => s.k === 'meet'), l.id).toHaveLength(n('word'))
      expect(steps.filter((s) => s.k === 'gap'), l.id).toHaveLength(n('choice'))
      expect(steps.filter((s) => s.k === 'chat'), l.id).toHaveLength(n('dialog'))
      for (const s of steps) if (s.k === 'meet') expect(C.wordIdsOfLesson(l.id)).toContain(s.w.key.replace('/', '-'))
    }
  })
  it('eshitish: 4 xil variant, toʻgʻrisi ichida; rasm yoki tarjima bir xil emas', () => {
    for (const { l, steps } of plans) for (const s of steps) {
      if (s.k !== 'hear') continue
      expect(s.options, l.id).toContain(s.w)
      expect(new Set(s.options.map((o) => o.tr.uz)).size, l.id).toBe(4)
    }
  })
  it('gap boʻyicha topish: gapda soʻzning oʻzi bor, tokchadagi boshqa ot yoʻq', () => {
    for (const { l, steps } of plans) for (const s of steps) {
      if (s.k !== 'order') continue
      for (const w of s.rounds) {
        const noun = articleOf(w.term)![2]
        expect(s.shelf, l.id).toContain(w)
        expect(w.example!.term, l.id).toContain(noun)
        for (const o of s.shelf) {
          const other = articleOf(o.term)?.[2]
          if (other && o !== w && !noun.includes(other)) expect(w.example!.term.includes(other), `${l.id}: ${w.term} / ${o.term}`).toBe(false)
        }
      }
    }
  })
  it('suhbat: har javobga boshqa vaziyatdan chalgʻituvchi bor va u toʻgʻri javobdan farq qiladi', () => {
    for (const { l, steps } of plans) for (const s of steps) {
      if (s.k !== 'chat') continue
      s.d.lines.forEach((x, i) => {
        if (!isLearner(x)) return
        expect(s.wrong[i], `${l.id} ${i}`).toBeTruthy()
        expect(s.d.lines.map((y) => y.text)).not.toContain(s.wrong[i].text)
      })
    }
  })
  it('har soʻz, misol va usta gapi uchun ovoz fayli bor', () => {
    const missing: string[] = []
    for (const { l, steps } of plans) for (const s of steps) {
      if (s.k === 'meet') for (const k of [s.w.key, ...(s.w.example ? [`${s.w.key}-x`] : [])]) if (!audio(k)) missing.push(k)
      if (s.k === 'chat') s.d.lines.forEach((x, i) => { if (!isLearner(x) && !audio(`${dialogKey(l.id)}-${i + 1}`)) missing.push(`${dialogKey(l.id)}-${i + 1}`) })
    }
    expect(files.size).toBeGreaterThan(600)
    expect(missing).toEqual([])
  })
  it('uy tugagan mavzular soni boʻyicha oʻsadi, keyingi dars toʻgʻri', () => {
    const none = () => false
    expect(builtCount(none, C.lessons)).toBe(0)
    expect(nextUyLesson(none, C.lessons)?.id).toBe('technical-asboblar-l1')
    const first = (id: string) => id.startsWith('technical-asboblar-')
    expect(builtCount(first, C.lessons)).toBe(1)
    expect(nextUyLesson(first, C.lessons)?.id).toBe('technical-olchov-l1')
    expect(nextUyLesson(() => true, C.lessons)).toBeNull()
  })
  it('realistik soha: har mavzuga ish joyi rasmi (katta va kichik fayl), tartib A1 → B1', () => {
    const scenes = new Set(Object.keys(import.meta.glob('../../public/content/de/scene/*/*.webp')).map((f) => f.replace('../../public/', '')))
    const care = fieldModules('care', C.modules)
    expect(care).toHaveLength(18)
    for (const m of [...care, ...C.lessons.filter((l) => l.id.startsWith('care-'))]) for (const small of [false, true]) expect(scenes.has(photoOf(m.id, small)!), m.id).toBe(true)
    expect(scenes.has(faceOf('care', 'Hamshira')!)).toBe(true)
    expect(care.map((m) => m.level)).toEqual([...care.map((m) => m.level)].sort())
    expect(photoOf('care-ovqat-l3')).toContain('kechki')
    expect(photoOf('technical-asboblar')).toBeNull()
    expect(nextOf(care.map((m) => m.id), () => false, C.lessons)?.id).toBe('care-parvarish-l1')
  })
  it('sahna: qismlar soni boʻyicha', () => {
    const visible = (n: number) => (houseSvg(n).match(/uy-pt "|uy-pt  "/g) ?? []).length
    expect(visible(14)).toBeGreaterThan(visible(3))
    expect(houseSvg(2, 2)).toContain('new')
  })
})
