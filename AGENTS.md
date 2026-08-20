# AGENTS.md

This document describes how AI was used to build MovieLog, following an AI-driven development process.

## AI Assistant Used

- **Claude (Anthropic)** — used for planning, architecture decisions, code generation, and debugging.

## Development Process

The project was built through an iterative conversation with the AI, making one decision at a time rather than generating everything at once. The general flow was:

1. **Idea and planning** — Discussed possible PWA ideas and chose a personal movie tracker. Decided on scope (three lists: To Watch, Watched, Favorites) and confirmed the tech stack.
2. **Backend first** — Set up a Node.js + Express server to hide the OMDb API key, since the assignment requires not exposing keys in a public repository.
3. **Frontend** — Built the HTML structure, a dark cinematic CSS theme, and the JavaScript logic for searching and managing lists.
4. **PWA features** — Added the Web App Manifest, service worker for offline support, and PNG icons.
5. **Delivery files** — Created the README, .gitignore, and this file.

## Key Prompts and Decisions

Some of the main things I asked the AI to help with:

- "Help me plan a simple PWA for a movie tracker" — to define scope and structure.
- "Should I use OMDb or TMDB?" — decided on OMDb since I had used it before and it covers the app's needs.
- "How do I hide the API key?" — led to using an Express backend that proxies requests to OMDb.
- "Make the To Watch and Watched lists mutually exclusive" — refined the list logic.
- "Create the manifest and service worker for offline support" — to implement the PWA requirements.
- "Render movie cards safely" — used `document.createElement` and `textContent` instead of innerHTML to avoid injecting raw API data.

## Configuration Notes

- The OMDb API key is stored in a `.env` file (excluded via `.gitignore`) and read by the Express server with `dotenv`.
- The frontend calls the backend route `/api/search`, never OMDb directly, so the key stays server-side.
- The service worker caches the app shell (`index.html`, `style.css`, `app.js`, manifest, icons) so the app works offline. API calls are excluded from caching since they need a live connection.

## What I Learned

Using AI as a development partner worked best when I broke the project into small steps and understood each piece before moving on, rather than accepting large blocks of code blindly. I made the design and scope decisions myself and used the AI to implement and explain them.