import fs from "fs";
import path from "path";
import matter from "gray-matter";
import fetch from "node-fetch";

const BLOG_DIR = "./blog"; // adjust if your blog folder is elsewhere
const STATE_FILE = "./last_notification.json";
const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!TELEGRAM_TOKEN || !TELEGRAM_CHAT_ID) {
  console.error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in environment.");
  process.exit(1);
}

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return { last_sent: "1970-01-01T00:00:00Z" };
  return JSON.parse(fs.readFileSync(STATE_FILE, "utf-8"));
}

function saveState(date) {
  fs.writeFileSync(STATE_FILE, JSON.stringify({ last_sent: date.toISOString() }, null, 2));
}

function loadPosts() {
  const files = fs.readdirSync(BLOG_DIR);
  return files
    .filter(f => f.endsWith(".md"))
    .map(f => {
      const filePath = path.join(BLOG_DIR, f);
      const { data } = matter(fs.readFileSync(filePath, "utf-8"));
      return {
        title: data.title,
        description: data.description || "",
        date: new Date(data.date),
        url: data.url || `https://schappet.com/blog/${path.basename(f, ".md")}`,
      };
    })
    .sort((a, b) => b.date - a.date);
}

async function sendMessageToTelegram(text) {
  const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text,
      parse_mode: "Markdown",
      disable_web_page_preview: false,
    }),
  });
  if (!res.ok) console.error("Failed to send Telegram message:", await res.text());
}

async function main() {
  const state = loadState();
  const posts = loadPosts();
  const newPosts = posts.filter(p => p.date > new Date(state.last_sent));

  if (newPosts.length === 0) {
    console.log("No new posts since last notification.");
    return;
  }

  const digest = [
    "🌱 *New from Schappet.com*\n",
    ...newPosts.map(
      p => `*${p.title}*\n${p.description}\n${p.url}`
    ),
  ].join("\n\n");

  await sendMessageToTelegram(digest);

  saveState(new Date());
  console.log(`Sent digest with ${newPosts.length} new posts.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

