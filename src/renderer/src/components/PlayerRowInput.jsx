import { TrashIcon } from './Icons'
import PlayerImageField from './PlayerImageField'
import { PLAYER_ROLES } from '../utils/excelImport'

export default function PlayerRowInput({
  row,
  index,
  onChange,
  onRemove,
  canRemove,
  rowErrors = []
}) {
  const hasError = rowErrors.length > 0

  return (
    <div className={`player-row-card ${hasError ? 'row-has-error' : ''}`}>
      <div className="row-index-badge">#{index + 1}</div>

      {/* Player Image Preview & Input */}
      <div className="row-field image-field">
        <label>Player Photo</label>
        <PlayerImageField
          image={row.image}
          altName={row.name || 'Player'}
          onChange={(val) => onChange(index, 'image', val)}
          compact
          showClear
        />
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
          value={row.role || ''}
          onChange={(e) => onChange(index, 'role', e.target.value)}
          className="input-field"
          required
        >
          <option value="" disabled>
            -- Select Role --
          </option>
          {PLAYER_ROLES.map((r) => (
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
            min="1"
            step="1"
            placeholder="e.g. 50 or 200"
            value={row.basePrice}
            onChange={(e) => onChange(index, 'basePrice', e.target.value)}
            onWheel={(e) => e.currentTarget.blur()}
            className="input-field"
            required
          />
          <span className="price-suffix">L</span>
        </div>
      </div>

      {/* Delete Row Button */}
      {canRemove ? (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="btn-icon btn-danger remove-row-btn"
          title="Remove this row"
        >
          <TrashIcon className="icon-sm" />
        </button>
      ) : (
        <div />
      )}

      {hasError && (
        <div className="row-error-caption">Verification error: {rowErrors.join(' • ')}</div>
      )}
    </div>
  )
}
