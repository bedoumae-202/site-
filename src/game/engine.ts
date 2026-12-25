import { BOARD_SPACES, CHANCE_CARDS, COMMUNITY_CARDS, getDistrictSpaces, isOwnableSpace } from './boardData'
import type {
  CharacterId,
  EventCard,
  GameConfig,
  GameState,
  LogEntry,
  Player,
  PropertyState,
  TradeOffer,
} from './types'

export const DEFAULT_CONFIG: GameConfig = {
  startingMoney: 1500000, // 1,500,000 DA
  startReward: 200000,    // 200,000 DA
  bailAmount: 50000,      // 50,000 DA
  allowDuplicateCharacters: false,
  enableAuctions: true,
  freeRestPot: true,
}

let logSeq = 1
function makeLog(textEn: string, textAr: string, tone: LogEntry['tone'] = 'info'): LogEntry {
  return {
    id: `log-${Date.now()}-${logSeq++}`,
    timestamp: Date.now(),
    textEn,
    textAr,
    tone,
  }
}

function appendLog(state: GameState, entry: LogEntry): GameState {
  return {
    ...state,
    logs: [entry, ...state.logs].slice(0, 60),
  }
}

export interface PlayerSetup {
  name: string
  characterId: CharacterId
  isAI: boolean
  isOnlineHost?: boolean
}

export function createInitialGameState(
  setups: PlayerSetup[],
  mode: 'local' | 'ai' | 'online',
  roomCode: string | null = null,
  config: Partial<GameConfig> = {},
): GameState {
  const mergedConfig: GameConfig = { ...DEFAULT_CONFIG, ...config }
  const properties: Record<number, PropertyState> = {}
  for (const sp of BOARD_SPACES) {
    if (isOwnableSpace(sp)) {
      properties[sp.id] = { spaceId: sp.id, ownerId: null, houses: 0, mortgaged: false }
    }
  }

  const players: Player[] = setups.map((s, idx) => ({
    id: `p-${idx + 1}`,
    name: s.name.trim() || `Player ${idx + 1}`,
    characterId: s.characterId,
    isAI: s.isAI,
    money: mergedConfig.startingMoney,
    position: 0,
    inDetention: false,
    detentionTurns: 0,
    getOutCards: 0,
    bankrupt: false,
    doublesCount: 0,
    isOnlineHost: s.isOnlineHost,
    celebrating: false,
  }))

  return {
    mode,
    roomCode,
    config: mergedConfig,
    players,
    properties,
    currentPlayerIndex: 0,
    turnNumber: 1,
    phase: 'pre-roll',
    dice: [3, 4],
    diceRollId: 0,
    hasRolledThisTurn: false,
    canRollAgain: false,
    pendingSpaceId: null,
    activeEventCard: null,
    auction: null,
    pendingTrade: null,
    freeRestPool: 0,
    logs: [
      makeLog(
        `Match started in SUPERHERO CITY! Each hero begins with ${mergedConfig.startingMoney.toLocaleString()} DA.`,
        `بدأت المباراة في مدينة الأبطال الخارقين! يبدأ كل بطل بمبلغ ${mergedConfig.startingMoney.toLocaleString()} دج.`,
        'gold',
      ),
    ],
    winnerId: null,
  }
}

export function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex]
}

export function playerOwnsFullDistrict(state: GameState, playerId: string, spaceId: number): boolean {
  const space = BOARD_SPACES[spaceId]
  if (!space?.district) return false
  const group = getDistrictSpaces(space.district)
  return group.every((s) => state.properties[s.id]?.ownerId === playerId)
}

