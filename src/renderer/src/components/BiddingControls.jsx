import { useState } from 'react'
import { formatCurrency } from '../utils/storage'
import { GavelIcon, CloseIcon } from './Icons'

const QUICK_INCREMENTS = [
  { label: '+5 L', lakhs: 5 },
  { label: '+10 L', lakhs: 10 },
  { label: '+20 L', lakhs: 20 },
  { label: '+50 L', lakhs: 50 },
  { label: '+1 Cr', lakhs: 100 }
]

export default function BiddingControls({
  teams,
  activePlayer,
  isDrawing = false,
  currentBid,
  leadingTeamId,
  getTeamBidLimit,
  maxSquadSize = 7,
  onPlaceBid,
  onMarkSold,
  onMarkUnsold
}) {
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '')
  const [customBidLakhs, setCustomBidLakhs] = useState('')
  const [actionError, setActionError] = useState('')

  const isBiddingActive = Boolean(!isDrawing && activePlayer && activePlayer.status !== 'sold')
  const selectedTeam = teams.find((t) => t.id === selectedTeamId) || teams[0]
  const effectiveSelectedTeamId = selectedTeam?.id || ''

  const handleIncrementBid = (teamId, incrementLakhs) => {
    if (!isBiddingActive) return
    setActionError('')
    const res = onPlaceBid(teamId, incrementLakhs, false)
    if (!res.success) {
      setActionError(res.message)
    }
  }

  const handleCustomBidSubmit = (e) => {
    e.preventDefault()
    if (!isBiddingActive || !selectedTeam) return
    setActionError('')
    const customLakhs = Number(customBidLakhs)
    if (!Number.isFinite(customLakhs) || customLakhs <= 0) {
      setActionError('Please enter a valid custom bid amount in Lakhs')
      return
    }
    if (customLakhs < currentBid || (customLakhs === currentBid && leadingTeamId !== null)) {
      setActionError(
        leadingTeamId !== null
          ? `Custom bid must be greater than current bid (${formatCurrency(currentBid)})`
          : `Custom bid must be at least base price (${formatCurrency(currentBid)})`
      )
      return
    }
    const res = onPlaceBid(selectedTeam.id, customLakhs, true)
    if (!res.success) {
      setActionError(res.message)
    } else {
      setCustomBidLakhs('')
    }
  }

  const handleSoldClick = () => {
    if (!isBiddingActive) return
    setActionError('')
    const res = onMarkSold()
    if (!res.success) {
      setActionError(res.message)
    }
  }

  const handleUnsoldClick = () => {
    if (!isBiddingActive) return
    setActionError('')
    const res = onMarkUnsold()
    if (!res.success) {
      setActionError(res.message)
    }
  }

  return (
    <div className="card bidding-controls-card">
      <div className="controls-header">
        <div className="title-group">
          <GavelIcon className="icon-md" />
          <h3>Captain Bidding Console</h3>
          {!isBiddingActive && (
            <span className="bidding-paused-pill">Waiting for Player Draw — Bidding Paused</span>
          )}
        </div>
        <p className="helper-text">
          Max {maxSquadSize} players per team. Purse Reserve enforces minimum balance for remaining
          slots.
        </p>
      </div>

      {actionError && <div className="alert-error">{actionError}</div>}

      {/* Captains Grid - Always visible so captains can monitor purse, reserve & squad */}
      <div className="captains-bidding-section">
        <label className="section-label">Captains in the Bidding War:</label>
        {teams.length === 0 ? (
          <div className="empty-history">
            No teams registered yet. Add teams in the Teams &amp; Captains tab.
          </div>
        ) : (
          <div className="captains-grid">
            {teams.map((team) => {
              const isLeading = isBiddingActive && team.id === leadingTeamId
              const isSelected = team.id === effectiveSelectedTeamId

              const limit = getTeamBidLimit
                ? getTeamBidLimit(team.id)
                : {
                  squadCount: 0,
                  isFull: false,
                  maxAllowedBid: team.remainingBudget,
                  reserveNeeded: 0
                }

              return (
                <div
                  key={team.id}
                  className={`captain-card ${isLeading ? 'is-leading' : ''} ${isSelected ? 'is-active-selection' : ''} ${limit.isFull ? 'squad-locked' : ''}`}
                  style={{ borderColor: team.color }}
                  onClick={() => {
                    if (!limit.isFull) setSelectedTeamId(team.id)
                  }}
                >
                  <div className="captain-info">
                    <div className="captain-name-row">
                      <span className="captain-title">Captain {team.captain}</span>
                      <div className="captain-badges">
                        {isLeading && <span className="leader-badge">CURRENT HIGHEST</span>}
                        <span className={`squad-limit-pill ${limit.isFull ? 'pill-full' : ''}`}>
                          Squad: {limit.squadCount}/{maxSquadSize}
                        </span>
                      </div>
                    </div>

                    <span className="captain-team" style={{ color: team.color }}>
                      {team.name}
                    </span>

                    <div className="captain-purse-tag">
                      Purse: <strong>{formatCurrency(team.remainingBudget)}</strong>
                      {!limit.isFull && (
                        <span className="reserve-subtag">
                          (Max Bid: {formatCurrency(limit.maxAllowedBid)} | Reserve:{' '}
                          {formatCurrency(limit.reserveNeeded)})
                        </span>
                      )}
                    </div>
                  </div>

                  {limit.isFull ? (
                    <div className="squad-full-notice">
                      🔒 SQUAD FULL ({maxSquadSize}/{maxSquadSize} Players Acquired)
                    </div>
                  ) : (
                    /* Quick Bid Increment Buttons for this Captain */
                    <div className="captain-quick-bids">
                      {(isBiddingActive && !leadingTeamId
                        ? [{ label: 'Base', lakhs: 0 }, ...QUICK_INCREMENTS]
                        : QUICK_INCREMENTS
                      ).map((inc) => {
                        const nextTotal = currentBid + inc.lakhs
                        const affordable = isBiddingActive && nextTotal <= limit.maxAllowedBid

                        let tooltip = isBiddingActive
                          ? inc.lakhs === 0
                            ? `Bid at base price (${formatCurrency(currentBid)})`
                            : `Raise to ${formatCurrency(nextTotal)}`
                          : 'Draw a player to place bids'
                        if (isBiddingActive && !affordable) {
                          if (nextTotal > team.remainingBudget) {
                            tooltip = 'Purse insufficient'
                          } else {
                            tooltip = `Must reserve ${formatCurrency(limit.reserveNeeded)} for remaining players`
                          }
                        }

                        return (
                          <button
                            key={inc.label}
                            type="button"
                            disabled={!affordable}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleIncrementBid(team.id, inc.lakhs)
                            }}
                            className={`btn-inc ${inc.lakhs === 0 ? 'btn-inc-base' : ''} ${affordable ? '' : 'btn-disabled'}`}
                            title={tooltip}
                          >
                            {inc.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Custom Bid Section */}
      <div className="custom-bid-bar">
        <form onSubmit={handleCustomBidSubmit} className="custom-bid-form">
          <div className="select-team-group">
            <label>Selected Captain:</label>
            <select
              value={effectiveSelectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
              disabled={!isBiddingActive || teams.length === 0}
              className="input-field select-captain"
            >
              {teams.map((t) => {
                const limit = getTeamBidLimit ? getTeamBidLimit(t.id) : null
                return (
                  <option key={t.id} value={t.id} disabled={limit?.isFull}>
                    {t.captain} ({t.name}) - [Squad: {limit?.squadCount || 0}/{maxSquadSize}] -
                    Purse: {formatCurrency(t.remainingBudget)} {limit?.isFull ? '(FULL)' : ''}
                  </option>
                )
              })}
            </select>
          </div>

          <div className="custom-input-group">
            <label>Custom Bid (₹ Lakhs):</label>
            <div className="input-with-button">
              <input
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 50 or 350"
                value={customBidLakhs}
                onChange={(e) => setCustomBidLakhs(e.target.value)}
                onWheel={(e) => e.currentTarget.blur()}
                disabled={!isBiddingActive || teams.length === 0}
                className="input-field"
              />
              <button
                type="submit"
                disabled={!isBiddingActive || teams.length === 0}
                className={`btn btn-secondary ${!isBiddingActive || teams.length === 0 ? 'btn-disabled' : ''}`}
              >
                Place Custom Bid
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Auction Decision Actions: SOLD / UNSOLD */}
      <div className="auction-decision-bar">
        <button
          type="button"
          onClick={handleSoldClick}
          disabled={!isBiddingActive || !leadingTeamId}
          className={`btn btn-lg ${isBiddingActive && leadingTeamId ? 'btn-success btn-sold' : 'btn-disabled'}`}
          title={
            !isBiddingActive
              ? 'Draw a player first'
              : leadingTeamId
                ? 'Sold to highest bidding captain!'
                : 'Awaiting at least one bid'
          }
        >
          <GavelIcon className="icon-md" />
          <span>🔨 SOLD ({formatCurrency(currentBid)})</span>
        </button>

        {(!isBiddingActive || !leadingTeamId) && (
          <button
            type="button"
            onClick={handleUnsoldClick}
            disabled={!isBiddingActive}
            className={`btn btn-lg ${isBiddingActive ? 'btn-danger btn-unsold' : 'btn-disabled'}`}
            title={
              isBiddingActive ? 'No team interested, mark player as unsold' : 'Draw a player first'
            }
          >
            <CloseIcon className="icon-md" />
            <span>❌ UNSOLD</span>
          </button>
        )}
      </div>
    </div>
  )
}
