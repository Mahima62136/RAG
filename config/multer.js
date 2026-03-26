const multer = require("multer")
const path = require("path")
const fs = require("fs")

const uploadsDir = path.join(__dirname, "../uploads")
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname)
    const name = path.basename(file.originalname, ext)
    cb(null, name + "-" + uniqueSuffix + ext)
  }
})

const fileFilter = (req, file, cb) => {
  const allowedExtensions = [".docx", ".doc", ".pdf", ".txt"]
  const fileExt = path.extname(file.originalname).toLowerCase()
  
  if (allowedExtensions.includes(fileExt)) {
    cb(null, true)
  } else {
    cb(new Error(`Invalid file type: ${fileExt}. Allowed: docx, doc, pdf, txt`), false)
  }
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
})

module.exports = upload
