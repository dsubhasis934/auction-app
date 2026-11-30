import * as XLSX from 'xlsx'

export const PLAYER_ROLES = ['All-Rounder', 'Batsman', 'Bowler', 'Wicketkeeper']

const ROLE_ALIASES = {
  allrounder: 'All-Rounder',
  allrounders: 'All-Rounder',
  ar: 'All-Rounder',
  batsman: 'Batsman',
  batsmen: 'Batsman',
  batter: 'Batsman',
  batters: 'Batsman',
  bat: 'Batsman',
  bowler: 'Bowler',
  bowlers: 'Bowler',
  bowl: 'Bowler',
  wicketkeeper: 'Wicketkeeper',
  wicketkeepers: 'Wicketkeeper',
  wk: 'Wicketkeeper',
  keeper: 'Wicketkeeper'
}

function normalizeHeader(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '')
}

export function normalizePlayerRole(rawRole) {
  const key = normalizeHeader(rawRole)
  return ROLE_ALIASES[key] || ''
}

function findColumnIndex(headers, candidates) {
  const normalized = headers.map(normalizeHeader)
  for (const candidate of candidates) {
    const idx = normalized.indexOf(candidate)
    if (idx !== -1) return idx
  }
  return -1
}

/** Validate an array of player form rows and return row-indexed errors. */
export function validatePlayerRows(rows) {
  const rowErrors = []

  rows.forEach((row, index) => {
    const issues = []
    if (!String(row.name ?? '').trim()) {
      issues.push('Name is required')
    }
    if (!PLAYER_ROLES.includes(row.role)) {
      issues.push('Role is required')
    }
    const bid = Number(row.basePrice)
    if (row.basePrice === '' || row.basePrice === null || row.basePrice === undefined) {
      issues.push('Bid is required')
    } else if (!Number.isFinite(bid) || bid <= 0) {
      issues.push('Bid must be a positive number (in Lakhs)')
    }

    if (issues.length > 0) {
      rowErrors.push({
        rowIndex: index,
        label: `Row #${index + 1}`,
        issues
      })
    }
  })

  return {
    valid: rows.length > 0 && rowErrors.length === 0,
    rowErrors
  }
}

/** Parse and verify an uploaded Excel/CSV spreadsheet containing Name, Role/Roll, and Bid. */
export function parsePlayerSpreadsheet(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })
  const firstSheetName = workbook.SheetNames?.[0]
  if (!firstSheetName) {
    return { valid: false, rows: [], errors: ['The uploaded workbook contains no sheets.'] }
  }

  const sheet = workbook.Sheets[firstSheetName]
  const rawMatrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' })

  if (rawMatrix.length < 2) {
    return {
      valid: false,
      rows: [],
      errors: ['The spreadsheet must include a header row and at least one player row.']
    }
  }

  const headers = rawMatrix[0]
  const nameIdx = findColumnIndex(headers, ['name', 'playername', 'player'])
  const roleIdx = findColumnIndex(headers, ['role', 'roll', 'playerrole', 'category'])
  const bidIdx = findColumnIndex(headers, ['bid', 'baseprice', 'basebid', 'price', 'amount'])
  const imageIdx = findColumnIndex(headers, ['image', 'imageurl', 'photo', 'photourl'])

  const missingColumns = []
  if (nameIdx === -1) missingColumns.push('Name')
  if (roleIdx === -1) missingColumns.push('Role / Roll')
  if (bidIdx === -1) missingColumns.push('Bid')

  if (missingColumns.length > 0) {
    return {
      valid: false,
      rows: [],
      errors: [
        `Missing required column(s): ${missingColumns.join(', ')}. Expected headers: Name, Role (or Roll), Bid.`
      ]
    }
  }

  const parsedRows = []
  const errors = []

  for (let i = 1; i < rawMatrix.length; i++) {
    const rawRow = rawMatrix[i]
    const isEmptyRow = rawRow.every((cell) => String(cell ?? '').trim() === '')
    if (isEmptyRow) continue

    const excelRowNum = i + 1
    const name = String(rawRow[nameIdx] ?? '').trim()
    const rawRole = String(rawRow[roleIdx] ?? '').trim()
    const normalizedRole = normalizePlayerRole(rawRole)
    const rawBid = String(rawRow[bidIdx] ?? '').trim()
    const bidNum = Number(rawBid)
    const image = imageIdx !== -1 ? String(rawRow[imageIdx] ?? '').trim() : ''

    const issues = []
    if (!name) issues.push('Name is empty')
    if (!rawRole) {
      issues.push('Role is empty')
    } else if (!normalizedRole) {
      issues.push(`Invalid Role "${rawRole}"`)
    }
    if (!rawBid) {
      issues.push('Bid is empty')
    } else if (!Number.isFinite(bidNum) || bidNum <= 0) {
      issues.push(`Invalid Bid "${rawBid}"`)
    }

    if (issues.length > 0) {
      errors.push(`Excel Row ${excelRowNum}: ${issues.join(', ')}`)
    }

    parsedRows.push({
      id: `excel_${Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      image,
      role: normalizedRole,
      basePrice: rawBid && Number.isFinite(bidNum) && bidNum > 0 ? bidNum : ''
    })
  }

  if (parsedRows.length === 0) {
    return {
      valid: false,
      rows: [],
      errors: ['No player rows found in the spreadsheet.']
    }
  }

  return {
    valid: errors.length === 0,
    rows: parsedRows,
    errors
  }
}

/** Download a sample Excel template with the expected columns. */
export function downloadSamplePlayerTemplate() {
  const data = [
    ['Name', 'Role', 'Bid'],
    ['Virat Kohli', 'Batsman', 200],
    ['Jasprit Bumrah', 'Bowler', 200],
    ['Hardik Pandya', 'All-Rounder', 150],
    ['Rishabh Pant', 'Wicketkeeper', 150]
  ]
  const worksheet = XLSX.utils.aoa_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Players')
  XLSX.writeFile(workbook, 'players-template.xlsx')
}

