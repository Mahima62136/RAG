const path = require("path")
const pdfExtractor = require("./pdfExtractor")
const docxExtractor = require("./docxExtractor")
const txtExtractor = require("./txtExtractor")

async function extractText(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  
  try {
    console.log(`Starting extraction for: ${filePath} (extension: ${ext})`)
    
    let text = ""
    switch (ext) {
      case ".pdf":
        text = await pdfExtractor.extract(filePath)
        break
      case ".docx":
      case ".doc":
        text = await docxExtractor.extract(filePath)
        break
      case ".txt":
        text = await txtExtractor.extract(filePath)
        break
      default:
        throw new Error(`Unsupported file extension: ${ext}`)
    }
    
    console.log(`Successfully extracted ${text.length} characters from ${filePath}`)
    return text
  } catch (error) {
    console.error(`Extraction failed for ${filePath}: ${error.message}`)
    throw new Error(`Text extraction failed: ${error.message}`)
  }
}

module.exports = { extractText }
