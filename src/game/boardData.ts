import type { BoardSpace, DistrictId, EventCard } from './types'

export const DISTRICT_COLORS: Record<DistrictId, string> = {
  downtown: '#7C5A46',      // Warm Bronze
  harbor: '#3B7EA1',        // Harbor Steel Blue
  brooklyn: '#A84A6E',      // Velvet Rose
  industrial: '#C97B36',    // Burnished Amber
  technology: '#C62839',    // Crimson Accent
  commercial: '#D4AF63',    // Champagne Gold
  financial: '#166552',     // Deep Emerald
  skyline: '#2D5DA8',       // Royal Electric Blue
}

export const DISTRICT_LABELS: Record<DistrictId, { en: string; ar: string }> = {
  downtown: { en: 'Downtown District', ar: 'وسط المدينة' },
  harbor: { en: 'Harbor District', ar: 'حي الميناء' },
  brooklyn: { en: 'Brooklyn District', ar: 'حي بروكلين' },
  industrial: { en: 'Industrial Quarter', ar: 'الحي الصناعي' },
  technology: { en: 'Technology District', ar: 'حي التكنولوجيا' },
  commercial: { en: 'Luxury Commercial', ar: 'الحي التجاري الفاخر' },
  financial: { en: 'Financial District', ar: 'الحي المالي' },
  skyline: { en: 'Skyline Boulevard', ar: 'جادة الأفق' },
}

/**
 * Complete 40-space square board configuration.
 * All prices and rents are denominated in Algerian Dinar (DA).
 * Original fictional superhero metropolis locations.
 */
