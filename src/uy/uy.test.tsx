// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../App'
import { AuthProvider } from '../auth/AuthProvider'
import { LessonsProvider } from '../german/LessonsProvider'
import { WordsProvider } from '../german/WordsProvider'
import { I18nProvider } from '../i18n/I18nProvider'
import { DE_COURSE } from '../lang/de'
import { ProfileProvider } from '../profile/ProfileProvider'
import { ProgressProvider } from '../progress/ProgressProvider'
import { InstallProvider } from '../pwa/InstallProvider'
import { planLesson } from './plan'

vi.unmock('../content/german/packs')

const app = (path: string) => render(
  <I18nProvider><AuthProvider><ProfileProvider><ProgressProvider><LessonsProvider><WordsProvider><InstallProvider>
    <MemoryRouter initialEntries={['/til/kasblar', path]} initialIndex={1}><AppRoutes /></MemoryRouter>
  </InstallProvider></WordsProvider></LessonsProvider></ProgressProvider></ProfileProvider></AuthProvider></I18nProvider>
)
beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('qaldirgoch.onboarded', '1')
})
afterEach(() => { cleanup(); vi.useRealTimers() })
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
const btn = (name: string | RegExp) => screen.getByRole('button', { name })

describe('Uy quramiz: ekran', () => {
  it('soha sahifasi: uy sahnasi, 14 mavzu, boshlash tugmasi', async () => {
    app('/til/kasblar/technical')
    expect(await screen.findByRole('img', { name: /14 qismdan 0 tasi/ }, { timeout: 8000 })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Boshlash: Asboblar' }).getAttribute('href')).toBe('/til/dars/technical-asboblar-l1')
    fireEvent.click(btn(/Tom ishlari/))
    expect(screen.getAllByRole('link', { name: /^Tom ishlari, / })).toHaveLength(3)
  })

  it('Parvarish: ish joyi rasmi, darajalar, keyingi dars va mavzular', async () => {
    app('/til/kasblar/care')
    expect((await screen.findByRole('link', { name: /^Boshlash/ }, { timeout: 8000 })).getAttribute('href')).toBe('/til/dars/care-parvarish-l1')
    expect(document.querySelector('img')!.getAttribute('src')).toBe('content/de/scene/care/parda.webp')
    expect(screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/til/modul/care-'))).toHaveLength(18)
  })

  it('dars oxirigacha oʻynaladi: natija, takrorlash qutisi saqlanadi; mavzu tugasa uyga qism qoʻshiladi', async () => {
    const id = 'technical-asboblar-l3'
    const done = (x: string) => ({ lessonId: x, score: 1, total: 1, completedAt: '2026-12-01T00:00:00.000Z' })
    localStorage.setItem('qaldirgoch.lessons', JSON.stringify({ 'technical-asboblar-l1': done('technical-asboblar-l1'), 'technical-asboblar-l2': done('technical-asboblar-l2') }))
    app(`/til/dars/${id}`)
    await screen.findByRole('button', { name: 'Davom etish' }, { timeout: 8000 })
    vi.useFakeTimers()
    const steps = planLesson(id, 'technical-asboblar', DE_COURSE.exercisesOf(id), DE_COURSE)
    let failed = false
    for (const s of steps) {
      if (s.k === 'meet') {
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(s.w.term)
        fireEvent.click(btn('Davom etish'))
      } else if (s.k === 'hear') {
        if (!failed) { fireEvent.click(btn(s.options.find((o) => o !== s.w)!.tr.uz)); failed = true }
        fireEvent.click(btn(s.w.tr.uz)); wait(900)
      } else if (s.k === 'order') for (const w of s.rounds) { fireEvent.click(btn(w.tr.uz)); wait(2000) }
      else if (s.k === 'article') for (const w of s.words) { fireEvent.click(btn(w.term.slice(0, 3))); wait(1200) }
      else if (s.k === 'gap') { fireEvent.click(btn(s.ex.options.find((o) => o.correct)!.text)); wait(1300) }
      else {
        s.d.lines.forEach((l) => { if (l.speaker.uz === 'Siz') { fireEvent.click(btn(l.text)); wait(1000) } else wait(1600) })
        wait(2500)
      }
    }
    expect(screen.getByRole('heading', { name: 'Asboblar furgoni' })).toBeTruthy()
    expect(screen.getByRole('img', { name: /14 qismdan 1 tasi/ })).toBeTruthy()
    const r = JSON.parse(localStorage.getItem('qaldirgoch.lessons')!)[id]
    expect(r.total - r.score).toBe(1) // bitta xato bir marta sanaldi
    expect(Object.keys(JSON.parse(localStorage.getItem('qaldirgoch.words')!))).toEqual(expect.arrayContaining(DE_COURSE.wordIdsOfLesson(id)))
  })
})
