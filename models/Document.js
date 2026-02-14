const mongoose = require("mongoose");



const DocumentSchema = new mongoose.Schema({
  hash: { 
    type: String, 
    required: true, 
    unique: true,
    index: true 
  },
  aiStatus: { 
    type: String, 
    default: "pending",
    enum: ["pending", "verified", "rejected", "processing"]
  },
  blockchainTx: { 
    type: String, 
    default: "" 
  },
  filename: {
    type: String,
    default: ""
  },
  fileSize: {
    type: Number,
    default: 0
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
});

module.exports = mongoose.model("Document", DocumentSchema);