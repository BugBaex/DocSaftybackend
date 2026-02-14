const crypto = require("crypto");
const { contract } = require("../config/blockchain");
const Document = require("../models/Document");

exports.uploadDocument = async (req, res) => {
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

    // Contract expects string, not bytes32
    const hashString = "0x" + hash;

    // Check if contract is initialized
    if (!contract) {
      return res.json({
        success: true,
        hash: hashString,
        message: "Document hash generated (blockchain not configured)",
        blockchainEnabled: false
      });
    }

    // First check if document already exists
    try {
      const exists = await contract.verifyDocument(hashString);
      if (exists) {
        return res.json({
          success: true,
          hash: hashString,
          message: "Document already exists on blockchain",
          blockchainEnabled: true,
          alreadyExists: true
        });
      }
    } catch (checkError) {
      console.log("Check error (continuing with upload):", checkError.message);
    }

    // Store document in database
    const userId = req.user ? req.user.userId : null;
    
    try {
      await Document.create({
        hash: hashString,
        filename: req.file.originalname,
        fileSize: req.file.size,
        owner: userId
      });
    } catch (dbError) {
      if (dbError.code !== 11000) { // Ignore duplicate key errors
        console.log("Database error:", dbError.message);
      }
    }

    // Store on blockchain
    try {
      const tx = await contract.addDocument(hashString);
      await tx.wait();

      res.json({
        success: true,
        hash: hashString,
        message: "Document stored on blockchain",
        blockchainEnabled: true,
        transactionHash: tx.hash,
        alreadyExists: false
      });
    } catch (txError) {
      // Check if it's a "document already exists" error
      if (txError.message.includes("Document already exists")) {
        return res.json({
          success: true,
          hash: hashString,
          message: "Document already exists on blockchain",
          blockchainEnabled: true,
          alreadyExists: true
        });
      }
      throw txError;
    }
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ 
      success: false,
      error: "Upload failed: " + error.message 
    });
  }
};