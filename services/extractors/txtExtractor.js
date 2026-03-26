const fs = require("fs").promises

/**
 * Reads text content from plain text files.
 */
async function extract(filePath) {
  try {
    console.log(`[TXT Extractor] Reading file: ${filePath}`)
    const text = await fs.readFile(filePath, "utf8")
    console.log(`[TXT Extractor] Successfully read text file.`)
    return text
  } catch (error) {
    console.error(`[TXT Extractor] Error: ${error.message}`)
    throw new Error(`TXT extraction failed: ${error.message}`)
  }
}

module.exports = { extract }