export function calculateRent(state: GameState, spaceId: number, diceTotal: number): number {
  const space = BOARD_SPACES[spaceId]
  const prop = state.properties[spaceId]
  if (!space || !prop || !prop.ownerId || prop.mortgaged) return 0

  if (space.category === 'station') {
    const stationsOwned = BOARD_SPACES.filter(
      (s) => s.category === 'station' && state.properties[s.id]?.ownerId === prop.ownerId,
    ).length
    const table = [0, 25000, 50000, 100000, 200000]
    return table[stationsOwned] ?? 25000
  }

  if (space.category === 'utility') {
    const utilitiesOwned = BOARD_SPACES.filter(
      (s) => s.category === 'utility' && state.properties[s.id]?.ownerId === prop.ownerId,
    ).length
    return diceTotal * (utilitiesOwned >= 2 ? 10000 : 4000)
  }

  if (!space.rent) return 0
  if (prop.houses > 0) {
    return space.rent[Math.min(prop.houses, 5)]
  }
  const hasMonopoly = playerOwnsFullDistrict(state, prop.ownerId, spaceId)
  return hasMonopoly ? space.rent[0] * 2 : space.rent[0]
}

export function calculateNetWorth(state: GameState, playerId: string): number {
  const player = state.players.find((p) => p.id === playerId)
  if (!player) return 0
  let total = player.money
  for (const prop of Object.values(state.properties)) {
    if (prop.ownerId !== playerId) continue
    const sp = BOARD_SPACES[prop.spaceId]
    if (!sp) continue
    total += prop.mortgaged ? (sp.mortgageValue ?? 0) : (sp.price ?? 0)
    total += prop.houses * (sp.houseCost ?? 0) * 0.5
  }
  return Math.round(total)
}

export function rollEngineDice(): [number, number] {
  // Game engine ALWAYS generates the authoritative dice outcome.
  const d1 = Math.floor(Math.random() * 6) + 1
  const d2 = Math.floor(Math.random() * 6) + 1
  return [d1, d2]
}

function sendPlayerToDetention(state: GameState, playerIndex: number): GameState {
  const players = state.players.map((p, idx) =>
    idx === playerIndex
      ? { ...p, position: 10, inDetention: true, detentionTurns: 0, doublesCount: 0 }
      : p,
  )
  const p = players[playerIndex]
  return appendLog(
    { ...state, players, canRollAgain: false, phase: 'post-roll' },
    makeLog(
      `${p.name} was sent to Orbital Detention.`,
      `تم إرسال ${p.name} إلى مركز الاحتجاز.`,
      'alert',
    ),
  )
}

function chargePlayer(
  state: GameState,
  payerId: string,
  amount: number,
  recipientId: string | null,
  reasonEn: string,
  reasonAr: string,
  addToPot = false,
): GameState {
  const players = state.players.map((p) => {
    if (p.id === payerId) return { ...p, money: p.money - amount }
    if (recipientId && p.id === recipientId) return { ...p, money: p.money + amount }
    return p
  })
  const payer = players.find((p) => p.id === payerId)!
  const pot = addToPot && state.config.freeRestPot ? state.freeRestPool + amount : state.freeRestPool
  let next = appendLog(
    { ...state, players, freeRestPool: pot },
    makeLog(
      `${payer.name} paid ${amount.toLocaleString()} DA — ${reasonEn}`,
      `دفع ${payer.name} مبلغ ${amount.toLocaleString()} دج — ${reasonAr}`,
      'money',
    ),
  )
  return next
}

function drawEventCard(deck: 'chance' | 'community'): EventCard {
  const pool = deck === 'chance' ? CHANCE_CARDS : COMMUNITY_CARDS
  return pool[Math.floor(Math.random() * pool.length)]
}

