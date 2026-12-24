import { describe, expect, it, vi } from 'vitest'

vi.unmock('./german/packs')
import { lessonsOf } from '../german/logic'
import { COURSES } from '../lang/allCourses'
import { staticModuleCount } from '../lang/ids'
import { extendCourse, makeCourse } from '../lang/course'
import { DE_COURSE } from '../lang/de'
import { DE_PACKS } from './german/packs'
import { packsToCourse } from './pack/toCourse'
import { fieldOfId, fieldOfPath, isFieldLoaded, packFieldOf, wantedFields } from './fields'

describe('soha paketlarini tanlab yuklash', () => {
  it('id dan soha', () => {
    expect(fieldOfId('care-parvarish-l1', 'de')).toBe('care')
    expect(fieldOfId('test:field-metal', 'de')).toBe('metal')
    expect(fieldOfId('test:care-dori', 'de')).toBe('care')
    expect(fieldOfId('a1-m1-l1', 'de')).toBeUndefined()
    expect(fieldOfId('ko-care-dori-l1', 'de')).toBeUndefined()
    expect(fieldOfId('ko-care-dori-l1', 'ko')).toBe('care')
    expect(fieldOfId('test:ko-field-food', 'ko')).toBe('food')
    expect(fieldOfId('care-parvarish-l1', 'ko')).toBeUndefined()
  })
  it('paket fayli nomidan soha', () => {
    expect(packFieldOf('../packs/de/care.json')).toBe('care')
  })
  it('testlarda hamma soha yuklanadi', () => {
    expect(wantedFields('de')).toBe('all')
    expect(isFieldLoaded('de', 'food')).toBe(true)
  })
  it('Kasblar roʻyxatidagi statik modul soni kursdagi bilan bir xil', () => {
    for (const c of COURSES) {
      for (const d of (c.directions ?? []).filter((x) => x !== 'general')) {
        const live = c.modules.filter((m) => m.direction === d && lessonsOf(m.id, c.lessons).length > 0).length
        expect(staticModuleCount(c.id, d), `${c.id}/${d}`).toBe(live)
      }
    }
  })
  it('manzildan kerakli soha', () => {
    expect(fieldOfPath('/til/kasblar/care', 'de')).toBe('care')
    expect(fieldOfPath('/til/dars/technical-asboblar-l1', 'de')).toBe('technical')
    expect(fieldOfPath('/til/ko/test/ko-field-food', 'ko')).toBe('food')
    expect(fieldOfPath('/til/kasblar', 'de')).toBeUndefined()
    expect(fieldOfPath('/til/dars/a1-m1-l1', 'de')).toBeUndefined()
  })
  it('soha kursga joyida qoʻshiladi: natija birdan yuklangan kurs bilan bir xil', () => {
    const part = packsToCourse(DE_PACKS.filter((p) => p.field === 'technical'))
    const c = makeCourse({ ...DE_COURSE, modules: [], lessons: [], vocab: [], gaps: [], exercisesOf: (id) => part.exercises[id] ?? [] })
    expect(c.moduleById('technical-asboblar')).toBeUndefined()
    extendCourse(c, part)
    extendCourse(c, part) // ikkinchi marta — takror yoʻq
    expect(c.modules).toHaveLength(14)
    expect(c.lessonById('technical-asboblar-l1')?.moduleId).toBe('technical-asboblar')
    expect(c.wordById('technical-asboblar-hammer')?.term).toBe('der Hammer')
    const full = DE_COURSE.vocab.filter((w) => w.moduleId.startsWith('technical-')).map((w) => w.id).sort()
    expect(c.vocab.map((w) => w.id).sort()).toEqual(full)
    expect(c.wordIdsOfLesson('technical-asboblar-l1')).toEqual(DE_COURSE.wordIdsOfLesson('technical-asboblar-l1'))
  })
})
