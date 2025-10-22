# Admin Interface - Local Markdown Editor

This is the Admin interface for managing blog posts on the website. It allows you to create, edit, and manage markdown-based content with front matter, and includes features for deploying and sending notifications.

## Features

- Create and edit markdown blog entries with front matter (title, description, date, tags, draft status)
- Live editing with MDX Editor
- Deploy content to your server (`./upload.sh`)
- Send notifications (placeholder for Twilio, Telegram, etc.)
- Archive blog posts
- Auto-generate description via AI

## Getting Started

### Prerequisites

- Node.js v18+
- npm
- OpenAI API Key (set as environment variable `OPENAI_API_KEY`)

### Installation

```bash
git clone <repository-url>
cd admin
npm install
```

### Environment Variables

Create a `.env` file in the `admin/` directory:

```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### Running Locally

Start the local development server:

```bash
npm run start
```

- The admin interface will run at [http://localhost:4000](http://localhost:4000)
- Connects to your local markdown content at `../src/blog`

### Scripts

- **Deploy:** Runs the upload script to push content to your server

```bash
POST /api/deploy
```

- **Notifications:** Trigger notification system (placeholder)

```bash
POST /api/notify
```

- **Create new post:** Use the `+ New` button in the interface
- **Save post:** Click `Save` to update markdown and front matter
- **Run AI / Auto-generate description:** Use the buttons in the editor

### Directory Structure

```
admin/
├─ public/           # Static assets
├─ routes/           # Express routes (AI, deploy, notify)
├─ server.mjs        # Express server
├─ App.jsx           # Main React component
├─ Editor.jsx        # Markdown editor component
└─ package.json
```

### Notes

- The editor supports MDX content and includes plugins for headings, lists, code blocks, images, tables, and toolbar actions.
- Front matter includes: `title`, `description`, `date`, `tags`, `draft`.
- AI features require a valid OpenAI API key.
