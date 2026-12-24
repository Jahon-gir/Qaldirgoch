import { LESSON_ICON_NAMES } from '../../components/german/iconNames'
import { packsToCourse } from '../pack/toCourse'
import type { ContentPack } from '../pack/types'
import { markLoaded, packFieldOf, wantedFields } from '../fields'

/**
 * Koreys tili kasbiy paketlari (docs/content/ko-1-tolqin.xlsx → `npm run content:import -- … --til ko`).
 * Sohalar va vaziyatlar nemis kursi bilan bir xil; soʻzlar koreyscha (mutaxassis tekshirgan), rasmlar nemis kursiniki.
 * Har bir soha alohida JS boʻlagi; top-level await — nemis paketlari kabi (german/packs.ts).
 */
const ALL = import.meta.glob<ContentPack>('../packs/ko/*.json', { import: 'default' })
/* Faqat kerakli sohalar (0.35.0, content/fields.ts) */
const WANT = wantedFields('ko')
const FILES = Object.entries(ALL).filter(([path]) => WANT === 'all' || WANT.has(packFieldOf(path))).map(([, load]) => load)
markLoaded('ko', WANT)
export const KO_PACKS: ContentPack[] = (await Promise.all(FILES.map((load) => load()))).sort((a, b) => a.order - b.order)
export const KO_PACK_COURSE = packsToCourse(KO_PACKS, { icons: LESSON_ICON_NAMES, prefix: 'ko-' })

/** Bitta soha paketini keyin yuklash (0.35.3): kurs qismi sifatida qaytadi. */
export async function loadKoPack(field: string) {
  const load = ALL[`../packs/ko/${field}.json`]
  if (!load) throw new Error(`paket yoʻq: ${field}`)
  return packsToCourse([await load()], { icons: LESSON_ICON_NAMES, prefix: 'ko-' })
}
