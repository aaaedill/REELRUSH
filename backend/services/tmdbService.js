
const axios = require("axios");

const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",

  headers: {
    accept: "application/json",
    Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
  },

  timeout: 15000,
});

module.exports = tmdb;
