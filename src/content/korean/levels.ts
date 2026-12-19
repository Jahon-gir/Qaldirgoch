import { l3 } from './helpers'

/** Koreys kursi darajalari — yengil fayl (paketlarsiz): darajalar tartibi uchun koreys paketlarini yuklamaslik kerak. */
export const KO_LEVELS = [
  { id: 'ko-H', locked: false, label: l3('Hangul', 'Ҳангул', 'Хангыль') },
  { id: 'ko-T1', locked: false, label: l3('TOPIK 1', 'TOPIK 1', 'TOPIK 1') },
  { id: 'ko-T2', locked: false, label: l3('TOPIK 2', 'TOPIK 2', 'TOPIK 2') }
] as const
