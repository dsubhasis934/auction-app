import { useState } from 'react'
import { GavelIcon, UsersIcon, TrophyIcon, RefreshIcon, CloseIcon } from './Icons'

export default function Navbar({
  activeTab,
  setActiveTab,
  playerCount,
  teamCount,
  soldCount,
  onResetAuction,
  onLoadSampleData,
  onClearAllPlayers,
  onClearAllTeams
}) {
  const [confirmAction, setConfirmAction] = useState(null)

  const handleConfirmDelete = () => {
    if (confirmAction === 'players') {
      onClearAllPlayers()
    } else if (confirmAction === 'teams') {
      onClearAllTeams()
    }
    setConfirmAction(null)
  }

  return (
    <>
      <header className="app-navbar">
        <div className="nav-brand">
          <div className="brand-logo">
            <GavelIcon className="brand-icon" />
          </div>
          <div className="brand-text">
            <h1>MEGA AUCTION</h1>
            <span className="brand-sub">LIVE AUCTION DESK</span>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-tab-btn ${activeTab === 'arena' ? 'active' : ''}`}
            onClick={() => setActiveTab('arena')}
          >
            <GavelIcon className="icon-sm" />
            <span>Live Auction</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'players' ? 'active' : ''}`}
            onClick={() => setActiveTab('players')}
          >
            <span>🏏 Players</span>
            <span className="nav-badge">{playerCount}</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'teams' ? 'active' : ''}`}
            onClick={() => setActiveTab('teams')}
          >
            <UsersIcon className="icon-sm" />
            <span>Teams &amp; Captains</span>
            <span className="nav-badge">{teamCount}</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'squads' ? 'active' : ''}`}
            onClick={() => setActiveTab('squads')}
          >
            <TrophyIcon className="icon-sm" />
            <span>Squad Overview</span>
            <span className="nav-badge">{soldCount} Sold</span>
          </button>
        </nav>

        <div className="nav-system-actions">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Reset the current auction? This keeps teams and players but resets all bids, purse balances, and sold statuses.'
                )
              ) {
                onResetAuction()
              }
            }}
            className="btn-toolbar"
            title="Reset Bids and Sold Status"
          >
            <RefreshIcon className="icon-xs" />
            <span>Reset Auction</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Load IPL sample teams and players? This will replace current storage.'
                )
              ) {
                onLoadSampleData()
              }
            }}
            className="btn-toolbar btn-toolbar-gold"
            title="Load Sample IPL Players & Teams"
          >
            <span>Load Sample Data</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('players')}
            className="btn-toolbar btn-toolbar-danger"
            title="Delete all registered players"
          >
            <span>Clear All Players</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('teams')}
            className="btn-toolbar btn-toolbar-danger"
            title="Delete all registered teams"
          >
            <span>Clear All Teams</span>
          </button>
        </div>
      </header>

      {confirmAction && (
        <div className="modal-backdrop">
          <div className="modal-box card confirm-modal-box">
            <div className="modal-header">
              <h3>{confirmAction === 'players' ? 'Clear All Players?' : 'Clear All Teams?'}</h3>
              <button type="button" onClick={() => setConfirmAction(null)} className="btn-icon">
                <CloseIcon className="icon-sm" />
              </button>
            </div>

            <p className="confirm-modal-text">
              {confirmAction === 'players'
                ? `Are you sure you want to delete all ${playerCount} player(s)? This will clear the active stage and bid logs and restore all team budgets, while keeping your registered teams.`
                : `Are you sure you want to delete all ${teamCount} team(s)? This will clear team bids and reset any sold players back to upcoming, while keeping your registered players.`}
            </p>

            <div className="form-actions-full">
              <button type="button" onClick={handleConfirmDelete} className="btn btn-danger">
                {confirmAction === 'players' ? 'Yes, Delete All Players' : 'Yes, Delete All Teams'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