export const BOARD_SPACES: BoardSpace[] = [
  // 0 — Bottom-Right Corner (START)
  {
    id: 0,
    category: 'start',
    nameEn: 'Metro Plaza (Start)',
    nameAr: 'ساحة المترو (البداية)',
  },
  // 1 — Downtown (Brown/Bronze)
  {
    id: 1,
    category: 'residential',
    district: 'downtown',
    districtColor: DISTRICT_COLORS.downtown,
    nameEn: 'Old Foundry Lofts',
    nameAr: 'شقق المسبك القديم',
    price: 60000,
    rent: [4000, 20000, 60000, 180000, 320000, 450000],
    houseCost: 50000,
    mortgageValue: 30000,
  },
  // 2 — Community
  {
    id: 2,
    category: 'community',
    nameEn: 'Civic Fund',
    nameAr: 'صندوق المدينة',
  },
  // 3 — Downtown
  {
    id: 3,
    category: 'residential',
    district: 'downtown',
    districtColor: DISTRICT_COLORS.downtown,
    nameEn: 'Heritage Arcade',
    nameAr: 'ممر التراث',
    price: 65000,
    rent: [5000, 24000, 70000, 200000, 350000, 500000],
    houseCost: 50000,
    mortgageValue: 32500,
  },
  // 4 — Tax
  {
    id: 4,
    category: 'tax',
    nameEn: 'Metropolitan Tax',
    nameAr: 'ضريبة العاصمة',
    taxAmount: 150000,
  },
  // 5 — Station 1
  {
    id: 5,
    category: 'station',
    nameEn: 'Central City Rail',
    nameAr: 'محطة المدينة المركزية',
    price: 200000,
    rent: [25000, 50000, 100000, 200000, 200000, 200000],
    mortgageValue: 100000,
  },
  // 6 — Harbor
  {
    id: 6,
    category: 'residential',
    district: 'harbor',
    districtColor: DISTRICT_COLORS.harbor,
    nameEn: 'Pier Seven Residences',
    nameAr: 'مساكن الرصيف السابع',
    price: 100000,
    rent: [6000, 30000, 90000, 270000, 400000, 550000],
    houseCost: 50000,
    mortgageValue: 50000,
  },
  // 7 — Chance
  {
    id: 7,
    category: 'chance',
    nameEn: 'Hero Dispatch',
    nameAr: 'نداء الأبطال',
  },
  // 8 — Harbor
  {
    id: 8,
    category: 'residential',
    district: 'harbor',
    districtColor: DISTRICT_COLORS.harbor,
    nameEn: 'Beacon Quay',
    nameAr: 'رصيف المنارة',
    price: 105000,
    rent: [7000, 32000, 95000, 280000, 420000, 580000],
    houseCost: 50000,
    mortgageValue: 52500,
  },
  // 9 — Harbor
  {
    id: 9,
    category: 'residential',
    district: 'harbor',
    districtColor: DISTRICT_COLORS.harbor,
    nameEn: 'Marina Promenade',
    nameAr: 'كورنيش المارينا',
    price: 120000,
    rent: [8000, 40000, 100000, 300000, 450000, 600000],
    houseCost: 50000,
    mortgageValue: 60000,
  },
  // 10 — Bottom-Left Corner (DETENTION)
  {
    id: 10,
    category: 'detention',
    nameEn: 'Orbital Detention',
    nameAr: 'مركز الاحتجاز',
  },
  // 11 — Brooklyn
  {
    id: 11,
    category: 'commercial',
    district: 'brooklyn',
    districtColor: DISTRICT_COLORS.brooklyn,
    nameEn: 'Mercer Arts Studio',
    nameAr: 'استوديو ميرسر للفنون',
    price: 140000,
    rent: [10000, 50000, 150000, 450000, 625000, 750000],
    houseCost: 100000,
    mortgageValue: 70000,
  },
  // 12 — Utility 1
  {
    id: 12,
    category: 'utility',
    nameEn: 'Fusion Power Grid',
    nameAr: 'شبكة الطاقة المندمجة',
    price: 150000,
    mortgageValue: 75000,
  },
  // 13 — Brooklyn
  {
    id: 13,
    category: 'commercial',
    district: 'brooklyn',
    districtColor: DISTRICT_COLORS.brooklyn,
    nameEn: 'Daily News Corp',
    nameAr: 'مؤسسة الأخبار اليومية',
    price: 145000,
    rent: [11000, 55000, 160000, 470000, 650000, 780000],
    houseCost: 100000,
    mortgageValue: 72500,
  },
  // 14 — Brooklyn
  {
    id: 14,
    category: 'commercial',
    district: 'brooklyn',
    districtColor: DISTRICT_COLORS.brooklyn,
    nameEn: 'Brooklyn Grand Row',
    nameAr: 'صف بروكلين الكبير',
    price: 160000,
    rent: [12000, 60000, 180000, 500000, 700000, 900000],
    houseCost: 100000,
    mortgageValue: 80000,
  },
  // 15 — Station 2
  {
    id: 15,
    category: 'station',
    nameEn: 'Harbor Skybridge',
    nameAr: 'جسر الميناء المعلق',
    price: 200000,
    rent: [25000, 50000, 100000, 200000, 200000, 200000],
    mortgageValue: 100000,
  },
  // 16 — Industrial
  {
    id: 16,
    category: 'commercial',
    district: 'industrial',
    districtColor: DISTRICT_COLORS.industrial,
    nameEn: 'Titanium Works',
    nameAr: 'مصانع التيتانيوم',
    price: 180000,
    rent: [14000, 70000, 200000, 550000, 750000, 950000],
    houseCost: 100000,
    mortgageValue: 90000,
  },
  // 17 — Community
  {
    id: 17,
    category: 'community',
    nameEn: 'Civic Fund',
    nameAr: 'صندوق المدينة',
  },
  // 18 — Industrial
  {
    id: 18,
    category: 'commercial',
    district: 'industrial',
    districtColor: DISTRICT_COLORS.industrial,
    nameEn: 'Aero Freight Hub',
    nameAr: 'مركز الشحن الجوي',
    price: 185000,
    rent: [15000, 75000, 210000, 580000, 780000, 980000],
    houseCost: 100000,
    mortgageValue: 92500,
  },
  // 19 — Industrial
  {
    id: 19,
    category: 'commercial',
    district: 'industrial',
    districtColor: DISTRICT_COLORS.industrial,
    nameEn: 'Quantum Foundry',
    nameAr: 'مسبك كوانتوم',
    price: 200000,
    rent: [16000, 80000, 220000, 600000, 800000, 1000000],
    houseCost: 100000,
    mortgageValue: 100000,
  },
  // 20 — Top-Left Corner (FREE REST)
  {
    id: 20,
    category: 'free-rest',
    nameEn: 'Sky Sanctuary (Rest)',
    nameAr: 'ملاذ السماء (استراحة)',
  },
  // 21 — Technology
  {
    id: 21,
    category: 'commercial',
    district: 'technology',
    districtColor: DISTRICT_COLORS.technology,
    nameEn: 'Advanced Tech Labs',
    nameAr: 'مختبرات التقنية المتقدمة',
    price: 220000,
    rent: [18000, 90000, 250000, 700000, 875000, 1050000],
    houseCost: 150000,
    mortgageValue: 110000,
  },
  // 22 — Chance
  {
    id: 22,
    category: 'chance',
    nameEn: 'Hero Dispatch',
    nameAr: 'نداء الأبطال',
  },
  // 23 — Technology
  {
    id: 23,
    category: 'commercial',
    district: 'technology',
    districtColor: DISTRICT_COLORS.technology,
    nameEn: 'Neural Systems HQ',
    nameAr: 'مقر الأنظمة العصبية',
    price: 225000,
    rent: [19000, 95000, 260000, 720000, 900000, 1080000],
    houseCost: 150000,
    mortgageValue: 112500,
  },
  // 24 — Technology
  {
    id: 24,
    category: 'commercial',
    district: 'technology',
    districtColor: DISTRICT_COLORS.technology,
    nameEn: 'Quantum Industries',
    nameAr: 'صناعات كوانتوم',
    price: 240000,
    rent: [20000, 100000, 300000, 750000, 925000, 1100000],
    houseCost: 150000,
    mortgageValue: 120000,
  },
  // 25 — Station 3
  {
    id: 25,
    category: 'station',
    nameEn: 'Hyperloop Terminal',
    nameAr: 'محطة الهايبرلوب',
    price: 200000,
    rent: [25000, 50000, 100000, 200000, 200000, 200000],
    mortgageValue: 100000,
  },
  // 26 — Luxury Commercial
  {
    id: 26,
    category: 'commercial',
    district: 'commercial',
    districtColor: DISTRICT_COLORS.commercial,
    nameEn: 'Horizon Entertainment',
    nameAr: 'هورايزون للترفيه',
    price: 260000,
    rent: [22000, 110000, 330000, 800000, 975000, 1150000],
    houseCost: 150000,
    mortgageValue: 130000,
  },
  // 27 — Luxury Commercial
  {
    id: 27,
    category: 'commercial',
    district: 'commercial',
    districtColor: DISTRICT_COLORS.commercial,
    nameEn: 'Aurelia Grand Mall',
    nameAr: 'أوريليا غراند مول',
    price: 265000,
    rent: [23000, 115000, 345000, 825000, 1000000, 1180000],
    houseCost: 150000,
    mortgageValue: 132500,
  },
  // 28 — Utility 2
  {
    id: 28,
    category: 'utility',
    nameEn: 'Hydro AquaWorks',
    nameAr: 'شركة المياه والهيدرو',
    price: 150000,
    mortgageValue: 75000,
  },
  // 29 — Luxury Commercial
  {
    id: 29,
    category: 'commercial',
    district: 'commercial',
    districtColor: DISTRICT_COLORS.commercial,
    nameEn: 'Crown Opera House',
    nameAr: 'دار الأوبرا الملكية',
    price: 280000,
    rent: [24000, 120000, 360000, 850000, 1025000, 1200000],
    houseCost: 150000,
    mortgageValue: 140000,
  },
  // 30 — Top-Right Corner (GO TO DETENTION)
  {
    id: 30,
    category: 'go-to-detention',
    nameEn: 'Sent to Detention',
    nameAr: 'إلى مركز الاحتجاز',
  },
  // 31 — Financial
  {
    id: 31,
    category: 'premium',
    district: 'financial',
    districtColor: DISTRICT_COLORS.financial,
    nameEn: 'Metropolitan Bank',
    nameAr: 'البنك المتروبوليتان',
    price: 300000,
    rent: [26000, 130000, 390000, 900000, 1100000, 1275000],
    houseCost: 200000,
    mortgageValue: 150000,
  },
  // 32 — Financial
  {
    id: 32,
    category: 'premium',
    district: 'financial',
    districtColor: DISTRICT_COLORS.financial,
    nameEn: 'Sovereign Reserve',
    nameAr: 'الاحتياطي السيادي',
    price: 305000,
    rent: [27000, 135000, 405000, 925000, 1125000, 1300000],
    houseCost: 200000,
    mortgageValue: 152500,
  },
  // 33 — Community
  {
    id: 33,
    category: 'community',
    nameEn: 'Civic Fund',
    nameAr: 'صندوق المدينة',
  },
  // 34 — Financial
  {
    id: 34,
    category: 'premium',
    district: 'financial',
    districtColor: DISTRICT_COLORS.financial,
    nameEn: 'Atlas Exchange',
    nameAr: 'بورصة أطلس',
    price: 320000,
    rent: [28000, 150000, 450000, 1000000, 1200000, 1400000],
    houseCost: 200000,
    mortgageValue: 160000,
  },
  // 35 — Station 4
  {
    id: 35,
    category: 'station',
    nameEn: 'Stratosphere Port',
    nameAr: 'ميناء الستراتوسفير',
    price: 200000,
    rent: [25000, 50000, 100000, 200000, 200000, 200000],
    mortgageValue: 100000,
  },
  // 36 — Chance
  {
    id: 36,
    category: 'chance',
    nameEn: 'Hero Dispatch',
    nameAr: 'نداء الأبطال',
  },
  // 37 — Skyline
  {
    id: 37,
    category: 'premium',
    district: 'skyline',
    districtColor: DISTRICT_COLORS.skyline,
    nameEn: 'Celestial Penthouse',
    nameAr: 'بنتهاوس سماوي',
    price: 350000,
    rent: [35000, 175000, 500000, 1100000, 1300000, 1500000],
    houseCost: 200000,
    mortgageValue: 175000,
  },
  // 38 — Luxury Tax
  {
    id: 38,
    category: 'tax',
    nameEn: 'Skyline Luxury Levy',
    nameAr: 'ضريبة الفخامة',
    taxAmount: 100000,
  },
  // 39 — Skyline
  {
    id: 39,
    category: 'premium',
    district: 'skyline',
    districtColor: DISTRICT_COLORS.skyline,
    nameEn: 'Skyline Tower',
    nameAr: 'برج الأفق (سكاي لاين)',
    price: 400000,
    rent: [50000, 200000, 600000, 1400000, 1700000, 2000000],
    houseCost: 200000,
    mortgageValue: 200000,
  },
]

