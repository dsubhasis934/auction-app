import { TrashIcon } from './Icons'

const ROLES = ['All-Rounder', 'Batsman', 'Bowler', 'Wicketkeeper']

export default function PlayerRowInput({ row, index, onChange, onRemove, canRemove }) {
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (uploadEvent) => {
        onChange(index, 'image', uploadEvent.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="player-row-card">
      <div className="row-index-badge">#{index + 1}</div>

      {/* Player Image Preview & Input */}
      <div className="row-field image-field">
        <label>Player Photo</label>
        <div className="image-input-container">
          <div className="avatar-preview">
            {row.image ? (
              <img src={row.image} alt={row.name || 'Player'} />
            ) : (
              <div className="avatar-placeholder">🏏</div>
            )}
          </div>
          <div className="image-inputs">
            <input
              type="text"
              placeholder="Paste Image URL or..."
              value={row.image}
              onChange={(e) => onChange(index, 'image', e.target.value)}
              className="input-field input-sm"
            />
            <label className="file-upload-btn">
              <span>Upload Local Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Player Name */}
      <div className="row-field">
        <label>Player Name *</label>
        <input
          type="text"
          placeholder="e.g. Jasprit Bumrah"
          value={row.name}
          onChange={(e) => onChange(index, 'name', e.target.value)}
          className="input-field"
          required
        />
      </div>

      {/* Role (Default: All-Rounder) */}
      <div className="row-field">
        <label>Role *</label>
        <select
          value={row.role || 'All-Rounder'}
          onChange={(e) => onChange(index, 'role', e.target.value)}
          className="input-field"
          required
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Base Price (in Lakhs) */}
      <div className="row-field">
        <label>Base Price (Lakhs) *</label>
        <div className="price-input-wrapper">
          <span className="price-prefix">₹</span>
          <input
            type="number"
            min="5"
            step="5"
            placeholder="e.g. 50 or 200"
            value={row.basePrice}
            onChange={(e) => onChange(index, 'basePrice', e.target.value)}
            className="input-field"
            required
          />
          <span className="price-suffix">L</span>
        </div>
      </div>

      {/* Delete Row Button */}
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="btn-icon btn-danger remove-row-btn"
          title="Remove this row"
        >
          <TrashIcon className="icon-sm" />
        </button>
      )}
    </div>
  )
}
