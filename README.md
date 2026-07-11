# CineView Dashboard

A responsive movie-search dashboard built with HTML, CSS, and vanilla JavaScript.

## Features

- Live, debounced title search using the OMDb API
- Dynamically rendered results with posters, titles, years, and type badges
- Browser-based watchlist saved with `localStorage`
- Separate Watchlist page with remove controls
- Responsive interface for desktop and mobile

## Add your API key

1. Request a free key at [OMDb API](https://www.omdbapi.com/apikey.aspx).
2. Open `js/api.js`.
3. Replace `PASTE_YOUR_OMDB_API_KEY_HERE` with the key you receive.
4. Open `index.html` in your browser and search for a title.

> OMDb keys in a browser app are visible to visitors. For a production app, use a backend proxy to keep a secret API key private.

## Project structure

```
CineView/
├── index.html
├── watchlist.html
├── css/
│   └── style.css
└── js/
    ├── api.js
    ├── main.js
    └── storage.js
```
