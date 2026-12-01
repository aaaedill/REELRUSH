
const express = require("express");
const router = express.Router();

const tmdb = require("../services/tmdbService");

const DETAIL_REQUEST_CONCURRENCY = 10;

// Indian movie discovery settings
const INDIAN_DISCOVER_PAGES = 8;
const INDIAN_DETAIL_LIMIT = 80;
const INDIAN_MIN_VOTE_COUNT = 5;
const INDIAN_RELEASE_DATE = "1990-01-01";

// --------------------------------------------------
// INDUSTRY SETTINGS
// --------------------------------------------------

const INDUSTRIES = {
  mollywood: {
    name: "Mollywood",
    originalLanguage: "ml",
  },
  bollywood: {
    name: "Bollywood",
    originalLanguage: "hi",
  },
  kollywood: {
    name: "Kollywood",
    originalLanguage: "ta",
  },
  hollywood: {
    name: "Hollywood",
    originalLanguage: null,
  },
};

// --------------------------------------------------
// SUBGENRE DEFINITIONS
// --------------------------------------------------

const SUBGENRES = [
  // Comedy
  {
    id: "dark-comedy",
    name: "Dark Comedy",
    parent: 35,
    keywords: ["dark comedy"],
  },
  {
    id: "romantic-comedy",
    name: "Romantic Comedy",
    parent: 35,
    keywords: ["romantic comedy"],
  },
  {
    id: "workplace-comedy",
    name: "Workplace Comedy",
    parent: 35,
    keywords: ["workplace comedy", "office comedy"],
  },
  {
    id: "family-comedy",
    name: "Family Comedy",
    parent: 35,
    keywords: ["family comedy"],
  },
  {
    id: "teen-comedy",
    name: "Teen Comedy",
    parent: 35,
    keywords: ["teen comedy", "teen", "high school"],
  },
  {
    id: "animated-comedy",
    name: "Animated Comedy",
    parent: 35,
    keywords: ["animated comedy"],
  },

  // Drama
  {
    id: "teen-drama",
    name: "Teen Drama",
    parent: 18,
    keywords: ["teen drama", "teen", "high school"],
  },
  {
    id: "crime-drama",
    name: "Crime Drama",
    parent: 18,
    keywords: ["crime drama"],
  },
  {
    id: "family-drama",
    name: "Family Drama",
    parent: 18,
    keywords: ["family drama"],
  },
  {
    id: "period-drama",
    name: "Period Drama",
    parent: 18,
    keywords: ["period drama", "historical drama"],
  },
  {
    id: "political-drama",
    name: "Political Drama",
    parent: 18,
    keywords: ["political drama"],
  },
  {
    id: "romantic-drama",
    name: "Romantic Drama",
    parent: 18,
    keywords: ["romantic drama"],
  },

  // Mystery
  {
    id: "psychological-thriller",
    name: "Psychological Thriller",
    parent: 53,
    keywords: ["psychological thriller"],
  },
  {
    id: "crime-mystery",
    name: "Crime Mystery",
    parent: 9648,
    keywords: ["crime mystery"],
  },
  {
    id: "detective",
    name: "Detective",
    parent: 9648,
    keywords: ["detective", "detective fiction"],
  },
  {
    id: "supernatural-mystery",
    name: "Supernatural Mystery",
    parent: 9648,
    keywords: ["supernatural mystery"],
  },

  // Science Fiction
  {
    id: "space-sci-fi",
    name: "Space Sci-Fi",
    parent: 878,
    keywords: ["space", "space opera"],
  },
  {
    id: "dystopian",
    name: "Dystopian",
    parent: 878,
    keywords: ["dystopia", "dystopian fiction"],
  },
  {
    id: "time-travel",
    name: "Time Travel",
    parent: 878,
    keywords: ["time travel"],
  },
  {
    id: "superhero",
    name: "Superhero",
    parent: 878,
    keywords: ["superhero", "superheroes"],
  },

  // Fantasy
  {
    id: "supernatural",
    name: "Supernatural",
    parent: 14,
    keywords: ["supernatural"],
  },
  {
    id: "fantasy-adventure",
    name: "Fantasy Adventure",
    parent: 14,
    keywords: ["fantasy adventure"],
  },

  // Horror
  {
    id: "psychological-horror",
    name: "Psychological Horror",
    parent: 27,
    keywords: ["psychological horror"],
  },
  {
    id: "zombie",
    name: "Zombie",
    parent: 27,
    keywords: ["zombie", "zombies"],
  },
  {
    id: "horror-anthology",
    name: "Horror Anthology",
    parent: 27,
    keywords: ["horror anthology"],
  },

  // Action
  {
    id: "spy",
    name: "Spy",
    parent: 28,
    keywords: ["spy", "espionage"],
  },
  {
    id: "military",
    name: "Military",
    parent: 28,
    keywords: ["military"],
  },
  {
    id: "martial-arts",
    name: "Martial Arts",
    parent: 28,
    keywords: ["martial arts"],
  },
  {
    id: "survival",
    name: "Survival",
    parent: 28,
    keywords: ["survival"],
  },

  // Romance
  {
    id: "teen-romance",
    name: "Teen Romance",
    parent: 10749,
    keywords: ["teen romance", "teen", "high school"],
  },

  // Animation
  {
    id: "adult-animation",
    name: "Adult Animation",
    parent: 16,
    keywords: ["adult animation"],
  },
  {
    id: "anime",
    name: "Anime",
    parent: 16,
    keywords: ["anime", "japanese animation"],
  },
  {
    id: "family-animation",
    name: "Family Animation",
    parent: 16,
    keywords: ["family animation"],
  },

  // Documentary
  {
    id: "true-crime",
    name: "True Crime",
    parent: 99,
    keywords: ["true crime"],
  },
  {
    id: "nature",
    name: "Nature",
    parent: 99,
    keywords: ["nature documentary"],
  },
  {
    id: "history",
    name: "History",
    parent: 99,
    keywords: ["historical documentary"],
  },

  // Crime
  {
    id: "heist",
    name: "Heist",
    parent: 80,
    keywords: ["heist", "bank robbery"],
  },
  {
    id: "gangster",
    name: "Gangster",
    parent: 80,
    keywords: ["gangster", "organized crime"],
  },

  // Family
  {
    id: "family-adventure",
    name: "Family Adventure",
    parent: 10751,
    keywords: ["family adventure"],
  },
];

