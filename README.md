# MovieLog

A personal movie tracker built as a Progressive Web App (PWA). Search for movies, save them to your lists, and keep track of what you want to watch, what you've seen, and your favorites. Works offline and can be installed on your phone or desktop.

## Features

- Search movies using the OMDb API
- Three lists: To Watch, Watched, and Favorites
- "To Watch" and "Watched" are mutually exclusive (marking a movie watched removes it from To Watch)
- Data saved in the browser with localStorage
- Installable as a PWA and works offline
- Dark, cinematic interface

## Tech Stack

- Vanilla JavaScript, HTML, and CSS (frontend)
- Node.js + Express (backend, hides the API key)
- OMDb API for movie data
- Service Worker + Web App Manifest for PWA functionality

## How to Run Locally

1. Clone the repository and enter the folder:

       git clone <your-repo-url>
       cd movielog

2. Install dependencies:

       npm install

3. Create a `.env` file in the root with your OMDb API key:

       OMDB_KEY=your_key_here

4. Start the server:

       npm start

5. Open your browser at `http://localhost:3000`

## How It Works

The frontend never talks to OMDb directly. Instead, it calls a small Express backend (`/api/search`), which adds the API key on the server side and forwards the request. This keeps the API key hidden and out of the public code.

The service worker caches the app shell so the interface and your saved lists load even without an internet connection. Searching for new movies still requires a connection.

## Live Demo

https://movielog-beta.vercel.app/