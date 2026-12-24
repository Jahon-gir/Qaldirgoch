import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { IconVolume, IconX } from '@tabler/icons-react'
import { ConfirmExit } from '../components/german/ConfirmExit'
import type { ChoiceExercise, DialogLine, Direction, L3, Lesson } from '../content/german'
import { useLessons } from '../german/LessonsProvider'
import { seededShuffle, summarize, type Outcome } from '../german/logic'
import { useWords } from '../german/WordsProvider'
import { useI18n } from '../i18n/I18nProvider'
import { useCourse, useCoursePaths } from '../lang/CourseContext'
import { FROM_MODULE, useBackToModule, useHistoryAnchor } from '../lib/useHistoryAnchor'
import { useFeedback } from '../ui/useFeedback'
import { houseSvg, STAGES } from './house'
import { partName } from './HousePage'
import { articleOf, audioKeyOf, builtCount, fieldModules, isLearner, nextOf, nextUyLesson, planLesson, playField, UY_FIELD, type Step, type Word } from './plan'
import { faceOf, photoOf } from './scenes'
import { preloadVoice, useVoice } from './voice'
import './uy.css'

type Mark = (ok: boolean, key: string, de: string, tr: L3) => void
/** photo — realistik soha: mavzu boʻladigan ish joyi rasmi (sokin koʻrinish); null — qurilish. */
type StepProps = { photo: string | null; field: string; voice: (key: string, text: string) => void; mark: Mark; next: () => void }

const COLORS: Record<Step['k'], string> = { meet: '#b8431a', hear: '#0e3f73', order: '#1f6246', article: '#17324f', gap: '#5b3a8c', chat: '#1f628f' }

/** Kechiktirilgan amal: ekran yopilsa bekor boʻladi. */
function useLater() {
  const ids = useRef<number[]>([])
  useEffect(() => () => ids.current.forEach((i) => window.clearTimeout(i)), [])
  return (fn: () => void, ms: number) => void ids.current.push(window.setTimeout(fn, ms))
}

/** Rasmli katak. Ot boʻlmagan soʻzda (feʼl, gap) rasm ostida tarjima ham bor — maʼno aniq boʻlsin. */
function Pic({ w, label = false }: { w: Word; label?: boolean }) {
  const { lang } = useI18n()
  return (
    <>
      {w.image && <img src={w.image.src} alt="" draggable={false} />}
      {(label || !w.image || !articleOf(w.term)) && <span>{w.tr[lang]}</span>}
    </>
  )
}

function Meet({ w, voice, next }: { w: Word } & StepProps) {
  const { lang, t } = useI18n()
  useEffect(() => voice(w.key, w.term), [w, voice])
  return (
    <>
      <div className="uy-tile uy-hero">
        <button type="button" onClick={() => voice(w.key, w.term)} aria-label={t('german.listenWord', { de: w.term })} className="flex min-h-0 w-full flex-1 flex-col items-center justify-center">
          {w.image ? <img src={w.image.src} alt="" draggable={false} /> : <IconVolume size={72} aria-hidden />}
        </button>
        <h1 lang="de">{w.term}</h1>
        <p className="text-lg">{w.tr[lang]}</p>
        <p className="text-base opacity-80">
          {w.pron[lang]}
          {w.plural && w.plural !== '—' && (
            <>
              {' · '}
              <span lang="de" className="!p-0 !font-normal">{w.plural}</span>
            </>
          )}
        </p>
        {w.safety && <p className="mt-1 rounded-full bg-[#ffc93c] px-3 py-0.5 text-base font-semibold text-[#3b2a00]">{t('word.safety')}</p>}
        {w.example && (
          <button type="button" onClick={() => voice(`${w.key}-x`, w.example!.term)} className="mb-3 mt-2 flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-3 py-2 text-left text-base">
            <IconVolume size={22} className="shrink-0" aria-hidden />
            <b lang="de" className="font-semibold">{w.example.term}</b>
          </button>
        )}
      </div>
      <button type="button" className="uy-big light" onClick={next}>
        {t('common.continue')}
      </button>
    </>
  )
}

