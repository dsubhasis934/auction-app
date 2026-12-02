import { useState } from 'react'
import { formatCurrency, crToLakhs, lakhsToCr } from '../utils/storage'
import { PlusIcon, TrashIcon, EditIcon, UsersIcon } from './Icons'

const COLOR_PRESETS = [
  '#eab308', // CSK Gold
  '#8b5cf6', // KKR Purple
  '#3b82f6', // MI Blue
  '#ef4444', // RCB Red
  '#06b6d4', // DC Cyan
  '#10b981', // GT Teal
  '#f97316', // SRH Orange
  '#ec4899' // RR Pink
]

export default function TeamManager({
  teams,
  onAddTeam,
  onUpdateTeam,
  onDeleteTeam,
  players,
  maxSquadSize = 7
}) {
  const [formData, setFormData] = useState({
    name: '',
    captain: '',
    budgetCr: 100,
    color: '#eab308'
  })
  const [editingTeam, setEditingTeam] = useState(null)
  const [error, setError] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      setError('Team name is required!')
      return
    }
    if (!formData.captain.trim()) {
      setError('Captain name is required!')
      return
    }
    const budgetInLakhs = crToLakhs(formData.budgetCr)
    if (budgetInLakhs <= 0) {
      setError('Budget must be greater than 0!')
      return
    }

    if (editingTeam) {
      // Retain already spent difference if updating budget
      const spent = editingTeam.budget - editingTeam.remainingBudget
      const updatedRemaining = Math.max(0, budgetInLakhs - spent)
      onUpdateTeam({
        ...editingTeam,
        name: formData.name.trim(),
        captain: formData.captain.trim(),
        budget: budgetInLakhs,
        remainingBudget: updatedRemaining,
        color: formData.color
      })
      setEditingTeam(null)
    } else {
      onAddTeam({
        name: formData.name.trim(),
        captain: formData.captain.trim(),
        budget: budgetInLakhs,
        color: formData.color
      })
    }

    setFormData({
      name: '',
      captain: '',
      budgetCr: 100,
      color: '#eab308'
    })
  }

  const handleEditClick = (team) => {
    setEditingTeam(team)
    setFormData({
      name: team.name,
      captain: team.captain,
      budgetCr: lakhsToCr(team.budget),
      color: team.color || '#eab308'
    })
  }

  const handleCancelEdit = () => {
    setEditingTeam(null)
    setFormData({
      name: '',
      captain: '',
      budgetCr: 100,
      color: '#eab308'
    })
  }

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>Franchise Teams & Captains</h2>
          <p className="subtitle">Manage IPL teams, appointed captains, and purse limits</p>
        </div>
        <div className="stats-pill">
          <UsersIcon className="icon-sm" />
          <span>{teams.length} Teams Registered</span>
        </div>
      </div>

      {/* Team Form */}
      <div className="card form-card">
        <h3>{editingTeam ? 'Edit Team Details' : 'Create New Franchise Team'}</h3>
        {error && <div className="alert-error">{error}</div>}
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group">
            <label>Team Name *</label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Chennai Super Kings"
              value={formData.name}
              onChange={handleInputChange}
              className="input-field"
              required
            />
          </div>

          <div className="form-group">
            <label>Captain Name *</label>
            <input
              type="text"
              name="captain"
              placeholder="e.g. MS Dhoni / Ruturaj Gaikwad"
              value={formData.captain}
              onChange={handleInputChange}
              className="input-field"
              required
            />
          </div>

          <div className="form-group">
            <label>Purse Budget (in ₹ Crores) *</label>
            <input
              type="number"
              name="budgetCr"
              min="1"
              step="0.5"
              value={formData.budgetCr}
              onChange={handleInputChange}
              onWheel={(e) => e.currentTarget.blur()}
              className="input-field"
              required
            />
            <small className="helper-text">{crToLakhs(formData.budgetCr)} Lakhs</small>
          </div>

          <div className="form-group">
            <label>Team Color Accent</label>
            <div className="color-presets">
              {COLOR_PRESETS.map((color) => (
                <button
                  type="button"
                  key={color}
                  className={`color-dot ${formData.color === color ? 'active' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData((prev) => ({ ...prev, color }))}
                />
              ))}
            </div>
          </div>

          <div className="form-actions-full">
            <button type="submit" className="btn btn-primary">
              <PlusIcon className="icon-sm" />
              {editingTeam ? 'Update Team' : 'Add Team'}
            </button>
            {editingTeam && (
              <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Teams Grid */}
      <div className="teams-grid">
        {teams.map((team) => {
          const teamPlayers = players.filter((p) => p.soldToTeamId === team.id)
          const spentLakhs = team.budget - team.remainingBudget

          return (
            <div
              key={team.id}
              className="card team-card"
              style={{ borderTop: `4px solid ${team.color}` }}
            >
              <div className="team-card-header">
                <div>
                  <h4 className="team-title">{team.name}</h4>
                  <span className="captain-badge">Captain: {team.captain}</span>
                </div>
                <div className="card-actions">
                  <button
                    onClick={() => handleEditClick(team)}
                    className="btn-icon"
                    title="Edit Team"
                  >
                    <EditIcon className="icon-sm" />
                  </button>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete ${team.name}? Any players bought by this team will become unsold.`
                        )
                      ) {
                        onDeleteTeam(team.id)
                      }
                    }}
                    className="btn-icon btn-danger"
                    title="Delete Team"
                  >
                    <TrashIcon className="icon-sm" />
                  </button>
                </div>
              </div>

              <div className="purse-meter">
                <div className="purse-details">
                  <span>Purse Remaining</span>
                  <span className="purse-highlight" style={{ color: team.color }}>
                    {formatCurrency(team.remainingBudget)}
                  </span>
                </div>
                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${Math.min(100, Math.max(0, (team.remainingBudget / team.budget) * 100))}%`,
                      backgroundColor: team.color
                    }}
                  />
                </div>
                <div className="purse-subtext">
                  <span>Total: {formatCurrency(team.budget)}</span>
                  <span>Spent: {formatCurrency(spentLakhs)}</span>
                </div>
              </div>

              <div className="team-squad-count">
                <UsersIcon className="icon-xs" />
                <span>
                  Squad:{' '}
                  <strong>
                    {teamPlayers.length}/{maxSquadSize}
                  </strong>{' '}
                  players
                  {teamPlayers.length >= maxSquadSize ? (
                    <span className="badge-squad-complete"> (Squad Full)</span>
                  ) : (
                    <span className="badge-squad-needed">
                      {' '}
                      ({maxSquadSize - teamPlayers.length} needed)
                    </span>
                  )}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
