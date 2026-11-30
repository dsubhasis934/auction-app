import { useState } from 'react'
import { formatCurrency, crToLakhs } from '../utils/storage'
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
  currentBid,
  leadingTeamId,
  getTeamBidLimit,
  maxSquadSize = 7,
  onPlaceBid,
  onMarkSold,
  onMarkUnsold
}) {
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '')
  const [customBidCr, setCustomBidCr] = useState('')
  const [actionError, setActionError] = useState('')

  if (!activePlayer || activePlayer.status === 'sold') {
    return null
  }

  const selectedTeam = teams.find((t) => t.id === selectedTeamId) || teams[0]

  const handleIncrementBid = (teamId, incrementLakhs) => {
    setActionError('')
    const res = onPlaceBid(teamId, incrementLakhs, false)
    if (!res.success) {
      setActionError(res.message)
    }
  }

  const handleCustomBidSubmit = (e) => {
    e.preventDefault()
    setActionError('')
    if (!selectedTeam) return
    const customLakhs = crToLakhs(customBidCr)
    if (customLakhs <= currentBid) {
      setActionError(`Custom bid must be greater than current bid (${formatCurrency(currentBid)})`)
      return
    }
    const res = onPlaceBid(selectedTeam.id, customLakhs, true)
    if (!res.success) {
      setActionError(res.message)
    } else {
      setCustomBidCr('')
    }
  }

  const handleSoldClick = () => {
    setActionError('')
    const res = onMarkSold()
    if (!res.success) {
      setActionError(res.message)
    }
  }

  const handleUnsoldClick = () => {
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
        </div>
        <p className="helper-text">
          Max {maxSquadSize} players per team. Purse Reserve enforces minimum balance for
          remaining slots.
        </p>
      </div>

      {actionError && <div className="alert-error">{actionError}</div>}

      {/* Captains Grid - Direct Bid Raising by Captain */}
      <div className="captains-bidding-section">
        <label className="section-label">Captains in the Bidding War:</label>
        <div className="captains-grid">
          {teams.map((team) => {
            const isLeading = team.id === leadingTeamId
            const isSelected = team.id === selectedTeamId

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
                    {!limit.isFull && limit.reserveNeeded > 0 && (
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
                    {QUICK_INCREMENTS.map((inc) => {
                      const nextTotal = currentBid + inc.lakhs
                      const affordable = nextTotal <= limit.maxAllowedBid

                      let tooltip = `Raise to ${formatCurrency(nextTotal)}`
                      if (!affordable) {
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
                          className={`btn-inc ${affordable ? '' : 'btn-disabled'}`}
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
      </div>

      {/* Custom Bid Section */}
      <div className="custom-bid-bar">
        <form onSubmit={handleCustomBidSubmit} className="custom-bid-form">
          <div className="select-team-group">
            <label>Selected Captain:</label>
            <select
              value={selectedTeamId}
              onChange={(e) => setSelectedTeamId(e.target.value)}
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
            <label>Custom Bid (₹ Cr):</label>
            <div className="input-with-button">
              <input
                type="number"
                step="0.05"
                placeholder="e.g. 3.50"
                value={customBidCr}
                onChange={(e) => setCustomBidCr(e.target.value)}
                className="input-field"
              />
              <button type="submit" className="btn btn-secondary">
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
          disabled={!leadingTeamId}
          className={`btn btn-lg ${leadingTeamId ? 'btn-success btn-sold' : 'btn-disabled'}`}
          title={leadingTeamId ? 'Sold to highest bidding captain!' : 'Awaiting at least one bid'}
        >
          <GavelIcon className="icon-md" />
          <span>🔨 SOLD ({formatCurrency(currentBid)})</span>
        </button>

        {!leadingTeamId && (
          <button
            type="button"
            onClick={handleUnsoldClick}
            className="btn btn-lg btn-danger btn-unsold"
            title="No team interested, mark player as unsold"
          >
            <CloseIcon className="icon-md" />
            <span>❌ UNSOLD</span>
          </button>
        )}
      </div>
    </div>
  )
}
