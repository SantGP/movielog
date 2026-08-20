// app.js — MovieLog frontend logic.
// Search movies (through our backend), and manage three lists
// saved in localStorage: To Watch, Watched, Favorites.

const app = {
  currentView: 'search',
  searchResults: [],

  // The three lists, loaded from localStorage
  lists: {
    toWatch: [],
    watched: [],
    favorites: [],
  },

  // ---------- INIT ----------
  init() {
    app.loadLists();
    app.initSearch();
    app.initTabs();
    app.showStatus('Search for a movie to get started.');
  },

  // ---------- LOCALSTORAGE ----------
  loadLists() {
    const saved = localStorage.getItem('movielog-lists');
    if (saved) {
      app.lists = JSON.parse(saved);
    }
  },

  saveLists() {
    localStorage.setItem('movielog-lists', JSON.stringify(app.lists));
  },

  // Is this movie in the given list? (matched by imdbID)
  isIn(listName, id) {
    return app.lists[listName].some((m) => m.imdbID === id);
  },

  // Add or remove a movie from a list
  toggle(listName, movie) {
    if (app.isIn(listName, movie.imdbID)) {
      app.lists[listName] = app.lists[listName].filter((m) => m.imdbID !== movie.imdbID);
    } else {
      app.lists[listName].push(movie);
    }
    app.saveLists();
  },

  // ---------- SEARCH ----------
  initSearch() {
    const input = document.getElementById('searchInput');
    const btn = document.getElementById('searchBtn');
    btn.addEventListener('click', () => app.doSearch());
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') app.doSearch();
    });
  },

  async doSearch() {
    const input = document.getElementById('searchInput');
    const query = input.value.trim();
    if (!query) return;

    app.currentView = 'search';
    app.setActiveTab('search');
    app.showStatus('Searching...');

    try {
      // Call OUR backend, not OMDb directly (key stays hidden)
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (data.Response === 'True') {
        app.searchResults = data.Search;
        app.showStatus(`Results for "${query}"`);
        app.renderMovies(data.Search);
      } else {
        app.searchResults = [];
        app.showStatus('No results found. Try another search.');
        app.renderMovies([]);
      }
    } catch (err) {
      app.showStatus('Something went wrong. Please try again.');
      app.renderMovies([]);
    }
  },

  // ---------- TABS ----------
  initTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        app.currentView = tab.dataset.view;
        app.setActiveTab(app.currentView);

        if (app.currentView === 'search') {
          app.showStatus(app.searchResults.length ? 'Search results' : 'Search for a movie to get started.');
          app.renderMovies(app.searchResults);
        } else {
          app.renderList(app.currentView);
        }
      });
    });
  },

  setActiveTab(view) {
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.view === view);
    });
  },

  // ---------- RENDER ONE LIST ----------
  renderList(listName) {
    const labels = { toWatch: 'To Watch', watched: 'Watched', favorites: 'Favorites' };
    const movies = app.lists[listName];
    app.showStatus(`${labels[listName]} (${movies.length})`);
    app.renderMovies(movies);
  },

  // ---------- RENDER MOVIES ----------
  renderMovies(movies) {
    const grid = document.getElementById('grid');
    grid.textContent = '';

    if (!movies || movies.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = app.currentView === 'search'
        ? 'No movies to show.'
        : 'This list is empty. Add movies from search.';
      grid.appendChild(empty);
      return;
    }

    movies.forEach((movie) => grid.appendChild(app.makeCard(movie)));
  },

  // ---------- ONE CARD (createElement, safe) ----------
  makeCard(movie) {
    const card = document.createElement('div');
    card.className = 'card';

    // Poster
    if (movie.Poster && movie.Poster !== 'N/A') {
      const img = document.createElement('img');
      img.className = 'poster';
      img.src = movie.Poster;
      img.alt = movie.Title;
      img.loading = 'lazy';
      card.appendChild(img);
    } else {
      const ph = document.createElement('div');
      ph.className = 'poster-placeholder';
      ph.textContent = movie.Title;
      card.appendChild(ph);
    }

    // Body
    const body = document.createElement('div');
    body.className = 'card-body';

    const title = document.createElement('p');
    title.className = 'card-title';
    title.textContent = movie.Title;
    body.appendChild(title);

    const year = document.createElement('p');
    year.className = 'card-year';
    year.textContent = movie.Year;
    body.appendChild(year);

    // Action buttons: To Watch, Watched, Favorite
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    actions.appendChild(app.makeActionBtn('toWatch', '🕒', movie));
    actions.appendChild(app.makeActionBtn('watched', '✓', movie));
    actions.appendChild(app.makeActionBtn('favorites', '★', movie));

    body.appendChild(actions);
    card.appendChild(body);

    return card;
  },

  // One action button that toggles the movie in a list
  makeActionBtn(listName, icon, movie) {
    const btn = document.createElement('button');
    btn.className = 'action-btn' + (app.isIn(listName, movie.imdbID) ? ' active' : '');
    btn.textContent = icon;
    btn.title = listName;
    btn.addEventListener('click', () => {
      app.toggle(listName, movie);

      // To Watch and Watched are mutually exclusive:
      // adding to one removes it from the other.
      if (listName === 'watched' && app.isIn('watched', movie.imdbID)) {
        if (app.isIn('toWatch', movie.imdbID)) app.toggle('toWatch', movie);
      }
      if (listName === 'toWatch' && app.isIn('toWatch', movie.imdbID)) {
        if (app.isIn('watched', movie.imdbID)) app.toggle('watched', movie);
      }

      // Re-render so button states and lists stay correct
      if (app.currentView === 'search') {
        app.renderMovies(app.searchResults);
      } else {
        app.renderList(app.currentView);
      }
    });
    return btn;
  },

  // ---------- STATUS ----------
  showStatus(msg) {
    document.getElementById('status').textContent = msg;
  },
};

// Start when the DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', app.init);
} else {
  app.init();
}

// Register the service worker (makes the app a PWA / works offline)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}