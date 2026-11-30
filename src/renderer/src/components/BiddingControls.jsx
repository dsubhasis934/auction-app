import { useState } from 'react'
import { formatCurrency, crToLakhs } from '../utils/storage'
import { GavelIcon, CloseIcon } from './Icons'

const QUICK_INCREMENTS = [
  { label: '+10 L', lakhs: 10 },
  { label: '+20 L', lakhs: 20 },
  { label: '+50 L', lakhs: 50 },
  { label: '+1 Cr', lakhs: 100 },
  { label: '+2 Cr', lakhs: 200 }
]

export default function BiddingControls({
  teams,
  activePlayer,
  currentBid,
  leadingTeamId,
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
          Captains raise bids in real time. Validate against franchise purse.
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

            return (
              <div
                key={team.id}
                className={`captain-card ${isLeading ? 'is-leading' : ''} ${isSelected ? 'is-active-selection' : ''}`}
                style={{ borderColor: team.color }}
                onClick={() => setSelectedTeamId(team.id)}
              >
                <div className="captain-info">
                  <div className="captain-name-row">
                    <span className="captain-title">Captain {team.captain}</span>
                    {isLeading && <span className="leader-badge">CURRENT HIGHEST</span>}
                  </div>
                  <span className="captain-team" style={{ color: team.color }}>
                    {team.name}
                  </span>
                  <div className="captain-purse-tag">
                    Purse: <strong>{formatCurrency(team.remainingBudget)}</strong>
                  </div>
                </div>

                {/* Quick Bid Increment Buttons for this Captain */}
                <div className="captain-quick-bids">
                  {QUICK_INCREMENTS.map((inc) => {
                    const nextTotal = currentBid + inc.lakhs
                    const affordable = team.remainingBudget >= nextTotal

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
                        title={
                          affordable
                            ? `Raise to ${formatCurrency(nextTotal)}`
                            : 'Insufficient purse'
                        }
                      >
                        {inc.label}
                      </button>
                    )
                  })}
                </div>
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
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.captain} ({t.name}) - Purse: {formatCurrency(t.remainingBudget)}
                </option>
              ))}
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

        <button
          type="button"
          onClick={handleUnsoldClick}
          className="btn btn-lg btn-danger btn-unsold"
          title="No team interested, mark player as unsold"
        >
          <CloseIcon className="icon-md" />
          <span>❌ UNSOLD</span>
        </button>
      </div>
    </div>
  )
}
