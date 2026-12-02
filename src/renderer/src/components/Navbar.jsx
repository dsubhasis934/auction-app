import { useState, useRef } from 'react'
import { GavelIcon, UsersIcon, TrophyIcon, RefreshIcon, CloseIcon } from './Icons'
import {
  buildAuctionExportPayload,
  downloadAuctionBackup,
  parseAndValidateAuctionBackup
} from '../utils/backupIO'

export default function Navbar({
  activeTab,
  setActiveTab,
  players = [],
  teams = [],
  bidLogs = [],
  auctionPhase = 'normal',
  playerCount,
  teamCount,
  soldCount,
  onResetAuction,
  onLoadSampleData,
  onClearAllPlayers,
  onClearAllTeams,
  onImportAuctionData
}) {
  const [confirmAction, setConfirmAction] = useState(null)
  const [showExportModal, setShowExportModal] = useState(false)
  const [includeProgress, setIncludeProgress] = useState(false)
  const [importPreview, setImportPreview] = useState(null)
  const importInputRef = useRef(null)

  const handleConfirmDelete = () => {
    if (confirmAction === 'players') {
      onClearAllPlayers()
    } else if (confirmAction === 'teams') {
      onClearAllTeams()
    }
    setConfirmAction(null)
  }

  const handleExportDownload = () => {
    const payload = buildAuctionExportPayload({
      players,
      teams,
      bidLogs,
      auctionPhase,
      includeProgress
    })
    downloadAuctionBackup(payload)
    setShowExportModal(false)
  }

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const result = parseAndValidateAuctionBackup(String(event.target?.result || ''))
      if (!result.valid) {
        setImportPreview({ fileName: file.name, error: result.error, data: null })
      } else {
        setImportPreview({ fileName: file.name, error: '', data: result.data })
      }
    }
    reader.readAsText(file)
  }

  const handleConfirmImport = () => {
    if (!importPreview?.data) return
    onImportAuctionData(importPreview.data)
    setImportPreview(null)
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
            onClick={() => setShowExportModal(true)}
            className="btn-toolbar btn-toolbar-blue"
            title="Export all players (with images, role, base bid) and teams (with purse) as JSON"
          >
            <span>Export Setup</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="btn-toolbar btn-toolbar-blue"
            title="Import a previously exported Mega Auction JSON setup"
          >
            <span>Import Setup</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFileChange}
            style={{ display: 'none' }}
          />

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

      {/* Clear Players / Teams Confirmation Modal */}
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

      {/* Export Setup Modal */}
      {showExportModal && (
        <div className="modal-backdrop">
          <div className="modal-box card confirm-modal-box">
            <div className="modal-header">
              <h3>Export Players &amp; Teams</h3>
              <button type="button" onClick={() => setShowExportModal(false)} className="btn-icon">
                <CloseIcon className="icon-sm" />
              </button>
            </div>

            <p className="confirm-modal-text">
              Export <strong>{playerCount} player(s)</strong> (including uploaded photos, roles, and
              base bids) and <strong>{teamCount} team(s)</strong> (names, captains, colors, and
              purses) into a single shareable <code>.json</code> file.
            </p>

            <label className="export-checkbox-row">
              <input
                type="checkbox"
                checked={includeProgress}
                onChange={(e) => setIncludeProgress(e.target.checked)}
              />
              <span>
                Include current auction progress (sold/unsold status &amp; spent purse). Leave
                unchecked for a fresh tournament setup.
              </span>
            </label>

            <div className="form-actions-full">
              <button
                type="button"
                disabled={playerCount === 0 && teamCount === 0}
                onClick={handleExportDownload}
                className={`btn btn-primary ${playerCount === 0 && teamCount === 0 ? 'btn-disabled' : ''}`}
              >
                Download JSON File
              </button>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Setup Confirmation / Error Modal */}
      {importPreview && (
        <div className="modal-backdrop">
          <div className="modal-box card confirm-modal-box">
            <div className="modal-header">
              <h3>{importPreview.error ? 'Import Failed' : 'Import Players & Teams?'}</h3>
              <button type="button" onClick={() => setImportPreview(null)} className="btn-icon">
                <CloseIcon className="icon-sm" />
              </button>
            </div>

            {importPreview.error ? (
              <div className="alert-error">{importPreview.error}</div>
            ) : (
              <p className="confirm-modal-text">
                Found <strong>{importPreview.data.players.length} player(s)</strong> and{' '}
                <strong>{importPreview.data.teams.length} team(s)</strong> in{' '}
                <strong>&quot;{importPreview.fileName}&quot;</strong> (mode:{' '}
                <strong>
                  {importPreview.data.mode === 'full' ? 'Full Backup' : 'Fresh Setup'}
                </strong>
                ). Loading this file will replace your current players and teams.
              </p>
            )}

            <div className="form-actions-full">
              {!importPreview.error && (
                <button type="button" onClick={handleConfirmImport} className="btn btn-primary">
                  Yes, Import Data
                </button>
              )}
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="btn btn-secondary"
              >
                {importPreview.error ? 'Close' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
