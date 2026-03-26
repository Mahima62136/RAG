const mammoth = require("mammoth")
const path = require("path")

/**
 * Extracts text content from DOCX files.
 */
async function extract(filePath) {
  try {
    const ext = path.extname(filePath).toLowerCase()
    
    // Check for unsupported legacy .doc format.
    if (ext === ".doc") {
      throw new Error("Legacy .doc format is not supported by mammoth. Please use .docx")
    }

    console.log(`[DOCX Extractor] Processing file: ${filePath}`)
    const result = await mammoth.extractRawText({ path: filePath })
    
    if (result.warnings && result.warnings.length > 0) {
      console.warn(`[DOCX Extractor] Warnings:`, result.warnings)
    }

    console.log(`[DOCX Extractor] Successfully extracted text.`)
    return result.value
  } catch (error) {
    console.error(`[DOCX Extractor] Error: ${error.message}`)
    throw new Error(`DOCX extraction failed: ${error.message}`)
  }
}

module.exports = { extract }