export function resolveLanding(state: GameState, spaceId: number, diceTotal: number): GameState {
  const playerIdx = state.currentPlayerIndex
  const player = state.players[playerIdx]
  const space = BOARD_SPACES[spaceId]
  if (!space) return { ...state, phase: 'post-roll' }

  if (space.category === 'start') {
    return appendLog(
      { ...state, phase: 'post-roll' },
      makeLog(`${player.name} landed on Metro Plaza (Start).`, `هبط ${player.name} في ساحة المترو (البداية).`),
    )
  }

  if (space.category === 'detention') {
    return appendLog(
      { ...state, phase: 'post-roll' },
      makeLog(`${player.name} is visiting Orbital Detention.`, `${player.name} يزور مركز الاحتجاز.`),
    )
  }

  if (space.category === 'free-rest') {
    if (state.config.freeRestPot && state.freeRestPool > 0) {
      const pot = state.freeRestPool
      const players = state.players.map((p, i) =>
        i === playerIdx ? { ...p, money: p.money + pot, celebrating: true } : p,
      )
      return appendLog(
        { ...state, players, freeRestPool: 0, phase: 'post-roll' },
        makeLog(
          `${player.name} collected the City Treasury Pot of ${pot.toLocaleString()} DA!`,
          `حصل ${player.name} على خزينة المدينة بقيمة ${pot.toLocaleString()} دج!`,
          'gold',
        ),
      )
    }
    return appendLog(
      { ...state, phase: 'post-roll' },
      makeLog(`${player.name} rests at Sky Sanctuary.`, `يستريح ${player.name} في ملاذ السماء.`),
    )
  }

  if (space.category === 'go-to-detention') {
    return sendPlayerToDetention(state, playerIdx)
  }

  if (space.category === 'tax') {
    const tax = space.taxAmount ?? 100000
    return {
      ...chargePlayer(state, player.id, tax, null, space.nameEn, space.nameAr, true),
      phase: 'post-roll',
    }
  }

  if (space.category === 'chance' || space.category === 'community') {
    const card = drawEventCard(space.category)
    return appendLog(
      { ...state, activeEventCard: card, phase: 'post-roll' },
      makeLog(
        `${player.name} drew ${space.category === 'chance' ? 'Hero Dispatch' : 'Civic Fund'}: ${card.titleEn}`,
        `سحب ${player.name} بطاقة ${space.category === 'chance' ? 'نداء الأبطال' : 'صندوق المدينة'}: ${card.titleAr}`,
        'event',
      ),
    )
  }

  if (isOwnableSpace(space)) {
    const prop = state.properties[space.id]
    if (!prop.ownerId) {
      return { ...state, pendingSpaceId: space.id, phase: 'decision' }
    }
    if (prop.ownerId === player.id) {
      return appendLog(
        { ...state, phase: 'post-roll' },
        makeLog(`${player.name} visits their own property: ${space.nameEn}.`, `يزور ${player.name} عقاره الخاص: ${space.nameAr}.`),
      )
    }
    if (prop.mortgaged) {
      return appendLog(
        { ...state, phase: 'post-roll' },
        makeLog(`${space.nameEn} is mortgaged — no rent due.`, `${space.nameAr} مرهون — لا يوجد إيجار مستحق.`),
      )
    }
    const rent = calculateRent(state, space.id, diceTotal)
    const owner = state.players.find((p) => p.id === prop.ownerId)
    return {
      ...chargePlayer(
        state,
        player.id,
        rent,
        prop.ownerId,
        `Rent for ${space.nameEn} to ${owner?.name ?? 'owner'}`,
        `إيجار ${space.nameAr} إلى ${owner?.name ?? 'المالك'}`,
      ),
      phase: 'post-roll',
    }
  }

  return { ...state, phase: 'post-roll' }
}

