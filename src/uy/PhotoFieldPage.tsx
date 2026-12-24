import { Link } from 'react-router-dom'
import { IconArrowLeft, IconCheck, IconChevronRight } from '@tabler/icons-react'
import { TestCard } from '../components/german/TestCard'
import { fieldScope, scopeInfo } from '../german/finalTest'
import { useLessons } from '../german/LessonsProvider'
import { lessonsOf } from '../german/logic'
import { useI18n } from '../i18n/I18nProvider'
import type { Direction } from '../content/german'
import { useCourse, useCoursePaths } from '../lang/CourseContext'
import { levelName } from '../lang/text'
import { FROM_MODULE, useBack } from '../lib/useHistoryAnchor'
import { fieldModules, nextOf } from './plan'
import { photoOf } from './scenes'
import './uy.css'

/** Realistik soha sahifasi (0.37.0): tepada navbatdagi mavzu boʻladigan ish joyi, pastda mavzular rasmi bilan. */
export default function PhotoFieldPage({ field }: { field: Direction }) {
  const { lang, t } = useI18n()
  const { results } = useLessons()
  const course = useCourse()
  const paths = useCoursePaths()
  const back = useBack(paths.professions)
  const has = (id: string) => id in results
  const modules = fieldModules(field, course.modules)
  const next = nextOf(modules.map((m) => m.id), has, course.lessons)
  const now = next ? course.moduleById(next.moduleId)! : null
  const isDone = (id: string) => lessonsOf(id, course.lessons).every((l) => has(l.id))
  const done = modules.filter((m) => isDone(m.id)).length
  const levels = [...new Set(modules.map((m) => m.level))]
  const info = scopeInfo(fieldScope(field, course.id), field, course)
  const cover = photoOf(next?.id ?? modules[modules.length - 1]?.id ?? '')
  return (
    <div className="-mx-4 -mt-[max(1rem,env(safe-area-inset-top))]">
      <div className="relative h-[min(46dvh,400px)] bg-surface-2">
        {cover && <img src={cover} alt="" className="h-full w-full object-cover object-[50%_25%]" />}
        <div className="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] flex items-center justify-between">
          <button type="button" onClick={back} aria-label={t('common.back')} className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#17263a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0e3f73]">
            <IconArrowLeft size={24} aria-hidden />
          </button>
          <span className="rounded-xl bg-[#0e3f73] px-3 py-1.5 text-base font-semibold tabular-nums text-white">
            {done} / {modules.length}
          </span>
        </div>
      </div>
      <div className="px-4 pt-4">
        <h1 className="text-base text-ink-2">{t(`dir.${field}`)}</h1>
        <h2 className="text-2xl font-semibold leading-tight">{now ? now.title[lang] : t('foto.allDone')}</h2>
        {next ? (
          <Link to={paths.lesson(next.id)} state={FROM_MODULE} className="uy-big mt-4">
            {t(Object.keys(results).some((id) => id.startsWith(`${field}-`)) ? 'foto.go' : 'foto.start')} · {next.title[lang]}
          </Link>
        ) : (
          <p className="mt-1 text-base text-ink-2">{t('uy.allDoneText')}</p>
        )}
        {levels.map((lv) => (
          <section key={lv} className="mt-7" aria-label={levelName(course, lv, lang)}>
            <h2 className="text-lg font-semibold text-trust-text">{levelName(course, lv, lang)}</h2>
            <ul className="divide-y divide-line">
              {modules.filter((m) => m.level === lv).map((m) => {
                const lessons = lessonsOf(m.id, course.lessons)
                const small = photoOf(m.id, true)
                return (
                  <li key={m.id}>
                    <Link to={paths.module(m.id)} className="flex min-h-[80px] items-center gap-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                      <span className="relative h-[60px] w-[76px] shrink-0">
                        {small && <img src={small} alt="" loading="lazy" className="h-full w-full rounded-xl object-cover object-[50%_20%]" />}
                        {isDone(m.id) && (
                          <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#1f7a4d] text-white">
                            <IconCheck size={16} stroke={3} aria-hidden />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold leading-snug">{m.title[lang]}</span>
                        <span className="mt-1.5 flex gap-1.5" role="img" aria-label={t('german.homeCount', { n: lessons.filter((l) => has(l.id)).length, total: lessons.length })}>
                          {lessons.map((l) => (
                            <i key={l.id} className={`h-2 w-8 rounded-full ${has(l.id) ? 'bg-success' : 'bg-surface-2'}`} />
                          ))}
                        </span>
                      </span>
                      <IconChevronRight size={20} className="shrink-0 text-ink-3" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        {info && (
          <section aria-labelledby="field-test-title" className="space-y-2 pt-6">
            <h2 id="field-test-title" className="text-lg font-semibold text-trust-text">
              {t('ft.fieldSection')}
            </h2>
            <TestCard info={info} results={results} title={t('ft.fieldTitle')} always />
          </section>
        )}
      </div>
    </div>
  )
}
