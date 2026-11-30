// Storage keys
export const STORAGE_KEYS = {
  PLAYERS: 'ipl_auction_players_v1',
  TEAMS: 'ipl_auction_teams_v1',
  ACTIVE_PLAYER_ID: 'ipl_auction_active_player_v1',
  CURRENT_BID: 'ipl_auction_current_bid_v1',
  LEADING_TEAM_ID: 'ipl_auction_leading_team_v1',
  BID_LOGS: 'ipl_auction_bid_logs_v1',
  AUCTION_PHASE: 'ipl_auction_phase_v1'
}

// Tournament Squad Limits & Reserve Rules
export const MAX_SQUAD_SIZE = 7
export const DEFAULT_MIN_BASE_PRICE = 20 // 20 Lakhs reserve per remaining slot

// Format Lakhs to IPL Currency Display (e.g., 20 L, 2.50 Cr)
export function formatCurrency(lakhs) {
  if (lakhs === null || lakhs === undefined || isNaN(Number(lakhs))) return '₹0 L'
  const val = Number(lakhs)
  if (val >= 100) {
    const cr = val / 100
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(2)} Cr`
  }
  return `₹${val} Lakh`
}

// Convert Crores to Lakhs helper
export function crToLakhs(cr) {
  return Math.round(Number(cr || 0) * 100)
}

// Convert Lakhs to Crores helper
export function lakhsToCr(lakhs) {
  return Number((Number(lakhs || 0) / 100).toFixed(2))
}

// Compute reduced base price for unsold re-auction (rounded to nearest 5 Lakhs, min 5 Lakhs unless already lower)
export function computeReducedBasePrice(basePrice, discountPercent) {
  const price = Number(basePrice) || DEFAULT_MIN_BASE_PRICE
  const pct = Math.min(95, Math.max(0, Number(discountPercent) || 0))
  const rawReduced = (price * (100 - pct)) / 100
  const floor = price < 5 ? 1 : 5
  const rounded = Math.round(rawReduced / 5) * 5
  return Math.max(floor, rounded || floor)
}

// Initial Sample Data (can be loaded or reset by user)
export const SAMPLE_TEAMS = [
  {
    id: 'team_csk',
    name: 'Chennai Super Kings',
    captain: 'Ruturaj Gaikwad',
    budget: 10000, // 100 Cr in Lakhs
    remainingBudget: 10000,
    color: '#eab308'
  },
  {
    id: 'team_kkr',
    name: 'Kolkata Knight Riders',
    captain: 'Shreyas Iyer',
    budget: 10000,
    remainingBudget: 10000,
    color: '#8b5cf6'
  },
  {
    id: 'team_mi',
    name: 'Mumbai Indians',
    captain: 'Hardik Pandya',
    budget: 10000,
    remainingBudget: 10000,
    color: '#3b82f6'
  },
  {
    id: 'team_rcb',
    name: 'Royal Challengers Bengaluru',
    captain: 'Faf du Plessis',
    budget: 10000,
    remainingBudget: 10000,
    color: '#ef4444'
  }
]

export const SAMPLE_PLAYERS = [
  {
    id: 'player_1',
    name: 'Virat Kohli',
    image:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=400&auto=format&fit=crop&q=80',
    role: 'Batsman',
    basePrice: 200, // 2 Cr in Lakhs
    status: 'upcoming',
    soldToTeamId: null,
    soldPrice: null
  },
  {
    id: 'player_2',
    name: 'Jasprit Bumrah',
    image:
      'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=400&auto=format&fit=crop&q=80',
    role: 'Bowler',
    basePrice: 200,
    status: 'upcoming',
    soldToTeamId: null,
    soldPrice: null
  },
  {
    id: 'player_3',
    name: 'Andre Russell',
    image:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&auto=format&fit=crop&q=80',
    role: 'All-Rounder',
    basePrice: 200,
    status: 'upcoming',
    soldToTeamId: null,
    soldPrice: null
  },
  {
    id: 'player_4',
    name: 'Rishabh Pant',
    image:
      'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=400&auto=format&fit=crop&q=80',
    role: 'Wicketkeeper',
    basePrice: 200,
    status: 'upcoming',
    soldToTeamId: null,
    soldPrice: null
  },
  {
    id: 'player_5',
    name: 'Rinku Singh',
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    role: 'Batsman',
    basePrice: 100,
    status: 'upcoming',
    soldToTeamId: null,
    soldPrice: null
  },
  {
    id: 'player_6',
    name: 'Sunil Narine',
    image:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    role: 'All-Rounder',
    basePrice: 200,
    status: 'upcoming',
    soldToTeamId: null,
    soldPrice: null
  }
]

// Safe LocalStorage helpers
export function loadFromStorage(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return defaultValue
    return JSON.parse(raw)
  } catch (err) {
    console.error(`Error loading from storage (${key}):`, err)
    return defaultValue
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error(`Error saving to storage (${key}):`, err)
  }
}

export function clearAuctionStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k))
  } catch (err) {
    console.error('Error clearing auction storage:', err)
  }
}
