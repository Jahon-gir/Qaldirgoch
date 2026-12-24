import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { fieldOfPath, fieldsVersion, isFieldLoaded, loadField, onFieldsChange } from '../content/fields'
import { Button } from '../components/ui/Button'
import { useT } from '../i18n/I18nProvider'
import { PageFallback } from '../pages/lazyPage'
import { useDirection } from '../german/useDirection'
import { Outlet, useLocation } from 'react-router-dom'
import { DE_COURSE } from './de'
import { coursePaths } from './paths'
import { courseOf } from './registry'
import type { Course, CourseId } from './types'

export { loadCourse } from './registry'

/** Joriy til kursi. Marshrut (CourseScope) beradi; provayder boʻlmasa — nemis kursi. */
export const CourseContext = createContext<Course>(DE_COURSE)
export const useCourse = () => useContext(CourseContext)
export const useCoursePaths = () => {
  const id = useCourse().id
  return useMemo(() => coursePaths(id), [id])
}

/** Marshrut qatlami: ichidagi sahifalar shu kurs bilan ishlaydi (nemis sahifa komponentlari qayta ishlatiladi). Kurs oldin loadCourse bilan yuklangan boʻladi (App.tsx). */
export function CourseScope({ id }: { id: CourseId }) {
  const { direction } = useDirection()
  // Soha qoʻshilganda kurs yangi obyekt boʻladi — ekranlar qayta hisoblanadi (0.35.3)
  const version = useSyncExternalStore(onFieldsChange, fieldsVersion)
  const course = useMemo(() => (version ? { ...courseOf(id) } : courseOf(id)), [id, version])
  // Yoʻnalish oʻzgarsa — paketi orqa fonda olinadi
  useEffect(() => {
    void loadField(id, direction).catch(() => undefined)
  }, [id, direction])
  // Ochilayotgan sahifa sohasi hali yoʻq — faqat shu paket kutiladi, ilova qayta yuklanmaydi
  const need = fieldOfPath(useLocation().pathname, id)
  return (
    <CourseContext.Provider value={course}>
      {need && !isFieldLoaded(id, need) ? <FieldGate key={need} id={id} field={need} /> : <Outlet />}
    </CourseContext.Provider>
  )
}

/** Soha paketi olinayotganda kutish; internet boʻlmasa — qayta urinish tugmasi. */
function FieldGate({ id, field }: { id: CourseId; field: string }) {
  const t = useT()
  const [failed, setFailed] = useState(false)
  const load = () => {
    setFailed(false)
    loadField(id, field).catch(() => setFailed(true))
  }
  useEffect(load, [id, field])
  if (!failed) return <PageFallback />
  return (
    <div role="alert" className="mx-auto flex min-h-[50vh] max-w-xs flex-col items-center justify-center gap-4 text-center">
      <p className="text-base text-ink-2">{t('field.loadError')}</p>
      <Button onClick={load}>{t('field.retry')}</Button>
    </div>
  )
}
