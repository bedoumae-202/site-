import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product, SizeKey } from './data/menu'

export type Lang = 'ar' | 'fr' | 'tr'

const dict = {
  ar: {
    langName: 'العربية',
    nav: { experience: 'التجربة', art: 'فن الكنافة', signature: 'التوقيع', menu: 'القائمة', drinks: 'المشروبات', about: 'عن الباشا', locations: 'فروعنا' },
    sound: { on: 'تشغيل الموسيقى', off: 'كتم الصوت', volume: 'مستوى الصوت', music: "Üsküdar’a Gider İken — أغنية تركية تراثية" },
    intro: {
      eyebrow: 'مقهى تركي · القليعة · تيبازة',
      enter: 'ادخل إلى التجربة',
      skip: 'تخطَّ إلى القائمة',
      soundHint: 'التجربة أجمل مع الصوت',
      welcomeTr: 'Hoş geldiniz',
      welcome: 'أهلًا وسهلًا بكم',
      tea: 'تفضّل… شايك التركي',
      teaSub: 'Buyurun, çayınız',
      kunefe: 'اللحظة الذهبية',
      kunefeSub: 'Klasik Künefe — صورة حقيقية من مطبخنا',
      seated: 'لحظتك الحلوة',
      seatedSub: 'القائمة بانتظارك على الطاولة',
      openMenu: 'افتح القائمة',
      tapMenu: 'اضغط على القائمة الموضوعة على الطاولة لاكتشاف حلوياتنا',
      next: 'التالي',
      stages: ['الباب', 'الشاي', 'الكنافة', 'الطاولة'],
    },
    hero: {
      kicker: 'Özenle Hazırlandı · Zamansız Lezzetler',
      title1: 'كنافة تُقدَّم',
      title2: 'كما في إسطنبول',
      body: 'اكتشفوا تشكيلة الكنافة والحلويات التقليدية المُحضّرة بعناية، حيث تُعدّ كل قطعة بمكونات طازجة ووصفات أصيلة تمنحكم مذاقًا لا يُنسى.',
      ctaMenu: 'استكشف القائمة',
      ctaReplay: 'أعد التجربة',
      ctaFind: 'أين نحن',
      stat1: 'نوعًا من الكنافة',
      stat2: 'فرعان',
      stat3: 'قاعات عائلية',
    },
    art: {
      eyebrow: 'The Art of Künefe',
      title: 'قطعة مثالية',
      body: 'مرّر لتفكيك الكنافة إلى شرائحها… ثم شاهدها تعود إلى الصينية من جديد.',
      steps: ['الصينية الذهبية', 'تُقسَّم بعناية', 'شريحة لكل ضيف', 'تعود كاملة'],
    },
    signature: { eyebrow: 'Signature Collection', title: 'خمس حكايات على صينية', body: 'لكل كنافة شخصيتها. اختر حكايتك.', from: 'ابتداءً من', see: 'عرض التفاصيل' },
    campaigns: {
      golden: { title: 'الكلاسيكية الذهبية', tag: 'The Golden Classic', line: 'خيوط ذهبية ورشّة فستق — البداية التي تعود إليها دائمًا.' },
      pistachio: { title: 'حديقة الفستق', tag: 'Pistachio Garden', line: 'غطاء أخضر كثيف من الفستق، كحديقة عثمانية على صينية.' },
      velvet: { title: 'المخمل الأبيض', tag: 'White Velvet', line: 'خطوط من الشوكولاتة البيضاء فوق الذهب — هدوء ناعم.' },
      chocolate: { title: 'لحظة الشوكولاتة', tag: 'Chocolate Moment', line: 'موجات شوكولاتة داكنة ولمسات فستق — لحظة غنية بالتفاصيل.' },
      pasha: { title: 'كنافة الباشا', tag: 'The Paşa', line: 'توقيع البيت. طبق الباشا ومفاجأته.' },
    },
    menu: {
      eyebrow: 'Menü',
      title: 'القائمة التفاعلية',
      body: 'الأسعار كما هي في قائمتنا الرسمية، بالدينار الجزائري.',
      search: 'ابحث عن حلوى أو مشروب…',
      all: 'الكل',
      empty: 'لا توجد نتائج مطابقة.',
      noPrice: 'السعر غير معلن',
      details: 'التفاصيل',
      close: 'إغلاق',
      prices: 'الأحجام والأسعار',
      ingredients: 'المكونات',
      call: 'اطلب عبر الهاتف',
      items: 'صنف',
    },
    sizes: { p1: 'شخص واحد', p2: 'شخصان', p4: '4 أشخاص', portion: 'حصة واحدة', variant: 'الحجم' } as Record<SizeKey, string>,
    drinks: { eyebrow: 'Türk İçecekleri', title: 'طقوس الشاي والقهوة', body: 'الشاي في كأس التوليب، والقهوة التركية في فنجانها — رفيقا كل كنافة.' },
    gallery: { eyebrow: 'Galeri', title: 'من صوانينا', body: 'صور حقيقية لمنتجاتنا.' },
    about: {
      eyebrow: 'Paşa Künefe',
      title: 'ضيافة تركية بروح جزائرية',
      body: 'في Paşa Künefe Turc تُحضَّر الكنافة والحلويات التقليدية بعناية، بمكونات طازجة ووصفات أصيلة. مكانٌ للعائلات والأصدقاء، حيث يُقدَّم الشاي وتوضع الصينية في وسط الطاولة.',
      family: 'نوفر قاعات خاصة بالعائلات',
      photo: 'من داخل مقهانا',
    },
    locations: { eyebrow: 'Şubelerimiz', title: 'فروعنا', hours: 'ساعات العمل', call: 'اتصال', whatsapp: 'واتساب', directions: 'الاتجاهات', night: 'بعد منتصف الليل' },
    insta: { eyebrow: 'Instagram', title: 'تابعونا على إنستغرام', body: 'قصص يومية من المطبخ والصواني الطازجة.', cta: 'تابع @pasa.kunefe.turc' },
    viewer: { view3d: 'ثلاثي الأبعاد', photo: 'الصورة', layers: 'طبقات الطبق', explode: 'فكّك الطبقات', assemble: 'ركّب الطبق', drag: 'اسحب للتدوير', realTop: 'السطح الحقيقي — صورة الطبق', note: 'الطبقات توضيحية حسب اسم الطبق.' },
    footer: { rights: 'جميع الحقوق محفوظة', digital: 'القائمة الرقمية', replay: 'أعد تجربة المقهى' },
  },
  fr: {
    langName: 'Français',
    nav: { experience: 'Expérience', art: "L'art", signature: 'Signature', menu: 'Menu', drinks: 'Boissons', about: 'Paşa', locations: 'Adresses' },
    sound: { on: 'Activer la musique', off: 'Couper le son', volume: 'Volume', music: "Üsküdar’a Gider İken (Kâtibim)" },
    intro: {
      eyebrow: 'Café turc · Koléa · Tipaza',
      enter: "Entrer dans l'expérience",
      skip: 'Passer au menu',
      soundHint: 'Plus belle avec le son',
      welcomeTr: 'Hoş geldiniz',
      welcome: 'Bienvenue chez nous',
      tea: 'Votre thé turc, servi',
      teaSub: 'Buyurun, çayınız',
      kunefe: 'Le moment doré',
      kunefeSub: 'Klasik Künefe — vraie photo de notre cuisine',
      seated: 'Votre douce pause',
      seatedSub: 'Le menu vous attend sur la table',
      openMenu: 'Ouvrir le menu',
      tapMenu: 'Touchez le menu posé sur la table pour découvrir nos desserts',
      next: 'Suivant',
      stages: ['La porte', 'Le thé', 'La künefe', 'La table'],
    },
    hero: {
      kicker: 'Özenle Hazırlandı · Zamansız Lezzetler',
      title1: 'La künefe servie',
      title2: 'comme à Istanbul',
      body: 'Découvrez nos künefe et desserts traditionnels préparés avec soin : chaque part est faite d’ingrédients frais et de recettes authentiques, pour un goût inoubliable.',
      ctaMenu: 'Explorer le menu',
      ctaReplay: "Revivre l'expérience",
      ctaFind: 'Nous trouver',
      stat1: 'künefe différentes',
      stat2: 'adresses',
      stat3: 'Salons familiaux',
    },
    art: {
      eyebrow: 'The Art of Künefe',
      title: 'La part parfaite',
      body: 'Faites défiler pour découper la künefe… puis regardez-la se reformer sur son plateau.',
      steps: ['Le plateau doré', 'Découpée avec soin', 'Une part par invité', 'De nouveau entière'],
    },
    signature: { eyebrow: 'Signature Collection', title: 'Cinq histoires sur un plateau', body: 'Chaque künefe a son caractère. Choisissez la vôtre.', from: 'À partir de', see: 'Voir le détail' },
    campaigns: {
      golden: { title: 'Le Classique Doré', tag: 'The Golden Classic', line: 'Des fils dorés, une pluie de pistache — celle à laquelle on revient toujours.' },
      pistachio: { title: 'Jardin de Pistache', tag: 'Pistachio Garden', line: 'Un manteau de pistache, comme un jardin ottoman sur plateau.' },
      velvet: { title: 'Velours Blanc', tag: 'White Velvet', line: 'Des lignes de chocolat blanc sur l’or — une douceur calme.' },
      chocolate: { title: 'Moment Chocolat', tag: 'Chocolate Moment', line: 'Des vagues de chocolat et des éclats de pistache — riche en détails.' },
      pasha: { title: 'La Künefe du Paşa', tag: 'The Paşa', line: 'La signature de la maison. Le plateau du Paşa et sa surprise.' },
    },
    menu: {
      eyebrow: 'Menü',
      title: 'Le menu interactif',
      body: 'Prix de notre menu officiel, en dinars algériens.',
      search: 'Chercher un dessert ou une boisson…',
      all: 'Tout',
      empty: 'Aucun résultat.',
      noPrice: 'Prix non communiqué',
      details: 'Détails',
      close: 'Fermer',
      prices: 'Tailles et prix',
      ingredients: 'Ingrédients',
      call: 'Commander par téléphone',
      items: 'articles',
    },
    sizes: { p1: '1 personne', p2: '2 personnes', p4: '4 personnes', portion: '1 portion', variant: 'Format' } as Record<SizeKey, string>,
    drinks: { eyebrow: 'Türk İçecekleri', title: 'Le rituel du thé et du café', body: 'Le thé dans son verre tulipe, le café turc dans sa tasse — compagnons de chaque künefe.' },
    gallery: { eyebrow: 'Galeri', title: 'Sortis de nos plateaux', body: 'De vraies photos de nos créations.' },
    about: {
      eyebrow: 'Paşa Künefe',
      title: 'L’hospitalité turque, au cœur de l’Algérie',
      body: 'Chez Paşa Künefe Turc, la künefe et les desserts traditionnels sont préparés avec soin, avec des ingrédients frais et des recettes authentiques. Un lieu pour les familles et les amis, où le thé est servi et le plateau posé au centre de la table.',
      family: 'Salons réservés aux familles',
      photo: 'Dans notre café',
    },
    locations: { eyebrow: 'Şubelerimiz', title: 'Nos adresses', hours: 'Horaires', call: 'Appeler', whatsapp: 'WhatsApp', directions: 'Itinéraire', night: 'du matin' },
    insta: { eyebrow: 'Instagram', title: 'Suivez-nous sur Instagram', body: 'Les coulisses de la cuisine et les plateaux du jour.', cta: 'Suivre @pasa.kunefe.turc' },
    viewer: { view3d: '3D', photo: 'Photo', layers: 'Les couches', explode: 'Éclater', assemble: 'Assembler', drag: 'Glissez pour tourner', realTop: 'Le dessus réel — photo du plat', note: 'Couches illustratives selon le nom du plat.' },
    footer: { rights: 'Tous droits réservés', digital: 'Menu numérique', replay: "Revivre l'expérience du café" },
  },
  tr: {
    langName: 'Türkçe',
    nav: { experience: 'Deneyim', art: 'Künefe Sanatı', signature: 'İmza', menu: 'Menü', drinks: 'İçecekler', about: 'Paşa', locations: 'Şubeler' },
    sound: { on: 'Müziği aç', off: 'Sesi kapat', volume: 'Ses seviyesi', music: "Üsküdar’a Gider İken (Kâtibim)" },
    intro: {
      eyebrow: 'Türk kahvehanesi · Koléa · Tipaza',
      enter: 'Deneyime gir',
      skip: 'Menüye geç',
      soundHint: 'Sesli deneyim daha güzel',
      welcomeTr: 'Hoş geldiniz',
      welcome: 'أهلًا وسهلًا · Bienvenue',
      tea: 'Buyurun, çayınız',
      teaSub: 'تفضّل شايك',
      kunefe: 'Altın an',
      kunefeSub: 'Klasik Künefe — mutfağımızdan gerçek fotoğraf',
      seated: 'Tatlı anınız',
      seatedSub: 'Menü masada sizi bekliyor',
      openMenu: 'Menüyü aç',
      tapMenu: 'Tatlılarımızı keşfetmek için masadaki menüye dokunun',
      next: 'İleri',
      stages: ['Kapı', 'Çay', 'Künefe', 'Masa'],
    },
    hero: {
      kicker: 'Özenle Hazırlandı · Zamansız Lezzetler',
      title1: 'Künefe, tıpkı',
      title2: "İstanbul'daki gibi",
      body: 'Özenle hazırlanan künefe ve geleneksel tatlılarımızı keşfedin. Her lezzet, taze malzemeler ve eşsiz tariflerle hazırlanır.',
      ctaMenu: 'Menüyü keşfet',
      ctaReplay: 'Deneyimi tekrarla',
      ctaFind: 'Bizi bulun',
      stat1: 'çeşit künefe',
      stat2: 'şube',
      stat3: 'Aile salonları',
    },
    art: {
      eyebrow: 'The Art of Künefe',
      title: 'Kusursuz dilim',
      body: 'Künefeyi dilimlerine ayırmak için kaydırın… sonra tepsisinde yeniden birleşmesini izleyin.',
      steps: ['Altın tepsi', 'Özenle dilimlenir', 'Her misafire bir dilim', 'Yeniden bütün'],
    },
    signature: { eyebrow: 'Signature Collection', title: 'Bir tepside beş hikâye', body: 'Her künefenin kendi karakteri var. Hikâyenizi seçin.', from: 'Başlangıç', see: 'Detayları gör' },
    campaigns: {
      golden: { title: 'Altın Klasik', tag: 'The Golden Classic', line: 'Altın telleri ve fıstık serpintisi — hep geri dönülen lezzet.' },
      pistachio: { title: 'Fıstık Bahçesi', tag: 'Pistachio Garden', line: 'Yoğun yeşil bir fıstık örtüsü, tepside bir Osmanlı bahçesi.' },
      velvet: { title: 'Beyaz Kadife', tag: 'White Velvet', line: 'Altının üzerinde beyaz çikolata çizgileri — yumuşak bir dinginlik.' },
      chocolate: { title: 'Çikolata Anı', tag: 'Chocolate Moment', line: 'Çikolata dalgaları ve fıstık dokunuşları — detay dolu bir an.' },
      pasha: { title: 'Paşa Künefe', tag: 'The Paşa', line: 'Evin imzası. Paşa tepsisi ve sürprizi.' },
    },
    menu: {
      eyebrow: 'Menü',
      title: 'Etkileşimli menü',
      body: 'Fiyatlar resmi menümüzdeki gibidir, Cezayir dinarı (DA).',
      search: 'Tatlı veya içecek ara…',
      all: 'Tümü',
      empty: 'Sonuç bulunamadı.',
      noPrice: 'Fiyat belirtilmemiş',
      details: 'Detaylar',
      close: 'Kapat',
      prices: 'Boyutlar ve fiyatlar',
      ingredients: 'İçindekiler',
      call: 'Telefonla sipariş',
      items: 'ürün',
    },
    sizes: { p1: '1 Kişilik', p2: '2 Kişilik', p4: '4 Kişilik', portion: '1 Porsiyon', variant: 'Boy' } as Record<SizeKey, string>,
    drinks: { eyebrow: 'Türk İçecekleri', title: 'Çay ve kahve ritüeli', body: 'İnce belli bardakta çay, fincanında Türk kahvesi — her künefenin yol arkadaşı.' },
    gallery: { eyebrow: 'Galeri', title: 'Tepsilerimizden', body: 'Ürünlerimizin gerçek fotoğrafları.' },
    about: {
      eyebrow: 'Paşa Künefe',
      title: "Cezayir'in kalbinde Türk misafirperverliği",
      body: 'Paşa Künefe Turc’ta künefe ve geleneksel tatlılar taze malzemeler ve özgün tariflerle özenle hazırlanır. Ailelerin ve dostların buluştuğu, çayın ikram edildiği, tepsinin masanın ortasına konduğu bir yer.',
      family: 'Ailelere özel salonlarımız mevcuttur',
      photo: 'Kahvehanemizden',
    },
    locations: { eyebrow: 'Şubelerimiz', title: 'Şubelerimiz', hours: 'Çalışma saatleri', call: 'Ara', whatsapp: 'WhatsApp', directions: 'Yol tarifi', night: 'gece' },
    insta: { eyebrow: 'Instagram', title: "Instagram'da bizi takip edin", body: 'Mutfaktan günlük hikâyeler ve taze tepsiler.', cta: '@pasa.kunefe.turc takip et' },
    viewer: { view3d: '3D', photo: 'Fotoğraf', layers: 'Katmanlar', explode: 'Katmanlara ayır', assemble: 'Birleştir', drag: 'Döndürmek için sürükleyin', realTop: 'Gerçek yüzey — ürün fotoğrafı', note: 'Katmanlar ürün adına göre temsilîdir.' },
    footer: { rights: 'Tüm hakları saklıdır', digital: 'Dijital menü', replay: 'Kahvehane deneyimini tekrarla' },
  },
}

