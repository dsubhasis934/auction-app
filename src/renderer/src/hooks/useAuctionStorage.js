import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  STORAGE_KEYS,
  SAMPLE_TEAMS,
  SAMPLE_PLAYERS,
  loadFromStorage,
  saveToStorage,
  clearAuctionStorage
} from '../utils/storage'

export function useAuctionStorage() {
  const [players, setPlayers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PLAYERS, SAMPLE_PLAYERS)
  )
  const [teams, setTeams] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TEAMS, SAMPLE_TEAMS)
  )
  const [activePlayerId, setActivePlayerId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVE_PLAYER_ID, null)
  )
  const [currentBid, setCurrentBid] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENT_BID, 0)
  )
  const [leadingTeamId, setLeadingTeamId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LEADING_TEAM_ID, null)
  )
  const [bidLogs, setBidLogs] = useState(() =>
    loadFromStorage(STORAGE_KEYS.BID_LOGS, [])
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

  // Pick Random Player from remaining pool
  const pickRandomPlayer = useCallback(() => {
    // Priority: upcoming first, then unsold if no upcoming left
    let pool = players.filter((p) => p.status === 'upcoming')
    if (pool.length === 0) {
      pool = players.filter((p) => p.status === 'unsold')
    }

    if (pool.length === 0) {
      return { success: false, message: 'All players have been auctioned!' }
    }

    const randomIndex = Math.floor(Math.random() * pool.length)
    const selected = pool[randomIndex]
    setActivePlayerId(selected.id)
    setCurrentBid(Number(selected.basePrice || 0))
    setLeadingTeamId(null)
    return { success: true, player: selected }
  }, [players])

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
    setTeams((prev) =>
      prev.map((t) => (t.id === updatedTeam.id ? { ...t, ...updatedTeam } : t))
    )
  }, [])

  // Delete Team
  const deleteTeam = useCallback((teamId) => {
    setTeams((prev) => prev.filter((t) => t.id !== teamId))
  }, [])

  // Place Bid by a Team / Captain
  const placeBid = useCallback(
    (teamId, incrementOrAmount, isCustom = false) => {
      const team = teams.find((t) => t.id === teamId)
      if (!team) return { success: false, message: 'Team not found' }
      if (!activePlayer) return { success: false, message: 'No active player for bidding' }

      let nextBid = 0
      if (isCustom) {
        nextBid = Number(incrementOrAmount)
      } else {
        // If no bid placed yet, starting bid can be current base price or base + increment
        if (leadingTeamId === null) {
          nextBid = currentBid + Number(incrementOrAmount)
        } else {
          nextBid = currentBid + Number(incrementOrAmount)
        }
      }

      if (nextBid <= currentBid && leadingTeamId !== null) {
        return { success: false, message: 'Bid must be higher than the current bid' }
      }

      if (nextBid > team.remainingBudget) {
        return {
          success: false,
          message: `${team.captain} (${team.name}) cannot bid! Remaining purse is insufficient.`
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
    [teams, activePlayer, currentBid, leadingTeamId]
  )

  // Mark Active Player as SOLD
  const markSold = useCallback(() => {
    if (!activePlayer) return { success: false, message: 'No active player to sell' }
    if (!leadingTeamId) return { success: false, message: 'No team placed a bid yet!' }

    const winner = teams.find((t) => t.id === leadingTeamId)
    if (!winner) return { success: false, message: 'Leading team not found' }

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
              soldPrice: currentBid
            }
          : p
      )
    )

    const soldPlayerName = activePlayer.name
    const soldAmount = currentBid
    const winnerName = winner.name
    const captainName = winner.captain

    // Auto pick next player or clear
    const remaining = players.filter(
      (p) => p.id !== activePlayer.id && (p.status === 'upcoming' || p.status === 'unsold')
    )
    if (remaining.length > 0) {
      const nextOne = remaining[0]
      setActivePlayerId(nextOne.id)
      setCurrentBid(Number(nextOne.basePrice || 0))
      setLeadingTeamId(null)
    } else {
      setActivePlayerId(null)
      setCurrentBid(0)
      setLeadingTeamId(null)
    }

    return {
      success: true,
      message: `SOLD! ${soldPlayerName} bought by ${winnerName} (${captainName}) for ${soldAmount} Lakhs!`
    }
  }, [activePlayer, leadingTeamId, currentBid, teams, players])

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
              soldPrice: null
            }
          : p
      )
    )

    const unsoldName = activePlayer.name

    // Pick next upcoming
    const remaining = players.filter(
      (p) => p.id !== activePlayer.id && p.status === 'upcoming'
    )
    if (remaining.length > 0) {
      const nextOne = remaining[0]
      setActivePlayerId(nextOne.id)
      setCurrentBid(Number(nextOne.basePrice || 0))
      setLeadingTeamId(null)
    } else {
      setActivePlayerId(null)
      setCurrentBid(0)
      setLeadingTeamId(null)
    }

    return {
      success: true,
      message: `${unsoldName} went UNSOLD.`
    }
  }, [activePlayer, players])

  // Reset entire auction without deleting players/teams
  const resetAuction = useCallback(() => {
    setPlayers((prev) =>
      prev.map((p) => ({
        ...p,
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
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
    setBidLogs([])
  }, [])

  // Load Sample Data
  const loadSampleData = useCallback(() => {
    setPlayers(SAMPLE_PLAYERS)
    setTeams(SAMPLE_TEAMS)
    setActivePlayerId(SAMPLE_PLAYERS[0].id)
    setCurrentBid(SAMPLE_PLAYERS[0].basePrice)
    setLeadingTeamId(null)
    setBidLogs([])
  }, [])

  // Clear all data
  const clearAllData = useCallback(() => {
    clearAuctionStorage()
    setPlayers([])
    setTeams([])
    setActivePlayerId(null)
    setCurrentBid(0)
    setLeadingTeamId(null)
    setBidLogs([])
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
    remainingPlayers,
    unsoldPlayers,
    soldPlayers,
    selectPlayer,
    pickRandomPlayer,
    addPlayers,
    updatePlayer,
    deletePlayer,
    addTeam,
    updateTeam,
    deleteTeam,
    placeBid,
    markSold,
    markUnsold,
    resetAuction,
    loadSampleData,
    clearAllData
  }
}
