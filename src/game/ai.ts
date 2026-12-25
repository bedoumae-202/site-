import { BOARD_SPACES, getDistrictSpaces } from './boardData'
import { buildHouse, canBuildHouse, toggleMortgage } from './engine'
import type { GameState } from './types'

/**
 * Smart AI decision engine.
 * Operates strictly within the exact same rules and economy as human players.
 */
export function aiShouldBuy(state: GameState, playerId: string, spaceId: number): boolean {
  const player = state.players.find((p) => p.id === playerId)
  const space = BOARD_SPACES[spaceId]
  if (!player || !space?.price || player.money < space.price) return false

  const cashAfter = player.money - space.price
  if (space.district) {
    const group = getDistrictSpaces(space.district)
    const ownedByMe = group.filter((s) => state.properties[s.id]?.ownerId === playerId).length
    if (ownedByMe >= 1) return cashAfter >= 50000 // strongly complete districts
  }
  return cashAfter >= 150000 || player.money >= space.price * 1.15
}

export function aiAuctionBid(state: GameState, playerId: string): number | null {
  const auction = state.auction
  const player = state.players.find((p) => p.id === playerId)
  if (!auction || !player) return null
  const space = BOARD_SPACES[auction.spaceId]
  const value = space.price ?? 100000
  const maxWilling = Math.min(player.money - 80000, Math.round(value * 0.92))
  const nextBid = auction.currentBid + 15000
  if (auction.highestBidderId === playerId) return null
  if (nextBid <= maxWilling) return nextBid
  return null
}

export function aiManageEmpire(state: GameState, playerId: string): GameState {
  let next = state
  const player = next.players.find((p) => p.id === playerId)
  if (!player) return next

  // Recover cash if negative
  if (player.money < 0) {
    for (const prop of Object.values(next.properties)) {
      if (prop.ownerId === playerId && !prop.mortgaged && prop.houses === 0) {
        next = toggleMortgage(next, playerId, prop.spaceId)
        const updated = next.players.find((p) => p.id === playerId)!
        if (updated.money >= 0) break
      }
    }
    return next
  }

  // Build houses when holding a healthy reserve
  let built = true
  let guard = 0
  while (built && guard < 4) {
    built = false
    guard++
    const current = next.players.find((p) => p.id === playerId)!
    if (current.money < 260000) break
    for (const sp of BOARD_SPACES) {
      if (canBuildHouse(next, playerId, sp.id)) {
        next = buildHouse(next, playerId, sp.id)
        built = true
        break
      }
    }
  }
  return next
}
