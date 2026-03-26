const express = require("express")
const router = express.Router()
const upload = require("../config/multer")
const uploadController = require("../controllers/uploadController")

/**
 * Routes for file upload operations.
 */
router.post("/upload", upload.single("file"), uploadController.uploadFile)

module.exports = router
