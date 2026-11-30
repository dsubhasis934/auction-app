/** Shared photo preview, URL input, and local file uploader for player forms. */
export default function PlayerImageField({
  image,
  altName = 'Player',
  onChange,
  compact = false,
  showClear = false
}) {
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (uploadEvent) => {
      onChange(String(uploadEvent.target?.result || ''))
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="image-input-container">
      <div className="avatar-preview">
        {image ? <img src={image} alt={altName} /> : <div className="avatar-placeholder">🏏</div>}
      </div>
      <div className="image-inputs">
        <input
          type="text"
          placeholder="Paste Image URL or upload below..."
          value={image}
          onChange={(e) => onChange(e.target.value)}
          className={`input-field ${compact ? 'input-sm' : ''}`}
        />
        <div className="image-upload-actions">
          <label className="file-upload-btn">
            <span>Upload Local Photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </label>
          {showClear && image && (
            <button type="button" onClick={() => onChange('')} className="file-clear-btn">
              Remove Photo
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
