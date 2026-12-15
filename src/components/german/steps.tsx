import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { IconAlertTriangle, IconCheck, IconX } from '@tabler/icons-react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { useI18n } from '../../i18n/I18nProvider'
import { useFeedback } from '../../ui/useFeedback'
import type { ChoiceExercise, MatchExercise, WordExercise } from '../../content/german'
import { useCourse } from '../../lang/CourseContext'
import { COURSE_TEXT } from '../../lang/text'
import { choiceOutcome, isCorrectOption, isMatchingPair, matchColumns, matchOutcome, wordOutcome, type Outcome } from '../../german/logic'
import { LESSON_ICONS } from './icons'
import { ListenButtons, type Speech } from './Listen'
import { HangulText } from '../korean/HangulText'

/** Qadam pastidagi tugma: kichik ekranda ham doim koʻrinib turadi. */
function Footer({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 -mx-4 mt-auto bg-bg px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">{children}</div>
}

/* ---------- Yangi soʻz ---------- */

export function WordStep({ ex, speech, onDone }: { ex: WordExercise; speech: Speech; onDone: (o: Outcome) => void }) {
  const { lang, t } = useI18n()
  const cl = useCourse().id
  const Icon = LESSON_ICONS[ex.icon]
  // Oflayn va rasm hali keshga tushmagan boʻlsa — ikonka chiqadi.
  const [imgFailed, setImgFailed] = useState(false)
  useEffect(() => setImgFailed(false), [ex.image?.src])
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col items-center gap-3 pt-2 text-center">
        {ex.image && !imgFailed ? (
          <img src={ex.image.src} alt="" width={160} height={160} loading="lazy" decoding="async" onError={() => setImgFailed(true)} className="h-40 w-40 rounded-card bg-surface object-contain" />
        ) : (
          <span className={`flex h-24 w-24 items-center justify-center rounded-full ${ex.safety ? 'bg-danger-soft text-danger-text' : 'bg-accent-soft text-accent-strong'}`}>{Icon && <Icon size={48} aria-hidden />}</span>
        )}
        {ex.safety && (
          <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-danger-soft px-3 text-base font-semibold text-danger-text">
            <IconAlertTriangle size={18} aria-hidden />
            {t('word.safety')}
          </span>
        )}
        <h2 lang={cl} className="break-words text-3xl font-bold">
          {ex.term}
        </h2>
        <p className="text-xl">{ex.tr[lang]}</p>
        <p className="text-base text-ink-2">{ex.pron[lang]}</p>
        {ex.plural && ex.plural !== '—' && (
          <p className="text-base text-ink-2">
            {t('word.plural', { p: '' })}
            <span lang={cl} className="font-semibold text-ink">
              {ex.plural}
            </span>
          </p>
        )}
      </div>
      <ListenButtons speech={speech} text={ex.term} audioUrl={ex.audioUrl} />
      {ex.example && (
        <Card>
          <p lang={cl} className="text-base font-semibold">
            {ex.example.term}
          </p>
          <p className="mt-1 text-base text-ink-2">{ex.example.tr[lang]}</p>
        </Card>
      )}
      <Footer>
        <Button onClick={() => onDone(wordOutcome())}>{t('common.next')}</Button>
      </Footer>
    </div>
  )
}

/* ---------- Variant tanlash ---------- */

