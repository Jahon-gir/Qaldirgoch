import { describe, expect, it } from 'vitest'
import { DE_COURSE } from '../../lang/de'
import { KO_COURSE } from '../../lang/ko'
import { resultIdsOf } from '../../lang/registry'
import { KO_PACKS, KO_PACK_COURSE } from './packs'

/** Koreys kasbiy paketlari (nemis kursi sohalari asosida, mutaxassis tekshirgan soʻzlar). */
const words = KO_PACKS.flatMap((p) => p.words)
const shown = words.filter((w) => w.status !== 'draft')

describe('koreys kasbiy paketlari', () => {
  it('10 soha, nemis kursidagi kabi', () => {
    expect(KO_PACKS.map((p) => p.field)).toEqual(['general', 'care', 'technical', 'hospitality', 'logistics', 'metal', 'cleaning', 'agriculture', 'retail', 'food'])
    expect(words).toHaveLength(3460)
  })
  it('barcha id "ko-" bilan boshlanadi va nemischa id bilan toʻqnashmaydi', () => {
    for (const m of KO_PACK_COURSE.modules) expect(m.id.startsWith('ko-'), m.id).toBe(true)
    for (const l of KO_PACK_COURSE.lessons) expect(l.id.startsWith('ko-'), l.id).toBe(true)
    for (const w of words) expect(w.id.startsWith('ko-'), w.id).toBe(true)
    const de = new Set([...resultIdsOf(DE_COURSE), ...DE_COURSE.vocab.map((w) => w.id)])
    for (const id of [...resultIdsOf(KO_COURSE), ...KO_COURSE.vocab.map((w) => w.id)]) expect(de.has(id), id).toBe(false)
  })
  it('lugʻat id = paketdagi soʻz id (progress shu id bilan saqlanadi)', () => {
    const vocab = new Set(KO_COURSE.vocab.map((w) => w.id))
    for (const w of shown) expect(vocab.has(w.id), w.id).toBe(true)
  })
  it('har soʻz koreyscha, oʻqilishi uch tilda; nemischa misol va dialog yoʻq', () => {
    for (const w of words) {
      expect(w.term, w.id).toMatch(/\p{Script=Hangul}/u)
      expect(w.term, w.id).not.toMatch(/\b(der|die|das)\b/)
      expect(w.pron?.uz, w.id).toMatch(/[a-z]/)
      expect(w.pron?.['uz-Cyrl'], w.id).toMatch(/\p{Script=Cyrillic}/u)
      expect(w.pron?.ru, w.id).toMatch(/\p{Script=Cyrillic}/u)
      expect(w.example, w.id).toBeUndefined()
    }
    for (const p of KO_PACKS) for (const s of p.situations) expect(s.dialog, s.id).toBeUndefined()
  })
  it('Koreyada boʻlmagan 4 tushuncha ilovaga chiqmaydi', () => {
    expect(words.filter((w) => w.status === 'draft').map((w) => w.slug).sort()).toHaveLength(4)
  })
  it('rasmlar nemis kursidan (fayllar borligini content:check tekshiradi)', () => {
    for (const w of words) {
      if (!w.image) continue
      expect(w.image.src.startsWith('content/de/img/'), w.id).toBe(true)
    }
  })
  it('darajalar: A1–A2 → TOPIK 1, B1 → TOPIK 2', () => {
    expect(new Set(KO_PACK_COURSE.modules.map((m) => m.level))).toEqual(new Set(['ko-T1', 'ko-T2']))
  })
})
