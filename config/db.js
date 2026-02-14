const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUrl = process.env.MONGO_URL;
    if (!mongoUrl) {
      throw new Error(
        "Missing MONGO_URL in environment. Check that .env exists and is loaded.",
      );
    }

    await mongoose.connect(mongoUrl, {
      serverSelectionTimeoutMS: 10_000,
    });
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed");
    console.error(error?.message || error);
    process.exit(1);
  }
};

module.exports = connectDB;