import { useState } from 'react'
import PlayerRowInput from './PlayerRowInput'
import { PlusIcon, TrashIcon, EditIcon, CheckIcon, CloseIcon } from './Icons'
import { formatCurrency } from '../utils/storage'

const INITIAL_ROW = () => ({
  id: `temp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
  name: '',
  image: '',
  role: 'All-Rounder', // default as requested
  basePrice: 50
})

export default function PlayerManager({
  players,
  teams,
  onAddPlayers,
  onUpdatePlayer,
  onDeletePlayer,
  onSelectForAuction
}) {
  const [rows, setRows] = useState([INITIAL_ROW()])
  const [filterRole, setFilterRole] = useState('ALL')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [editingPlayer, setEditingPlayer] = useState(null)
  const [formMessage, setFormMessage] = useState({ text: '', type: '' })

  // Handle row changes
  const handleRowChange = (index, field, value) => {
    setRows((prev) => {
      const next = [...prev]
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  // Append new player row (plus icon)
  const handleAddRow = () => {
    setRows((prev) => [...prev, INITIAL_ROW()])
  }

  // Remove row
  const handleRemoveRow = (index) => {
    setRows((prev) => prev.filter((_, i) => i !== index))
  }

  // Batch Submit Players
  const handleSubmitBatch = (e) => {
    e.preventDefault()

    // Validate rows
    const validPlayers = []
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      if (!r.name.trim()) {
        setFormMessage({
          text: `Player #${i + 1} is missing a Name!`,
          type: 'error'
        })
        return
      }
      if (!r.basePrice || Number(r.basePrice) <= 0) {
        setFormMessage({
          text: `Player #${i + 1} (${r.name}) has an invalid Base Price!`,
          type: 'error'
        })
        return
      }
      validPlayers.push({
        name: r.name.trim(),
        image: r.image.trim(),
        role: r.role || 'All-Rounder',
        basePrice: Number(r.basePrice)
      })
    }

    onAddPlayers(validPlayers)
    setRows([INITIAL_ROW()])
    setFormMessage({
      text: `Successfully added ${validPlayers.length} player(s) to the auction pool!`,
      type: 'success'
    })

    setTimeout(() => {
      setFormMessage({ text: '', type: '' })
    }, 4000)
  }

  // Update Player Modal submit
  const handleSaveEdit = (e) => {
    e.preventDefault()
    if (!editingPlayer.name.trim()) return
    onUpdatePlayer({
      ...editingPlayer,
      name: editingPlayer.name.trim(),
      role: editingPlayer.role,
      basePrice: Number(editingPlayer.basePrice)
    })
    setEditingPlayer(null)
  }

  // Filtered Players list
  const filteredPlayers = players.filter((p) => {
    const matchesRole = filterRole === 'ALL' || p.role === filterRole
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus
    const matchesSearch =
      !searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesRole && matchesStatus && matchesSearch
  })

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>Player Pool & Registration</h2>
          <p className="subtitle">Register players individually or in bulk with dynamic rows</p>
        </div>
        <div className="stats-pill">
          <span>{players.length} Total Players</span>
        </div>
      </div>

      {/* Dynamic Player Form */}
      <div className="card form-card player-form-box">
        <div className="form-card-title-row">
          <div>
            <h3>Add Players to Auction Pool</h3>
            <p className="helper-text">
              Name, Role (default: All-Rounder), and Base Price are required. Use the + icon to add
              more player rows.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddRow}
            className="btn btn-gold"
            title="Add another player field"
          >
            <PlusIcon className="icon-sm" />
            <span>Add Row</span>
          </button>
        </div>

        {formMessage.text && (
          <div className={formMessage.type === 'error' ? 'alert-error' : 'alert-success'}>
            {formMessage.text}
          </div>
        )}

        <form onSubmit={handleSubmitBatch}>
          <div className="player-rows-stack">
            {rows.map((row, index) => (
              <PlayerRowInput
                key={row.id}
                row={row}
                index={index}
                onChange={handleRowChange}
                onRemove={handleRemoveRow}
                canRemove={rows.length > 1}
              />
            ))}
          </div>

          <div className="batch-submit-bar">
            <button type="button" onClick={handleAddRow} className="btn btn-secondary">
              <PlusIcon className="icon-sm" />
              <span>Add Another Player</span>
            </button>

            <button type="submit" className="btn btn-primary btn-lg">
              <CheckIcon className="icon-sm" />
              <span>
                Save {rows.length} Player{rows.length > 1 ? 's' : ''} to Pool
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar card">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search players by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field"
          />
        </div>

        <div className="filter-group">
          <label>Role:</label>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="input-field select-sm"
          >
            <option value="ALL">All Roles</option>
            <option value="Batsman">Batsman</option>
            <option value="Bowler">Bowler</option>
            <option value="All-Rounder">All-Rounder</option>
            <option value="Wicketkeeper">Wicketkeeper</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field select-sm"
          >
            <option value="ALL">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="sold">Sold</option>
            <option value="unsold">Unsold</option>
          </select>
        </div>
      </div>

      {/* Players List Table / Cards */}
      <div className="players-grid">
        {filteredPlayers.length === 0 ? (
          <div className="empty-state card">
            <p>No players match the selected filters.</p>
          </div>
        ) : (
          filteredPlayers.map((player) => {
            const soldTeam = teams.find((t) => t.id === player.soldToTeamId)

            return (
              <div key={player.id} className={`card player-list-card status-${player.status}`}>
                <div className="player-avatar-large">
                  {player.image ? (
                    <img src={player.image} alt={player.name} />
                  ) : (
                    <div className="avatar-placeholder-large">🏏</div>
                  )}
                  <span className={`status-badge badge-${player.status}`}>
                    {player.status.toUpperCase()}
                  </span>
                </div>

                <div className="player-details">
                  <h4 className="player-name">{player.name}</h4>
                  <span
                    className={`role-badge role-${player.role.toLowerCase().replace(/[^a-z]/g, '')}`}
                  >
                    {player.role}
                  </span>

                  <div className="player-pricing-box">
                    <div>
                      <span className="price-label">Base Price:</span>
                      <span className="price-val">{formatCurrency(player.basePrice)}</span>
                    </div>

                    {player.status === 'sold' && (
                      <div className="sold-info">
                        <span className="price-label">Sold for:</span>
                        <span className="price-highlight">{formatCurrency(player.soldPrice)}</span>
                        {soldTeam && (
                          <div className="sold-to-tag" style={{ color: soldTeam.color }}>
                            To: {soldTeam.name}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="player-actions">
                  {player.status === 'upcoming' && (
                    <button
                      onClick={() => onSelectForAuction(player.id)}
                      className="btn btn-sm btn-gold"
                      title="Send directly to live auction"
                    >
                      Auction Now
                    </button>
                  )}
                  <button
                    onClick={() => setEditingPlayer(player)}
                    className="btn-icon"
                    title="Edit Player"
                  >
                    <EditIcon className="icon-sm" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete player "${player.name}"?`)) {
                        onDeletePlayer(player.id)
                      }
                    }}
                    className="btn-icon btn-danger"
                    title="Delete Player"
                  >
                    <TrashIcon className="icon-sm" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Edit Player Modal */}
      {editingPlayer && (
        <div className="modal-backdrop">
          <div className="modal-box card">
            <div className="modal-header">
              <h3>Edit Player: {editingPlayer.name}</h3>
              <button type="button" onClick={() => setEditingPlayer(null)} className="btn-icon">
                <CloseIcon className="icon-sm" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="form-grid">
              <div className="form-group">
                <label>Player Name *</label>
                <input
                  type="text"
                  value={editingPlayer.name}
                  onChange={(e) => setEditingPlayer((prev) => ({ ...prev, name: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  value={editingPlayer.image}
                  onChange={(e) => setEditingPlayer((prev) => ({ ...prev, image: e.target.value }))}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  value={editingPlayer.role}
                  onChange={(e) => setEditingPlayer((prev) => ({ ...prev, role: e.target.value }))}
                  className="input-field"
                >
                  <option value="All-Rounder">All-Rounder</option>
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="Wicketkeeper">Wicketkeeper</option>
                </select>
              </div>

              <div className="form-group">
                <label>Base Price (in Lakhs) *</label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={editingPlayer.basePrice}
                  onChange={(e) =>
                    setEditingPlayer((prev) => ({
                      ...prev,
                      basePrice: e.target.value
                    }))
                  }
                  className="input-field"
                  required
                />
              </div>

              <div className="form-actions-full">
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPlayer(null)}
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
