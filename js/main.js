import { isApiConfigured, searchMovies } from "./api.js";
import { addToWatchlist, getWatchlist, isSaved, removeFromWatchlist } from "./storage.js";

const DEBOUNCE_DELAY = 500;
const resultsGrid = document.querySelector("#results-grid");
const watchlistGrid = document.querySelector("#watchlist-grid");
const toast = document.querySelector("#toast");
let latestResults = [];
let toastTimer;

function updateWatchlistCount() {
  document.querySelectorAll(".watchlist-count").forEach((count) => {
    count.textContent = getWatchlist().length;
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" })[character]);
}

function posterMarkup(movie) {
  if (!movie.Poster || movie.Poster === "N/A") {
    return `<div class="poster-fallback" aria-label="Poster unavailable">${escapeHtml(movie.Title.charAt(0))}</div>`;
  }
  return `<img src="${escapeHtml(movie.Poster)}" alt="Poster for ${escapeHtml(movie.Title)}" loading="lazy" />`;
}

function movieCard(movie, context) {
  const saved = isSaved(movie.imdbID);
  const action = context === "watchlist"
    ? `<button class="movie-action is-remove" type="button" data-action="remove" data-id="${escapeHtml(movie.imdbID)}">Remove</button>`
    : `<button class="movie-action ${saved ? "is-saved" : ""}" type="button" data-action="save" data-id="${escapeHtml(movie.imdbID)}" ${saved ? "disabled" : ""}>${saved ? "✓ Saved" : "+ Watchlist"}</button>`;

  return `<article class="movie-card">
    <div class="poster-wrap">${posterMarkup(movie)}<span class="type-badge">${escapeHtml(movie.Type || "title")}</span></div>
    <div class="movie-details"><h3 class="movie-title">${escapeHtml(movie.Title)}</h3><p class="movie-year">${escapeHtml(movie.Year || "Year unavailable")}</p>${action}</div>
  </article>`;
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function debounce(callback, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), delay);
  };
}

async function runSearch(query) {
  const status = document.querySelector("#search-status");
  const resultsCount = document.querySelector("#results-count");
  const initialState = document.querySelector("#initial-state");
  const kicker = document.querySelector("#results-kicker");

  if (query.length < 2) {
    resultsGrid.innerHTML = "";
    initialState.hidden = false;
    status.textContent = query ? "Keep typing—enter at least two characters." : "";
    status.classList.remove("is-error");
    resultsCount.textContent = "";
    return;
  }

  initialState.hidden = true;
  resultsGrid.innerHTML = "";
  status.classList.remove("is-error");
  status.textContent = "Searching the catalogue…";
  resultsCount.textContent = "";
  kicker.textContent = "SEARCH RESULTS";

  try {
    const { movies, message } = await searchMovies(query);
    latestResults = movies;
    status.textContent = message;
    resultsGrid.innerHTML = movies.map((movie) => movieCard(movie, "results")).join("");
    resultsCount.textContent = movies.length ? `${movies.length} matches` : "";
  } catch (error) {
    status.textContent = error.message;
    status.classList.add("is-error");
  }
}

function initialiseSearch() {
  const form = document.querySelector("#search-form");
  if (!form) return;
  const input = document.querySelector("#movie-search");
  const delayedSearch = debounce((value) => runSearch(value.trim()), DEBOUNCE_DELAY);

  if (!isApiConfigured()) {
    document.querySelector("#search-status").textContent = "Add your OMDb API key in js/api.js to search live movie data.";
  }

  input.addEventListener("input", (event) => delayedSearch(event.target.value));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch(input.value.trim());
  });

  resultsGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action='save']");
    if (!button) return;
    const movie = latestResults.find((item) => item.imdbID === button.dataset.id);
    if (movie && addToWatchlist(movie)) {
      button.textContent = "✓ Saved";
      button.classList.add("is-saved");
      button.disabled = true;
      updateWatchlistCount();
      showToast(`${movie.Title} added to your watchlist.`);
    }
  });
}

function renderWatchlist() {
  if (!watchlistGrid) return;
  const movies = getWatchlist();
  const empty = document.querySelector("#watchlist-empty");
  const summary = document.querySelector("#watchlist-summary");

  watchlistGrid.innerHTML = movies.map((movie) => movieCard(movie, "watchlist")).join("");
  empty.hidden = movies.length !== 0;
  summary.textContent = `${movies.length} ${movies.length === 1 ? "title" : "titles"}`;
  updateWatchlistCount();
}

function initialiseWatchlist() {
  if (!watchlistGrid) return;
  renderWatchlist();
  watchlistGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action='remove']");
    if (!button) return;
    const movie = getWatchlist().find((item) => item.imdbID === button.dataset.id);
    removeFromWatchlist(button.dataset.id);
    renderWatchlist();
    showToast(`${movie?.Title || "Title"} removed from your watchlist.`);
  });
}

updateWatchlistCount();
initialiseSearch();
initialiseWatchlist();
