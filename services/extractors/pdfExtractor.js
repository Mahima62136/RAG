const fs = require("fs").promises;
const { PDFParse } = require("pdf-parse");

/**
 * Extracts text content from PDF files.
 */
async function extract(filePath) {
  try {
    console.log(`[PDF Extractor] Processing file: ${filePath}`);
    const dataBuffer = await fs.readFile(filePath);
    const parser = new PDFParse({ data: dataBuffer });
    console.log(`[PDF Extractor] Extracting text...`);
    const result = await parser.getText();
    console.log(`[PDF Extractor] Successfully extracted ${result.text.length} characters.`);
    return result.text;
  } catch (error) {
    console.error(`[PDF Extractor] Error during extraction: ${error.message}`);
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
}

// Export function with alternative name for compatibility.
module.exports = { 
  extract,
  extractPdf: extract 
};