export function applyRoll(state: GameState, forcedDice?: [number, number]): GameState {
  if (state.phase !== 'pre-roll' && state.phase !== 'rolling') return state
  const dice = forcedDice ?? rollEngineDice()
  const [d1, d2] = dice
  const total = d1 + d2
  const isDouble = d1 === d2
  const idx = state.currentPlayerIndex
  const player = state.players[idx]

  let next: GameState = {
    ...state,
    dice,
    diceRollId: state.diceRollId + 1,
    hasRolledThisTurn: true,
    players: state.players.map((p) => ({ ...p, celebrating: false })),
  }

  next = appendLog(
    next,
    makeLog(
      `${player.name} rolled ${d1} + ${d2} = ${total}${isDouble ? ' (DOUBLES!)' : ''}.`,
      `رمى ${player.name} النرد: ${d1} + ${d2} = ${total}${isDouble ? ' (متطابق!)' : ''}.`,
    ),
  )

  if (player.inDetention) {
    if (isDouble) {
      const players = next.players.map((p, i) =>
        i === idx ? { ...p, inDetention: false, detentionTurns: 0 } : p,
      )
      next = appendLog(
        { ...next, players },
        makeLog(`${player.name} rolled doubles and escaped detention!`, `حصل ${player.name} على رقم متطابق وغادر الاحتجاز!`, 'gold'),
      )
    } else {
      const newTurns = player.detentionTurns + 1
      if (newTurns >= 3) {
        const players = next.players.map((p, i) =>
          i === idx
            ? { ...p, inDetention: false, detentionTurns: 0, money: p.money - state.config.bailAmount }
            : p,
        )
        next = appendLog(
          { ...next, players },
          makeLog(
            `${player.name} paid mandatory bail (${state.config.bailAmount.toLocaleString()} DA) and leaves detention.`,
            `دفع ${player.name} الكفالة الإلزامية (${state.config.bailAmount.toLocaleString()} دج) وغادر الاحتجاز.`,
            'money',
          ),
        )
      } else {
        const players = next.players.map((p, i) =>
          i === idx ? { ...p, detentionTurns: newTurns } : p,
        )
        return appendLog(
          { ...next, players, canRollAgain: false, phase: 'post-roll' },
          makeLog(`${player.name} remains in detention (turn ${newTurns}/3).`, `يبقى ${player.name} في الاحتجاز (${newTurns}/3).`),
        )
      }
    }
  } else if (isDouble) {
    const newDoubles = player.doublesCount + 1
    if (newDoubles >= 3) {
      return sendPlayerToDetention(next, idx)
    }
    const players = next.players.map((p, i) => (i === idx ? { ...p, doublesCount: newDoubles } : p))
    next = { ...next, players, canRollAgain: true }
  } else {
    const players = next.players.map((p, i) => (i === idx ? { ...p, doublesCount: 0 } : p))
    next = { ...next, players, canRollAgain: false }
  }

  const oldPos = next.players[idx].position
  const newPos = (oldPos + total) % 40
  const passedStart = newPos < oldPos

  const playersAfterMove = next.players.map((p, i) =>
    i === idx
      ? {
          ...p,
          position: newPos,
          money: passedStart ? p.money + state.config.startReward : p.money,
        }
      : p,
  )
  next = { ...next, players: playersAfterMove }

  if (passedStart) {
    next = appendLog(
      next,
      makeLog(
        `${player.name} passed Metro Plaza and collected ${state.config.startReward.toLocaleString()} DA!`,
        `مرّ ${player.name} بساحة المترو وحصل على ${state.config.startReward.toLocaleString()} دج!`,
        'gold',
      ),
    )
  }

  return resolveLanding(next, newPos, total)
}

