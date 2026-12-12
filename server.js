const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PHOTOS_DIR = path.join(ROOT, "photos");
const DATA_DIR = path.join(ROOT, "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

app.use(express.json({ limit: "20kb" }));
app.use("/data", (req, res) => res.sendStatus(404));
app.use(express.static(ROOT, { extensions: ["html"] }));

const allowed = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
const knownCaptions = {
  "01-calisthenics-planche.jpeg": "Calisthenics · Body control",
  "02-training-floor.jpeg": "Inside AISW · Training space",
  "03-strength-equipment.jpeg": "Strength training · Equipment",
  "04-gym-wide.jpeg": "The AISW training floor",
  "05-community-session.webp": "Training together · Community",
  "06-weighted-strength.jpeg": "Weighted strength training",
  "07-group-class.jpeg": "Group fitness · Coach-led sessions",
  "08-outdoor-training.jpeg": "Outdoor movement practice",
  "09-aisw-team.jpeg": "The AISW community",
  "10-evening-atmosphere.jpeg": "AISW · Evening atmosphere",
  "11-outdoor-session.jpeg": "Outdoor group training"
};

app.get("/api/gallery", (req, res) => {
  fs.readdir(PHOTOS_DIR, { withFileTypes: true }, (err, entries) => {
    if (err) return res.status(500).json({ images: [], error: "Could not read photos folder." });
    const images = entries
      .filter(entry => entry.isFile() && allowed.has(path.extname(entry.name).toLowerCase()))
      .map(entry => {
        const filename = entry.name;
        const caption = knownCaptions[filename] ||
          path.parse(filename).name.replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase()) ||
          "AISW Kandivali";
        return { url: "/photos/" + encodeURIComponent(filename), caption };
      })
      .sort((a, b) => a.url.localeCompare(b.url, undefined, { numeric: true }));
    res.set("Cache-Control", "no-store");
    res.json({ images });
  });
});

app.post("/api/leads", (req, res) => {
  const { name, phone, goal, preferredTime, source } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 ||
      typeof phone !== "string" || !/^[6-9]\d{9}$/.test(phone) ||
      typeof goal !== "string" || typeof preferredTime !== "string") {
    return res.status(400).json({ error: "Please provide valid enquiry details." });
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  let leads = [];
  try {
    leads = JSON.parse(fs.readFileSync(LEADS_FILE, "utf8"));
    if (!Array.isArray(leads)) throw new Error("Saved enquiries must be an array.");
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Could not read saved enquiries.", error);
      return res.status(500).json({ error: "Could not save your enquiry. Please contact AISW directly." });
    }
  }
  leads.push({
    name: name.trim().slice(0, 70),
    phone,
    goal: goal.slice(0, 100),
    preferredTime: preferredTime.slice(0, 100),
    source: typeof source === "string" ? source.slice(0, 100) : "website",
    createdAt: new Date().toISOString()
  });
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
  } catch (error) {
    console.error("Could not write saved enquiries.", error);
    return res.status(500).json({ error: "Could not save your enquiry. Please contact AISW directly." });
  }
  res.status(201).json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`AISW website running at http://localhost:${PORT}`);
});