function Hear({ w, options, voice, mark, next }: { w: Word; options: Word[] } & StepProps) {
  const { lang, t } = useI18n()
  const later = useLater()
  const [picked, setPicked] = useState<Record<string, 'ok' | 'no'>>({})
  const first = useRef(true)
  useEffect(() => voice(w.key, w.term), [w, voice])
  const solved = picked[w.id] === 'ok'
  const pick = (o: Word) => {
    if (solved || picked[o.id]) return
    const ok = o.id === w.id
    if (first.current || ok) mark(ok, w.id, w.term, w.tr)
    first.current = false
    setPicked((p) => ({ ...p, [o.id]: ok ? 'ok' : 'no' }))
    if (ok) later(next, 850)
    else voice(w.key, w.term)
  }
  return (
    <>
      <h2>{t('uy.hear')}</h2>
      <button type="button" className="uy-ear" onClick={() => voice(w.key, w.term)} aria-label={t('german.listen')}>
        <IconVolume size={38} aria-hidden />
      </button>
      <div className="uy-g4">
        {options.map((o) => (
          <button key={o.id} type="button" aria-label={o.tr[lang]} className={`uy-tile ${picked[o.id] ?? ''}`} onClick={() => pick(o)}>
            <Pic w={o} />
          </button>
        ))}
      </div>
      <p className="uy-tip" lang="de" aria-live="polite">
        {solved || Object.keys(picked).length ? w.term : ''}
      </p>
    </>
  )
}

/** Usta (kaskada) yoki mijoz. */
function Boss({ client = false }: { client?: boolean }) {
  return (
    <svg viewBox="0 0 128 132" aria-hidden className="block w-full">
      <path d="M8 132q2-44 56-44t56 44z" fill={client ? '#7a4fb0' : '#1d5c9e'} />
      {!client && <path d="M28 132V98l12-6v40zM100 132V98l-12-6v40z" fill="#EE6A3A" />}
      <rect x="52" y="78" width="24" height="18" fill="#d9a27d" />
      {client && <path d="M30 58q-6-50 34-50t34 50l4 34H26z" fill="#6b3b22" />}
      <ellipse cx="64" cy="58" rx="29" ry="33" fill="#f0c3a0" />
      {client ? <path d="M35 50q6-30 30-30t29 30q-14-4-22-16-12 14-37 16" fill="#6b3b22" /> : <path d="M35 60q2 38 29 38t29-38q-8 12-18 10-11-4-22 0-10 2-18-10" fill="#7a4a2b" />}
      <path d="M52 76q12 8 24 0" stroke={client ? '#a2433a' : '#fff'} strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle cx="53" cy="56" r="3.6" fill="#1b2733" />
      <circle cx="75" cy="56" r="3.6" fill="#1b2733" />
      <path d="M46 47h13M69 47h13" stroke="#5e3820" strokeWidth="4" strokeLinecap="round" />
      {!client && (
        <>
          <path d="M30 42q2-34 34-34t34 34z" fill="#FFC93C" />
          <rect x="25" y="38" width="78" height="8" rx="4" fill="#e0a313" />
          <rect x="58" y="3" width="12" height="28" rx="5" fill="#ffe08a" />
        </>
      )}
    </svg>
  )
}

function Order({ rounds, shelf, photo, voice, mark, next }: { rounds: Word[]; shelf: Word[] } & StepProps) {
  const { lang, t } = useI18n()
  const later = useLater()
  const [i, setI] = useState(0)
  const [state, setState] = useState<Record<string, 'ok' | 'no'>>({})
  const [given, setGiven] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const boss = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const w = rounds[i]
  useEffect(() => voice(`${w.key}-x`, w.example!.term), [w, voice])
  const pick = (o: Word, el: HTMLButtonElement) => {
    if (solved || state[o.id] || given.includes(o.id)) return
    const ok = o.id === w.id
    if (first.current || ok) mark(ok, `${w.id}:x`, w.example!.term, w.example!.tr)
    first.current = false
    if (!ok) {
      setState((s) => ({ ...s, [o.id]: 'no' }))
      return voice(`${w.key}-x`, w.example!.term)
    }
    setSolved(true)
    setState({ [o.id]: 'ok' })
    fly(el, boss.current)
    later(() => setGiven((g) => [...g, o.id]), 80)
    later(() => {
      if (i + 1 >= rounds.length) return next()
      first.current = true
      setSolved(false)
      setState({})
      setI(i + 1)
    }, 1900)
  }
  return (
    <>
      <div className={photo ? '' : 'uy-boss'}>
        {!photo && (
          <div ref={boss}>
            <Boss />
          </div>
        )}
        <button type="button" className="uy-say" lang="de" onClick={() => voice(`${w.key}-x`, w.example!.term)}>
          {photo && <IconVolume size={22} className="mr-2 inline-block align-[-4px]" aria-hidden />}
          {w.example!.term}
          {solved && <small lang={lang}>{w.example!.tr[lang]}</small>}
        </button>
      </div>
      <p className="uy-tip" aria-live="polite">
        {solved ? t('uy.right') : t(photo ? 'foto.about' : 'uy.about')}
      </p>
      <div className="uy-shelf">
        {shelf.map((o) => (
          <button key={o.id} type="button" aria-label={o.tr[lang]} className={`uy-tile ${state[o.id] ?? ''}`} onClick={(e) => pick(o, e.currentTarget)}>
            {!given.includes(o.id) && <Pic w={o} />}
          </button>
        ))}
      </div>
    </>
  )
}