export function applyEventCard(state: GameState): GameState {
  const card = state.activeEventCard
  if (!card) return state
  const idx = state.currentPlayerIndex
  const player = state.players[idx]
  let next: GameState = { ...state, activeEventCard: null }

  const act = card.action
  if (act.type === 'gain') {
    const players = next.players.map((p, i) =>
      i === idx ? { ...p, money: p.money + act.amount, celebrating: true } : p,
    )
    next = appendLog(
      { ...next, players },
      makeLog(`${player.name} received ${act.amount.toLocaleString()} DA.`, `حصل ${player.name} على ${act.amount.toLocaleString()} دج.`, 'gold'),
    )
  } else if (act.type === 'pay') {
    next = chargePlayer(next, player.id, act.amount, null, card.titleEn, card.titleAr, true)
  } else if (act.type === 'move') {
    const oldPos = player.position
    const passed = act.collectStart && (act.target < oldPos || act.target === 0)
    const players = next.players.map((p, i) =>
      i === idx
        ? { ...p, position: act.target, money: passed ? p.money + state.config.startReward : p.money }
        : p,
    )
    next = resolveLanding({ ...next, players }, act.target, next.dice[0] + next.dice[1])
  } else if (act.type === 'moveRel') {
    const target = (player.position + act.delta + 40) % 40
    const players = next.players.map((p, i) => (i === idx ? { ...p, position: target } : p))
    next = resolveLanding({ ...next, players }, target, next.dice[0] + next.dice[1])
  } else if (act.type === 'goToDetention') {
    next = sendPlayerToDetention(next, idx)
  } else if (act.type === 'getOutCard') {
    const players = next.players.map((p, i) =>
      i === idx ? { ...p, getOutCards: p.getOutCards + 1 } : p,
    )
    next = appendLog(
      { ...next, players },
      makeLog(`${player.name} kept a Release Card.`, `احتفظ ${player.name} ببطاقة إفراج.`, 'gold'),
    )
  } else if (act.type === 'collectEach') {
    let totalCollected = 0
    const players = next.players.map((p, i) => {
      if (i === idx || p.bankrupt) return p
      totalCollected += act.amount
      return { ...p, money: p.money - act.amount }
    })
    players[idx] = { ...players[idx], money: players[idx].money + totalCollected, celebrating: true }
    next = appendLog(
      { ...next, players },
      makeLog(`${player.name} collected ${totalCollected.toLocaleString()} DA from rivals.`, `جمع ${player.name} مبلغ ${totalCollected.toLocaleString()} دج من المنافسين.`, 'gold'),
    )
  } else if (act.type === 'payEach') {
    let totalPaid = 0
    const players = next.players.map((p, i) => {
      if (i === idx || p.bankrupt) return p
      totalPaid += act.amount
      return { ...p, money: p.money + act.amount }
    })
    players[idx] = { ...players[idx], money: players[idx].money - totalPaid }
    next = appendLog(
      { ...next, players },
      makeLog(`${player.name} paid ${totalPaid.toLocaleString()} DA across rivals.`, `دفع ${player.name} مبلغ ${totalPaid.toLocaleString()} دج للمنافسين.`, 'money'),
    )
  } else if (act.type === 'repairs') {
    let cost = 0
    for (const prop of Object.values(next.properties)) {
      if (prop.ownerId !== player.id) continue
      if (prop.houses === 5) cost += act.hotelCost
      else cost += prop.houses * act.houseCost
    }
    if (cost > 0) {
      next = chargePlayer(next, player.id, cost, null, card.titleEn, card.titleAr, true)
    }
  }

  return next
}

export function buyPendingProperty(state: GameState): GameState {
  if (state.phase !== 'decision' || state.pendingSpaceId === null) return state
  const space = BOARD_SPACES[state.pendingSpaceId]
  const playerIdx = state.currentPlayerIndex
  const player = state.players[playerIdx]
  if (!space || !space.price || player.money < space.price) return state

  const players = state.players.map((p, i) =>
    i === playerIdx ? { ...p, money: p.money - space.price!, celebrating: true } : p,
  )
  const properties = {
    ...state.properties,
    [space.id]: { ...state.properties[space.id], ownerId: player.id, mortgaged: false },
  }

  return appendLog(
    { ...state, players, properties, pendingSpaceId: null, phase: 'post-roll' },
    makeLog(
      `${player.name} acquired ${space.nameEn} for ${space.price.toLocaleString()} DA!`,
      `اشترى ${player.name} عقار ${space.nameAr} بمبلغ ${space.price.toLocaleString()} دج!`,
      'gold',
    ),
  )
}

export function declinePendingProperty(state: GameState): GameState {
  if (state.phase !== 'decision' || state.pendingSpaceId === null) return state
  const spaceId = state.pendingSpaceId
  const space = BOARD_SPACES[spaceId]
  if (!state.config.enableAuctions) {
    return { ...state, pendingSpaceId: null, phase: 'post-roll' }
  }
  const activeBidderIds = state.players.filter((p) => !p.bankrupt).map((p) => p.id)
  return appendLog(
    {
      ...state,
      pendingSpaceId: null,
      phase: 'auction',
      auction: {
        spaceId,
        currentBid: Math.round((space.price ?? 60000) * 0.2),
        highestBidderId: null,
        activeBidderIds,
        turnIndex: 0,
      },
    },
    makeLog(`Auction opened for ${space.nameEn}!`, `بدأ المزاد على عقار ${space.nameAr}!`, 'event'),
  )
}

