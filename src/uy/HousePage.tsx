import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconArrowLeft, IconCheck, IconChevronDown, IconPlayerPlayFilled } from '@tabler/icons-react'
import { TestCard } from '../components/german/TestCard'
import { fieldScope, scopeInfo } from '../german/finalTest'
import { useLessons } from '../german/LessonsProvider'
import { lessonsOf } from '../german/logic'
import { useI18n } from '../i18n/I18nProvider'
import type { Key } from '../i18n/uz'
import { useCourse, useCoursePaths } from '../lang/CourseContext'
import { FROM_MODULE, useBack } from '../lib/useHistoryAnchor'
import { houseSvg, STAGE_COUNT, STAGES } from './house'
import { builtCount, nextUyLesson, stageDone, UY_FIELD, uyModuleId } from './plan'
import './uy.css'

export const partName = (n: number) => `uy.p${n}` as Key

/** Qurilish sohasi (/til/kasblar/technical): 14 mavzu = uyning 14 qismi. */
export default function HousePage() {
  const { lang, t } = useI18n()
  const { results } = useLessons()
  const course = useCourse()
  const paths = useCoursePaths()
  const back = useBack(paths.professions)
  const has = (id: string) => id in results
  const built = builtCount(has, course.lessons)
  const next = nextUyLesson(has, course.lessons)
  const nextStage = next && STAGES.find((s) => uyModuleId(s) === next.moduleId)
  const [open, setOpen] = useState<string | null>(null)
  /** "Tayyor uyni koʻrish": qismlar birma-bir tushadi, keyin haqiqiy holatga qaytadi. */
  const [film, setFilm] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (film === null) return
    timer.current = window.setTimeout(() => setFilm(film < STAGE_COUNT ? film + 1 : null), film < STAGE_COUNT ? 620 : 3500)
    return () => window.clearTimeout(timer.current)
  }, [film])
  const n = film ?? built
  const info = scopeInfo(fieldScope(UY_FIELD, course.id), UY_FIELD, course)
  const doneIn = next ? lessonsOf(next.moduleId, course.lessons).filter((l) => has(l.id)).length : 0
  const total = next ? lessonsOf(next.moduleId, course.lessons).length : 0

  return (
    <div className="-mx-4 -mt-[max(1rem,env(safe-area-inset-top))]">
      <div className="uy-scene relative h-[min(50dvh,420px)]">
        <div className="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 flex items-center gap-1 text-[#0b2a4a]">
          <button type="button" onClick={back} aria-label={t('common.back')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0e3f73]">
            <IconArrowLeft size={24} aria-hidden />
          </button>
          <h1 className="min-w-0 flex-1 px-1 text-2xl font-semibold leading-tight">{t('uy.title')}</h1>
          <span className="rounded-xl bg-[#0e3f73] px-3 py-1.5 text-base font-semibold tabular-nums text-white">
            {n} / {STAGE_COUNT}
          </span>
        </div>
        <div className="h-full" dangerouslySetInnerHTML={{ __html: houseSvg(n, film ?? 0, t('uy.sceneLabel', { n, total: STAGE_COUNT })) }} />
      </div>

      <div className="space-y-3 px-4 pt-4">
        <div>
          <h2 className="text-xl font-semibold leading-tight">{next ? (built === 0 && doneIn === 0 ? t('uy.first') : t('uy.nextPart', { part: t(partName(built + 1)) })) : t('uy.allDone')}</h2>
          <p className="mt-1 text-base text-ink-2">{next ? (doneIn > 0 ? t('uy.left', { n: total - doneIn }) : t('uy.how')) : t('uy.allDoneText')}</p>
        </div>
        {next && nextStage && (
          <Link to={paths.lesson(next.id)} state={FROM_MODULE} className="uy-big flex items-center justify-center text-center">
            {t(built === 0 && doneIn === 0 ? 'uy.start' : 'uy.go', { name: course.moduleById(next.moduleId)!.title[lang] })}
          </Link>
        )}
        {built < STAGE_COUNT && (
          <button type="button" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setFilm(1) }} className="mx-auto block min-h-[44px] px-4 text-base font-semibold text-trust-text">
            {t('uy.film')}
          </button>
        )}
        <ol className="divide-y divide-line border-y border-line">
          {STAGES.map((s, i) => {
            const m = course.moduleById(uyModuleId(s))
            if (!m) return null
            const lessons = lessonsOf(m.id, course.lessons)
            const done = stageDone(s, has, course.lessons)
            const now = nextStage === s
            const isOpen = open === s
            const test = scopeInfo(m.id, UY_FIELD, course)
            return (
              <li key={s}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s)} className="flex min-h-[64px] w-full items-center gap-3 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-semibold ${done ? 'bg-success text-surface' : now ? 'bg-[#ffc93c] text-[#3b2a00]' : 'bg-trust-soft text-trust-text'}`}>{done ? <IconCheck size={22} stroke={3} aria-hidden /> : i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold">{m.title[lang]}</span>
                    <span className="mt-1.5 flex gap-1.5" role="img" aria-label={t('german.homeCount', { n: lessons.filter((l) => has(l.id)).length, total: lessons.length })}>
                      {lessons.map((l) => (
                        <i key={l.id} className={`h-2 w-8 rounded-full ${has(l.id) ? 'bg-success' : 'bg-surface-2'}`} />
                      ))}
                    </span>
                  </span>
                  <IconChevronDown size={20} className={`shrink-0 text-ink-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {isOpen && (
                  <div className="space-y-2 pb-3">
                    <div className="grid grid-cols-3 gap-2">
                      {lessons.map((l) => (
                        <Link key={l.id} to={paths.lesson(l.id)} state={FROM_MODULE} aria-label={`${m.title[lang]}, ${l.title[lang]}`} className={`flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl text-base font-semibold ${has(l.id) ? 'bg-success-soft text-success-text' : 'bg-trust-soft text-trust-text'}`}>
                          {has(l.id) ? <IconCheck size={18} stroke={3} aria-hidden /> : <IconPlayerPlayFilled size={16} aria-hidden />}
                          {l.title[lang]}
                        </Link>
                      ))}
                    </div>
                    {test && <TestCard info={test} results={results} title={t('ft.moduleTitle', { n: i + 1 })} />}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        {info && <TestCard info={info} results={results} title={t('ft.fieldTitle')} always />}
      </div>
    </div>
  )
}
