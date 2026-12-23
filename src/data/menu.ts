// Source of truth: https://menu-pasakunefe.netlify.app/ and the @pasa.kunefe.turc Instagram profile.
// Prices are in Algerian dinars (DA). `null` means the official menu lists no price ("****").

export type SizeKey = 'p1' | 'p2' | 'p4' | 'portion' | 'variant'
export type Price = { size?: SizeKey; label?: string; amount: number | null }
export type CategoryId = 'kunefe' | 'slices' | 'individual' | 'hot' | 'cold'

export type Product = {
  id: string
  category: CategoryId
  name: string
  nameAr?: string
  nameFr?: string
  image: string
  prices: Price[]
  /** Only descriptions printed on the brand's own menu. */
  description?: { ar: string; fr: string; tr: string }
  campaign?: 'golden' | 'pistachio' | 'velvet' | 'chocolate' | 'pasha'
}

const img = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`
const sizes = (a: number | null, b: number | null, c: number | null): Price[] => [
  { size: 'p1', amount: a },
  { size: 'p2', amount: b },
  { size: 'p4', amount: c },
]

export const categories: { id: CategoryId; tr: string; ar: string; fr: string }[] = [
  { id: 'kunefe', tr: 'Künefe', ar: 'الكنافة', fr: 'Künefe' },
  { id: 'slices', tr: 'Dilim Künefe', ar: 'شرائح الكنافة', fr: 'Tranches de künefe' },
  { id: 'individual', tr: 'Tek Kişilik Tatlılar', ar: 'حلويات بالقطعة', fr: 'Desserts individuels' },
  { id: 'hot', tr: 'Sıcak İçecekler', ar: 'المشروبات الساخنة', fr: 'Boissons chaudes' },
  { id: 'cold', tr: 'Soğuk İçecekler', ar: 'المشروبات الباردة', fr: 'Boissons froides' },
]

export const products: Product[] = [
  // KÜNEFE
  { id: 'klasik', category: 'kunefe', name: 'Klasik Künefe', nameAr: 'كنافة كلاسيكية', image: img('kunefe-klasik-kunefe'), prices: sizes(700, 1400, 2700), campaign: 'golden' },
  { id: 'hasir', category: 'kunefe', name: 'Hasır Künefe', nameAr: 'كنافة مقرمشة', image: img('kunefe-hasir-kunefe'), prices: sizes(850, 1700, 3200) },
  { id: 'special', category: 'kunefe', name: 'Künefe Spécial', nameFr: 'Künefe spécial', image: img('kunefe-kunefe-special'), prices: sizes(850, 1700, 3400) },
  { id: 'mozaik', category: 'kunefe', name: 'Mozaik Künefe', nameAr: 'كنافة مشكلة', image: img('kunefe-mozaik-kunefe'), prices: sizes(null, 1900, 3800) },
  { id: 'cevrili', category: 'kunefe', name: 'Klasik Çevrili', nameAr: 'كلاسيك بالجوز', image: img('kunefe-klasik-cevrili'), prices: sizes(850, 1700, 3300) },
  { id: 'fistikzade', category: 'kunefe', name: 'Fıstıkzade', nameAr: 'كنافة الفستق', image: img('kunefe-fistikzade'), prices: sizes(1100, 2200, 4300), campaign: 'pistachio' },
  { id: 'yari-beyaz', category: 'kunefe', name: 'Yarı Beyaz Çikolatalı Yarı Çikolatalı Künefe', nameAr: 'كنافة نصف شكلاطة بيضاء و نص شكلاطة', image: img('kunefe-yari-beyaz-cikolatali-yari-cikolatali-kunefe'), prices: sizes(800, 1600, 3200) },
  { id: 'yari-fistik-billuriya', category: 'kunefe', name: 'Yarı Fıstıkzade Yarı Billuriya', nameAr: 'نصف فستق نصف كنافة سلطان', image: img('kunefe-yari-fistikzade-yari-billuriya'), prices: sizes(null, 2200, 4300) },
  { id: 'besli', category: 'kunefe', name: 'Muhteşem Beşli', nameAr: 'كنافة خمسة في واحد', image: img('kunefe-muhtesem-besli'), prices: sizes(null, 2300, 4400) },
  { id: 'creme-pistache', category: 'kunefe', name: 'Crème Pistache', nameAr: 'كنافة بكريمة الفستق', nameFr: 'Crème pistache', image: img('kunefe-creme-pistache'), prices: sizes(800, 1600, 3200) },
  { id: 'billuriya', category: 'kunefe', name: 'Billuriya', nameAr: 'كنافة السلطان', image: img('kunefe-billuriya'), prices: sizes(1100, 2200, 4300) },
  { id: 'cikolatali', category: 'kunefe', name: 'Çikolatalı Künefe', nameAr: 'كنافة بالشكلاطة', image: img('kunefe-cikolatali-kunefe'), prices: sizes(800, 1800, 3100), campaign: 'chocolate' },
  { id: 'meyveli', category: 'kunefe', name: 'Meyveli Künefe', nameAr: 'كنافة بالفواكه', image: img('kunefe-meyveli-kunefe'), prices: sizes(1000, 2000, 3800) },
  { id: 'peynir-fistik', category: 'kunefe', name: 'Yarı Peynir Yarı Fıstık', nameAr: 'كنافة نصف جبن نصف فستق', image: img('kunefe-yari-peynir-yari-fistik'), prices: sizes(850, 1700, 3300) },
  { id: 'beyaz', category: 'kunefe', name: 'Beyaz Çikolatalı Künefe', nameAr: 'كنافة بالشكلاطة البيضاء', image: img('kunefe-beyaz-cikolatali-kunefe'), prices: sizes(800, 1600, 3000), campaign: 'velvet' },
  {
    id: 'pasa', category: 'kunefe', name: 'Paşa Künefe', nameAr: 'كنافة الباشا', image: img('kunefe-pasa-kunefe'), prices: [{ amount: 1500 }], campaign: 'pasha',
    description: { ar: 'مفاجأة الباشا', fr: 'La surprise du Paşa', tr: 'Paşa sürprizi' },
  },

  // SLICES
  { id: 's-beyaz', category: 'slices', name: 'Beyaz Çikolatalı Künefe', image: img('tranches-tranche-beyaz-cikolatali-kunefe'), prices: [{ amount: 350 }] },
  { id: 's-creme', category: 'slices', name: 'Crème Pistache', nameFr: 'Crème pistache', image: img('tranches-tranche-creme-pistache'), prices: [{ amount: 350 }] },
  { id: 's-cikolatali', category: 'slices', name: 'Çikolatalı Künefe', image: img('tranches-tranche-cikolatali-kunefe'), prices: [{ amount: 350 }] },
  { id: 's-hasir', category: 'slices', name: 'Hasır Künefe', nameAr: 'كنافة مقرمشة', image: img('tranches-tranche-hasir-kunefe'), prices: [{ amount: 350 }] },
  { id: 's-kuruyemis', category: 'slices', name: 'Kuruyemiş', nameFr: 'Fruits secs', image: img('tranches-tranches-kuruyemis-fruits-secs'), prices: [{ amount: 400 }] },
  { id: 's-pistache', category: 'slices', name: 'Künefe Pistache', nameFr: 'Tranche künefe pistache', image: img('tranches-tranches-kunefe-pistache'), prices: [{ amount: 350 }] },

  // INDIVIDUAL
  { id: 'burge', category: 'individual', name: 'Bürge Künefe', image: img('individual-burge-kunefe'), prices: [{ amount: 800 }] },
  { id: 'halwate', category: 'individual', name: 'Halwate Bacha', image: img('individual-halwate-bacha'), prices: [{ amount: 400 }] },
  { id: 'bulbul', category: 'individual', name: 'Bülbül Yuvası', nameAr: 'عش البلبل', image: img('individual-bulbul-yuvasi'), prices: [{ amount: 200 }] },
  { id: 'baklava', category: 'individual', name: 'Baklava', nameAr: 'بقلاوة', image: img('individual-baklava'), prices: [{ size: 'variant', amount: 250 }, { size: 'variant', amount: 300 }] },
  { id: 'havuc', category: 'individual', name: 'Havuç Dilimi Baklava', nameAr: 'بقلاوة مثلث', nameFr: 'Baklava en part de carotte', image: img('individual-havuc-dilimi-baklava'), prices: [{ amount: 400 }] },
  { id: 'dondurma-sade', category: 'individual', name: 'Sade Dondurma', image: img('individual-dondurma'), prices: [{ size: 'portion', amount: 500 }] },
  { id: 'dondurma-cikolata', category: 'individual', name: 'Çikolatalı Dondurma', image: img('individual-dondurma'), prices: [{ size: 'portion', amount: 500 }] },
  {
    id: 'katmar-special', category: 'individual', name: 'Special Katmar', nameAr: 'قطمر "سبيسيال"', nameFr: 'Katmar spécial', image: img('individual-special-katmar-special'),
    prices: [{ size: 'p1', amount: 900 }, { size: 'p2', amount: 1800 }],
    description: {
      ar: 'دقيق ناعم، قشطة، مسحوق الفستق، سكر',
      fr: 'Farine fine, crème de lait, poudre de pistache, sucre',
      tr: 'İnce un, kaymak, toz antep fıstığı, şeker',
    },
  },
  {
    id: 'katmar-cikolata', category: 'individual', name: 'Çikolatalı Katmar', nameAr: 'قطمر بالشكلاطة', nameFr: 'Katmar au chocolat', image: img('individual-cikolatali-katmar'),
    prices: [{ size: 'p1', amount: 800 }, { size: 'p2', amount: 1600 }],
    description: {
      ar: 'دقيق ناعم، قشطة، شوكولاتة إيطالية، مسحوق الفستق',
      fr: 'Farine fine, crème de lait, chocolat italien, poudre de pistache',
      tr: 'İnce un, kaymak, İtalyan çikolatası, toz antep fıstığı',
    },
  },

  // HOT DRINKS
  { id: 'turk-kahvesi', category: 'hot', name: 'Türk Kahvesi', nameAr: 'قهوة تركية', nameFr: 'Café turc', image: img('boissons-chaudes-turk-kahvesi'), prices: [{ amount: 200 }] },
  { id: 'kahve', category: 'hot', name: 'Kahve', nameAr: 'قهوة', nameFr: 'Café', image: img('boissons-chaudes-kahve'), prices: [{ amount: 150 }] },
  { id: 'cay', category: 'hot', name: 'Çay', nameAr: 'شاي', nameFr: 'Thé', image: img('boissons-chaudes-cay'), prices: [{ amount: 50 }] },

  // COLD DRINKS
  { id: 'su', category: 'cold', name: 'Su', nameAr: 'مياه معدنية', nameFr: 'Eau minérale', image: img('boissons-froides-su'), prices: [{ amount: 50 }] },
  { id: 'maden-suyu', category: 'cold', name: 'Maden Suyu', nameAr: 'مياه غازية', nameFr: 'Eau pétillante', image: img('boissons-froides-eau-petillante'), prices: [{ amount: 50 }] },
  { id: 'kutu', category: 'cold', name: 'Kutu İçecek', nameAr: 'مشروب غازي (علبة)', nameFr: 'Canette', image: img('boissons-froides-canette'), prices: [{ amount: 100 }] },
  { id: 'hazir-meyve', category: 'cold', name: 'Hazır Meyve Suyu', nameAr: 'عصير معلب', nameFr: 'Jus industriel', image: img('boissons-froides-jus-industriel'), prices: [{ amount: 100 }] },
  { id: 'taze-meyve', category: 'cold', name: 'Taze Sıkılmış Meyve Suyu', nameAr: 'عصير طبيعي طازج', nameFr: 'Jus pressé', image: img('boissons-froides-jus-presse'), prices: [{ amount: 400 }] },
  { id: 'ice-coffee', category: 'cold', name: 'Ice Coffee', nameAr: 'آيس كوفي', image: img('boissons-froides-ice-coffee'), prices: [{ amount: 200 }] },
  { id: 'ice-tea', category: 'cold', name: 'Ice Tea', nameAr: 'آيس تي', image: img('boissons-froides-ice-tea'), prices: [{ amount: 150 }] },
]

export type Branch = {
  id: string
  city: string
  cityAr: string
  hours: { days: { ar: string; fr: string; tr: string }; open: string; close: string }
  phone: string
  phoneDisplay: string
  whatsapp?: string
  maps: string
}

export const branches: Branch[] = [
  {
    id: 'kolea',
    city: 'Koléa',
    cityAr: 'القليعة',
    hours: { days: { ar: 'من الاثنين إلى السبت', fr: 'Du lundi au samedi', tr: 'Pazartesi – Cumartesi' }, open: '14:00', close: '01:00' },
    phone: '+213563883873',
    phoneDisplay: '0563 88 38 73',
    maps: 'https://maps.app.goo.gl/5CgZsbtV9DJhzszw9',
  },
  {
    id: 'tipaza',
    city: 'Tipaza',
    cityAr: 'تيبازة',
    hours: { days: { ar: 'كل أيام الأسبوع', fr: 'Tous les jours', tr: 'Her gün' }, open: '12:00', close: '02:00' },
    phone: '+213564461959',
    phoneDisplay: '0564 46 19 59',
    whatsapp: 'https://wa.me/213564461959',
    maps: 'https://maps.app.goo.gl/T6ifErhW58wQtytf6',
  },
]

export const socials = {
  instagram: 'https://www.instagram.com/pasa.kunefe.turc/',
  facebook: 'https://www.facebook.com/p/Pa%C5%9Fa-k%C3%BCnefe-t%C3%BCrk-%D9%83%D9%86%D8%A7%D9%81%D8%A9-%D8%A7%D9%84%D8%A8%D8%A7%D8%B4%D8%A7-%D8%A7%D9%84%D8%AA%D8%B1%D9%83%D9%8A%D8%A9-61577972774683/',
  tiktok: 'https://www.tiktok.com/@pasakunefe2',
  whatsapp: 'https://wa.me/213564461959',
  digitalMenu: 'https://menu-pasakunefe.netlify.app/',
}

export const productById = (id: string) => products.find((p) => p.id === id)!
