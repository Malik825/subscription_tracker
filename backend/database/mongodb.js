import dns from "node:dns";
import mongoose from "mongoose";
import { DB_URI, NODE_ENV } from "../config/env.js";

if (!DB_URI) {
  throw new Error(
    "Please set the DB_URI environment variable inside .env.<development|production>.local"
  );
}

const connectDB = async () => {
  try {
    // Windows / local ISP routers frequently time out on SRV/TXT lookups for mongodb+srv://
    if (DB_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(DB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✓ MongoDB connected successfully in ${NODE_ENV} mode`);
  } catch (err) {
    console.error("✗ Error connecting to MongoDB:", err.message);
    console.error(
      "  Hint: Check that your DB_URI is valid and your current IP is whitelisted in MongoDB Atlas Network Access."
    );
    process.exit(1);
  }
};

export default connectDB;
