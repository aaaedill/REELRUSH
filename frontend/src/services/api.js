
import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`,
  timeout: 30000,
});

// --------------------------------------------------
// MOVIES
// --------------------------------------------------

// Fetch available movie genres and subgenres
export const fetchMovieGenres = async () => {
  const response = await API.get("/movies/genres");

  return response.data;
};

// Fetch movies based on selected genres, subgenres and industry
export const fetchMovies = async (
  genres,
  subgenres = [],
  industry = "hollywood",
  page = 1
) => {
  const response = await API.get("/movies", {
    params: {
      genres: genres.join(","),
      subgenres: subgenres.join(","),
      industry,
      page,
    },
  });

  return response.data;
};

// --------------------------------------------------
// TV SERIES
// --------------------------------------------------

// Fetch available series genres and subgenres
export const fetchSeriesGenres = async () => {
  const response = await API.get("/series/genres");

  return response.data;
};

// Fetch series based on selected genres, subgenres and industry
export const fetchSeries = async (
  genres,
  subgenres = [],
  industry = "hollywood",
  page = 1
) => {
  const response = await API.get("/series", {
    params: {
      genres: genres.join(","),
      subgenres: subgenres.join(","),
      industry,
      page,
    },
  });

  return response.data;
};

export default API;