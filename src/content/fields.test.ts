import { describe, expect, it, vi } from 'vitest'

vi.unmock('./german/packs')
import { lessonsOf } from '../german/logic'
import { COURSES } from '../lang/allCourses'
import { staticModuleCount } from '../lang/ids'
import { fieldOfId, isFieldLoaded, packFieldOf, wantedFields } from './fields'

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
})
