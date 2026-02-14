const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");
const { verifyDocument } = require("../controllers/verifyController");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Protect verify route with authentication
router.post("/", authMiddleware, upload.single("file"), verifyDocument);

module.exports = router;