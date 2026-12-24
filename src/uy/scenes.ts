/**
 * Realistik sohalar (0.37.0): har vaziyatga ish joyining rasmi. Rasm: public/content/de/scene/<soha>/<nom>.webp
 * (720 px) va <nom>-s.webp (roʻyxat uchun 176 px). Rasmlar AI yordamida yaratilgan (ChatGPT, 2026-12-24).
 */
/** Bitta nom — mavzuning hamma darsiga; roʻyxat — 1-, 2-, 3-darsga alohida (roʻyxat rasmi — birinchisi). */
const PHOTOS: Record<string, Record<string, string | readonly string[]>> = {
  care: {
    parvarish: ['parda', 'choyshab', 'vanna'], kiyinish: 'xona', gigiyena: 'qol', tana: 'mashq',
    harakat: ['turish', 'mashq', 'turish'], ovqat: ['oshxona', 'oshxona', 'kechki'],
    olchash: 'idora', dori: 'idora', topshirish: ['tun', 'idora', 'tun'], 'hisobot-yozish': 'idora', 'shifokor-telefon': 'idora',
    muloqot: 'suhbat', demenz: 'kitob', favqulodda: 'muolaja', 'yara-parvarish': 'muolaja',
    qarindoshlar: 'bog', 'qabul-chiqish': 'bog', palliativ: 'yotoq'
  },
  technical: {
    asboblar: 'furgon', olchov: 'olcham', qurilish: 'gisht', yogoch: 'yogoch', tom: 'tom', chizma: 'chizma',
    elektr: 'shkaf', santexnika: 'quvur', isitish: 'qozon', 'elektr-montaj': 'rozetka', 'boyoq-plitka': ['boyoq', 'plitka', 'boyoq'],
    'mijoz-uyi': 'eshik', 'ish-hisoboti': 'hisobot', 'mijoz-maslahat': ['hammom', 'hammom', 'uy']
  },
  hospitality: {
    oshxona: ['piyoz', 'osh', 'piyoz'], gigiyena: 'qol', masalliq: 'mahsulot', idish: 'idish', allergen: 'allergen', 'jamoa-rejasi': 'yigilish',
    xizmat: 'menyu', buyurtma: 'buyurtma', bar: 'bar', shikoyat: 'shikoyat', bufet: ['bufet', 'bufet', 'toy'],
    mehmonxona: 'kalit', qabulxona: 'karta', 'xona-tozalash': 'xona'
  },
  retail: {
    kassa: 'kassa', javon: ['javon', 'shisha', 'javon'], qabul: 'qabul', bolimlar: 'bolim', non: 'non', kiyim: 'kiyim', tolov: 'tolov',
    mijoz: 'almashtirish', inventarizatsiya: 'inventar', 'ochish-yopish': 'ochish', xavfsizlik: 'xavfsizlik', reklamatsiya: 'choynak',
    'mijoz-maslahat': 'maslahat', 'shikoyat-hal': ['fen', 'batareya', 'fen']
  },
  logistics: {
    ombor: 'ombor', yuklash: 'yuklash', terish: 'terish', stapler: 'stapler', haydovchi: 'kabina', yetkazish: 'eshik',
    hujjatlar: ['nazorat', 'dispetcher', 'nazorat'], avtobus: 'avtobus', 'sovuq-yuk': 'sovuq', 'xavfli-yuk': 'xavfli',
    tekshiruv: ['tekshiruv', 'tasma', 'tekshiruv'], avariya: 'avariya', hisobot: ['shikast', 'dispetcher', 'shikast'], 'mijoz-muzokara': 'kechikish'
  },
  metal: {
    payvand: 'payvand', ustaxona: 'moy', metallbau: 'panjara', nosozlik: 'mijoz', dastgoh: 'tokarlik', kuzov: 'kuzov', elektromobil: 'elektromobil',
    sifat: 'sifat', chizma: 'chizma', cnc: 'cnc', olchov: 'olchov', ehtiyot: 'ehtiyot', 'ish-hisoboti': 'smena', 'mijoz-maslahat': 'kalit',
    'xavfsizlik-yoriqnoma': ['press', 'yordam', 'press']
  },
  agriculture: {
    dala: 'qulupnay', ferma: ['hashak', 'qoy', 'hashak'], bog: 'uzum', texnika: 'niqob', saralash: 'kartoshka', 'ob-havo': ['yomgir', 'soya', 'yomgir'],
    'hayvon-sogligi': 'veterinar', 'mavsumiy-ish': 'kutib', issiqxona: 'issiqxona', 'sut-ferma': 'sogish', ekish: 'kochat', sugorish: 'sugorish',
    'mavsum-yoriqnoma': 'yoriqnoma', 'hayvon-hisoboti': 'telefon'
  },
  food: {
    sex: 'tasma', novvoy: ['xamir', 'pech', 'xamir'], qadoq: 'pishloq', xavfsizlik: 'quloqchin', gigiyena: 'qol', sut: 'sut', gosht: 'gosht',
    liniya: 'pult', muzlatish: ['muzxona', 'choy', 'muzxona'], labor: 'labor', tozalash: 'kopik', qabul: 'un', 'sifat-nazorat': 'yogurt',
    'smena-topshirish': 'daftar'
  },
  cleaning: {
    bino: ['zina', 'gilam', 'zina'], vositalar: 'vosita', ofis: 'ofis', kir: 'kir', sanitar: 'rakovina', kasalxona: 'kasalxona',
    mashinalar: 'mashina', 'ish-tartibi': 'kalit', deraza: ['deraza', 'narvon', 'deraza'], mehmonxona: 'xona', chiqindi: 'chiqindi',
    qurilish: 'changyutish', 'mijoz-shikoyat': 'shikoyat', 'ish-hisoboti': 'bayonnoma'
  },
  // Umumiy mavzular: 2-darsda koʻpincha hamkasb bilan suhbat — shuning uchun tanaffus xonasi rasmi
  general: {
    xavfsizlik: ['kaska', 'yigilish', 'kaska'], 'ish-vaqti': 'jadval', korsatma: 'korsatma', kasallik: ['kasal', 'jadval', 'kasal'], shartnoma: 'shartnoma',
    berufsschule: 'maktab', transport: ['bekat', 'jadval', 'bekat'], idoralar: ['idora', 'kvartira', 'idora'], tanishuv: ['tanishuv', 'tanaffus', 'tanishuv'],
    telefon: 'telefon', 'ish-qidirish': 'maslahatchi', muammo: ['kabel', 'korsatma', 'kabel'], majlis: 'majlis', 'yozma-xabar': 'xat',
    kelishmovchilik: 'bahs', 'ish-suhbati': ['suhbat', 'telefon', 'suhbat'], 'ish-joyi-qoidalari': 'guvohnoma', 'malaka-oshirish': ['sertifikat', 'tanaffus', 'sertifikat'],
    'ish-huquqlari': ['maosh', 'xarajat', 'maosh'], 'uy-ijara': ['kvartira', 'xabar', 'kvartira'], 'bank-hujjat': ['bank', 'xarajat', 'bank'],
    shifokor: ['shifokor', 'tanaffus', 'shifokor'], 'oila-maktab': ['bogcha', 'tanaffus', 'bogcha'], 'jamoat-transporti': ['perron', 'tanaffus', 'perron'],
    'pochta-xarid': ['pochta', 'xabar', 'pochta'], 'aloqa-shartnoma': ['aloqa', 'xarajat', 'aloqa'], 'bosh-vaqt': ['voleybol', 'tanaffus', 'voleybol'],
    qoshnilar: ['qoshni', 'tanaffus', 'qoshni'], bayramlar: ['bayram', 'tanaffus', 'bayram'], 'ob-havo': 'qor', mehmondorchilik: ['gullar', 'tanaffus', 'gullar'],
    xizmatlar: ['sartarosh', 'xarajat', 'sartarosh'], byudjet: 'xarajat', supermarket: ['dokon', 'xarajat', 'dokon'], 'internet-xavfsizlik': 'xabar',
    avtomobil: ['yoqilgi', 'tanaffus', 'yoqilgi'], 'sport-salomatlik': 'kotarish', dorixona: ['dorixona', 'tanaffus', 'dorixona'], aeroport: 'aeroport',
    'uy-jihozlash': ['shkaf', 'shkaf', 'telefon'], 'til-kursi': 'kurs', kompyuter: 'printer'
  }
}
/** Suhbatdosh yuzi (faqat rasmdagi odamning oʻzi boʻlgan rol); qolganlar — bosh harf. */
const FACES: Record<string, Record<string, string>> = {
  care: { Hamshira: 'yuz' },
  technical: { Usta: 'yuz' },
  hospitality: { Oshpaz: 'yuz', 'Bosh oshpaz': 'yuz' },
  retail: { 'Doʻkon mudiri': 'yuz-mudir', Hamkasb: 'yuz-hamkasb' },
  logistics: { 'Ombor boshligʻi': 'yuz-boshliq', Dispetcher: 'yuz-dispetcher' },
  metal: { Usta: 'yuz-usta' },
  agriculture: { Fermer: 'yuz-fermer', Brigadir: 'yuz-fermer', 'Bogʻbon': 'yuz-fermer', Usta: 'yuz-fermer' },
  food: { 'Smena boshligʻi': 'yuz-boshliq' },
  cleaning: { Brigadir: 'yuz-brigadir', 'Bino xizmatchisi': 'yuz-xizmatchi' },
  general: { Usta: 'yuz-usta', Brigadir: 'yuz-brigadir' }
}

const base = (field: string, name: string) => `content/de/scene/${field}/${name}.webp`
export const isPhotoField = (field: string) => field in PHOTOS
/** id — mavzu (care-ovqat) yoki dars (care-ovqat-l3). */
export function photoOf(id: string, small = false): string | null {
  const m = /^([a-z]+)-(.+?)(?:-l(\d+))?$/.exec(id)
  const p = m && PHOTOS[m[1]]?.[m[2]]
  if (!m || !p) return null
  const name = typeof p === 'string' ? p : (p[Number(m[3] ?? 1) - 1] ?? p[0])
  return base(m[1], small ? `${name}-s` : name)
}
export function faceOf(field: string, role: string): string | null {
  const f = FACES[field]?.[role]
  return f ? base(field, f) : null
}
