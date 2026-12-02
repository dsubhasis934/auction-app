import { useState, useRef, useEffect } from 'react'
import PlayerSpotlight from './PlayerSpotlight'
import BiddingControls from './BiddingControls'
import { ShuffleIcon, GavelIcon, CloseIcon } from './Icons'
import { formatCurrency, computeReducedBasePrice } from '../utils/storage'

const DISCOUNT_PRESETS = [25, 50, 75, 85, 90]

export default function AuctionArena({
  teams,
  activePlayer,
  currentBid,
  leadingTeam,
  leadingTeamId,
  bidLogs,
  auctionPhase = 'normal',
  remainingPlayers,
  unsoldPlayers,
  reauctionPool = [],
  getTeamBidLimit,
  maxSquadSize,
  onPickRandom,
  onStartUnsoldReauction,
  onPlaceBid,
  onMarkSold,
  onMarkUnsold
}) {
  const [lotMessage, setLotMessage] = useState({ text: '', type: 'success' })
  const [isDrawing, setIsDrawing] = useState(false)
  const [showUnsoldList, setShowUnsoldList] = useState(false)
  const [showReauctionModal, setShowReauctionModal] = useState(false)
  const [discountPercent, setDiscountPercent] = useState(50)
  const messageTimerRef = useRef(null)
  const drawTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current)
      if (drawTimerRef.current) clearTimeout(drawTimerRef.current)
    }
  }, [])

  const showTimedMessage = (text, type = 'success') => {
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current)
    setLotMessage({ text, type })
    messageTimerRef.current = setTimeout(() => setLotMessage({ text: '', type: 'success' }), 4500)
  }

  const handleDrawRandom = () => {
    if (isDrawing) return
    setLotMessage({ text: '', type: 'success' })

    const hasDrawablePool =
      remainingPlayers.length > 0 || (auctionPhase === 'reauction' && reauctionPool.length > 0)

    if (!hasDrawablePool) {
      const res = onPickRandom()
      if (!res.success) {
        showTimedMessage(res.message, 'error')
      }
      return
    }

    setIsDrawing(true)
    if (drawTimerRef.current) clearTimeout(drawTimerRef.current)
    drawTimerRef.current = setTimeout(() => {
      const res = onPickRandom()
      setIsDrawing(false)
      if (!res.success) {
        showTimedMessage(res.message, 'error')
      } else {
        showTimedMessage(
          `🎲 Selected: ${res.player.name} (${res.player.role})! Base: ${formatCurrency(res.player.basePrice)}`
        )
      }
    }, 650)
  }

  const handleMarkSold = () => {
    const res = onMarkSold()
    if (res.success) {
      showTimedMessage(`✅ ${res.message}`)
    }
    return res
  }

  const handleMarkUnsold = () => {
    const res = onMarkUnsold()
    if (res.success) {
      showTimedMessage(`❌ ${res.message}`)
    }
    return res
  }

  const canStartReauction =
    auctionPhase === 'normal' && remainingPlayers.length === 0 && unsoldPlayers.length > 0

  const handleConfirmReauction = (e) => {
    e.preventDefault()
    const res = onStartUnsoldReauction(discountPercent)
    if (!res.success) {
      showTimedMessage(res.message, 'error')
    } else {
      setShowReauctionModal(false)
      showTimedMessage(`🔄 ${res.message}`)
    }
  }

  return (
    <div className="section-container auction-arena-container">
      {/* Top Action Bar */}
      <div className="arena-top-bar card">
        <div className="arena-title-area">
          <div className="live-pulse-badge">
            <span className="pulse-dot"></span>
            <span>{auctionPhase === 'reauction' ? 'RE-AUCTION STAGE' : 'LIVE AUCTION STAGE'}</span>
          </div>
          <span className="remaining-count-pill">
            {auctionPhase === 'reauction'
              ? `${reauctionPool.length} Re-Auction Left | ${unsoldPlayers.length} Unsold`
              : `${remainingPlayers.length} Upcoming | ${unsoldPlayers.length} Unsold`}
          </span>
        </div>

        {/* RANDOM PLAYER LOT DRAW BUTTON */}
        <div className="lot-draw-actions">
          <button
            type="button"
            disabled={isDrawing}
            onClick={handleDrawRandom}
            className={`btn btn-gold btn-lg lot-draw-btn ${isDrawing ? 'btn-drawing' : ''}`}
            title="Randomly draw a player from the active auction pool"
          >
            {isDrawing ? (
              <span className="spinner spinner-dark" aria-hidden="true" />
            ) : (
              <ShuffleIcon className="icon-md" />
            )}
            <span>
              {isDrawing
                ? 'Drawing Random Player...'
                : auctionPhase === 'reauction'
                  ? '🎲 Pick Unsold Player (Re-Auction)'
                  : '🎲 Pick Random Player (Lot Draw)'}
            </span>
          </button>
        </div>
      </div>

      {lotMessage.text && (
        <div
          className={`${lotMessage.type === 'error' ? 'alert-error' : 'alert-success'} lot-alert`}
        >
          {lotMessage.text}
        </div>
      )}

      {/* Main Spotlight */}
      <PlayerSpotlight
        player={activePlayer}
        currentBid={currentBid}
        leadingTeam={leadingTeam}
        onPickRandom={handleDrawRandom}
        isDrawing={isDrawing}
        auctionPhase={auctionPhase}
        remainingCount={remainingPlayers.length}
        unsoldCount={unsoldPlayers.length}
        reauctionCount={reauctionPool.length}
        onOpenReauction={() => setShowReauctionModal(true)}
      />

      {/* Captain Bidding Console (Always Visible) */}
      <BiddingControls
        teams={teams}
        activePlayer={activePlayer}
        isDrawing={isDrawing}
        currentBid={currentBid}
        leadingTeamId={leadingTeamId}
        getTeamBidLimit={getTeamBidLimit}
        maxSquadSize={maxSquadSize}
        onPlaceBid={onPlaceBid}
        onMarkSold={handleMarkSold}
        onMarkUnsold={handleMarkUnsold}
      />

      {/* Collapsible Unsold Players Section + Re-Auction Trigger */}
      <div className="card unsold-panel-card">
        <div
          className="unsold-panel-header"
          role="button"
          tabIndex={0}
          onClick={() => setShowUnsoldList((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setShowUnsoldList((prev) => !prev)
            }
          }}
        >
          <div className="unsold-header-left">
            <h4>Unsold Players Pool ({unsoldPlayers.length})</h4>
            <span className="unsold-toggle-hint">
              {showUnsoldList ? '▲ Hide Unsold List' : '▼ Click to view unsold players, role & bid'}
            </span>
          </div>

          <div className="unsold-header-actions" onClick={(e) => e.stopPropagation()}>
            {auctionPhase === 'reauction' ? (
              <span className="reauction-active-pill">
                Re-Auction Active ({reauctionPool.length} remaining)
              </span>
            ) : (
              <button
                type="button"
                disabled={!canStartReauction}
                onClick={() => setShowReauctionModal(true)}
                className={`btn btn-sm ${canStartReauction ? 'btn-gold' : 'btn-secondary btn-disabled'}`}
                title={
                  remainingPlayers.length > 0
                    ? `Available after all ${remainingPlayers.length} upcoming player(s) are finished`
                    : unsoldPlayers.length === 0
                      ? 'No unsold players to re-auction'
                      : 'Reduce base price and re-auction unsold players'
                }
              >
                🔄 Re-Auction Unsold Players
              </button>
            )}
          </div>
        </div>

        {showUnsoldList && (
          <div className="unsold-list-body">
            {unsoldPlayers.length === 0 ? (
              <div className="empty-history">No players have gone unsold yet.</div>
            ) : (
              <div className="unsold-players-grid">
                {unsoldPlayers.map((player) => (
                  <div key={player.id} className="unsold-player-chip">
                    <div className="unsold-player-avatar">
                      {player.image ? (
                        <img src={player.image} alt={player.name} />
                      ) : (
                        <span>🏏</span>
                      )}
                    </div>
                    <div className="unsold-player-meta">
                      <span className="unsold-player-name">{player.name}</span>
                      <span
                        className={`role-badge role-${player.role.toLowerCase().replace(/[^a-z]/g, '')}`}
                      >
                        {player.role}
                      </span>
                    </div>
                    <div className="unsold-player-bid">
                      <span className="unsold-bid-label">Base Bid</span>
                      <span className="unsold-bid-val">{formatCurrency(player.basePrice)}</span>
                      {player.originalBasePrice &&
                        player.originalBasePrice !== player.basePrice && (
                          <span className="unsold-orig-bid">
                            Was {formatCurrency(player.originalBasePrice)}
                          </span>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Bidding Activity Log */}
      <div className="card bid-history-card">
        <div className="bid-history-header">
          <h4>
            <GavelIcon className="icon-sm" />
            Live Bidding Log
          </h4>
          <span className="log-count">{bidLogs.length} Bids Logged</span>
        </div>

        {bidLogs.length === 0 ? (
          <div className="empty-history">No bids placed yet in this session.</div>
        ) : (
          <div className="bid-log-list">
            {bidLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="bid-log-item">
                <span className="log-time">{log.timestamp}</span>
                <span className="log-captain">Captain {log.captainName}</span>
                <span className="log-team">({log.teamName})</span>
                <span className="log-action">raised bid for {log.playerName} to</span>
                <span className="log-amount">{formatCurrency(log.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unsold Re-Auction Setup Modal */}
      {showReauctionModal && (
        <div className="modal-backdrop">
          <div className="modal-box reauction-modal-box card">
            <div className="modal-header">
              <h3>Start Unsold Players Re-Auction</h3>
              <button
                type="button"
                onClick={() => setShowReauctionModal(false)}
                className="btn-icon"
              >
                <CloseIcon className="icon-sm" />
              </button>
            </div>

            <form onSubmit={handleConfirmReauction} className="reauction-form">
              <p className="helper-text">
                Choose how much to reduce the base bid for the {unsoldPlayers.length} unsold
                player(s). Reduced prices are rounded to the nearest ₹5 Lakh (minimum ₹5 Lakh).
              </p>

              <div className="form-group">
                <label>Base Price Reduction (%)</label>
                <div className="discount-presets-row">
                  {DISCOUNT_PRESETS.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPercent(pct)}
                      className={`btn btn-sm ${Number(discountPercent) === pct ? 'btn-gold' : 'btn-secondary'}`}
                    >
                      -{pct}%
                    </button>
                  ))}
                  <div className="custom-discount-input">
                    <input
                      type="number"
                      min="0"
                      max="95"
                      step="5"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value)}
                      onWheel={(e) => e.currentTarget.blur()}
                      className="input-field input-sm"
                    />
                    <span>% off</span>
                  </div>
                </div>
              </div>

              <div className="reauction-preview-list">
                {unsoldPlayers.map((p) => {
                  const reduced = computeReducedBasePrice(p.basePrice, discountPercent)
                  return (
                    <div key={p.id} className="reauction-preview-row">
                      <div>
                        <strong>{p.name}</strong> <span className="helper-text">({p.role})</span>
                      </div>
                      <div className="reauction-price-shift">
                        <span className="old-price">{formatCurrency(p.basePrice)}</span>
                        <span>→</span>
                        <span className="new-price">{formatCurrency(reduced)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="form-actions-full">
                <button type="submit" className="btn btn-gold">
                  Confirm &amp; Start Re-Auction ({unsoldPlayers.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowReauctionModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
