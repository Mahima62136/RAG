const express = require("express")
const multer = require("multer")
const path = require("path")
const fs = require("fs")
const { extractText } = require("./extractor")

const app = express()
const PORT = 8008

// Create uploads directory if it doesn't exist.
const uploadsDir = path.join(__dirname, "uploads")
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure file storage settings.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    // Create unique filename to avoid conflicts.
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname)
    const name = path.basename(file.originalname, ext)
    cb(null, name + "-" + uniqueSuffix + ext)
  }
})

// Filter to allow only supported file types.
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    "application/msword", // .doc
    "application/pdf", // .pdf
    "text/plain" // .txt
  ]

  const allowedExtensions = [".docx", ".doc", ".pdf", ".txt"]

  const fileExt = path.extname(file.originalname).toLowerCase()
  const isExtAllowed = allowedExtensions.includes(fileExt)
  const isMimeAllowed = allowedMimes.includes(file.mimetype)

  if (isExtAllowed && isMimeAllowed) {
    cb(null, true)
  } else {
    cb(
      new Error(
        `Invalid file type: ${fileExt}. Allowed types: docx, doc, pdf, txt`
      ),
      false
    )
  }
}

// Configure multer with size limit and filters
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB limit
  }
})

// Middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Upload API is running",
    endpoints: {
      upload: "POST /api/upload",
      list: "GET /api/files",
      download: "GET /api/download/:filename"
    }
  })
})

// Upload endpoint
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file provided. Please upload a file."
      })
    }

    // Extract text from the uploaded file
    const extractedText = await extractText(req.file.path)

    // Console.log the extracted text as requested
    console.log("--------------------------------------------------")
    console.log(`Extracted text from: ${req.file.originalname}`)
    console.log(extractedText)
    console.log("--------------------------------------------------")

    res.json({
      success: true,
      message: "File uploaded and text extracted successfully",
      file: {
        originalName: req.file.originalname,
        savedName: req.file.filename,
        size: req.file.size,
        mimeType: req.file.mimetype,
        uploadedAt: new Date().toISOString()
      },
      textSnippet: extractedText.substring(0, 500) + (extractedText.length > 500 ? "..." : "")
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: error.message
    })
  }
})

// List all uploaded files
app.get("/api/files", (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir).map((file) => {
      const filePath = path.join(uploadsDir, file)
      const stats = fs.statSync(filePath)
      return {
        filename: file,
        size: stats.size,
        uploadedAt: stats.birthtime
      }
    })

    res.json({
      success: true,
      count: files.length,
      files: files
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to list files",
      error: error.message
    })
  }
})

// Download file endpoint
app.get("/api/download/:filename", (req, res) => {
  try {
    const filename = req.params.filename
    const filePath = path.join(uploadsDir, filename)

    // Security check: prevent path traversal attacks
    if (!filePath.startsWith(uploadsDir)) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      })
    }

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found"
      })
    }

    res.download(filePath)
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Download failed",
      error: error.message
    })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "FILE_TOO_LARGE") {
      return res.status(413).json({
        success: false,
        message: "File is too large. Maximum size is 50 MB"
      })
    }
    return res.status(400).json({
      success: false,
      message: err.message
    })
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    })
  }

  next()
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