/** Rasm ustaning qoʻliga "uchadi" (faqat bezak). */
function fly(from: HTMLElement, to: HTMLElement | null) {
  const img = from.querySelector('img')
  if (!img || !to || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const a = img.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const c = img.cloneNode() as HTMLElement
  c.className = 'uy-fly'
  Object.assign(c.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` })
  document.body.append(c)
  void c.offsetWidth
  Object.assign(c.style, { left: `${b.left + 52}px`, top: `${b.top + 54}px`, width: '62px', height: '62px' })
  window.setTimeout(() => c.remove(), 1400)
}

const ART = [
  { a: 'der', c: '#1766b5', s: '#0b3d70' },
  { a: 'die', c: '#b82a63', s: '#74173c' },
  { a: 'das', c: '#6a45c4', s: '#402481' }
]
function Article({ words, voice, mark, next }: { words: Word[] } & StepProps) {
  const { lang, t } = useI18n()
  const later = useLater()
  const [i, setI] = useState(0)
  const [res, setRes] = useState<'ok' | 'no' | null>(null)
  const busy = useRef(false)
  const w = words[i]
  const [, article, noun] = articleOf(w.term)!
  const answer = (ok: boolean) => {
    if (busy.current) return
    busy.current = true
    mark(ok, w.id, w.term, w.tr)
    setRes(ok ? 'ok' : 'no')
    voice(w.key, w.term)
    later(
      () => {
        if (i + 1 >= words.length) return next()
        busy.current = false
        setRes(null)
        setI(i + 1)
      },
      ok ? 1100 : 2000
    )
  }
  return (
    <>
      <h2>{t('uy.article')}</h2>
      <div className="uy-tm">{!res && <i key={w.id} onAnimationEnd={() => answer(false)} />}</div>
      <div key={w.id} className={`uy-tile uy-hero ${res ?? ''}`}>
        {w.image && <img src={w.image.src} alt="" draggable={false} />}
        <h1 lang="de" aria-live="polite">{res ? w.term : noun}</h1>
        <p className="pb-4 text-lg">{w.tr[lang]}</p>
      </div>
      <div className="uy-art">
        {ART.map((x) => (
          <button key={x.a} type="button" lang="de" onClick={() => answer(x.a === article)} style={{ background: x.c, boxShadow: `0 5px 0 ${x.s}` }}>
            {x.a}
          </button>
        ))}
      </div>
    </>
  )
}

function Gap({ ex, mark, next }: { ex: ChoiceExercise } & StepProps) {
  const { lang, t } = useI18n()
  const later = useLater()
  const [state, setState] = useState<Record<string, 'ok' | 'no'>>({})
  const first = useRef(true)
  const solved = Object.values(state).includes('ok')
  const [a, b] = ex.sentence.split('___')
  return (
    <>
      <h2>{t('uy.gap')}</h2>
      <div className="uy-tile flex-1 px-5 text-center">
        <p lang="de" className="text-2xl font-semibold leading-snug">
          {a}
          <b className={`mx-1 inline-block min-w-[84px] border-b-4 font-semibold ${solved ? 'border-[#2f8f4e] text-[#1d6b37]' : 'border-[#c94a1b]'}`}>{solved ? ex.options.find((o) => o.correct)!.text : '\u00a0'}</b>
          {b}
        </p>
        <p className="mt-3 text-lg">{ex.translation[lang]}</p>
      </div>
      <div className="grid gap-2.5">
        {ex.options.map((o) => (
          <button
            key={o.id}
            type="button"
            lang="de"
            className={`uy-opt text-center ${state[o.id] ?? ''}`}
            onClick={() => {
              if (solved || state[o.id]) return
              if (first.current || o.correct) mark(o.correct, ex.id, ex.full, ex.translation)
              first.current = false
              setState((s) => ({ ...s, [o.id]: o.correct ? 'ok' : 'no' }))
              if (o.correct) later(next, 1200)
            }}
          >
            {o.text}
          </button>
        ))}
      </div>
    </>
  )
}

/** Suhbatdosh: rasmdagi odam yoki rolning bosh harfi. */
function Face({ field, line }: { field: string; line: DialogLine }) {
  const { lang } = useI18n()
  const src = faceOf(field, line.speaker.uz)
  return src ? (
    <img src={src} alt="" className="h-10 w-10 shrink-0 rounded-full" />
  ) : (
    <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0e3f73] text-base font-semibold text-white">
      {line.speaker[lang][0]}
    </span>
  )
}

function Chat({ step, photo, field, voice, mark, next }: { step: Extract<Step, { k: 'chat' }> } & StepProps) {
  const { lang, t } = useI18n()
  const later = useLater()
  const { lines } = step.d
  /** Koʻrinib turgan replikalar soni; navbatdagi oʻrganuvchiniki boʻlsa — javob soʻraladi. */
  const [n, setN] = useState(1)
  const [wrong, setWrong] = useState<string | null>(null)
  const first = useRef(true)
  const box = useRef<HTMLDivElement>(null)
  const last = lines[n - 1]
  const ask = n < lines.length && isLearner(lines[n]) ? lines[n] : null
  useEffect(() => {
    if (!isLearner(last)) voice(`${step.key}-${n}`, last.text)
    if (n >= lines.length) later(next, 2200)
    else if (!ask) later(() => setN(n + 1), isLearner(last) ? 900 : 1500)
    first.current = true
    setWrong(null)
  }, [n])
  useEffect(() => {
    // Yangi Chrome'da scrollTo Promise qaytaradi — effektdan qaytarilmasin
    void box.current?.scrollTo?.({ top: 9e5, behavior: 'smooth' })
  }, [n, wrong])
  const bad = ask ? step.wrong[n] : undefined
  const options: DialogLine[] = ask ? (bad ? seededShuffle([ask, bad], `${step.key}:${n}`) : [ask]) : []
  const client = lines[0].speaker.uz !== 'Usta'
  return (
    <>
      {photo ? (
        <img src={photo} alt="" className="uy-place" />
      ) : (
      <div className="flex items-center justify-center gap-3">
        <span className="h-14 w-14 overflow-hidden rounded-full bg-white/25">
          <Boss client={client && /mijoz|egasi/i.test(lines[0].speaker.uz)} />
        </span>
        <h2 className="!text-xl">{lines[0].speaker[lang]}</h2>
      </div>
      )}
      <div className="uy-chat" ref={box}>
        {lines.slice(0, n).map((l, i) =>
          isLearner(l) ? (
            <div key={i} className="uy-ms me" lang="de">
              {l.text}
              <small lang={lang}>{l.tr[lang]}</small>
            </div>
          ) : (
            <div key={i} className="flex items-end gap-2">
              {photo && <Face field={field} line={l} />}
              <button type="button" className="uy-ms" lang="de" onClick={() => voice(`${step.key}-${i + 1}`, l.text)}>
                {l.text}
                <small lang={lang}>{photo ? `${l.speaker[lang]}: ${l.tr[lang]}` : l.tr[lang]}</small>
              </button>
            </div>
          )
        )}
      </div>
      <p className="uy-tip" aria-live="polite">
        {wrong ? t('uy.notHere', { tr: wrong }) : ask ? t('uy.reply') : ''}
      </p>
      <div className="grid gap-2.5">
        {options.map((o) => (
          <button
            key={o.text}
            type="button"
            lang="de"
            className={`uy-opt ${wrong && o === bad ? 'no' : ''}`}
            onClick={() => {
              const ok = o === ask
              if (first.current || ok) mark(ok, `${step.d.id}:${n}`, ask!.text, ask!.tr)
              first.current = false
              if (ok) setN(n + 1)
              else setWrong(o.tr[lang])
            }}
          >
            {o.text}
          </button>
        ))}
      </div>
    </>
  )
}

const CONFETTI = ['#EE6A3A', '#FFC93C', '#0E3F73', '#ffffff', '#2f9a5b']

function Finish({ lesson, photo, field, summary, built, isNew, seconds, voice }: { lesson: Lesson; photo: string | null; field: string; summary: ReturnType<typeof summarize>; built: number; isNew: boolean; seconds: number; voice: StepProps['voice'] }) {
  const { lang, t } = useI18n()
  const nav = useNavigate()
  const loc = useLocation()
  const course = useCourse()
  const paths = useCoursePaths()
  const { results } = useLessons()
  const { progress } = useWords()
  const leave = useBackToModule(paths.profession(field as Direction))
  const has = (id: string) => id === lesson.id || id in results
  const next = photo ? nextOf(fieldModules(field, course.modules).map((m) => m.id), has, course.lessons) : nextUyLesson(has, course.lessons)
  const left = course.lessons.filter((l) => l.moduleId === lesson.moduleId && !has(l.id)).length
  const confetti = useMemo(() => (isNew ? Array.from({ length: 30 }, (_, i) => ({ left: `${(i * 37) % 100}%`, background: CONFETTI[i % 5], animationDelay: `${(i % 9) / 10}s` })) : []), [isNew])
  const percent = summary.total ? Math.round((summary.score / summary.total) * 100) : 100
  return (
    <div className="uy-les !p-0" style={{ background: '#8ccbf2' }}>
      <div className="uy-scene relative min-h-0 flex-1">
        {photo ? <img src={photo} alt="" className="h-full w-full object-cover object-[50%_20%]" /> : <div className="h-full" dangerouslySetInnerHTML={{ __html: houseSvg(built, isNew ? built : 0, t('uy.sceneLabel', { n: built, total: STAGES.length })) }} />}
        {confetti.map((s, i) => (
          <i key={i} className="uy-cf" style={s} aria-hidden />
        ))}
      </div>
      <div className="relative -mt-5 max-h-[62dvh] overflow-y-auto rounded-t-[26px] bg-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-5 text-center text-ink">
        <h1 className="text-2xl font-semibold leading-tight">{photo ? (left > 0 ? t('german.done') : t('foto.topicDone')) : isNew ? t(partName(built)) : t('german.done')}</h1>
        <p className="mt-1 text-base text-ink-2">{photo ? course.moduleById(lesson.moduleId)?.title[lang] : isNew ? t('uy.partAdded') : left > 0 ? t('uy.left', { n: left }) : course.moduleById(lesson.moduleId)?.title[lang]}</p>
        {progress.met && <p role="status" className="mx-auto mt-2 w-fit rounded-full bg-success-soft px-3 py-1 text-base font-semibold text-success-text">{t('german.goal.done')}</p>}
        <dl className="my-4 grid grid-cols-3">
          {[
            [String(summary.newWords), t('uy.words')],
            [`${percent}%`, t('uy.correct')],
            [`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, t('uy.time')]
          ].map(([v, k]) => (
            <div key={k} className="flex flex-col-reverse">
              <dt className="text-base text-ink-2">{k}</dt>
              <dd className="text-2xl font-semibold tabular-nums text-trust-text">{v}</dd>
            </div>
          ))}
        </dl>
        {summary.mistakes.length > 0 && (
          <section className="mb-4 text-left">
            <h2 className="text-base font-semibold">{t('german.mistakes')}</h2>
            <ul className="mt-1 divide-y divide-line">
              {summary.mistakes.map((m) => {
                const w = course.wordOfExercise(m.key.replace(/:x$/, ''))
                return (
                  <li key={m.key} className="flex min-h-[48px] items-center gap-2 py-1.5">
                    <span className="min-w-0 flex-1">
                      <b lang="de" className="block text-base font-semibold">{m.de}</b>
                      <span className="block text-base text-ink-2">{m.tr[lang]}</span>
                    </span>
                    {w && (
                      <button type="button" aria-label={t('german.listenWord', { de: m.de })} onClick={() => voice(audioKeyOf(w.id) + (m.key.endsWith(':x') ? '-x' : ''), m.de)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-trust-soft text-trust-text">
                        <IconVolume size={22} aria-hidden />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}
        <div className="space-y-3">
          {next && (
            <button type="button" className="uy-big" onClick={() => nav(paths.lesson(next.id), { replace: true, state: loc.state ?? FROM_MODULE })}>
              {t('german.nextLesson')}
            </button>
          )}
          <button type="button" className="min-h-[48px] w-full text-base font-semibold text-trust-text" onClick={leave}>
            {t(photo ? 'foto.home' : 'uy.home')}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Qurilish sohasi darsi: oʻyin koʻrinishida; natija, takrorlash qutisi va kunlik maqsad eski dars bilan bir xil. */
export default function PlayLesson({ lesson }: { lesson: Lesson }) {
  const { t } = useI18n()
  const course = useCourse()
  const paths = useCoursePaths()
  const { results, record } = useLessons()
  const { learn, addDone } = useWords()
  const fx = useFeedback()
  const voice = useVoice()
  const field = playField(lesson.id) ?? UY_FIELD
  const photo = photoOf(lesson.moduleId)
  const leave = useBackToModule(paths.profession(field as Direction))
  useHistoryAnchor(paths.profession(field as Direction), FROM_MODULE)
  const exercises = course.exercisesOf(lesson.id)
  const steps = useMemo(() => planLesson(lesson.id, lesson.moduleId, exercises, course), [lesson.id])
  const [i, setI] = useState(0)
  const [combo, setCombo] = useState(0)
  const [exit, setExit] = useState(false)
  const [end, setEnd] = useState<{ summary: ReturnType<typeof summarize>; built: number; isNew: boolean; seconds: number } | null>(null)
  /** Har savol bir marta sanaladi: birinchi urinish hisobga oʻtadi. */
  const marks = useRef(new Map<string, Outcome>())
  const started = useRef(Date.now())
  const over = useRef(false)

  useEffect(() => {
    let alive = true
    const keys: string[] = []
    for (const s of steps) {
      if (s.k === 'meet') {
        if (s.w.image) new Image().src = s.w.image.src
        keys.push(s.w.key, ...(s.w.example ? [`${s.w.key}-x`] : []))
      }
      if (s.k === 'chat') s.d.lines.forEach((l, n) => !isLearner(l) && keys.push(`${s.key}-${n + 1}`))
    }
    void preloadVoice(keys, () => alive)
    return () => {
      alive = false
    }
  }, [steps])

  const step = steps[i]
  const mark: Mark = (ok, key, de, tr) => {
    ok ? fx.right() : fx.wrong()
    setCombo((c) => (ok ? c + 1 : 0))
    const id = `${i}:${key}`
    if (!marks.current.has(id)) marks.current.set(id, { total: 1, correct: ok ? 1 : 0, mistakes: ok ? [] : [{ key, de, tr }] })
  }
  const next = () => {
    if (i + 1 < steps.length) return setI(i + 1)
    if (over.current) return
    over.current = true
    const summary = summarize(exercises, [...marks.current.values()])
    const before = builtCount((id) => id in results, course.lessons)
    const built = builtCount((id) => id === lesson.id || id in results, course.lessons)
    record(lesson.id, summary.score, summary.total)
    learn(course.wordIdsOfLesson(lesson.id))
    addDone()
    setEnd({ summary, built, isNew: built > before, seconds: Math.round((Date.now() - started.current) / 1000) })
  }
  if (end) return <Finish lesson={lesson} photo={photo} field={field} voice={voice} {...end} />
  const p: StepProps = { photo, field, voice, mark, next }
  return (
    <div className={`uy-les ${photo ? 'calm' : ''}`} style={photo ? undefined : { backgroundColor: COLORS[step.k] }}>
      <header className="flex items-center gap-2 pb-1">
        <button type="button" onClick={() => setExit(true)} aria-label={t('german.exit')} className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
          <IconX size={26} aria-hidden />
        </button>
        <div className="uy-bar" role="progressbar" aria-label={t('german.lessonProgress')} aria-valuenow={Math.round((i / steps.length) * 100)} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${(i / steps.length) * 100}%` }} />
        </div>
        <span className="min-w-[2.75rem] text-center text-lg font-semibold tabular-nums" aria-hidden>
          {combo > 1 ? `×${combo}` : ''}
        </span>
      </header>
      <div className="uy-body" key={i}>
        {step.k === 'meet' && <Meet w={step.w} {...p} />}
        {step.k === 'hear' && <Hear w={step.w} options={step.options} {...p} />}
        {step.k === 'order' && <Order rounds={step.rounds} shelf={step.shelf} {...p} />}
        {step.k === 'article' && <Article words={step.words} {...p} />}
        {step.k === 'gap' && <Gap ex={step.ex} {...p} />}
        {step.k === 'chat' && <Chat step={step} {...p} />}
      </div>
      {exit && (
        <div className="text-ink">
          <ConfirmExit title={t('german.exitTitle')} text={t('german.exitText')} onStay={() => setExit(false)} onLeave={leave} />
        </div>
      )}
    </div>
  )
}
