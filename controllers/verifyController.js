const crypto = require("crypto");
const { contract } = require("../config/blockchain");
const Document = require("../models/Document");

exports.verifyDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: "No file uploaded" 
      });
    }

    const fileBuffer = req.file.buffer;

    // Generate SHA-256 hash
    const hash = crypto
      .createHash("sha256")
      .update(fileBuffer)
      .digest("hex");

    const hashString = "0x" + hash;

    // Check if document exists in MongoDB
    const document = await Document.findOne({ hash: hashString });

    if (!document) {
      return res.status(404).json({
        success: false,
        verified: false,
        hash: hashString,
        error: "Document not found in database. Please upload the document first."
      });
    }

    // Check if the current user is the owner of the document
    if (document.owner.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        verified: false,
        hash: hashString,
        error: "Access denied. You can only verify documents that you uploaded."
      });
    }

    // Check if contract is initialized
    if (!contract) {
      return res.json({
        verified: false,
        hash: hashString,
        message: "Blockchain not configured",
        blockchainEnabled: false
      });
    }

    // Verify on blockchain
    const exists = await contract.verifyDocument(hashString);

    res.json({
      success: true,
      verified: exists,
      hash: hashString,
      filename: document.filename,
      blockchainEnabled: true,
      message: exists ? "Document verified on blockchain" : "Document not found on blockchain"
    });
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({ 
      success: false,
      error: "Verification failed: " + error.message 
    });
  }
};