export function ChoiceStep({ ex, onDone }: { ex: ChoiceExercise; onDone: (o: Outcome) => void }) {
  const { lang, t } = useI18n()
  const cl = useCourse().id
  const fx = useFeedback()
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const answered = picked !== null
  const ok = answered && isCorrectOption(ex, picked)
  const [before, after] = ex.sentence.split('___')
  const right = ex.options.find((o) => o.correct)
  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-ink-2">{ex.prompt[lang]}</p>
      <Card>
        <p lang={cl} className="text-xl font-semibold leading-relaxed">
          {before}
          <span className={`mx-1 inline-block min-w-[4rem] border-b-2 text-center ${answered ? 'border-success text-success-text' : 'border-ink-3'}`}>
            {answered ? right?.text : ' '}
          </span>
          {after}
        </p>
        <p className="mt-2 text-base text-ink-2">
          <HangulText text={ex.translation[lang]} />
        </p>
      </Card>
      <div className="space-y-2" role="group" aria-label={ex.prompt[lang]}>
        {ex.options.map((o) => {
          const chosen = picked === o.id
          const state = !answered ? 'idle' : o.correct ? 'right' : chosen ? 'wrong' : 'dim'
          const cls = {
            idle: 'border-line bg-surface active:bg-surface-2',
            right: 'border-success bg-success-soft text-success-text',
            wrong: 'border-danger bg-danger-soft text-danger-text',
            dim: 'border-line bg-surface text-ink-3'
          }[state]
          const fxCls = chosen ? (o.correct ? 'fx-pop' : 'fx-shake') : ''
          return (
            <button
              key={o.id}
              ref={(el) => {
                refs.current[o.id] = el
              }}
              type="button"
              lang={cl}
              disabled={answered}
              onClick={() => {
                setPicked(o.id)
                if (o.correct) fx.right(refs.current[o.id])
                else fx.wrong()
              }}
              className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-btn border-2 px-4 py-2 text-left text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${cls} ${fxCls}`}
            >
              {o.text}
              {state === 'right' && <IconCheck size={24} aria-label={t('german.right')} />}
              {state === 'wrong' && <IconX size={24} aria-label={t('german.wrong')} />}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className={`rounded-xl px-4 py-3 ${ok ? 'bg-success-soft text-success-text' : 'bg-danger-soft text-danger-text'}`}>
            <p className="flex items-center gap-2 text-base font-semibold">
              {ok ? <IconCheck size={20} aria-hidden /> : <IconX size={20} aria-hidden />}
              {ok ? t('german.right') : t('german.wrong')}
            </p>
            <p className="mt-1 text-base">
              <HangulText text={ex.explain[lang]} />
            </p>
          </div>
        )}
      </div>
      <Footer>
        <Button disabled={!answered} onClick={() => picked && onDone(choiceOutcome(ex, picked))}>
          {t('common.continue')}
        </Button>
      </Footer>
    </div>
  )
}

/* ---------- Juftlash ---------- */

const FLASH_RIGHT_MS = 700
const FLASH_WRONG_MS = 600

export function MatchStep({ ex, onDone }: { ex: MatchExercise; onDone: (o: Outcome) => void }) {
  const { lang, t } = useI18n()
  const course = useCourse()
  const fx = useFeedback()
  const rightRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const cols = useMemo(() => matchColumns(ex), [ex])
  const [sel, setSel] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [gone, setGone] = useState<string[]>([]) // yashil boʻlib oʻchganlar (joyi saqlanadi)
  const [wrong, setWrong] = useState<{ left: string; right: string } | null>(null)
  const [live, setLive] = useState('')
  const wrongLefts = useRef<Set<string>>(new Set())
  const allDone = matched.length === ex.pairs.length

  useEffect(() => {
    if (matched.length === gone.length) return
    const id = window.setTimeout(() => setGone(matched), FLASH_RIGHT_MS)
    return () => {
      window.clearTimeout(id)
    }
  }, [matched, gone])

  useEffect(() => {
    if (!wrong) return
    const id = window.setTimeout(() => setWrong(null), FLASH_WRONG_MS)
    return () => {
      window.clearTimeout(id)
    }
  }, [wrong])

  const pickLeft = (id: string) => {
    if (wrong || matched.includes(id)) return
    setSel(sel === id ? null : id)
  }
  const pickRight = (id: string) => {
    if (wrong || !sel || matched.includes(id)) return
    if (isMatchingPair(ex, sel, id)) {
      setMatched([...matched, id])
      setLive(t('german.pairRight'))
      fx.right(rightRefs.current[id])
    } else {
      wrongLefts.current.add(sel) // xato juft hisoblanadi
      setWrong({ left: sel, right: id })
      setLive(t('german.pairWrong'))
      fx.wrong()
    }
    setSel(null)
  }

  const itemCls = (id: string, side: 'left' | 'right') => {
    if (gone.includes(id)) return 'invisible border-transparent'
    if (matched.includes(id)) return 'fx-pop border-success bg-success-soft text-success-text'
    if (wrong && wrong[side] === id) return 'fx-shake border-danger bg-danger-soft text-danger-text'
    if (side === 'left' && sel === id) return 'border-accent bg-accent-soft font-semibold'
    return 'border-line bg-surface active:bg-surface-2'
  }
  const base =
    'flex min-h-[56px] w-full items-center justify-center gap-1 break-words rounded-btn border-2 px-2 py-2 text-center text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

  return (
    <div className="flex flex-1 flex-col gap-4">
      <p className="text-base text-ink-2">{ex.prompt[lang]}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2" role="group" aria-label={t(COURSE_TEXT[course.id].matchTarget)}>
          {cols.left.map((p) => (
            <button key={p.id} type="button" lang={course.id} aria-pressed={sel === p.id} aria-hidden={gone.includes(p.id) || undefined} tabIndex={gone.includes(p.id) ? -1 : undefined} onClick={() => pickLeft(p.id)} className={`${base} ${itemCls(p.id, 'left')}`}>
              {matched.includes(p.id) && <IconCheck size={18} aria-hidden />}
              {wrong?.left === p.id && <IconX size={18} aria-hidden />}
              {p.term}
            </button>
          ))}
        </div>
        <div className="space-y-2" role="group" aria-label={t('german.matchTranslation')}>
          {cols.right.map((p) => (
            <button key={p.id} ref={(el) => { rightRefs.current[p.id] = el }} type="button" aria-hidden={gone.includes(p.id) || undefined} tabIndex={gone.includes(p.id) ? -1 : undefined} onClick={() => pickRight(p.id)} className={`${base} ${itemCls(p.id, 'right')}`}>
              {matched.includes(p.id) && <IconCheck size={18} aria-hidden />}
              {wrong?.right === p.id && <IconX size={18} aria-hidden />}
              {p.tr[lang]}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className={allDone ? 'flex items-center justify-center gap-2 text-base font-semibold text-success-text' : 'sr-only'}>
        {allDone ? (
          <>
            <IconCheck size={20} aria-hidden />
            {t('german.matchDone')}
          </>
        ) : (
          live
        )}
      </p>
      <Footer>
        <Button disabled={!allDone} onClick={() => onDone(matchOutcome(ex, wrongLefts.current))}>
          {t('common.continue')}
        </Button>
      </Footer>
    </div>
  )
}
