import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import passwordRoutes from "./routes/passwords.js";

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({
  origin: process.env.FRONTEND_URL
}));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Watchman API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/passwords", passwordRoutes);

async function start() {
  try {
  if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing.");
}
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing.");
    }

   await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected.");

    await import("./models/Password.js").then(({ default: Password }) =>
      Password.init()
    );

    app.listen(PORT, () => {
      console.log(`Watchman API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();
