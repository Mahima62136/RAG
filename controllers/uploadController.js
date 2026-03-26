const { extractText } = require("../services/extractors")
const { splitText } = require("../services/chunkService")
const { splitTextSemantically } = require("../services/semanticChunkService")
const documentService = require("../services/documentService")
const readlineSync = require("readline-sync")

/**
 * Handles file upload, processes the file by extracting text, chunking it, and storing in database.
 */
const uploadFile = async (req, res) => {
  try {
    console.log("=== UPLOAD & CHUNK REQUEST ===")

    // Validate that a file was uploaded.
    if (!req.file) {
      console.log("ERROR: No file provided")
      return res.status(400).json({
        success: false,
        message: "No file provided for upload.",
      })
    }

    console.log(`[Controller] Starting processing for: ${req.file.originalname}`)

    // Extract text from the uploaded file.
    const extractedText = await extractText(req.file.path)
    
    if (!extractedText) {
      throw new Error("Text extraction yielded no content.")
    }

    console.log(`[Controller] Text extraction completed. Length: ${extractedText.length} characters.`)

    // Prompt user for chunking method in terminal.
    console.log("\n--- CHUNKING OPTIONS ---")
    console.log("1. Recursive Chunking (Rule-based)")
    console.log("2. Semantic Chunking (Embedding-based)")
    
    // readlineSync blocks the process waiting for user input.
    const choice = readlineSync.question("Choose chunking method (1 or 2): ")

    let chunks;
    let methodUsed;

    if (choice === "2") {
      console.log("[Controller] User chose Semantic Chunking (Hugging Face).")
      chunks = await splitTextSemantically(extractedText, {
        threshold: 0.8,
        modelName: "sentence-transformers/all-MiniLM-L6-v2"
      })
      methodUsed = "Semantic"
    } else {
      console.log("[Controller] User chose Recursive Chunking (default).")
      chunks = await splitText(extractedText, {
        chunkSize: 500,
        chunkOverlap: 100
      })
      methodUsed = "Recursive"
    }

    // Save document metadata to database.
    const docId = await documentService.saveDocument({
      fileName: req.file.originalname,
      filePath: req.file.path,
      extractedText: extractedText,
      textLength: extractedText.length
    })

    // Store text chunks in database.
    await documentService.saveChunks(docId, req.file.originalname, chunks)

    // Create a preview snippet of the extracted text.
    const textSnippet = extractedText.substring(0, 500) + (extractedText.length > 500 ? "..." : "")

    console.log(`[Controller] Done. Saved ${chunks.length} chunks (${methodUsed}) for ${req.file.originalname}`)

    // Return success response with processing details.
    res.json({
      success: true,
      message: `File processed using ${methodUsed} chunking.`,
      data: {
        documentId: docId,
        fileName: req.file.originalname,
        totalChunks: chunks.length,
        method: methodUsed,
        textSnippet
      }
    })

  } catch (error) {
    console.error("=== PROCESSING ERROR ===")
    console.error(`Error message: ${error.message}`)

    // Handle errors and return failure response.
    res.status(500).json({
      success: false,
      message: "File processing failed.",
      error: error.message,
    })
  }
}

module.exports = { uploadFile }