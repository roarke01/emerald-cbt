import express from "express";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.get("/", async (req, res) => {
  try {
    const folderPath = path.join(__dirname, "../data/questions");
    const files = await fs.readdir(folderPath);
    const subjects = files.map((file) => file.replace(".json", ""));
    res.json(subjects);
  } catch (error) {
    console.error("Error loading subjects:", error);
    res.status(500).json({ message: "Error loading subjects" });
  }
});

export default router;
