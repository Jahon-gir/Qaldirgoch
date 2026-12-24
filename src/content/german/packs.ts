import { LESSON_ICON_NAMES } from '../../components/german/iconNames'
import { packsToCourse } from '../pack/toCourse'
import type { ContentPack } from '../pack/types'
import { markLoaded, packFieldOf, wantedFields } from '../fields'

/**
 * Nemis tili kasbiy paketlari (Excel → content:import). Har bir soha alohida JS bo'lagi (chunk, 0.23.0):
 * asosiy JS kichik bo'ladi, paketlar parallel yuklanadi va service worker ularni oflayn keshga oladi.
 * Top-level await: bu modulni import qilgan kod paketlar yuklangandan keyingina ishlaydi — API sinxron qoladi.
 */
const ALL = import.meta.glob<ContentPack>('../packs/de/*.json', { import: 'default' })
/* Faqat kerakli sohalar (0.35.0): umumiy + yoʻnalish + progressi bor sohalar (content/fields.ts) */
const WANT = wantedFields('de')
const FILES = Object.entries(ALL).filter(([path]) => WANT === 'all' || WANT.has(packFieldOf(path))).map(([, load]) => load)
markLoaded('de', WANT)
export const DE_PACKS: ContentPack[] = (await Promise.all(FILES.map((load) => load()))).sort((a, b) => a.order - b.order)
export const DE_PACK_COURSE = packsToCourse(DE_PACKS, { icons: LESSON_ICON_NAMES })

/** Bitta soha paketini keyin yuklash (0.35.3): kurs qismi sifatida qaytadi. */
export async function loadDePack(field: string) {
  const load = ALL[`../packs/de/${field}.json`]
  if (!load) throw new Error(`paket yoʻq: ${field}`)
  return packsToCourse([await load()], { icons: LESSON_ICON_NAMES })
}