export const CHANCE_CARDS: EventCard[] = [
  {
    id: 'ch-1',
    deck: 'chance',
    titleEn: 'Skyline Express',
    titleAr: 'قطار الأفق السريع',
    descEn: 'Advance directly to Skyline Tower.',
    descAr: 'تقدم مباشرة إلى برج الأفق.',
    action: { type: 'move', target: 39, collectStart: true },
  },
  {
    id: 'ch-2',
    deck: 'chance',
    titleEn: 'Grand Opening Bonus',
    titleAr: 'مكافأة الافتتاح الكبير',
    descEn: 'Advance to Metro Plaza (Start) and collect the full reward.',
    descAr: 'تقدم إلى ساحة المترو (البداية) واحصل على المكافأة الكاملة.',
    action: { type: 'move', target: 0, collectStart: true },
  },
  {
    id: 'ch-3',
    deck: 'chance',
    titleEn: 'Venture Dividend',
    titleAr: 'أرباح استثمارية',
    descEn: 'Tech investors reward your portfolio. Collect 150,000 DA.',
    descAr: 'حصلت محفظتك على عوائد تقنية. استلم 150,000 دج.',
    action: { type: 'gain', amount: 150000 },
  },
  {
    id: 'ch-4',
    deck: 'chance',
    titleEn: 'City Security Fine',
    titleAr: 'غرامة أمن المدينة',
    descEn: 'Minor collateral repairs during patrol. Pay 50,000 DA.',
    descAr: 'إصلاحات طفيفة أثناء الدورية. ادفع 50,000 دج.',
    action: { type: 'pay', amount: 50000 },
  },
  {
    id: 'ch-5',
    deck: 'chance',
    titleEn: 'Detour Signal',
    titleAr: 'إشارة تحويل مسار',
    descEn: 'Move back 3 spaces.',
    descAr: 'تراجع 3 مربعات إلى الخلف.',
    action: { type: 'moveRel', delta: -3 },
  },
  {
    id: 'ch-6',
    deck: 'chance',
    titleEn: 'Diplomatic Clearance',
    titleAr: 'إعفاء دبلوماسي',
    descEn: 'Keep this card to leave Orbital Detention free of charge.',
    descAr: 'احتفظ بهذه البطاقة لمغادرة مركز الاحتجاز مجاناً.',
    action: { type: 'getOutCard' },
  },
  {
    id: 'ch-7',
    deck: 'chance',
    titleEn: 'Orbital Lockup',
    titleAr: 'أمر احتجاز فوري',
    descEn: 'Proceed directly to Orbital Detention. Do not collect Start reward.',
    descAr: 'توجه مباشرة إلى مركز الاحتجاز دون الحصول على مكافأة البداية.',
    action: { type: 'goToDetention' },
  },
  {
    id: 'ch-8',
    deck: 'chance',
    titleEn: 'Tower Renovation',
    titleAr: 'ترميم الأبراج',
    descEn: 'Pay 25,000 DA per house and 90,000 DA per hotel.',
    descAr: 'ادفع 25,000 دج لكل منزل و 90,000 دج لكل فندق.',
    action: { type: 'repairs', houseCost: 25000, hotelCost: 90000 },
  },
]

