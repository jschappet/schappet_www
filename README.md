# Project README

## Overview

This project is a static content website powered by **11ty (Eleventy)** with a custom-made **Admin interface** for managing blog posts. The admin interface allows Markdown editing of blog entries, running locally, and provides buttons for **Deploying** and **Sending Notifications**.

## Admin Interface

The Admin interface is located in the `admin/` folder. For details on using the admin panel, see:
[Admin README](admin/README.md)

### Key Features

* Edit blog posts in Markdown
* View posts live
* Deploy changes to your server (`./upload.sh`)
* Send notifications (currently placeholder; can integrate Twilio, Telegram, etc.)
* Auto-generate post descriptions using AI

## Development Commands

| Command         | Description                                                  |
| --------------- | ------------------------------------------------------------ |
| `npm run start` | Starts the **local development server** with Admin interface |
| `npm build`     | Builds the static website for deployment                     |
| `./upload.sh`   | Deploys the website to your production server                |

## Technology Stack

* **Static Site Generator:** [11ty (Eleventy)](https://www.11ty.dev/)
* **Frontend:** HTML, Tailwind CSS, DaisyUI
* **Admin Panel:** React, MDXEditor for Markdown editing
* **Backend:** Node.js + Express
* **AI Integration:** OpenAI API (ChatGPT / GPT-5) for generating post descriptions
* **Deployment:** Custom `upload.sh` script for server deployment
* **Version Control:** Git

## Getting Started

### Prerequisites

* Node.js >= 18
* npm >= 9
* OpenAI API key (if using AI features)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd <repository-folder>
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root folder and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-<your-key-here>
```

### Running Locally

1. Start the local Admin interface:

```bash
npm run start
```

2. Open your browser and go to:

```
http://localhost:4000
```

### Building the Website

```bash
npm build
```

This generates the static website ready for deployment.

### Deploying

Run the custom deploy script:

```bash
./upload.sh
```

### Notes

* All blog posts are stored in the `src/blog` folder.
* Archived posts are moved to the `archives` folder.
* AI-powered description generation requires a valid OpenAI API key.
