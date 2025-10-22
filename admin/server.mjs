// Minimal local markdown editor backend
import express from "express";
import fs from "fs-extra";
import matter from "gray-matter";
import path from "path";
import { exec } from "child_process";
import 'dotenv/config';

const app = express();
const PORT = 4000;
const CONTENT_DIR = path.resolve("../src/blog");

const ARCHIVE_DIR = path.resolve("../archives");

console.log("OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "✅ loaded" : "❌ missing");

app.use(express.json());
app.use(express.static("public", {"index":"index.html"}));

import aiRoutes from './routes/ai.js';
app.use('/api/ai', aiRoutes);

// Returns a string containing basic front matter + empty content
function defaultFrontMatter(title = "Untitled") {
  // Basic front matter object
  const fm = {
    title,
    date: new Date().toISOString(),
    tags: ["blog"],
    draft: true,
    description: ""
  };

  // Convert to YAML front matter + placeholder content
  // gray-matter expects the file content as a string
  const matter = `---\n${Object.entries(fm)
    .map(([k, v]) =>
      Array.isArray(v)
        ? `${k}:\n${v.map((item) => `  - ${item}`).join("\n")}`
        : `${k}: ${v}`
    )
    .join("\n")}\n---\n\n# ${title}\n\nStart writing here...`;

  return matter;
}








// Run your upload script
app.post("/api/deploy", (req, res) => {
  exec("./upload.sh", { cwd: '/Users/schappet/git/schappet-tailwind' }, (error, stdout, stderr) => {
    if (error) {
      console.error("Deploy failed:", stderr);
      return res.json({ ok: false, error: stderr });
    }
    console.log("Deploy output:", stdout);
    res.json({ ok: true, output: stdout });
  });
});

// Trigger your notifications system (placeholder)
app.post("/api/notify", async (req, res) => {
  try {
    // You can later integrate Twilio, Telegram, etc.
    console.log("Notifications sent!");
    res.json({ ok: true });
  } catch (e) {
    console.error("Notify failed:", e);
    res.json({ ok: false, error: e.message });
  }
});

app.get("/api/files", async (req, res) => {
  try {
    const allFiles = await fs.promises.readdir(CONTENT_DIR);

    // Filter out unwanted files
    const files = allFiles.filter(
      (f) => f !== "blog.11tydata.cjs" && !f.startsWith(".")
    );

    res.json(files);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});




// Read a file's contents + front matter
app.get("/api/file/:slug", async (req, res) => {
  const filePath = path.join(CONTENT_DIR, req.params.slug, "index.md");
  const raw = await fs.readFile(filePath, "utf8");
  const parsed = matter(raw);
  console.log("Parsed front matter:", parsed);
  res.json(parsed);
});

app.post('/api/new', async (req, res) => {
  const { title } = req.body;
  const filePath = path.join(CONTENT_DIR, title, 'index.md');
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, defaultFrontMatter(title));
  res.json({ ok: true, slug: title });
});

// Save updated markdown + front matter
app.post("/api/file/:slug", async (req, res) => {
  const { content, data } = req.body;
  const filePath = path.join(CONTENT_DIR, req.params.slug, "index.md");
  const newFile = matter.stringify(content, data);
  await fs.writeFile(filePath, newFile);
  res.json({ success: true });
});


app.post("/api/archive/:slug", async (req, res) => {
  const { slug } = req.params;
  const sourceDir = path.join(CONTENT_DIR, slug);
  const destDir = path.join(ARCHIVE_DIR, slug);

  try {
    // Ensure the archive folder exists
    await fs.promises.mkdir(ARCHIVE_DIR, { recursive: true });

    // Move the directory
    await fs.promises.rename(sourceDir, destDir);

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`🪶 Admin editor running at http://localhost:${PORT}`)
);