export const COMMUNITY_CARDS: EventCard[] = [
  {
    id: 'cm-1',
    deck: 'community',
    titleEn: 'Civic Gala Honor',
    titleAr: 'تكريم الحفل المدني',
    descEn: 'Citizens praise your city leadership. Collect 100,000 DA.',
    descAr: 'إشادة بقيادتك للمدينة. استلم 100,000 دج.',
    action: { type: 'gain', amount: 100000 },
  },
  {
    id: 'cm-2',
    deck: 'community',
    titleEn: 'Rival Summit Tribute',
    titleAr: 'مساهمة قمة الأبطال',
    descEn: 'Collect 25,000 DA from each competing player.',
    descAr: 'اجمع 25,000 دج من كل لاعب منافس.',
    action: { type: 'collectEach', amount: 25000 },
  },
  {
    id: 'cm-3',
    deck: 'community',
    titleEn: 'Charity Endowment',
    titleAr: 'وقف خيري للمدينة',
    descEn: 'Donate 20,000 DA to each rival district initiative.',
    descAr: 'تبرع بـ 20,000 دج لكل لاعب منافس.',
    action: { type: 'payEach', amount: 20000 },
  },
  {
    id: 'cm-4',
    deck: 'community',
    titleEn: 'Municipal Tax Refund',
    titleAr: 'استرداد ضريبي بلدي',
    descEn: 'Accounting review favors your empire. Collect 60,000 DA.',
    descAr: 'مراجعة مالية لصالح إمبراطوريتك. استلم 60,000 دج.',
    action: { type: 'gain', amount: 60000 },
  },
  {
    id: 'cm-5',
    deck: 'community',
    titleEn: 'Infrastructure Assessment',
    titleAr: 'رسوم البنية التحتية',
    descEn: 'Pay 75,000 DA into the City Treasury.',
    descAr: 'ادفع 75,000 دج إلى خزينة المدينة.',
    action: { type: 'pay', amount: 75000 },
  },
  {
    id: 'cm-6',
    deck: 'community',
    titleEn: 'Heroic Pardon',
    titleAr: 'عفو خاص',
    descEn: 'Keep this card to leave Orbital Detention free of charge.',
    descAr: 'احتفظ بهذه البطاقة لمغادرة مركز الاحتجاز مجاناً.',
    action: { type: 'getOutCard' },
  },
  {
    id: 'cm-7',
    deck: 'community',
    titleEn: 'Bank Yield Surge',
    titleAr: 'ارتفاع عوائد البنك',
    descEn: 'Your reserves earned bonus interest. Collect 200,000 DA.',
    descAr: 'حققت أرصدتك فائدة إضافية. استلم 200,000 دج.',
    action: { type: 'gain', amount: 200000 },
  },
  {
    id: 'cm-8',
    deck: 'community',
    titleEn: 'Metro Transit Inspection',
    titleAr: 'تفتيش النقل الحضري',
    descEn: 'Proceed directly to Central City Rail.',
    descAr: 'تقدم مباشرة إلى محطة المدينة المركزية.',
    action: { type: 'move', target: 5, collectStart: true },
  },
]

export function isOwnableSpace(space: BoardSpace): boolean {
  return (
    space.category === 'residential' ||
    space.category === 'commercial' ||
    space.category === 'premium' ||
    space.category === 'station' ||
    space.category === 'utility'
  )
}

export function getDistrictSpaces(district: DistrictId): BoardSpace[] {
  return BOARD_SPACES.filter((s) => s.district === district)
}
