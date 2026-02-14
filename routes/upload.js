const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const { uploadDocument } = require("../controllers/uploadController");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Protect upload route with authentication
router.post("/", authMiddleware, upload.single("file"), uploadDocument);

module.exports = router;