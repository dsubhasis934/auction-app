import { formatCurrency } from '../utils/storage'

export default function PlayerSpotlight({ player, currentBid, leadingTeam, onPickRandom }) {
  if (!player) {
    return (
      <div className="card empty-spotlight">
        <div className="spotlight-placeholder-icon">🏏</div>
        <h3>No Player in the Auction Ring</h3>
        <p className="helper-text">
          Click the &quot;Pick Random Player&quot; button below to start the auction draw!
        </p>
        <button onClick={onPickRandom} className="btn btn-gold btn-lg mt-3">
          🎲 Draw Random Player
        </button>
      </div>
    )
  }

  return (
    <div className="card spotlight-card">
      <div className="spotlight-grid">
        {/* Player Photo Column */}
        <div className="spotlight-photo-box">
          {player.image ? (
            <img src={player.image} alt={player.name} className="spotlight-img" />
          ) : (
            <div className="spotlight-avatar-fallback">🏏</div>
          )}
          <span className={`status-badge badge-${player.status} spotlight-status`}>
            {player.status.toUpperCase()}
          </span>
        </div>

        {/* Player Profile Details */}
        <div className="spotlight-details">
          <div className="spotlight-header">
            <div>
              <span
                className={`role-badge role-${player.role.toLowerCase().replace(/[^a-z]/g, '')}`}
              >
                {player.role}
              </span>
              <h2 className="spotlight-player-name">{player.name}</h2>
            </div>
            <div className="base-price-tag">
              <span className="label">Base Price</span>
              <span className="val">{formatCurrency(player.basePrice)}</span>
            </div>
          </div>

          {/* Current Bid Display */}
          <div className="current-bid-panel">
            <div className="bid-metric">
              <span className="bid-title">CURRENT BID</span>
              <div className="bid-amount-glow">{formatCurrency(currentBid)}</div>
            </div>

            <div className="leading-team-box">
              <span className="leading-label">LEADING CAPTAIN / TEAM</span>
              {leadingTeam ? (
                <div
                  className="leading-team-badge"
                  style={{ borderColor: leadingTeam.color, background: `${leadingTeam.color}18` }}
                >
                  <span className="captain-title">Captain {leadingTeam.captain}</span>
                  <span className="team-name" style={{ color: leadingTeam.color }}>
                    {leadingTeam.name}
                  </span>
                </div>
              ) : (
                <div className="no-bid-badge">
                  Awaiting First Bid at Base Price ({formatCurrency(player.basePrice)})
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
