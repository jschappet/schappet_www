import fs from "fs";
import path from "path";
import matter from "gray-matter";
import axios from "axios";
import 'dotenv/config';

const BLOG_DIR = path.resolve(process.env.BLOG_DIR || "../src/blog");
const STATE_FILE = path.resolve("./lastNotification.json");

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

async function getLastNotificationDate() {
  if (!fs.existsSync(STATE_FILE)) return new Date(0);
  const data = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  return new Date(data.lastNotificationDate || 0);
}

function updateLastNotificationDate(date) {
  fs.writeFileSync(
    STATE_FILE,
    JSON.stringify({ lastNotificationDate: date.toISOString() }, null, 2)
  );
}

/**
 * Scans /blog/<slug>/index.md for new posts.
 */
function getPostsNewerThan(date) {
  const slugs = fs
    .readdirSync(BLOG_DIR)
    .filter(name => fs.existsSync(path.join(BLOG_DIR, name, "index.md")));

  const posts = slugs
    .map(slug => {
      const filepath = path.join(BLOG_DIR, slug, "index.md");
      const content = fs.readFileSync(filepath, "utf8");
      const { data } = matter(content);

      const postDate = new Date(data.date);
      if (isNaN(postDate)) return null;

      return {
        slug,
        title: data.title || slug,
        date: postDate,
        description: data.description || "",
        url: `https://www.schappet.com/blog/${slug}`,
      };
    })
    .filter(post => post && post.date > date)
    .sort((a, b) => a.date - b.date);

  return posts;
}

async function sendToTelegram(message) {
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  await axios.post(url, {
    chat_id: TELEGRAM_CHAT_ID,
    text: message,
    parse_mode: "Markdown",
    disable_web_page_preview: false,
  });
}

function formatDigest(posts) {
  if (posts.length === 0) {
    return "No new posts since the last update.";
  }

  let message = `*Schappet.com Digest*\n\nNew posts since last update:\n\n`;
  for (const post of posts) {
    message += `• [${post.title}](${post.url})\n`;
    if (post.description) message += `_${post.description}_\n`;
    message += `\n *Enjoy reading!*\n\n`;
  }
  return message.trim();
}

async function main() {
  const lastDate = await getLastNotificationDate();
  console.log("Last notification date:", lastDate.toISOString());
  const newPosts = getPostsNewerThan(lastDate);

  if (newPosts.length === 0) {
    console.log("No new posts found.");
    return;
  }

  const message = formatDigest(newPosts);
  await sendToTelegram(message);

  // Update last notification to newest post date
  const newestDate = newPosts[newPosts.length - 1].date;
  updateLastNotificationDate(newestDate);
  console.log(`Digest sent with ${newPosts.length} new posts.`);
}

main().catch(err => console.error("Error sending digest:", err));
