const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters")

/**
 * Splits large text into smaller chunks for processing.
 * Uses LangChain's RecursiveCharacterTextSplitter to maintain context at boundaries.
 */
async function splitText(text, options = {}) {
  try {
    // Default chunk size is 500 characters with 100-character overlap to preserve context.
    const chunkSize = options.chunkSize || 500
    const chunkOverlap = options.chunkOverlap || 100

    console.log(`[Chunk Service] Let's break this down. Target size: ${chunkSize}, Overlap: ${chunkOverlap}...`)

    // Splitter prioritizes delimiters: paragraphs, newlines, spaces, then characters.
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: chunkSize,
      chunkOverlap: chunkOverlap,
    })

    const chunks = await splitter.splitText(text)

    console.log(`[Chunk Service] Process complete! We now have ${chunks.length} chunks.`)
    return chunks
  } catch (error) {
    console.error(`[Chunk Service] Oops, something went wrong while chunking: ${error.message}`)
    throw new Error(`Text chunking failed: ${error.message}`)
  }
}

module.exports = { splitText }