function finalizeAuction(state: GameState): GameState {
  const auction = state.auction
  if (!auction) return { ...state, phase: 'post-roll' }
  const space = BOARD_SPACES[auction.spaceId]
  if (!auction.highestBidderId) {
    return appendLog(
      { ...state, auction: null, phase: 'post-roll' },
      makeLog(`No winner for ${space.nameEn}. Returned to the city.`, `لم يُبع ${space.nameAr} وأعيد للمدينة.`),
    )
  }
  const winner = state.players.find((p) => p.id === auction.highestBidderId)!
  const players = state.players.map((p) =>
    p.id === winner.id ? { ...p, money: p.money - auction.currentBid, celebrating: true } : p,
  )
  const properties = {
    ...state.properties,
    [space.id]: { ...state.properties[space.id], ownerId: winner.id },
  }
  return appendLog(
    { ...state, players, properties, auction: null, phase: 'post-roll' },
    makeLog(
      `${winner.name} won ${space.nameEn} at auction for ${auction.currentBid.toLocaleString()} DA!`,
      `فاز ${winner.name} بعقار ${space.nameAr} في المزاد بمبلغ ${auction.currentBid.toLocaleString()} دج!`,
      'gold',
    ),
  )
}

export function placeAuctionBid(state: GameState, bidderId: string, bidAmount: number): GameState {
  const auction = state.auction
  if (state.phase !== 'auction' || !auction) return state
  const bidder = state.players.find((p) => p.id === bidderId)
  if (!bidder || bidder.money < bidAmount || bidAmount <= auction.currentBid) return state

  const nextIdx = (auction.turnIndex + 1) % auction.activeBidderIds.length
  return appendLog(
    {
      ...state,
      auction: {
        ...auction,
        currentBid: bidAmount,
        highestBidderId: bidderId,
        turnIndex: nextIdx,
      },
    },
    makeLog(
      `${bidder.name} bid ${bidAmount.toLocaleString()} DA.`,
      `زايد ${bidder.name} بمبلغ ${bidAmount.toLocaleString()} دج.`,
    ),
  )
}

export function foldAuction(state: GameState, bidderId: string): GameState {
  const auction = state.auction
  if (state.phase !== 'auction' || !auction) return state
  const remaining = auction.activeBidderIds.filter((id) => id !== bidderId)
  if (remaining.length === 0) return finalizeAuction({ ...state, auction: { ...auction, activeBidderIds: [] } })
  if (remaining.length === 1 && auction.highestBidderId === remaining[0]) {
    return finalizeAuction({ ...state, auction: { ...auction, activeBidderIds: remaining } })
  }
  const nextIdx = auction.turnIndex % remaining.length
  return {
    ...state,
    auction: {
      ...auction,
      activeBidderIds: remaining,
      turnIndex: nextIdx,
    },
  }
}

export function payBail(state: GameState): GameState {
  const idx = state.currentPlayerIndex
  const player = state.players[idx]
  if (!player.inDetention || player.money < state.config.bailAmount) return state
  const players = state.players.map((p, i) =>
    i === idx
      ? { ...p, inDetention: false, detentionTurns: 0, money: p.money - state.config.bailAmount }
      : p,
  )
  return appendLog(
    { ...state, players },
    makeLog(
      `${player.name} paid bail (${state.config.bailAmount.toLocaleString()} DA).`,
      `دفع ${player.name} الكفالة (${state.config.bailAmount.toLocaleString()} دج).`,
      'money',
    ),
  )
}

export function useReleaseCard(state: GameState): GameState {
  const idx = state.currentPlayerIndex
  const player = state.players[idx]
  if (!player.inDetention || player.getOutCards <= 0) return state
  const players = state.players.map((p, i) =>
    i === idx ? { ...p, inDetention: false, detentionTurns: 0, getOutCards: p.getOutCards - 1 } : p,
  )
  return appendLog(
    { ...state, players },
    makeLog(`${player.name} used a Release Card.`, `استخدم ${player.name} بطاقة الإفراج.`, 'gold'),
  )
}

