const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

// Data directory inside container
const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "notes.json");

// ensure data directory & file exist
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "[]", "utf8");

// helper: read & write
function readNotes() {
  try {
    const raw = fs.readFileSync(dataFile, "utf8");
    return JSON.parse(raw || "[]");
  } catch (e) {
    return [];
  }
}
function writeNotes(notes) {
  fs.writeFileSync(dataFile, JSON.stringify(notes, null, 2), "utf8");
}

// GET /notes -> return all notes
app.get("/notes", (req, res) => {
  res.json(readNotes());
});

// POST /notes -> add a note { "text": "..." }
app.post("/notes", (req, res) => {
  const { text } = req.body;
  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "text is required" });
  }
  const notes = readNotes();
  const note = { id: Date.now(), text };
  notes.push(note);
  writeNotes(notes);
  res.status(201).json(note);
});

// DELETE /notes/:id (optional)
app.delete("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  const notes = readNotes().filter(n => n.id !== id);
  writeNotes(notes);
  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Note app listening on ${PORT}`));
