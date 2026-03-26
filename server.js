const express = require("express")
const path = require("path")
const fs = require("fs")
const { syncSchema } = require("./services/schemaSync")


const app = express()
const PORT =  5000

// Create uploads directory if it doesn't exist.
const uploadsDir = path.join(__dirname, "uploads")
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure middleware for JSON and URL-encoded data.
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Mount upload routes.
const uploadRoutes = require("./routes/uploadRoutes")
app.use("/api", uploadRoutes)

// Root endpoint providing API information.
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

// Endpoint to list uploaded files.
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

// Endpoint to download files with security checks.
app.get("/api/download/:filename", (req, res) => {
  try {
    const filename = req.params.filename
    const filePath = path.join(uploadsDir, filename)

    if (!filePath.startsWith(uploadsDir)) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      })
    }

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

// Handle unknown routes.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found"
  })
})

// Global error handler.
app.use((err, req, res, next) => {
  console.error(`Error: ${err.message}`)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Server error"
  })
})

// Handle uncaught exceptions and rejections.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason)
})

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error)
})

// Initialize database schema before starting server.
syncSchema().then(() => {
  app.listen(PORT, () => {
    console.log(`✓ Server running on port ${PORT}`)
  })
})