export function canBuildHouse(state: GameState, playerId: string, spaceId: number): boolean {
  const space = BOARD_SPACES[spaceId]
  const prop = state.properties[spaceId]
  const player = state.players.find((p) => p.id === playerId)
  if (!space?.district || !space.houseCost || !prop || !player) return false
  if (prop.ownerId !== playerId || prop.mortgaged || prop.houses >= 5) return false
  if (!playerOwnsFullDistrict(state, playerId, spaceId)) return false
  if (player.money < space.houseCost) return false
  const group = getDistrictSpaces(space.district)
  if (group.some((s) => state.properties[s.id]?.mortgaged)) return false
  const minHouses = Math.min(...group.map((s) => state.properties[s.id]?.houses ?? 0))
  return prop.houses <= minHouses
}

export function buildHouse(state: GameState, playerId: string, spaceId: number): GameState {
  if (!canBuildHouse(state, playerId, spaceId)) return state
  const space = BOARD_SPACES[spaceId]
  const cost = space.houseCost!
  const newHouses = state.properties[spaceId].houses + 1
  const players = state.players.map((p) => (p.id === playerId ? { ...p, money: p.money - cost } : p))
  const properties = {
    ...state.properties,
    [spaceId]: { ...state.properties[spaceId], houses: newHouses },
  }
  const player = players.find((p) => p.id === playerId)!
  const labelEn = newHouses === 5 ? 'a Hotel' : `House #${newHouses}`
  const labelAr = newHouses === 5 ? 'فندقاً' : `المنزل رقم ${newHouses}`
  return appendLog(
    { ...state, players, properties },
    makeLog(
      `${player.name} built ${labelEn} on ${space.nameEn} (${cost.toLocaleString()} DA).`,
      `بنى ${player.name} ${labelAr} في ${space.nameAr} (${cost.toLocaleString()} دج).`,
      'gold',
    ),
  )
}

export function sellHouse(state: GameState, playerId: string, spaceId: number): GameState {
  const space = BOARD_SPACES[spaceId]
  const prop = state.properties[spaceId]
  if (!space?.houseCost || !prop || prop.ownerId !== playerId || prop.houses <= 0) return state
  const refund = Math.round(space.houseCost * 0.5)
  const players = state.players.map((p) => (p.id === playerId ? { ...p, money: p.money + refund } : p))
  const properties = {
    ...state.properties,
    [spaceId]: { ...prop, houses: prop.houses - 1 },
  }
  const player = players.find((p) => p.id === playerId)!
  return appendLog(
    { ...state, players, properties },
    makeLog(
      `${player.name} sold a building on ${space.nameEn} (+${refund.toLocaleString()} DA).`,
      `باع ${player.name} مبنى في ${space.nameAr} (+${refund.toLocaleString()} دج).`,
      'money',
    ),
  )
}

export function toggleMortgage(state: GameState, playerId: string, spaceId: number): GameState {
  const space = BOARD_SPACES[spaceId]
  const prop = state.properties[spaceId]
  const player = state.players.find((p) => p.id === playerId)
  if (!space?.mortgageValue || !prop || !player || prop.ownerId !== playerId) return state

  if (!prop.mortgaged) {
    if (prop.houses > 0) return state
    const players = state.players.map((p) =>
      p.id === playerId ? { ...p, money: p.money + space.mortgageValue! } : p,
    )
    const properties = { ...state.properties, [spaceId]: { ...prop, mortgaged: true } }
    return appendLog(
      { ...state, players, properties },
      makeLog(
        `${player.name} mortgaged ${space.nameEn} (+${space.mortgageValue.toLocaleString()} DA).`,
        `رهن ${player.name} عقار ${space.nameAr} (+${space.mortgageValue.toLocaleString()} دج).`,
      ),
    )
  }

  const liftCost = Math.round(space.mortgageValue * 1.1)
  if (player.money < liftCost) return state
  const players = state.players.map((p) =>
    p.id === playerId ? { ...p, money: p.money - liftCost } : p,
  )
  const properties = { ...state.properties, [spaceId]: { ...prop, mortgaged: false } }
  return appendLog(
    { ...state, players, properties },
    makeLog(
      `${player.name} unmortgaged ${space.nameEn} (-${liftCost.toLocaleString()} DA).`,
      `فكّ ${player.name} رهن ${space.nameAr} (-${liftCost.toLocaleString()} دج).`,
    ),
  )
}