export type Dict = (typeof dict)['ar']

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict; dir: 'rtl' | 'ltr' }
const I18nContext = createContext<Ctx | null>(null)

function initialLang(): Lang {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('pasa-lang') : null
  if (saved === 'ar' || saved === 'fr' || saved === 'tr') return saved
  const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'ar'
  return nav === 'fr' ? 'fr' : nav === 'tr' ? 'tr' : 'ar'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    localStorage.setItem('pasa-lang', lang)
  }, [lang, dir])
  const value = useMemo(() => ({ lang, setLang: setLangState, t: dict[lang] as Dict, dir }) as Ctx, [lang, dir])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n outside provider')
  return ctx
}

/** Primary display name for the active language; falls back to the official Turkish name. */
export function productName(p: Product, lang: Lang) {
  if (lang === 'ar' && p.nameAr) return p.nameAr
  if (lang === 'fr' && p.nameFr) return p.nameFr
  return p.name
}
/** Secondary line: the official Turkish name when the primary name differs. */
export function productSub(p: Product, lang: Lang) {
  const main = productName(p, lang)
  if (main !== p.name) return p.name
  if (lang !== 'ar' && p.nameAr) return p.nameAr
  return undefined
}

export function formatDA(amount: number, lang: Lang) {
  const n = new Intl.NumberFormat(lang === 'ar' ? 'en-US' : lang === 'fr' ? 'fr-FR' : 'tr-TR').format(amount)
  return lang === 'ar' ? `${n} دج` : `${n} DA`
}
