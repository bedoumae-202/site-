export type Lang = 'en' | 'ar'

export type CharacterId =
  | 'spider-man'
  | 'iron-man'
  | 'wonder-woman'
  | 'batwoman'
  | 'miles-morales'

export type SpaceCategory =
  | 'start'
  | 'residential'
  | 'commercial'
  | 'premium'
  | 'station'
  | 'utility'
  | 'tax'
  | 'chance'
  | 'community'
  | 'detention'
  | 'free-rest'
  | 'go-to-detention'

export type DistrictId =
  | 'downtown'
  | 'harbor'
  | 'brooklyn'
  | 'industrial'
  | 'technology'
  | 'commercial'
  | 'financial'
  | 'skyline'

export interface CharacterDef {
  id: CharacterId
  name: string
  nameAr: string
  franchise: 'Marvel' | 'DC'
  primaryColor: string
  secondaryColor: string
  accentColor: string
  effectKey: 'web' | 'holo' | 'golden' | 'shadow' | 'electric'
  effectLabelEn: string
  effectLabelAr: string
  taglineEn: string
  taglineAr: string
}

export interface BoardSpace {
  id: number // 0..39
  category: SpaceCategory
  district?: DistrictId
  districtColor?: string
  nameEn: string
  nameAr: string
  price?: number
  rent?: [number, number, number, number, number, number] // base, 1h, 2h, 3h, 4h, hotel
  houseCost?: number
  mortgageValue?: number
  taxAmount?: number
}

export interface PropertyState {
  spaceId: number
  ownerId: string | null
  houses: number // 0..4, 5 = hotel
  mortgaged: boolean
}

export interface Player {
  id: string
  name: string
  characterId: CharacterId
  isAI: boolean
  money: number
  position: number
  inDetention: boolean
  detentionTurns: number
  getOutCards: number
  bankrupt: boolean
  doublesCount: number
  isOnlineHost?: boolean
  celebrating?: boolean
}

export interface EventCard {
  id: string
  deck: 'chance' | 'community'
  titleEn: string
  titleAr: string
  descEn: string
  descAr: string
  action:
    | { type: 'gain'; amount: number }
    | { type: 'pay'; amount: number }
    | { type: 'move'; target: number; collectStart?: boolean }
    | { type: 'moveRel'; delta: number }
    | { type: 'goToDetention' }
    | { type: 'getOutCard' }
    | { type: 'payEach'; amount: number }
    | { type: 'collectEach'; amount: number }
    | { type: 'repairs'; houseCost: number; hotelCost: number }
}

export interface AuctionState {
  spaceId: number
  currentBid: number
  highestBidderId: string | null
  activeBidderIds: string[]
  turnIndex: number
}

export interface TradeOffer {
  id: string
  fromPlayerId: string
  toPlayerId: string
  offerCash: number
  requestCash: number
  offerPropertyIds: number[]
  requestPropertyIds: number[]
  status: 'pending' | 'accepted' | 'rejected'
}

export interface LogEntry {
  id: string
  timestamp: number
  textEn: string
  textAr: string
  tone: 'info' | 'money' | 'event' | 'alert' | 'gold'
}

export interface GameConfig {
  startingMoney: number
  startReward: number
  bailAmount: number
  allowDuplicateCharacters: boolean
  enableAuctions: boolean
  freeRestPot: boolean
}

export type TurnPhase =
  | 'pre-roll'
  | 'rolling'
  | 'decision' // unowned property landed on
  | 'auction'
  | 'post-roll'
  | 'game-over'

export interface GameState {
  mode: 'local' | 'ai' | 'online'
  roomCode: string | null
  config: GameConfig
  players: Player[]
  properties: Record<number, PropertyState>
  currentPlayerIndex: number
  turnNumber: number
  phase: TurnPhase
  dice: [number, number]
  diceRollId: number
  hasRolledThisTurn: boolean
  canRollAgain: boolean
  pendingSpaceId: number | null
  activeEventCard: EventCard | null
  auction: AuctionState | null
  pendingTrade: TradeOffer | null
  freeRestPool: number
  logs: LogEntry[]
  winnerId: string | null
}

export interface ChatMessage {
  id: string
  senderName: string
  characterId?: CharacterId
  text: string
  timestamp: number
  system?: boolean
}
