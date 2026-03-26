const pool = require("../config/db")

/**
 * Hi! This file is the bridge to our MySQL database.
 * It handles saving the full document metadata and the smaller text chunks.
 */

/**
 * Saves the main document information once extraction is done.
 */
async function saveDocument(docData) {
  const { fileName, filePath, extractedText, textLength } = docData

  try {
    console.log(`[Document Service] Time to record some metadata for "${fileName}"...`)
    
    const query = `
      INSERT INTO documents (file_name, file_path, extracted_text, text_length)
      VALUES (?, ?, ?, ?)
    `
    // Standard insert using the connection pool
    const [result] = await pool.query(query, [
      fileName,
      filePath,
      extractedText,
      textLength
    ])

    console.log(`[Document Service] Great! Information for ID: ${result.insertId} is now in the database.`)
    return result.insertId
  } catch (error) {
    console.error(`[Document Service] Uh-oh, we couldn't save the document info: ${error.message}`)
    throw new Error(`Database save failed: ${error.message}`)
  }
}

/**
 * Stores all those text chunks we generated. 
 * We use the 'bulk insert' strategy here because it's much faster than doing it one by one!
 */
async function saveChunks(documentId, fileName, chunks) {
  try {
    console.log(`[Document Service] Storing chunks in bulk for document ${documentId}...`)

    const query = `
      INSERT INTO chunks (document_id, file_name, chunk_content, chunk_index)
      VALUES ?
    `
    // Mapping chunks so MySQL can take them all in one go.
    // Format: [[docID, filename, text, index], [docID, filename, text, index]...]
    const values = chunks.map((content, index) => [
      documentId,
      fileName,
      content,
      index
    ])

    await pool.query(query, [values])

    console.log(`[Document Service] All ${chunks.length} chunks are safely stored!`)
  } catch (error) {
    console.error(`[Document Service] Failed to save chunks: ${error.message}`)
    throw new Error(`Chunks storage failed: ${error.message}`)
  }
}

module.exports = { saveDocument, saveChunks }
