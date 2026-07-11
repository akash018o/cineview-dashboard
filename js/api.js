// Replace the placeholder below with your free key from https://www.omdbapi.com/apikey.aspx
const OMDB_API_KEY = "Add your apo key";
const OMDB_URL = "https://www.omdbapi.com/";

export function isApiConfigured() {
  return OMDB_API_KEY !== "YOUR_OMDB_API_KEY";
}

export async function searchMovies(query) {
  if (!isApiConfigured()) {
    throw new Error("Add your free OMDb API key in js/api.js before searching.");
  }

  const url = new URL(OMDB_URL);
  url.searchParams.set("apikey", OMDB_API_KEY);
  url.searchParams.set("s", query);

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("CineView could not reach the movie service. Try again shortly.");
    }

    const data = await response.json();
    if (data.Response === "False") {
      return { movies: [], message: data.Error || "No titles found." };
    }

    return { movies: data.Search || [], message: "" };
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Check your connection and try again.");
    }
    throw error;
  }
}
