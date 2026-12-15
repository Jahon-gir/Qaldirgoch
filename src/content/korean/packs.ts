import { LESSON_ICON_NAMES } from '../../components/german/iconNames'
import { packsToCourse } from '../pack/toCourse'
import type { ContentPack } from '../pack/types'

/**
 * Koreys tili kasbiy paketlari (docs/content/ko-1-tolqin.xlsx → `npm run content:import -- … --til ko`).
 * Sohalar va vaziyatlar nemis kursi bilan bir xil; soʻzlar koreyscha (mutaxassis tekshirgan), rasmlar nemis kursiniki.
 * Har bir soha alohida JS boʻlagi; top-level await — nemis paketlari kabi (german/packs.ts).
 */
const FILES = import.meta.glob<ContentPack>('../packs/ko/*.json', { import: 'default' })
export const KO_PACKS: ContentPack[] = (await Promise.all(Object.values(FILES).map((load) => load()))).sort((a, b) => a.order - b.order)
export const KO_PACK_COURSE = packsToCourse(KO_PACKS, { icons: LESSON_ICON_NAMES, prefix: 'ko-' })
