const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Load ABI from smart_contract artifacts
const abiPath = path.join(__dirname, "../../smart_contract/artifacts/contracts/DocumentAuth.sol/DocumentAuth.json");
const artifact = JSON.parse(fs.readFileSync(abiPath, "utf8"));
const contractABI = artifact.abi;

// Get config from smart_contract
const config = require("../../smart_contract/config");

// RPC + Wallet
const provider = new ethers.JsonRpcProvider(config.SEPOLIA_RPC_URL);
const wallet = new ethers.Wallet(config.PRIVATE_KEY, provider);

// Contract address from environment variable
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

let contract = null;

// Only initialize contract if address is provided
if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "YOUR_CONTRACT_ADDRESS") {
  contract = new ethers.Contract(CONTRACT_ADDRESS, contractABI, wallet);
  console.log("✅ Blockchain contract initialized at:", CONTRACT_ADDRESS);
} else {
  console.log("⚠️  Contract address not set. Please deploy the contract and set CONTRACT_ADDRESS in .env");
}

module.exports = { contract, provider, wallet, contractABI };