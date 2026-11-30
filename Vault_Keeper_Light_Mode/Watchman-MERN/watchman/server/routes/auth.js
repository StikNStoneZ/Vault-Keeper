import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Auth from "../models/Auth.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

function issueToken() {
  return jwt.sign(
    { vault: true },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
}

router.get("/status", async (_req, res) => {
  try {
    const auth = await Auth.findOne();
    res.json({ setup: Boolean(auth) });
  } catch {
    res.status(500).json({
      message: "Unable to check vault status.",
    });
  }
});

router.post("/setup", async (req, res) => {
  try {
    const { username, masterPassword, confirmPassword } = req.body;

    if (!username?.trim()) {
      return res.status(400).json({
        message: "Choose a username for your vault.",
      });
    }

    if (username.trim().length > 40) {
      return res.status(400).json({
        message: "Username must be 40 characters or fewer.",
      });
    }

    if (!masterPassword || masterPassword.length < 8) {
      return res.status(400).json({
        message: "Master password must be at least 8 characters.",
      });
    }

    if (masterPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Master passwords do not match.",
      });
    }

    const existing = await Auth.findOne();

    if (existing) {
      return res.status(409).json({
        message: "Vault is already configured.",
      });
    }

    const passwordHash = await bcrypt.hash(
      masterPassword,
      12
    );

    const auth = await Auth.create({
      username: username.trim(),
      passwordHash,
    });

    res.status(201).json({
      message: "Vault created successfully.",
      token: issueToken(),
      username: auth.username,
    });
  } catch {
    res.status(500).json({
      message: "Could not create vault.",
    });
  }
});

router.post("/unlock", async (req, res) => {
  try {
    const { masterPassword } = req.body;
    const auth = await Auth.findOne();

    if (!auth) {
      return res.status(404).json({
        message: "No vault exists yet. Create one first.",
      });
    }

    const valid = await bcrypt.compare(
      masterPassword || "",
      auth.passwordHash
    );

    if (!valid) {
      return res.status(401).json({
        message: "Incorrect master password.",
      });
    }

    res.json({
      message: "Vault unlocked.",
      token: issueToken(),
      username: auth.username || "",
    });
  } catch {
    res.status(500).json({
      message: "Could not unlock vault.",
    });
  }
});

// Get the existing vault's username.
router.get("/profile", authMiddleware, async (_req, res) => {
  try {
    const auth = await Auth.findOne();

    if (!auth) {
      return res.status(404).json({
        message: "Vault not found.",
      });
    }

    res.json({ username: auth.username || "" });
  } catch {
    res.status(500).json({
      message: "Could not load profile.",
    });
  }
});

// Set or update the username on an existing vault.
router.patch("/profile", authMiddleware, async (req, res) => {
  try {
    const username =
      typeof req.body.username === "string"
        ? req.body.username.trim()
        : "";

    if (!username) {
      return res.status(400).json({
        message: "Username cannot be empty.",
      });
    }

    if (username.length > 40) {
      return res.status(400).json({
        message: "Username must be 40 characters or fewer.",
      });
    }

    const auth = await Auth.findOne();

    if (!auth) {
      return res.status(404).json({
        message: "Vault not found.",
      });
    }

    auth.username = username;
    await auth.save();

    res.json({
      message: "Username saved.",
      username: auth.username,
    });
  } catch {
    res.status(500).json({
      message: "Could not save username.",
    });
  }
});

export default router;