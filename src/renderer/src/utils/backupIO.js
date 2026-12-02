import { PLAYER_ROLES } from './excelImport'
import { DEFAULT_MIN_BASE_PRICE } from './storage'

/** Build a clean JSON-serializable export payload of players (with images) and teams. */
export function buildAuctionExportPayload({
  players = [],
  teams = [],
  bidLogs = [],
  auctionPhase = 'normal',
  includeProgress = false
}) {
  const exportedPlayers = players.map((p) => {
    if (!includeProgress) {
      return {
        id: p.id,
        name: p.name,
        image: p.image || '',
        role: PLAYER_ROLES.includes(p.role) ? p.role : 'All-Rounder',
        basePrice: Number(p.originalBasePrice ?? p.basePrice) || DEFAULT_MIN_BASE_PRICE,
        status: 'upcoming',
        soldToTeamId: null,
        soldPrice: null
      }
    }
    return { ...p }
  })

  const exportedTeams = teams.map((t) => {
    if (!includeProgress) {
      const budgetVal = Number(t.budget) || 10000
      return {
        id: t.id,
        name: t.name,
        captain: t.captain,
        budget: budgetVal,
        remainingBudget: budgetVal,
        color: t.color || '#eab308'
      }
    }
    return { ...t }
  })

  return {
    app: 'mega-auction',
    version: 1,
    mode: includeProgress ? 'full' : 'setup',
    exportedAt: new Date().toISOString(),
    auctionPhase: includeProgress ? auctionPhase : 'normal',
    players: exportedPlayers,
    teams: exportedTeams,
    bidLogs: includeProgress ? bidLogs : []
  }
}

/** Trigger browser/Electron download of the exported JSON file. */
export function downloadAuctionBackup(payload) {
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateTag = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download =
    payload.mode === 'full'
      ? `mega-auction-backup-${dateTag}.json`
      : `mega-auction-setup-${dateTag}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/** Parse and validate an imported auction JSON file. */
export function parseAndValidateAuctionBackup(rawText) {
  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return {
      valid: false,
      error: 'Invalid JSON file. Please select a valid Mega Auction export file.'
    }
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.players) ||
    !Array.isArray(parsed.teams)
  ) {
    return {
      valid: false,
      error: 'Unsupported file format. Expected "players" and "teams" lists.'
    }
  }

  const sanitizedPlayers = []
  for (let i = 0; i < parsed.players.length; i++) {
    const p = parsed.players[i]
    if (!p || typeof p !== 'object' || !String(p.name ?? '').trim()) {
      return { valid: false, error: `Player #${i + 1} is missing a valid name.` }
    }
    const basePrice = Number(p.basePrice)
    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      return { valid: false, error: `Player "${p.name}" has an invalid base price.` }
    }

    const validStatus = ['upcoming', 'sold', 'unsold'].includes(p.status) ? p.status : 'upcoming'
    sanitizedPlayers.push({
      id: p.id || `player_${Date.now()}_${i}`,
      name: String(p.name).trim(),
      image: typeof p.image === 'string' ? p.image : '',
      role: PLAYER_ROLES.includes(p.role) ? p.role : 'All-Rounder',
      basePrice,
      originalBasePrice:
        p.originalBasePrice !== undefined ? Number(p.originalBasePrice) : undefined,
      reauctionPending: Boolean(p.reauctionPending),
      status: validStatus,
      soldToTeamId: validStatus === 'sold' ? p.soldToTeamId || null : null,
      soldPrice: validStatus === 'sold' && p.soldPrice !== null ? Number(p.soldPrice) : null
    })
  }

  const sanitizedTeams = []
  for (let i = 0; i < parsed.teams.length; i++) {
    const t = parsed.teams[i]
    if (
      !t ||
      typeof t !== 'object' ||
      !String(t.name ?? '').trim() ||
      !String(t.captain ?? '').trim()
    ) {
      return { valid: false, error: `Team #${i + 1} is missing a team or captain name.` }
    }
    const budget = Number(t.budget)
    if (!Number.isFinite(budget) || budget <= 0) {
      return { valid: false, error: `Team "${t.name}" has an invalid purse budget.` }
    }
    const remainingBudget =
      t.remainingBudget !== undefined && Number.isFinite(Number(t.remainingBudget))
        ? Math.max(0, Number(t.remainingBudget))
        : budget

    sanitizedTeams.push({
      id: t.id || `team_${Date.now()}_${i}`,
      name: String(t.name).trim(),
      captain: String(t.captain).trim(),
      budget,
      remainingBudget,
      color: typeof t.color === 'string' && t.color ? t.color : '#eab308'
    })
  }

  return {
    valid: true,
    data: {
      mode: parsed.mode === 'full' ? 'full' : 'setup',
      auctionPhase: parsed.auctionPhase === 'reauction' ? 'reauction' : 'normal',
      players: sanitizedPlayers,
      teams: sanitizedTeams,
      bidLogs: Array.isArray(parsed.bidLogs) ? parsed.bidLogs : []
    }
  }
}
