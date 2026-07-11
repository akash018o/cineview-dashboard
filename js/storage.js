const WATCHLIST_KEY = "cineview-watchlist";

export function getWatchlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(WATCHLIST_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveWatchlist(movies) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(movies));
}

export function isSaved(imdbID) {
  return getWatchlist().some((movie) => movie.imdbID === imdbID);
}

export function addToWatchlist(movie) {
  const list = getWatchlist();
  if (list.some((item) => item.imdbID === movie.imdbID)) return false;

  saveWatchlist([{ Title: movie.Title, Year: movie.Year, Poster: movie.Poster, Type: movie.Type, imdbID: movie.imdbID }, ...list]);
  return true;
}

export function removeFromWatchlist(imdbID) {
  saveWatchlist(getWatchlist().filter((movie) => movie.imdbID !== imdbID));
}
