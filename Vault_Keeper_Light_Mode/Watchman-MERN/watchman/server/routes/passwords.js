import express from "express";
import Password from "../models/Password.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { encryptText, decryptText } from "../utils/crypto.js";

const router = express.Router();

router.use(authMiddleware);

function publicRecord(record) {
  return {
    id: record._id,
    source: record.source,
    username: record.username,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

router.get("/", async (_req, res) => {
  try {
    const records = await Password.find().sort({ source: 1 });
    res.json(records.map(publicRecord));
  } catch {
    res.status(500).json({ message: "Could not load credentials." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { source, username, password } = req.body;

    if (!source?.trim() || !username?.trim() || !password) {
      return res.status(400).json({
        message: "Source, username and password are required.",
      });
    }

    const encrypted = encryptText(password);

    const record = await Password.create({
      source: source.trim(),
      username: username.trim(),
      ...encrypted,
    });

    res.status(201).json(publicRecord(record));
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: "A credential for this source already exists.",
      });
    }
    res.status(500).json({ message: "Could not save credential." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { source, username, password } = req.body;
    const existing = await Password.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({ message: "Credential not found." });
    }

    existing.source = source?.trim() || existing.source;
    existing.username = username?.trim() || existing.username;

    if (password) {
      Object.assign(existing, encryptText(password));
    }

    await existing.save();
    res.json(publicRecord(existing));
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: "Another credential already uses this source.",
      });
    }
    res.status(500).json({ message: "Could not update credential." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Password.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Credential not found." });
    }

    res.json({ message: "Credential deleted." });
  } catch {
    res.status(500).json({ message: "Could not delete credential." });
  }
});

router.get("/:id/reveal", async (req, res) => {
  try {
    const record = await Password.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: "Credential not found." });
    }

    const password = decryptText(
      record.encryptedPassword,
      record.iv,
      record.authTag
    );

    res.json({ password });
  } catch {
    res.status(500).json({ message: "Could not decrypt credential." });
  }
});

router.post("/seed", async (_req, res) => {
  try {
    const demo = [
      ["GitHub", "swastik.demo", "Watchman#GitHub27"],
      ["Gmail", "swastik.demo@gmail.com", "Watchman#Mail27"],
      ["LinkedIn", "swastik.demo", "Watchman#Link27"],
      ["Spotify", "swastik.demo", "Watchman#Tune27"],
      ["College Portal", "swastik.demo", "Watchman#Campus27"],
    ];

    for (const [source, username, password] of demo) {
      const encrypted = encryptText(password);
      await Password.updateOne(
        { source },
        {
          $set: {
            username,
            ...encrypted,
          },
        },
        { upsert: true }
      );
    }

    const records = await Password.find().sort({ source: 1 });
    res.json(records.map(publicRecord));
  } catch {
    res.status(500).json({ message: "Could not seed demo credentials." });
  }
});

export default router;