export function executeTrade(state: GameState, offer: TradeOffer): GameState {
  const from = state.players.find((p) => p.id === offer.fromPlayerId)
  const to = state.players.find((p) => p.id === offer.toPlayerId)
  if (!from || !to) return { ...state, pendingTrade: null }
  if (from.money < offer.offerCash || to.money < offer.requestCash) return { ...state, pendingTrade: null }

  const players = state.players.map((p) => {
    if (p.id === from.id) return { ...p, money: p.money - offer.offerCash + offer.requestCash }
    if (p.id === to.id) return { ...p, money: p.money - offer.requestCash + offer.offerCash }
    return p
  })

  const properties = { ...state.properties }
  for (const id of offer.offerPropertyIds) {
    if (properties[id]?.ownerId === from.id) {
      properties[id] = { ...properties[id], ownerId: to.id }
    }
  }
  for (const id of offer.requestPropertyIds) {
    if (properties[id]?.ownerId === to.id) {
      properties[id] = { ...properties[id], ownerId: from.id }
    }
  }

  return appendLog(
    { ...state, players, properties, pendingTrade: null },
    makeLog(
      `Trade completed between ${from.name} and ${to.name}!`,
      `تمت صفقة التبادل بين ${from.name} و ${to.name}!`,
      'gold',
    ),
  )
}

export function declareBankruptcy(state: GameState, playerId: string): GameState {
  const players = state.players.map((p) =>
    p.id === playerId ? { ...p, bankrupt: true, money: 0 } : p,
  )
  const properties = { ...state.properties }
  for (const prop of Object.values(properties)) {
    if (prop.ownerId === playerId) {
      properties[prop.spaceId] = { ...prop, ownerId: null, houses: 0, mortgaged: false }
    }
  }
  const victim = state.players.find((p) => p.id === playerId)!
  let next = appendLog(
    { ...state, players, properties },
    makeLog(
      `${victim.name} declared bankruptcy. Properties returned to the city.`,
      `أعلن ${victim.name} إفلاسه. عادت عقاراته للمدينة.`,
      'alert',
    ),
  )

  const alive = next.players.filter((p) => !p.bankrupt)
  if (alive.length <= 1) {
    return appendLog(
      { ...next, phase: 'game-over', winnerId: alive[0]?.id ?? null },
      makeLog(
        `${alive[0]?.name ?? 'Winner'} rules SUPERHERO CITY!`,
        `${alive[0]?.name ?? 'الفائز'} يحكم مدينة الأبطال الخارقين!`,
        'gold',
      ),
    )
  }
  return endTurn(next)
}

export function endTurn(state: GameState): GameState {
  const current = state.players[state.currentPlayerIndex]
  if (current.bankrupt === false && current.money < 0) {
    // Allow player to liquidate or declare bankruptcy manually; if AI, auto-bankrupt if still negative
    if (current.isAI) return declareBankruptcy(state, current.id)
  }

  if (state.canRollAgain && !current.inDetention && !current.bankrupt) {
    return {
      ...state,
      phase: 'pre-roll',
      hasRolledThisTurn: false,
      canRollAgain: false,
    }
  }

  let nextIndex = (state.currentPlayerIndex + 1) % state.players.length
  let safety = 0
  while (state.players[nextIndex].bankrupt && safety < state.players.length) {
    nextIndex = (nextIndex + 1) % state.players.length
    safety++
  }

  const wrapped = nextIndex <= state.currentPlayerIndex
  const alive = state.players.filter((p) => !p.bankrupt)
  if (alive.length <= 1) {
    return {
      ...state,
      phase: 'game-over',
      winnerId: alive[0]?.id ?? null,
    }
  }

  return {
    ...state,
    currentPlayerIndex: nextIndex,
    turnNumber: wrapped ? state.turnNumber + 1 : state.turnNumber,
    phase: 'pre-roll',
    hasRolledThisTurn: false,
    canRollAgain: false,
    pendingSpaceId: null,
  }
}
