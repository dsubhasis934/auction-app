import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  STORAGE_KEYS,
  SAMPLE_TEAMS,
  SAMPLE_PLAYERS,
  MAX_SQUAD_SIZE,
  DEFAULT_MIN_BASE_PRICE,
  formatCurrency,
  computeReducedBasePrice,
  loadFromStorage,
  saveToStorage,
  clearAuctionStorage
} from '../utils/storage'

export function useAuctionStorage() {
  const [players, setPlayers] = useState(() => loadFromStorage(STORAGE_KEYS.PLAYERS, []))
  const [teams, setTeams] = useState(() => loadFromStorage(STORAGE_KEYS.TEAMS, []))
  const [activePlayerId, setActivePlayerId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVE_PLAYER_ID, null)
  )
  const [currentBid, setCurrentBid] = useState(() => loadFromStorage(STORAGE_KEYS.CURRENT_BID, 0))
  const [leadingTeamId, setLeadingTeamId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LEADING_TEAM_ID, null)
  )
  const [bidLogs, setBidLogs] = useState(() => loadFromStorage(STORAGE_KEYS.BID_LOGS, []))
  const [auctionPhase, setAuctionPhase] = useState(() =>
    loadFromStorage(STORAGE_KEYS.AUCTION_PHASE, 'normal')
  )

  // Persist whenever state changes
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PLAYERS, players)
  }, [players])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TEAMS, teams)
  }, [teams])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ACTIVE_PLAYER_ID, activePlayerId)
  }, [activePlayerId])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CURRENT_BID, currentBid)
  }, [currentBid])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LEADING_TEAM_ID, leadingTeamId)
  }, [leadingTeamId])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BID_LOGS, bidLogs)
  }, [bidLogs])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.AUCTION_PHASE, auctionPhase)
  }, [auctionPhase])

  // Active Player object
  const activePlayer = useMemo(() => {
    return players.find((p) => p.id === activePlayerId) || null
  }, [players, activePlayerId])

  // Leading Team object
  const leadingTeam = useMemo(() => {
    return teams.find((t) => t.id === leadingTeamId) || null
  }, [teams, leadingTeamId])

  // Remaining players for auction
  const remainingPlayers = useMemo(() => {
    return players.filter((p) => p.status === 'upcoming')
  }, [players])

  // Unsold players pool
  const unsoldPlayers = useMemo(() => {
    return players.filter((p) => p.status === 'unsold')
  }, [players])

  // Unsold players queued in the active re-auction round
  const reauctionPool = useMemo(() => {
    return players.filter((p) => p.status === 'unsold' && p.reauctionPending)
  }, [players])

  // Sold players
  const soldPlayers = useMemo(() => {
    return players.filter((p) => p.status === 'sold')
  }, [players])

  // Select a specific player
  const selectPlayer = useCallback(
    (playerId) => {
      const target = players.find((p) => p.id === playerId)
      if (!target) return
      setActivePlayerId(playerId)
      setCurrentBid(Number(target.basePrice || 0))
      setLeadingTeamId(null)
    },
    [players]
  )

  // Pick Random Player from upcoming pool (or unsold re-auction pool when active)
  const pickRandomPlayer = useCallback(() => {
    const upcomingPool = players.filter((p) => p.status === 'upcoming')
    let pool = upcomingPool

    if (pool.length === 0 && auctionPhase === 'reauction') {
      pool = players.filter((p) => p.status === 'unsold' && p.reauctionPending)
    }

    if (pool.length === 0) {
      if (auctionPhase === 'normal' && unsoldPlayers.length > 0) {
        return {
          success: false,
          message:
            'All normal players are finished! Click "Re-Auction Unsold Players" below to re-auction unsold players with a reduced bid.'
        }
      }
      return { success: false, message: 'All players have been auctioned!' }
    }

    const randomIndex = Math.floor(Math.random() * pool.length)
    const selected = pool[randomIndex]
    setActivePlayerId(selected.id)
    setCurrentBid(Number(selected.basePrice || 0))
    setLeadingTeamId(null)
    return { success: true, player: selected }
  }, [players, auctionPhase, unsoldPlayers.length])

  // Start Unsold Re-Auction with percentage-reduced base price
  const startUnsoldReauction = useCallback(
    (discountPercent = 50) => {
      if (remainingPlayers.length > 0) {
        return {
          success: false,
          message: `Complete all ${remainingPlayers.length} upcoming player(s) before starting Unsold Re-Auction.`
        }
      }
      if (unsoldPlayers.length === 0) {
        return { success: false, message: 'No unsold players available to re-auction.' }
      }

      const pct = Math.min(95, Math.max(0, Number(discountPercent) || 0))

      setPlayers((prev) =>
        prev.map((p) =>
          p.status === 'unsold'
            ? {
                ...p,
                originalBasePrice: p.originalBasePrice ?? p.basePrice,
                basePrice: computeReducedBasePrice(p.basePrice, pct),
                reauctionPending: true
              }
            : p
        )
      )

      setAuctionPhase('reauction')
      setActivePlayerId(null)
      setCurrentBid(0)
      setLeadingTeamId(null)

      return {
        success: true,
        count: unsoldPlayers.length,
        discountPercent: pct,
        message: `Unsold Re-Auction started for ${unsoldPlayers.length} player(s) with ${pct}% reduced base price!`
      }
    },
    [remainingPlayers.length, unsoldPlayers.length]
  )

  // Add Players in batch or single
  const addPlayers = useCallback((newPlayersList) => {
    const formatted = newPlayersList.map((p) => ({
      id: p.id || `player_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: p.name.trim(),
      image: p.image?.trim() || '',
      role: p.role || 'All-Rounder',
      basePrice: Number(p.basePrice) || 20,
      status: 'upcoming',
      soldToTeamId: null,
      soldPrice: null
    }))

    setPlayers((prev) => [...prev, ...formatted])
  }, [])

  // Update existing player
  const updatePlayer = useCallback((updatedPlayer) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === updatedPlayer.id ? { ...p, ...updatedPlayer } : p))
    )
  }, [])

  // Delete player
  const deletePlayer = useCallback(
    (playerId) => {
      setPlayers((prev) => prev.filter((p) => p.id !== playerId))
      if (activePlayerId === playerId) {
        setActivePlayerId(null)
        setCurrentBid(0)
        setLeadingTeamId(null)
      }
    },
    [activePlayerId]
  )

  // Add Team
  const addTeam = useCallback((newTeam) => {
    const budgetVal = Number(newTeam.budget) || 10000
    const teamObj = {
      id: newTeam.id || `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: newTeam.name.trim(),
      captain: newTeam.captain.trim(),
      budget: budgetVal,
      remainingBudget: budgetVal,
      color: newTeam.color || '#f59e0b'
    }
    setTeams((prev) => [...prev, teamObj])
  }, [])

  // Update Team
  const updateTeam = useCallback((updatedTeam) => {
    setTeams((prev) => prev.map((t) => (t.id === updatedTeam.id ? { ...t, ...updatedTeam } : t)))
  }, [])

  // Delete Team
  const deleteTeam = useCallback((teamId) => {
    setTeams((prev) => prev.filter((t) => t.id !== teamId))
  }, [])

  // Calculate max allowed bid for a team enforcing MAX_SQUAD_SIZE and reserve rule
  const getTeamBidLimit = useCallback(
    (teamId) => {
      const team = teams.find((t) => t.id === teamId)
      if (!team)
        return { isFull: false, squadCount: 0, maxAllowedBid: 0, reserveNeeded: 0, slotsNeeded: 0 }

      const squad = players.filter((p) => p.soldToTeamId === team.id)
      const squadCount = squad.length
      const isFull = squadCount >= MAX_SQUAD_SIZE
      const slotsNeeded = Math.max(0, MAX_SQUAD_SIZE - squadCount)

      if (isFull) {
        return { isFull: true, squadCount, maxAllowedBid: 0, reserveNeeded: 0, slotsNeeded: 0 }
      }

      // Min base price among players still waiting in the current pool
      const upcomingBasePrices = players
        .filter(
          (p) =>
            p.status === 'upcoming' ||
            (auctionPhase === 'reauction' && p.status === 'unsold' && p.reauctionPending)
        )
        .map((p) => Number(p.basePrice) || DEFAULT_MIN_BASE_PRICE)
      const minBase =
        upcomingBasePrices.length > 0 ? Math.min(...upcomingBasePrices) : DEFAULT_MIN_BASE_PRICE

      // Slots remaining AFTER purchasing current player
      const futureSlots = Math.max(0, slotsNeeded - 1)
      const reserveNeeded = futureSlots * minBase
      const maxAllowedBid = Math.max(0, team.remainingBudget - reserveNeeded)

      return {
        isFull: false,
        squadCount,
        maxAllowedBid,
        reserveNeeded,
        slotsNeeded,
        futureSlots,
        minBase
      }
    },
    [teams, players, auctionPhase]
  )

  // Place Bid by a Team / Captain
  const placeBid = useCallback(
    (teamId, incrementOrAmount, isCustom = false) => {
      const team = teams.find((t) => t.id === teamId)
      if (!team) return { success: false, message: 'Team not found' }
      if (!activePlayer) return { success: false, message: 'No active player for bidding' }

      const limit = getTeamBidLimit(team.id)
      if (limit.isFull) {
        return {
          success: false,
          message: `Captain ${team.captain} (${team.name}) already has maximum ${MAX_SQUAD_SIZE} players! Squad is full.`
        }
      }

      const nextBid = isCustom ? Number(incrementOrAmount) : currentBid + Number(incrementOrAmount)

      if (nextBid <= currentBid && leadingTeamId !== null) {
        return { success: false, message: 'Bid must be higher than the current bid' }
      }

      if (nextBid > limit.maxAllowedBid) {
        if (nextBid > team.remainingBudget) {
          return {
            success: false,
            message: `${team.captain} (${team.name}) cannot bid! Remaining purse is insufficient.`
          }
        }
        return {
          success: false,
          message: `Captain ${team.captain} can bid at most ${formatCurrency(limit.maxAllowedBid)}! Must reserve ${formatCurrency(limit.reserveNeeded)} for ${limit.futureSlots} remaining player(s) at base price.`
        }
      }

      setCurrentBid(nextBid)
      setLeadingTeamId(team.id)

      const logEntry = {
        id: `bid_${Date.now()}`,
        playerId: activePlayer.id,
        playerName: activePlayer.name,
        teamId: team.id,
        teamName: team.name,
        captainName: team.captain,
        amount: nextBid,
        timestamp: new Date().toLocaleTimeString()
      }
      setBidLogs((prev) => [logEntry, ...prev.slice(0, 49)])

      return { success: true, newBid: nextBid }
    },
    [teams, activePlayer, currentBid, leadingTeamId, getTeamBidLimit]
  )

  // Mark Active Player as SOLD
  const markSold = useCallback(() => {
    if (!activePlayer) return { success: false, message: 'No active player to sell' }
    if (!leadingTeamId) return { success: false, message: 'No team placed a bid yet!' }

    const winner = teams.find((t) => t.id === leadingTeamId)
    if (!winner) return { success: false, message: 'Leading team not found' }

    const winnerLimit = getTeamBidLimit(winner.id)
    if (winnerLimit.isFull) {
      return {
        success: false,
        message: `Winner team ${winner.name} already has maximum ${MAX_SQUAD_SIZE} players!`
      }
    }

    if (currentBid > winner.remainingBudget) {
      return { success: false, message: 'Winner remaining budget is insufficient' }
    }

    // Deduct purse from team
    setTeams((prev) =>
      prev.map((t) =>
        t.id === winner.id ? { ...t, remainingBudget: t.remainingBudget - currentBid } : t
      )
    )

    // Update player status
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              status: 'sold',
              soldToTeamId: winner.id,
              soldPrice: currentBid,
              reauctionPending: false
            }
          : p
      )
    )

    const soldPlayerName = activePlayer.name
    const soldAmount = currentBid
    const winnerName = winner.name
    const captainName = winner.captain

    // Clear stage so the next player is drawn manually
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)

    if (auctionPhase === 'reauction') {
      const othersPending = players.some(
        (p) => p.id !== activePlayer.id && p.status === 'unsold' && p.reauctionPending
      )
      if (!othersPending) setAuctionPhase('normal')
    }

    return {
      success: true,
      message: `SOLD! ${soldPlayerName} bought by ${winnerName} (${captainName}) for ${formatCurrency(soldAmount)}!`
    }
  }, [activePlayer, leadingTeamId, currentBid, teams, players, auctionPhase, getTeamBidLimit])

  // Mark Active Player as UNSOLD
  const markUnsold = useCallback(() => {
    if (!activePlayer) return { success: false, message: 'No active player to pass' }

    setPlayers((prev) =>
      prev.map((p) =>
        p.id === activePlayer.id
          ? {
              ...p,
              status: 'unsold',
              soldToTeamId: null,
              soldPrice: null,
              reauctionPending: false
            }
          : p
      )
    )

    const unsoldName = activePlayer.name

    // Clear stage so the next player is drawn manually
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)

    if (auctionPhase === 'reauction') {
      const othersPending = players.some(
        (p) => p.id !== activePlayer.id && p.status === 'unsold' && p.reauctionPending
      )
      if (!othersPending) setAuctionPhase('normal')
    }

    return {
      success: true,
      message: `${unsoldName} went UNSOLD.`
    }
  }, [activePlayer, players, auctionPhase])

  // Reset entire auction without deleting players/teams
  const resetAuction = useCallback(() => {
    setPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        basePrice: p.originalBasePrice ?? p.basePrice,
        originalBasePrice: undefined,
        reauctionPending: false,
        status: 'upcoming',
        soldToTeamId: null,
        soldPrice: null
      }))
    )
    setTeams((prev) =>
      prev.map((t) => ({
        ...t,
        remainingBudget: t.budget
      }))
    )
    setAuctionPhase('normal')
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
    setBidLogs([])
  }, [])

  // Load Sample Data
  const loadSampleData = useCallback(() => {
    setPlayers(SAMPLE_PLAYERS)
    setTeams(SAMPLE_TEAMS)
    setAuctionPhase('normal')
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
    setBidLogs([])
  }, [])

  // Clear only players (keep registered teams and restore their full budgets)
  const clearAllPlayers = useCallback(() => {
    setPlayers([])
    setTeams((prev) =>
      prev.map((t) => ({
        ...t,
        remainingBudget: t.budget
      }))
    )
    setAuctionPhase('normal')
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
    setBidLogs([])
  }, [])

  // Clear only teams (keep registered players and reset any sold players to upcoming)
  const clearAllTeams = useCallback(() => {
    setTeams([])
    setPlayers((prev) =>
      prev.map((p) =>
        p.status === 'sold'
          ? {
              ...p,
              status: 'upcoming',
              soldToTeamId: null,
              soldPrice: null
            }
          : p
      )
    )
    setLeadingTeamId(null)
    setCurrentBid(activePlayer ? Number(activePlayer.basePrice || 0) : 0)
    setBidLogs([])
  }, [activePlayer])

  // Clear all data
  const clearAllData = useCallback(() => {
    clearAuctionStorage()
    setPlayers([])
    setTeams([])
    setAuctionPhase('normal')
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
    setBidLogs([])
  }, [])

  // Import exported players & teams setup/backup
  const importAuctionData = useCallback((data) => {
    setPlayers(data.players)
    setTeams(data.teams)
    setAuctionPhase(data.auctionPhase || 'normal')
    setBidLogs(data.bidLogs || [])
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
  }, [])

  return {
    players,
    teams,
    activePlayer,
    activePlayerId,
    currentBid,
    leadingTeam,
    leadingTeamId,
    bidLogs,
    auctionPhase,
    remainingPlayers,
    unsoldPlayers,
    reauctionPool,
    soldPlayers,
    selectPlayer,
    pickRandomPlayer,
    startUnsoldReauction,
    addPlayers,
    updatePlayer,
    deletePlayer,
    addTeam,
    updateTeam,
    deleteTeam,
    placeBid,
    markSold,
    markUnsold,
    getTeamBidLimit,
    maxSquadSize: MAX_SQUAD_SIZE,
    resetAuction,
    loadSampleData,
    clearAllPlayers,
    clearAllTeams,
    clearAllData,
    importAuctionData
  }
}
