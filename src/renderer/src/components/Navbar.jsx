import { GavelIcon, UsersIcon, TrophyIcon, RefreshIcon } from './Icons'

export default function Navbar({
  activeTab,
  setActiveTab,
  playerCount,
  teamCount,
  soldCount,
  onResetAuction,
  onLoadSampleData,
  onClearAllData
}) {
  return (
    <header className="app-navbar">
      <div className="nav-brand">
        <div className="brand-logo">
          <GavelIcon className="brand-icon" />
        </div>
        <div className="brand-text">
          <h1>IPL MEGA AUCTION</h1>
          <span className="brand-sub">PREMIER LEAGUE LIVE DESK</span>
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
          <span>Teams & Captains</span>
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
          onClick={() => {
            if (window.confirm('Clear all data from storage?')) {
              onClearAllData()
            }
          }}
          className="btn-toolbar btn-toolbar-danger"
          title="Wipe LocalStorage"
        >
          <span>Clear All</span>
        </button>
      </div>
    </header>
  )
}
