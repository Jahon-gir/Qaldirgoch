import { createContext, useContext, useEffect, useMemo } from 'react'
import { isFieldLoaded, requestField } from '../content/fields'
import { useDirection } from '../german/useDirection'
import { Outlet } from 'react-router-dom'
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
  // Yoʻnalish yuklanmagan sohaga oʻzgarsa — paketini olish uchun sahifa qayta yuklanadi (content/fields.ts)
  const { direction } = useDirection()
  useEffect(() => {
    if (!isFieldLoaded(id, direction)) requestField(id, direction)
  }, [id, direction])
  return (
    <CourseContext.Provider value={courseOf(id)}>
      <Outlet />
    </CourseContext.Provider>
  )
}