// --------------------------------------------------
// KEYWORD CACHE
// --------------------------------------------------

const keywordCache = new Map();

const getKeywordIds = async (searchTerms) => {
  const keywordIds = new Set();

  const uniqueSearchTerms = [
    ...new Set(
      searchTerms
        .map((term) => term.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];

  for (const searchTerm of uniqueSearchTerms) {
    if (!keywordCache.has(searchTerm)) {
      try {
        const response = await tmdb.get("/search/keyword", {
          params: {
            query: searchTerm,
            page: 1,
          },
        });

        const ids = (response.data.results || [])
          .slice(0, 20)
          .map((keyword) => keyword.id);

        keywordCache.set(searchTerm, ids);
      } catch (error) {
        console.error(
          `TMDB keyword search failed (${searchTerm}):`,
          error.response?.data || error.message
        );

        keywordCache.set(searchTerm, []);
      }
    }

    keywordCache.get(searchTerm).forEach((id) => {
      keywordIds.add(id);
    });
  }

  return [...keywordIds];
};

// --------------------------------------------------
// CONCURRENCY HELPER
// --------------------------------------------------

const mapWithConcurrency = async (
  items,
  concurrency,
  callback
) => {
  const results = new Array(items.length);

  let currentIndex = 0;

  const workers = Array.from(
    {
      length: Math.min(concurrency, items.length),
    },
    async () => {
      while (currentIndex < items.length) {
        const index = currentIndex++;

        results[index] = await callback(items[index]);
      }
    }
  );

  await Promise.all(workers);

  return results;
};

// --------------------------------------------------
// MOVIE QUALITY SCORE
// --------------------------------------------------

const calculateMovieScore = (movie) => {
  const rating = Number(movie.vote_average) || 0;
  const voteCount = Number(movie.vote_count) || 0;

  return rating * Math.log10(voteCount + 1);
};

// --------------------------------------------------
// GET /api/movies/genres
// --------------------------------------------------

router.get("/genres", async (req, res) => {
  try {
    const response = await tmdb.get("/genre/movie/list", {
      params: {
        language: "en",
      },
    });

    return res.status(200).json({
      success: true,
      genres: response.data.genres,
      subgenres: SUBGENRES.map((subgenre) => ({
        id: subgenre.id,
        name: subgenre.name,
        parent: subgenre.parent,
      })),
    });
  } catch (error) {
    console.error(
      "TMDB movie genres error:",
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch movie genres.",
    });
  }
});

// --------------------------------------------------
// GET /api/movies
// --------------------------------------------------

router.get("/", async (req, res) => {
  try {
    const {
      genres,
      subgenres,
      industry = "hollywood",
      page = 1,
    } = req.query;

    // --------------------------------------------------
    // VALIDATE INDUSTRY
    // --------------------------------------------------

    const selectedIndustry = String(industry).toLowerCase();

    if (!INDUSTRIES[selectedIndustry]) {
      return res.status(400).json({
        success: false,
        message: "Invalid movie industry selection.",
      });
    }

    const industrySettings = INDUSTRIES[selectedIndustry];

    const isIndianIndustry =
      selectedIndustry !== "hollywood";

    // --------------------------------------------------
    // VALIDATE MAIN GENRES
    // --------------------------------------------------

    if (!genres) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one movie genre.",
      });
    }

    const selectedMainGenreIds = genres
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    if (selectedMainGenreIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one movie genre.",
      });
    }

    if (
      new Set(selectedMainGenreIds).size !==
      selectedMainGenreIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Duplicate movie genres are not allowed.",
      });
    }

    const validGenres = selectedMainGenreIds.every((id) =>
      /^\d+$/.test(id)
    );

    if (!validGenres) {
      return res.status(400).json({
        success: false,
        message: "Invalid movie genre selection.",
      });
    }

    const selectedGenreIds = selectedMainGenreIds.map(Number);

    // --------------------------------------------------
    // VALIDATE SUBGENRES
    // --------------------------------------------------

    const selectedSubgenreIds = subgenres
      ? subgenres
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean)
      : [];

    if (
      new Set(selectedSubgenreIds).size !==
      selectedSubgenreIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Duplicate movie subgenres are not allowed.",
      });
    }

    const subgenreDefinitions = selectedSubgenreIds.map(
      (id) =>
        SUBGENRES.find((subgenre) => subgenre.id === id)
    );

    if (subgenreDefinitions.some((subgenre) => !subgenre)) {
      return res.status(400).json({
        success: false,
        message: "Invalid movie subgenre selection.",
      });
    }

    const invalidSubgenreParent = subgenreDefinitions.some(
      (subgenre) =>
        !selectedMainGenreIds.includes(
          String(subgenre.parent)
        )
    );

    if (invalidSubgenreParent) {
      return res.status(400).json({
        success: false,
        message:
          "A selected subgenre does not match its main genre.",
      });
    }

    // --------------------------------------------------
    // VALIDATE PAGE
    // --------------------------------------------------

    const pageNumber = Number(page);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      pageNumber > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page number.",
      });
    }

    // --------------------------------------------------
    // BUILD TMDB DISCOVER PARAMETERS
    // --------------------------------------------------

    const discoverParams = {
      language: "en-US",
      include_adult: false,
      include_video: false,
      sort_by: "popularity.desc",
      "vote_count.gte": isIndianIndustry
        ? INDIAN_MIN_VOTE_COUNT
        : 50,
      with_genres: selectedGenreIds.join(","),
    };

    // --------------------------------------------------
    // INDUSTRY ORIGINAL-LANGUAGE FILTER
    // --------------------------------------------------

    if (industrySettings.originalLanguage) {
      discoverParams.with_original_language =
        industrySettings.originalLanguage;
    }

    // --------------------------------------------------
    // INDIAN MOVIE RELEASE DATE FILTER
    // --------------------------------------------------

    if (isIndianIndustry) {
      discoverParams["primary_release_date.gte"] =
        INDIAN_RELEASE_DATE;
    }

    // --------------------------------------------------
    // SUBGENRE KEYWORD FILTERS
    // --------------------------------------------------

    if (subgenreDefinitions.length > 0) {
      const subgenresByParent = new Map();

      for (const subgenre of subgenreDefinitions) {
        const parentKey = String(subgenre.parent);

        if (!subgenresByParent.has(parentKey)) {
          subgenresByParent.set(parentKey, []);
        }

        subgenresByParent.get(parentKey).push(subgenre);
      }

      const keywordGroups = [];

      for (const subgenreGroup of subgenresByParent.values()) {
        const searchTerms = subgenreGroup.flatMap(
          (subgenre) => subgenre.keywords
        );

        const keywordIds = await getKeywordIds(searchTerms);

        if (keywordIds.length > 0) {
          keywordGroups.push(keywordIds);
        } else {
          console.warn(
            "No TMDB keyword IDs found for movie subgenres:",
            subgenreGroup.map((subgenre) => subgenre.id)
          );
        }
      }

      if (keywordGroups.length > 0) {
        discoverParams.with_keywords = keywordGroups
          .map((group) => group.join("|"))
          .join(",");
      }
    }

    // --------------------------------------------------
    // DISCOVER MOVIES
    // --------------------------------------------------

    let discoveredMovies = [];
    let discoverMetadata = {};

    if (isIndianIndustry) {
      // Fetch multiple pages to create a much larger
      // recommendation pool for Indian industries.

      const pagesToFetch = Array.from(
        {
          length: Math.min(
            INDIAN_DISCOVER_PAGES,
            501 - pageNumber
          ),
        },
        (_, index) => pageNumber + index
      );

      const pageResponses = await Promise.all(
        pagesToFetch.map(async (currentPage) => {
          const response = await tmdb.get(
            "/discover/movie",
            {
              params: {
                ...discoverParams,
                page: currentPage,
              },
            }
          );

          return response.data;
        })
      );

      // Combine all discovered pages.

      const uniqueMovies = new Map();

      for (const pageResponse of pageResponses) {
        for (const movie of pageResponse.results || []) {
          if (!uniqueMovies.has(movie.id)) {
            uniqueMovies.set(movie.id, movie);
          }
        }
      }

      discoveredMovies = [...uniqueMovies.values()];

      discoverMetadata = pageResponses[0] || {};
    } else {
      // Preserve the existing one-page Hollywood behaviour.

      const discoverResponse = await tmdb.get(
        "/discover/movie",
        {
          params: {
            ...discoverParams,
            page: pageNumber,
          },
        }
      );

      discoveredMovies =
        discoverResponse.data.results || [];

      discoverMetadata = discoverResponse.data;
    }

    // --------------------------------------------------
    // VERIFY ALL SELECTED MAIN GENRES
    // --------------------------------------------------

    const genreMatchedMovies = discoveredMovies.filter(
      (movie) =>
        selectedGenreIds.every((genreId) =>
          movie.genre_ids?.includes(genreId)
        )
    );

    // --------------------------------------------------
    // RANK MOVIES BEFORE FETCHING DETAILS
    // --------------------------------------------------

    const rankedMovies = [...genreMatchedMovies].sort(
      (a, b) => calculateMovieScore(b) - calculateMovieScore(a)
    );

    // Fetch full details for a limited number of the
    // highest-quality Indian candidates to keep requests
    // manageable while still providing plenty of choices.

    const moviesForDetails = isIndianIndustry
      ? rankedMovies.slice(0, INDIAN_DETAIL_LIMIT)
      : rankedMovies;

    // --------------------------------------------------
    // FETCH MOVIE DETAILS
    // --------------------------------------------------

    const detailedMovies = await mapWithConcurrency(
      moviesForDetails,
      DETAIL_REQUEST_CONCURRENCY,
      async (movie) => {
        try {
          const detailsResponse = await tmdb.get(
            `/movie/${movie.id}`,
            {
              params: {
                language: "en-US",
              },
            }
          );

          const details = detailsResponse.data;

          // --------------------------------------------------
          // VERIFY ORIGINAL LANGUAGE
          // --------------------------------------------------

          if (
            industrySettings.originalLanguage &&
            details.original_language !==
              industrySettings.originalLanguage
          ) {
            return null;
          }

          // --------------------------------------------------
          // VERIFY INDIAN RELEASE DATE
          // --------------------------------------------------

          if (isIndianIndustry) {
            if (
              !details.release_date ||
              details.release_date < INDIAN_RELEASE_DATE
            ) {
              return null;
            }
          }

          // --------------------------------------------------
          // HOLLYWOOD: EXCLUDE INDIAN PRODUCTIONS
          // --------------------------------------------------

          if (selectedIndustry === "hollywood") {
            const isIndianProduction =
              details.production_countries?.some(
                (country) => country.iso_3166_1 === "IN"
              );

            if (isIndianProduction) {
              return null;
            }
          }

          // --------------------------------------------------
          // RETURN MOVIE
          // --------------------------------------------------

          return {
            id: details.id,
            title: details.title,
            overview: details.overview,
            poster_path: details.poster_path,
            backdrop_path: details.backdrop_path,
            release_date: details.release_date,
            vote_average: details.vote_average,
            vote_count: details.vote_count,
            genre_ids: movie.genre_ids,
            runtime: details.runtime,
            original_language: details.original_language,
            spoken_languages: details.spoken_languages,
          };
        } catch (error) {
          console.error(
            `Movie details error (${movie.id}):`,
            error.response?.data || error.message
          );

          return null;
        }
      }
    );

    // --------------------------------------------------
    // FINAL FILTER AND SORT
    // --------------------------------------------------

    const filteredMovies = detailedMovies
      .filter(Boolean)
      .sort((a, b) => {
        const scoreA = calculateMovieScore(a);
        const scoreB = calculateMovieScore(b);

        return scoreB - scoreA;
      });

    // --------------------------------------------------
    // RESPONSE
    // --------------------------------------------------

    return res.status(200).json({
      success: true,
      page: discoverMetadata.page || pageNumber,
      total_pages: discoverMetadata.total_pages || 0,
      total_results: filteredMovies.length,
      tmdb_total_results:
        discoverMetadata.total_results || 0,
      movies: filteredMovies,
    });
  } catch (error) {
    console.error(
      "TMDB movie discovery error:",
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch movies.",
    });
  }
});

module.exports = router;