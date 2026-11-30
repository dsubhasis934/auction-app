import { useState } from 'react'
import { formatCurrency } from '../utils/storage'

export default function PlayerSpotlight({
  player,
  currentBid,
  leadingTeam,
  onPickRandom,
  isDrawing = false,
  auctionPhase = 'normal',
  remainingCount = 0,
  unsoldCount = 0,
  reauctionCount = 0,
  onOpenReauction
}) {
  const [loadedSrc, setLoadedSrc] = useState('')
  const [erroredSrc, setErroredSrc] = useState('')

  if (isDrawing) {
    return (
      <div className="card empty-spotlight drawing-spotlight">
        <div className="spinner spinner-lg" role="status" aria-label="Drawing random player" />
        <h3>Drawing Random Player...</h3>
        <p className="helper-text">
          Selecting the next player from the{' '}
          {auctionPhase === 'reauction' ? 'unsold re-auction' : 'auction'} pool.
        </p>
      </div>
    )
  }

  if (!player) {
    const readyForReauction = auctionPhase === 'normal' && remainingCount === 0 && unsoldCount > 0
    const isReauctionActive = auctionPhase === 'reauction' && reauctionCount > 0

    return (
      <div className="card empty-spotlight">
        <div className="spotlight-placeholder-icon">🏏</div>
        {readyForReauction ? (
          <>
            <h3>All Upcoming Players Completed</h3>
            <p className="helper-text">
              {unsoldCount} player{unsoldCount > 1 ? 's' : ''} went unsold. Start the Unsold
              Re-Auction with a reduced base price when ready!
            </p>
            <button onClick={onOpenReauction} className="btn btn-gold btn-lg mt-3">
              🔄 Re-Auction Unsold Players ({unsoldCount})
            </button>
          </>
        ) : (
          <>
            <h3>
              {isReauctionActive
                ? 'Unsold Re-Auction Round Active'
                : 'No Player in the Auction Ring'}
            </h3>
            <p className="helper-text">
              {isReauctionActive
                ? `${reauctionCount} unsold player(s) remaining in this re-auction round.`
                : 'Click the "Pick Random Player" button below to start the auction draw!'}
            </p>
            <button onClick={onPickRandom} className="btn btn-gold btn-lg mt-3">
              {isReauctionActive ? '🎲 Draw Unsold Player' : '🎲 Draw Random Player'}
            </button>
          </>
        )}
      </div>
    )
  }

  const hasImage = Boolean(player.image && erroredSrc !== player.image)
  const isImageLoading = Boolean(hasImage && loadedSrc !== player.image)

  return (
    <div className="card spotlight-card">
      <div className="spotlight-grid">
        {/* Player Photo Column */}
        <div className="spotlight-photo-box">
          {hasImage ? (
            <>
              <img
                key={player.id}
                src={player.image}
                alt={player.name}
                className="spotlight-img"
                onLoad={() => setLoadedSrc(player.image)}
                onError={() => setErroredSrc(player.image)}
              />
              {isImageLoading && (
                <div className="photo-loading-overlay">
                  <div className="spinner spinner-md" aria-label="Loading player photo" />
                </div>
              )}
            </>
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
