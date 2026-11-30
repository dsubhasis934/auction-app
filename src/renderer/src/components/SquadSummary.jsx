import { formatCurrency } from '../utils/storage'
import { TrophyIcon, UsersIcon } from './Icons'

export default function SquadSummary({ teams, players, maxSquadSize = 7 }) {
  const soldPlayers = players.filter((p) => p.status === 'sold')
  const totalSpentLakhs = soldPlayers.reduce((sum, p) => sum + (p.soldPrice || 0), 0)
  const averagePrice = soldPlayers.length > 0 ? totalSpentLakhs / soldPlayers.length : 0

  return (
    <div className="section-container">
      <div className="section-header">
        <div>
          <h2>Squad Rosters & Financial Overview</h2>
          <p className="subtitle">
            Detailed breakdown of acquired players, spent budget, and remaining purse by team
          </p>
        </div>
        <div className="stats-pill">
          <TrophyIcon className="icon-sm" />
          <span>{soldPlayers.length} Players Sold</span>
        </div>
      </div>

      {/* High-level stats bar */}
      <div className="summary-stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Total Expenditure</span>
          <span className="stat-val text-gold">{formatCurrency(totalSpentLakhs)}</span>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Players Auctioned</span>
          <span className="stat-val">
            {soldPlayers.length} / {players.length}
          </span>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Average Purchase Price</span>
          <span className="stat-val">{formatCurrency(Math.round(averagePrice))}</span>
        </div>
      </div>

      {/* Team-by-Team Squad Cards */}
      <div className="squad-teams-list">
        {teams.map((team) => {
          const squad = players.filter((p) => p.soldToTeamId === team.id)
          const spentLakhs = team.budget - team.remainingBudget

          // Role counters
          const roleCounts = squad.reduce((acc, p) => {
            acc[p.role] = (acc[p.role] || 0) + 1
            return acc
          }, {})

          return (
            <div
              key={team.id}
              className="card team-squad-card"
              style={{ borderLeft: `6px solid ${team.color}` }}
            >
              <div className="team-squad-header">
                <div className="team-meta">
                  <h3 className="team-name" style={{ color: team.color }}>
                    {team.name}
                  </h3>
                  <span className="captain-sub">Captain: {team.captain}</span>
                </div>

                <div className="team-financials">
                  <div className="financial-item">
                    <span className="fin-label">Remaining Purse</span>
                    <span className="fin-val highlight">
                      {formatCurrency(team.remainingBudget)}
                    </span>
                  </div>
                  <div className="financial-item">
                    <span className="fin-label">Total Spent</span>
                    <span className="fin-val">{formatCurrency(spentLakhs)}</span>
                  </div>
                  <div className="financial-item">
                    <span className="fin-label">Total Budget</span>
                    <span className="fin-val">{formatCurrency(team.budget)}</span>
                  </div>
                </div>
              </div>

              {/* Role distribution pills */}
              <div className="role-distribution-bar">
                <span className="squad-size-pill">
                  <UsersIcon className="icon-xs" />
                  Squad: {squad.length}/{maxSquadSize}{' '}
                  {squad.length >= maxSquadSize ? '(Complete)' : ''}
                </span>
                {Object.entries(roleCounts).map(([role, count]) => (
                  <span key={role} className="role-count-badge">
                    {role}: <strong>{count}</strong>
                  </span>
                ))}
              </div>

              {/* Players Squad Table */}
              {squad.length === 0 ? (
                <div className="empty-squad-notice">No players acquired by {team.name} yet.</div>
              ) : (
                <div className="squad-players-grid">
                  {squad.map((player) => (
                    <div key={player.id} className="squad-player-item">
                      <div className="squad-player-img">
                        {player.image ? (
                          <img src={player.image} alt={player.name} />
                        ) : (
                          <div className="player-avatar-sm">🏏</div>
                        )}
                      </div>
                      <div className="squad-player-info">
                        <span className="squad-player-name">{player.name}</span>
                        <span
                          className={`role-badge role-${player.role.toLowerCase().replace(/[^a-z]/g, '')}`}
                        >
                          {player.role}
                        </span>
                      </div>
                      <div className="squad-player-price">
                        <span className="price-tag">{formatCurrency(player.soldPrice)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
