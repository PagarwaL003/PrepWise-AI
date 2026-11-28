const mongoose = require("mongoose");
require("dotenv").config({ quiet: true });

// Cache the connection across serverless invocations (Vercel reuses warm instances).
let cached = global._mongooseConn;
if (!cached) {
  cached = global._mongooseConn = { conn: null, promise: null };
}

exports.connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL environment variable is not set");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 10000 })
      .then((m) => {
        console.log("✅ Database connected successfully");
        return m;
      })
      .catch((error) => {
        // Reset so the next request retries instead of reusing a failed promise.
        cached.promise = null;
        console.error("❌ Database connection failed:", error.message);
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};
