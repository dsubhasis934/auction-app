import { useState, useMemo } from 'react'
import PlayerRowInput from './PlayerRowInput'
import PlayerImageField from './PlayerImageField'
import { PlusIcon, TrashIcon, EditIcon, CheckIcon, CloseIcon } from './Icons'
import { formatCurrency } from '../utils/storage'
import {
  PLAYER_ROLES,
  parsePlayerSpreadsheet,
  validatePlayerRows,
  downloadSamplePlayerTemplate
} from '../utils/excelImport'

const INITIAL_ROW = () => ({
  id: `temp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
  name: '',
  image: '',
  role: 'All-Rounder',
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
  const [excelUploadInfo, setExcelUploadInfo] = useState(null)

  const validation = useMemo(() => validatePlayerRows(rows), [rows])

  const rowErrorMap = useMemo(() => {
    const map = new Map()
    validation.rowErrors.forEach((err) => map.set(err.rowIndex, err.issues))
    return map
  }, [validation])

  const showHighlightErrors = Boolean(excelUploadInfo)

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
    setRows((prev) => {
      const next = prev.filter((_, i) => i !== index)
      return next.length > 0 ? next : [INITIAL_ROW()]
    })
  }

  // Handle Excel / CSV upload and runtime verification
  const handleExcelUpload = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setFormMessage({ text: '', type: '' })

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result
        const result = parsePlayerSpreadsheet(buffer)

        if (result.rows.length === 0) {
          setExcelUploadInfo({
            fileName: file.name,
            hasHeaderOrFileError: true,
            fileErrors: result.errors
          })
          return
        }

        const isSingleBlankRow = rows.length === 1 && !rows[0].name.trim() && !rows[0].image.trim()

        setRows((prev) => (isSingleBlankRow ? result.rows : [...prev, ...result.rows]))
        setExcelUploadInfo({
          fileName: file.name,
          hasHeaderOrFileError: false,
          fileErrors: result.valid ? [] : result.errors
        })
      } catch (err) {
        console.error('Failed to parse spreadsheet:', err)
        setExcelUploadInfo({
          fileName: file.name,
          hasHeaderOrFileError: true,
          fileErrors: ['Could not read this file. Please upload a valid .xlsx, .xls, or .csv file.']
        })
      }
    }
    reader.readAsArrayBuffer(file)
  }

  // Batch Submit Players
  const handleSubmitBatch = (e) => {
    e.preventDefault()

    if (!validation.valid) {
      const firstErr = validation.rowErrors[0]
      setFormMessage({
        text: firstErr
          ? `${firstErr.label}: ${firstErr.issues.join(', ')}`
          : 'Please complete all required fields before submitting.',
        type: 'error'
      })
      return
    }

    const validPlayers = rows.map((r) => ({
      name: r.name.trim(),
      image: r.image.trim(),
      role: r.role,
      basePrice: Number(r.basePrice)
    }))

    onAddPlayers(validPlayers)
    setRows([INITIAL_ROW()])
    setExcelUploadInfo(null)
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
    const parsedBid = Number(editingPlayer.basePrice)
    if (!Number.isFinite(parsedBid) || parsedBid <= 0) return

    onUpdatePlayer({
      ...editingPlayer,
      name: editingPlayer.name.trim(),
      image: (editingPlayer.image || '').trim(),
      role: editingPlayer.role,
      basePrice: parsedBid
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
          <p className="subtitle">
            Register players individually, in bulk rows, or import from an Excel spreadsheet
          </p>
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
              Name, Role, and Base Price (in Lakhs) are required. Upload an Excel/CSV file with{' '}
              <strong>Name</strong>, <strong>Role</strong> (or <strong>Roll</strong>), and{' '}
              <strong>Bid</strong> columns to verify and load players automatically.
            </p>
          </div>
          <div className="player-form-toolbar">
            <button
              type="button"
              onClick={downloadSamplePlayerTemplate}
              className="btn btn-secondary btn-sm"
              title="Download a sample Excel template (.xlsx)"
            >
              <span>Download Template</span>
            </button>
            <label
              className="btn btn-secondary btn-sm excel-upload-label"
              title="Upload .xlsx, .xls, or .csv with Name, Role/Roll, and Bid"
            >
              <span>Import Excel / CSV</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleExcelUpload}
                style={{ display: 'none' }}
              />
            </label>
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
        </div>

        {excelUploadInfo && (
          <div
            className={
              !excelUploadInfo.hasHeaderOrFileError && validation.valid
                ? 'alert-success'
                : 'alert-error'
            }
          >
            {excelUploadInfo.hasHeaderOrFileError ? (
              <div>
                <strong>Verification failed for &quot;{excelUploadInfo.fileName}&quot;:</strong>
                <ul className="verification-error-list">
                  {excelUploadInfo.fileErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            ) : validation.valid ? (
              <div>
                <strong>
                  Verified {rows.length} player(s) from &quot;{excelUploadInfo.fileName}&quot; — all
                  required fields are valid.
                </strong>{' '}
                Click{' '}
                <strong>
                  Save {rows.length} Player{rows.length > 1 ? 's' : ''} to Pool
                </strong>{' '}
                below to add them.
              </div>
            ) : (
              <div>
                <strong>
                  Runtime verification failed for &quot;{excelUploadInfo.fileName}&quot; (fix
                  highlighted rows before submitting):
                </strong>
                <ul className="verification-error-list">
                  {validation.rowErrors.slice(0, 8).map((err) => (
                    <li key={err.rowIndex}>
                      {err.label}: {err.issues.join(', ')}
                    </li>
                  ))}
                  {validation.rowErrors.length > 8 && (
                    <li>...and {validation.rowErrors.length - 8} more row(s) with errors.</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        )}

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
                rowErrors={showHighlightErrors ? rowErrorMap.get(index) || [] : []}
              />
            ))}
          </div>

          <div className="batch-submit-bar">
            <div className="batch-left-actions">
              <button type="button" onClick={handleAddRow} className="btn btn-secondary">
                <PlusIcon className="icon-sm" />
                <span>Add Another Player</span>
              </button>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setRows([INITIAL_ROW()])
                    setExcelUploadInfo(null)
                    setFormMessage({ text: '', type: '' })
                  }}
                  className="btn btn-secondary"
                >
                  Clear Rows
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={!validation.valid}
              className={`btn btn-lg ${validation.valid ? 'btn-primary' : 'btn-secondary btn-disabled'}`}
              title={
                validation.valid
                  ? 'Add verified players to the auction pool'
                  : 'Complete all required fields (Name, Role, Bid) to submit'
              }
            >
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
            {PLAYER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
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
                  {player.status !== 'upcoming' && (
                    <span className={`status-badge badge-${player.status}`}>
                      {player.status.toUpperCase()}
                    </span>
                  )}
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

              <div className="form-group form-group-full">
                <label>Player Photo (URL or Local File)</label>
                <PlayerImageField
                  image={editingPlayer.image || ''}
                  altName={editingPlayer.name || 'Player'}
                  onChange={(val) => setEditingPlayer((prev) => ({ ...prev, image: val }))}
                  showClear
                />
              </div>

              <div className="form-group">
                <label>Role *</label>
                <select
                  value={editingPlayer.role}
                  onChange={(e) => setEditingPlayer((prev) => ({ ...prev, role: e.target.value }))}
                  className="input-field"
                  required
                >
                  {PLAYER_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Base Price (in Lakhs) *</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={editingPlayer.basePrice}
                  onChange={(e) =>
                    setEditingPlayer((prev) => ({
                      ...prev,
                      basePrice: e.target.value
                    }))
                  }
                  onWheel={(e) => e.currentTarget.blur()}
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
