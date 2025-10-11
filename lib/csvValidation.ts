export interface CSVValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
  stats: {
    totalRows: number
    totalColumns: number
    emptyRows: number
    duplicateRows: number
    maxRowLength: number
    minRowLength: number
  }
}

export interface CSVValidationOptions {
  maxFileSize: number // in bytes
  maxRows: number
  minRows: number
  requiredColumns: string[]
  maxColumns: number
  allowEmptyRows: boolean
  checkDuplicates: boolean
}

const defaultOptions: CSVValidationOptions = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  maxRows: 10000,
  minRows: 1,
  requiredColumns: ['first name', 'last name', 'linkedin'],
  maxColumns: 50,
  allowEmptyRows: false,
  checkDuplicates: true
}

export function validateCSVFile(
  file: File,
  csvData: string[][],
  options: Partial<CSVValidationOptions> = {}
): CSVValidationResult {
  const opts = { ...defaultOptions, ...options }
  const errors: string[] = []
  const warnings: string[] = []

  // File size validation
  if (file.size > opts.maxFileSize) {
    errors.push(`File size (${formatFileSize(file.size)}) exceeds maximum allowed size (${formatFileSize(opts.maxFileSize)})`)
  }

  // Basic structure validation
  if (!csvData || csvData.length === 0) {
    errors.push('CSV file is empty or could not be parsed')
    return {
      isValid: false,
      errors,
      warnings,
      stats: {
        totalRows: 0,
        totalColumns: 0,
        emptyRows: 0,
        duplicateRows: 0,
        maxRowLength: 0,
        minRowLength: 0
      }
    }
  }

  const totalRows = csvData.length
  const headers = csvData[0] || []
  const totalColumns = headers.length
  const dataRows = csvData.slice(1)

  // Row count validation
  if (totalRows < opts.minRows) {
    errors.push(`File must contain at least ${opts.minRows} rows (including header)`)
  }

  if (totalRows > opts.maxRows) {
    errors.push(`File contains ${totalRows} rows, which exceeds the maximum allowed ${opts.maxRows} rows`)
  }

  // Column count validation
  if (totalColumns > opts.maxColumns) {
    errors.push(`File contains ${totalColumns} columns, which exceeds the maximum allowed ${opts.maxColumns} columns`)
  }

  // Required columns validation with flexible matching
  const missingColumns = opts.requiredColumns.filter(requiredCol => {
    const requiredColLower = requiredCol.toLowerCase()
    return !headers.some(header => {
      const headerLower = header.toLowerCase().trim()
      // Check for exact match or partial match for common variations
      return headerLower === requiredColLower ||
             (requiredColLower === 'first name' && (headerLower.includes('first') && headerLower.includes('name'))) ||
             (requiredColLower === 'last name' && (headerLower.includes('last') && headerLower.includes('name'))) ||
             (requiredColLower === 'linkedin' && (headerLower.includes('linkedin') || headerLower.includes('linked')))
    })
  })

  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`)
  }

  // Row length consistency validation
  const rowLengths = csvData.map(row => row.length)
  const maxRowLength = Math.max(...rowLengths)
  const minRowLength = Math.min(...rowLengths)

  if (maxRowLength !== minRowLength) {
    warnings.push('Inconsistent number of columns across rows')
  }

  // Empty rows validation
  const emptyRows = dataRows.filter(row => 
    row.every(cell => !cell || cell.trim() === '')
  ).length

  if (emptyRows > 0 && !opts.allowEmptyRows) {
    warnings.push(`Found ${emptyRows} empty rows`)
  }

  // Duplicate rows validation
  let duplicateRows = 0
  if (opts.checkDuplicates) {
    const rowHashes = new Set<string>()
    dataRows.forEach(row => {
      const hash = row.join('|').toLowerCase()
      if (rowHashes.has(hash)) {
        duplicateRows++
      } else {
        rowHashes.add(hash)
      }
    })

    if (duplicateRows > 0) {
      warnings.push(`Found ${duplicateRows} duplicate rows`)
    }
  }

  // Data quality checks
  const emailColumns = headers
    .map((header, index) => ({ header, index }))
    .filter(({ header }) => 
      header.toLowerCase().includes('email') || 
      header.toLowerCase().includes('e-mail')
    )

  if (emailColumns.length > 0) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    let invalidEmails = 0

    emailColumns.forEach(({ index }) => {
      dataRows.forEach(row => {
        const email = row[index]?.trim()
        if (email && !emailRegex.test(email)) {
          invalidEmails++
        }
      })
    })

    if (invalidEmails > 0) {
      warnings.push(`Found ${invalidEmails} invalid email addresses`)
    }
  }

  // Phone number validation
  const phoneColumns = headers
    .map((header, index) => ({ header, index }))
    .filter(({ header }) => 
      header.toLowerCase().includes('phone') || 
      header.toLowerCase().includes('mobile') ||
      header.toLowerCase().includes('tel')
    )

  if (phoneColumns.length > 0) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
    let invalidPhones = 0

    phoneColumns.forEach(({ index }) => {
      dataRows.forEach(row => {
        const phone = row[index]?.trim().replace(/[\s\-\(\)]/g, '')
        if (phone && !phoneRegex.test(phone)) {
          invalidPhones++
        }
      })
    })

    if (invalidPhones > 0) {
      warnings.push(`Found ${invalidPhones} invalid phone numbers`)
    }
  }

  // URL validation (including LinkedIn URLs)
  const urlColumns = headers
    .map((header, index) => ({ header, index }))
    .filter(({ header }) => 
      header.toLowerCase().includes('url') || 
      header.toLowerCase().includes('website') ||
      header.toLowerCase().includes('linkedin')
    )

  if (urlColumns.length > 0) {
    const urlRegex = /^https?:\/\/.+\..+/
    const linkedinRegex = /^https?:\/\/(www\.)?linkedin\.com\/in\/.+/
    let invalidUrls = 0

    urlColumns.forEach(({ index, header }) => {
      dataRows.forEach(row => {
        const url = row[index]?.trim()
        if (url) {
          const isLinkedIn = header.toLowerCase().includes('linkedin')
          const isValidUrl = isLinkedIn ? linkedinRegex.test(url) : urlRegex.test(url)
          
          if (!isValidUrl) {
            invalidUrls++
          }
        }
      })
    })

    if (invalidUrls > 0) {
      warnings.push(`Found ${invalidUrls} invalid URLs`)
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalRows,
      totalColumns,
      emptyRows,
      duplicateRows,
      maxRowLength,
      minRowLength
    }
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function parseCSV(text: string): string[][] {
  const lines = text.split('\n').filter(line => line.trim())
  return lines.map(line => {
    const result: string[] = []
    let current = ''
    let inQuotes = false
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // Handle escaped quotes
          current += '"'
          i++ // Skip next quote
        } else {
          // Toggle quote state
          inQuotes = !inQuotes
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    result.push(current.trim())
    return result
  })
}

export function generateCSV(data: string[][]): string {
  return data.map(row => 
    row.map(cell => {
      // Escape quotes and wrap in quotes if contains comma, quote, or newline
      const escaped = cell.replace(/"/g, '""')
      if (escaped.includes(',') || escaped.includes('"') || escaped.includes('\n')) {
        return `"${escaped}"`
      }
      return escaped
    }).join(',')
  ).join('\n')
}
