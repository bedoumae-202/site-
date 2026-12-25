import type { CharacterDef, CharacterId } from './types'

/**
 * OFFICIAL APPROVED ROSTER — EXACTLY 5 CHARACTERS.
 * All abilities/effects are strictly COSMETIC VISUALS ONLY.
 * No gameplay, dice, movement, rent, or financial advantages exist.
 *
 * Asset License Notice:
 * In-scene 3D tokens are procedural temporary placeholder figurines.
 * Public or commercial distribution using copyrighted character names,
 * likenesses, or franchise designs requires appropriate licensing permissions.
 */
export const APPROVED_CHARACTERS: CharacterDef[] = [
  {
    id: 'spider-man',
    name: 'Spider-Man',
    nameAr: 'سبايدرمان',
    franchise: 'Marvel',
    primaryColor: '#C62839',
    secondaryColor: '#1B4B8A',
    accentColor: '#F5EFE2',
    effectKey: 'web',
    effectLabelEn: 'Subtle Web Entrance Aura',
    effectLabelAr: 'تأثير شباك عنكبوتية بصري',
    taglineEn: 'Agility & Crimson Presence',
    taglineAr: 'رشاقة وحضور قرمزي أنيق',
  },
  {
    id: 'iron-man',
    name: 'Iron Man',
    nameAr: 'آيرون مان',
    franchise: 'Marvel',
    primaryColor: '#9E1F2A',
    secondaryColor: '#D4AF63',
    accentColor: '#58C4FF',
    effectKey: 'holo',
    effectLabelEn: 'Holographic HUD Ring',
    effectLabelAr: 'حلقة هولوغرام تقنية بصرية',
    taglineEn: 'Armored Luxury Engineering',
    taglineAr: 'فخامة الهندسة والدرع الذهبي',
  },
  {
    id: 'wonder-woman',
    name: 'Wonder Woman',
    nameAr: 'وندر وومان',
    franchise: 'DC',
    primaryColor: '#1F497D',
    secondaryColor: '#D4AF63',
    accentColor: '#B8333D',
    effectKey: 'golden',
    effectLabelEn: 'Golden Lasso Shimmer',
    effectLabelAr: 'بريق ذهبي سينمائي ناعم',
    taglineEn: 'Radiant Sovereign Grace',
    taglineAr: 'هيبة سيادية وبريق ذهبي',
  },
  {
    id: 'batwoman',
    name: 'Batwoman',
    nameAr: 'بات وومان',
    franchise: 'DC',
    primaryColor: '#1C222D',
    secondaryColor: '#B82132',
    accentColor: '#B8C2CC',
    effectKey: 'shadow',
    effectLabelEn: 'Cinematic Shadow Pulse',
    effectLabelAr: 'نبضة ظل سينمائية داكنة',
    taglineEn: 'Midnight Tactical Elegance',
    taglineAr: 'أناقة ليلية وحضور تكتيكي',
  },
  {
    id: 'miles-morales',
    name: 'Miles Morales',
    nameAr: 'مايلز موراليس',
    franchise: 'Marvel',
    primaryColor: '#161B24',
    secondaryColor: '#C62839',
    accentColor: '#2D8EFF',
    effectKey: 'electric',
    effectLabelEn: 'Bio-Electric Spark Ring',
    effectLabelAr: 'شرارات كهربائية زرقاء بصرية',
    taglineEn: 'Voltage & Urban Prestige',
    taglineAr: 'طاقة كهربائية وأسلوب عصري',
  },
]

export const CHARACTER_MAP: Record<CharacterId, CharacterDef> = APPROVED_CHARACTERS.reduce(
  (acc, c) => {
    acc[c.id] = c
    return acc
  },
  {} as Record<CharacterId, CharacterDef>,
)
