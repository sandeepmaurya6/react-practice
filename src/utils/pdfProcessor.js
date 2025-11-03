import * as pdfjsLib from 'pdfjs-dist'
import Papa from 'papaparse'
import { saveAs } from 'file-saver'

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

/**
 * Extract text content from a PDF file
 */
async function extractTextFromPdf(file) {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise

    let fullText = ''

    // Extract text from all pages
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items.map(item => item.str).join(' ')
      fullText += pageText + '\n'
    }

    return fullText.trim()
  } catch (error) {
    console.error('Error extracting text from PDF:', error)
    throw new Error(`Failed to extract text from ${file.name}`)
  }
}

/**
 * Parse extracted text into structured data
 * This is a simple example that extracts key-value pairs
 * You can customize this function based on your PDF structure
 */
function parseExtractedText(text, filename) {
  // Split text into lines
  const lines = text.split('\n').filter(line => line.trim())

  // Simple parsing: look for common patterns
  // This is a basic implementation - customize based on your PDF format
  const data = {
    filename: filename,
    extractedText: text.substring(0, 200), // First 200 chars as sample
    lineCount: lines.length,
    extractedDate: new Date().toISOString().split('T')[0]
  }

  // Try to extract common fields (customize this based on your PDFs)
  lines.forEach(line => {
    // Example patterns - adjust based on your PDF structure
    if (line.toLowerCase().includes('name:')) {
      data.name = line.split(':')[1]?.trim() || ''
    }
    if (line.toLowerCase().includes('email:')) {
      data.email = line.split(':')[1]?.trim() || ''
    }
    if (line.toLowerCase().includes('date:')) {
      data.date = line.split(':')[1]?.trim() || ''
    }
    if (line.toLowerCase().includes('amount:') || line.toLowerCase().includes('total:')) {
      const match = line.match(/[\d,]+\.?\d*/);
      if (match) {
        data.amount = match[0]
      }
    }
  })

  return data
}

/**
 * Read and parse CSV file
 */
async function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results)
      },
      error: (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`))
      }
    })
  })
}

/**
 * Main processing function
 */
export async function processFiles(targetCsvFile, pdfFiles) {
  try {
    // Step 1: Parse the target CSV
    const csvData = await parseCsvFile(targetCsvFile)
    const existingRows = csvData.data
    const headers = csvData.meta.fields

    console.log('Existing CSV headers:', headers)
    console.log('Existing rows:', existingRows.length)

    // Step 2: Extract data from all PDF files
    const extractedData = []

    for (const pdfFile of pdfFiles) {
      console.log(`Processing ${pdfFile.name}...`)
      const text = await extractTextFromPdf(pdfFile)
      const parsedData = parseExtractedText(text, pdfFile.name)
      extractedData.push(parsedData)
    }

    console.log('Extracted data from PDFs:', extractedData)

    // Step 3: Merge extracted data with existing CSV structure
    // Map extracted data to CSV columns
    const newRows = extractedData.map(data => {
      const row = {}

      // Fill in the columns based on existing headers
      // If header exists in extracted data, use it; otherwise leave empty
      headers.forEach(header => {
        const headerLower = header.toLowerCase()

        // Try to match extracted fields to CSV headers
        if (data.hasOwnProperty(headerLower)) {
          row[header] = data[headerLower]
        } else if (data.hasOwnProperty(header)) {
          row[header] = data[header]
        } else {
          row[header] = '' // Empty for unmatched fields
        }
      })

      // Add any extra fields from extracted data that don't match existing headers
      Object.keys(data).forEach(key => {
        if (!headers.includes(key)) {
          row[key] = data[key]
        }
      })

      return row
    })

    // Step 4: Combine existing rows with new rows
    const combinedData = [...existingRows, ...newRows]

    console.log('Combined data rows:', combinedData.length)

    // Step 5: Convert back to CSV
    const csv = Papa.unparse(combinedData)

    // Step 6: Trigger download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0]
    saveAs(blob, `processed_data_${timestamp}.csv`)

    console.log('Download triggered successfully')

  } catch (error) {
    console.error('Error processing files:', error)
    throw error
  }
}
