import { useState, useRef, useEffect } from 'react'
import PlayerSpotlight from './PlayerSpotlight'
import BiddingControls from './BiddingControls'
import { ShuffleIcon, GavelIcon } from './Icons'
import { formatCurrency } from '../utils/storage'

export default function AuctionArena({
  teams,
  activePlayer,
  currentBid,
  leadingTeam,
  leadingTeamId,
  bidLogs,
  remainingPlayers,
  unsoldPlayers,
  getTeamBidLimit,
  maxSquadSize,
  onPickRandom,
  onPlaceBid,
  onMarkSold,
  onMarkUnsold
}) {
  const [lotMessage, setLotMessage] = useState('')
  const messageTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current)
    }
  }, [])

  const showTimedMessage = (msg) => {
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current)
    setLotMessage(msg)
    messageTimerRef.current = setTimeout(() => setLotMessage(''), 4000)
  }

  const handleDrawRandom = () => {
    setLotMessage('')
    const res = onPickRandom()
    if (!res.success) {
      setLotMessage(res.message)
    } else {
      showTimedMessage(
        `🎲 Selected: ${res.player.name} (${res.player.role})! Base: ${formatCurrency(res.player.basePrice)}`
      )
    }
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

  return (
    <div className="section-container auction-arena-container">
      {/* Top Action Bar */}
      <div className="arena-top-bar card">
        <div className="arena-title-area">
          <div className="live-pulse-badge">
            <span className="pulse-dot"></span>
            <span>LIVE AUCTION STAGE</span>
          </div>
          <span className="remaining-count-pill">
            {remainingPlayers.length} Upcoming | {unsoldPlayers.length} Unsold
          </span>
        </div>

        {/* RANDOM PLAYER LOT DRAW BUTTON */}
        <div className="lot-draw-actions">
          <button
            type="button"
            onClick={handleDrawRandom}
            className="btn btn-gold btn-lg lot-draw-btn"
            title="Randomly draw a player from the remaining auction pool"
          >
            <ShuffleIcon className="icon-md" />
            <span>🎲 Pick Random Player (Lot Draw)</span>
          </button>
        </div>
      </div>

      {lotMessage && <div className="alert-success lot-alert">{lotMessage}</div>}

      {/* Main Spotlight */}
      <PlayerSpotlight
        player={activePlayer}
        currentBid={currentBid}
        leadingTeam={leadingTeam}
        onPickRandom={handleDrawRandom}
      />

      {/* Captain Bidding Controls */}
      <BiddingControls
        teams={teams}
        activePlayer={activePlayer}
        currentBid={currentBid}
        leadingTeamId={leadingTeamId}
        getTeamBidLimit={getTeamBidLimit}
        maxSquadSize={maxSquadSize}
        onPlaceBid={onPlaceBid}
        onMarkSold={handleMarkSold}
        onMarkUnsold={handleMarkUnsold}
      />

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
    </div>
  )
}
