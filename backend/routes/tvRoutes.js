const express = require("express");
const router = express.Router();

const tmdb = require("../services/tmdbService");

const SERIES_PAGES_TO_FETCH = 10;
const DETAIL_REQUEST_CONCURRENCY = 5;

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
// INDIAN INDUSTRY SETTINGS
// --------------------------------------------------

const INDIAN_MIN_FIRST_AIR_DATE = "1991-01-01";
const INDIAN_MIN_RATING = 5;

const INDIAN_ALLOWED_SERIES_TYPES = [
  "scripted",
  "miniseries",
];

const INDIAN_EXCLUDED_GENRE_IDS = [
  99,
  10763,
  10764,
  10766,
  10767,
];

const INDIAN_MAX_EPISODES = 99;
const INDIAN_MAX_SEASONS = 7;

const INDIAN_PREFERRED_MAX_EPISODES = 40;
const INDIAN_PREFERRED_MAX_SEASONS = 3;
const INDIAN_PREFERRED_MAX_EPISODE_RUNTIME = 60;

const OTT_PLATFORM_PATTERN =
  /\b(netflix|prime video|amazon prime|amazon mini ?tv|disney\+|disney plus|hotstar|jiohotstar|jio cinema|jiocinema|sonyliv|sony liv|zee5|zee 5|aha|mx player|mubi|apple tv\+|apple tv plus|hulu|hbo|max|paramount\+|paramount plus|lionsgate play|hoichoi|manorama ?max|sunnxt|sun nxt|eros now|alt ?balaji|ullu)\b/i;

const INDIAN_TRADITIONAL_TV_NETWORK_PATTERN =
  /\b(asianet|flowers tv|mazhavil manorama|zee keralam|surya tv|kairali tv|amrita tv|safari tv|asianet plus|asianet movies|star vijay|vijay tv|sun tv|zee tamil|kalaignar tv|colors tamil|star maa|zee telugu|etv telugu|gemini tv|maa tv|star plus|zee tv|colors tv|sony entertainment television|sab tv|sony sab|and tv|&tv|dangal tv|star bharat|rishtey)\b/i;

const INDIAN_TRADITIONAL_TV_TEXT_PATTERN =
  /\b(aired|originally aired|broadcast|broadcasted|telecast|television serial|tv serial|daily soap|soap opera|episodes aired)\b[\s\S]{0,120}\b(asianet|flowers tv|mazhavil manorama|zee keralam|surya tv|kairali tv|amrita tv|safari tv|star vijay|vijay tv|sun tv|zee tamil|kalaignar tv|colors tamil|star maa|zee telugu|etv telugu|gemini tv|maa tv|star plus|zee tv|colors tv|sony entertainment television|sab tv|sony sab|dangal tv|star bharat|rishtey)\b|\b(asianet|flowers tv|mazhavil manorama|zee keralam|surya tv|kairali tv|amrita tv|safari tv|star vijay|vijay tv|sun tv|zee tamil|kalaignar tv|colors tamil|star maa|zee telugu|etv telugu|gemini tv|maa tv|star plus|zee tv|colors tv|sony entertainment television|sab tv|sony sab|dangal tv|star bharat|rishtey)\b[\s\S]{0,120}\b(aired|originally aired|broadcast|broadcasted|telecast|television serial|tv serial|daily soap|soap opera|episodes aired)\b/i;

const INDIAN_WEB_NETWORK_PATTERN =
  /\b(youtube|karikku|karikku studios|saina play)\b/i;

// --------------------------------------------------
// SITCOM SETTINGS
// --------------------------------------------------

const SITCOM_GENRE_ID = "sitcoms";

const SITCOM_MIN_VOTE_COUNT = 100;
const SITCOM_MIN_RATING = 6.5;

// These six titles are explicitly required sitcoms.
// They are verified by exact normalized title matching,
// rather than relying on TMDB keyword availability.
//
// Other sitcoms must pass the TMDB sitcom-keyword check.

const HOLLYWOOD_SITCOM_SEARCH_TITLES = [
  "Friends",
  "The Big Bang Theory",
  "How I Met Your Mother",
  "New Girl",
  "How I Met Your Father",
  "Young Sheldon",
];

// TMDB keyword names that identify sitcom productions.
// Comedy genre alone is NOT sufficient.

const SITCOM_KEYWORD_PATTERN =
  /\b(sitcom|situation comedy|situation comedies|workplace sitcom|family sitcom|teen sitcom|animated sitcom)\b/i;

// --------------------------------------------------
// HOLLYWOOD LANGUAGE PRIORITY SETTINGS
// --------------------------------------------------

// English-original series receive a stronger ranking bonus
// across every Hollywood genre, including Sitcoms.
//
// International series are NOT excluded.
//
// These globally popular international series receive
// an additional recognition bonus so that the English
// language preference does not unfairly push them down.
//
// Add more internationally popular titles here when needed.

const HOLLYWOOD_ENGLISH_LANGUAGE_BONUS = 20;

const HOLLYWOOD_GLOBAL_HIT_BONUS = 20;

const HOLLYWOOD_GLOBAL_HIT_TITLES = [
  "Squid Game",
  "Money Heist",
  "La Casa de Papel",
  "Dark",
];

// Official TMDB title of the Mollywood web series.

const MOLLYWOOD_TARGETED_SEARCH_TITLES = [
  "Secret Stories: Roslin",
];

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
    keywords: ["animated comedy", "adult animation"],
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
    id: "medical-drama",
    name: "Medical Drama",
    parent: 18,
    keywords: ["medical drama"],
  },
  {
    id: "legal-drama",
    name: "Legal Drama",
    parent: 18,
    keywords: ["legal drama"],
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
    keywords: ["period drama"],
  },
  {
    id: "political-drama",
    name: "Political Drama",
    parent: 18,
    keywords: ["political drama"],
  },

  // Mystery
  {
    id: "psychological-thriller",
    name: "Psychological Thriller",
    parent: 9648,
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

  // Sci-Fi and Fantasy
  {
    id: "space-sci-fi",
    name: "Space Sci-Fi",
    parent: 10765,
    keywords: ["space", "space opera"],
  },
  {
    id: "dystopian",
    name: "Dystopian",
    parent: 10765,
    keywords: ["dystopia", "dystopian fiction"],
  },
  {
    id: "time-travel",
    name: "Time Travel",
    parent: 10765,
    keywords: ["time travel"],
  },
  {
    id: "supernatural",
    name: "Supernatural",
    parent: 10765,
    keywords: ["supernatural"],
  },
  {
    id: "fantasy-adventure",
    name: "Fantasy Adventure",
    parent: 10765,
    keywords: ["fantasy adventure"],
  },
  {
    id: "superhero",
    name: "Superhero",
    parent: 10765,
    keywords: ["superhero", "superheroes"],
  },

  // Horror
  {
    id: "psychological-horror",
    name: "Psychological Horror",
    parent: 10765,
    keywords: ["psychological horror"],
  },
  {
    id: "zombie",
    name: "Zombie",
    parent: 10765,
    keywords: ["zombie", "zombies"],
  },
  {
    id: "horror-anthology",
    name: "Horror Anthology",
    parent: 10765,
    keywords: ["horror anthology"],
  },

  // Action and Adventure
  {
    id: "spy",
    name: "Spy",
    parent: 10759,
    keywords: ["spy", "espionage"],
  },
  {
    id: "military",
    name: "Military",
    parent: 10759,
    keywords: ["military"],
  },
  {
    id: "martial-arts",
    name: "Martial Arts",
    parent: 10759,
    keywords: ["martial arts"],
  },
  {
    id: "survival",
    name: "Survival",
    parent: 10759,
    keywords: ["survival"],
  },

  // Romance
  {
    id: "romantic-drama",
    name: "Romantic Drama",
    parent: 18,
    keywords: ["romantic drama"],
  },
  {
    id: "teen-romance",
    name: "Teen Romance",
    parent: 18,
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

  // Reality
  {
    id: "competition",
    name: "Competition",
    parent: 10764,
    keywords: ["competition", "reality competition"],
  },

  // Family and Kids
  {
    id: "childrens-shows",
    name: "Children's Shows",
    parent: 10762,
    keywords: ["children's television"],
  },
  {
    id: "educational",
    name: "Educational",
    parent: 10762,
    keywords: ["educational television"],
  },
  {
    id: "family-adventure",
    name: "Family Adventure",
    parent: 10751,
    keywords: ["family adventure"],
  },
];

// --------------------------------------------------
// GENERAL HELPERS
// --------------------------------------------------

const normalizeTitle = (title) =>
  String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// --------------------------------------------------
// SITCOM VERIFICATION HELPERS
// --------------------------------------------------

// Exact-title verification for the six required sitcoms.
// This protects these titles if TMDB has incomplete or
// missing sitcom keywords for their records.

const isRequiredHollywoodSitcom = (series) => {
  const normalizedName = normalizeTitle(series.name);
  const normalizedOriginalName = normalizeTitle(
    series.original_name
  );

  return HOLLYWOOD_SITCOM_SEARCH_TITLES.some(
    (title) => {
      const normalizedRequiredTitle = normalizeTitle(title);

      return (
        normalizedName === normalizedRequiredTitle ||
        normalizedOriginalName === normalizedRequiredTitle
      );
    }
  );
};

// Cache TV keyword responses to avoid repeating requests
// for the same series during the same server process.

const sitcomKeywordCache = new Map();

// TMDB endpoint:
// GET /tv/{series_id}/keywords
//
// The endpoint returns a "results" array containing
// keyword objects with id and name properties.

const getSitcomKeywords = async (seriesId) => {
  if (sitcomKeywordCache.has(seriesId)) {
    return sitcomKeywordCache.get(seriesId);
  }

  try {
    const response = await tmdb.get(
      `/tv/${seriesId}/keywords`
    );

    const keywords = response.data.results || [];

    sitcomKeywordCache.set(seriesId, keywords);

    return keywords;
  } catch (error) {
    console.error(
      `TMDB sitcom keyword request failed (${seriesId}):`,
      error.response?.data || error.message
    );

    sitcomKeywordCache.set(seriesId, []);

    return [];
  }
};

// Verify a series as a sitcom.
//
// A series passes when:
// 1. It is one of the six explicitly required sitcoms; OR
// 2. TMDB associates it with a sitcom-related keyword.
//
// It must also have the Comedy genre.
// This prevents a keyword match alone from admitting
// unrelated non-comedy programmes.

const isVerifiedHollywoodSitcom = async (series, details) => {
  const isComedy = details.genres?.some(
    (genre) => Number(genre.id) === 35
  );

  if (!isComedy) {
    return false;
  }

  if (isRequiredHollywoodSitcom(details)) {
    return true;
  }

  const keywords = await getSitcomKeywords(details.id);

  return keywords.some((keyword) =>
    SITCOM_KEYWORD_PATTERN.test(keyword.name || "")
  );
};

// --------------------------------------------------
// INDIAN WEB SERIES HELPERS
// --------------------------------------------------

const isOttPlatformProduction = (series) => {
  const networks = series.networks || [];

  return networks.some((network) =>
    OTT_PLATFORM_PATTERN.test(network.name || "")
  );
};

const isTraditionalIndianTVProduction = (series) => {
  const networks = series.networks || [];

  return networks.some((network) =>
    INDIAN_TRADITIONAL_TV_NETWORK_PATTERN.test(
      network.name || ""
    )
  );
};

const hasTraditionalIndianTVDescription = (series) => {
  const overview = String(series.overview || "");

  return INDIAN_TRADITIONAL_TV_TEXT_PATTERN.test(overview);
};

const isIndianWebNetworkProduction = (series) => {
  const networks = series.networks || [];

  return networks.some((network) =>
    INDIAN_WEB_NETWORK_PATTERN.test(
      network.name || ""
    )
  );
};

const isIndianScriptedSeries = (series) => {
  const type = String(series.type || "")
    .trim()
    .toLowerCase();

  return INDIAN_ALLOWED_SERIES_TYPES.includes(type);
};

const hasExcludedIndianSeriesGenre = (series) => {
  const genres = series.genres || [];

  const genreIds = genres.map((genre) =>
    Number(genre.id)
  );

  return genreIds.some((genreId) =>
    INDIAN_EXCLUDED_GENRE_IDS.includes(genreId)
  );
};

const getIndianWebSeriesScore = (series) => {
  const rating = Number(series.vote_average) || 0;
  const voteCount = Number(series.vote_count) || 0;

  const seasons = Number(series.number_of_seasons) || 0;
  const episodes = Number(series.number_of_episodes) || 0;

  const runtimes = (series.episode_run_time || [])
    .map(Number)
    .filter((runtime) => runtime > 0);

  const averageRuntime =
    runtimes.length > 0
      ? runtimes.reduce((total, runtime) => total + runtime, 0) /
        runtimes.length
      : null;

  const ratingScore =
    rating * Math.log10(voteCount + 1);

  let formatScore = 0;

  if (episodes > 0 && episodes <= INDIAN_PREFERRED_MAX_EPISODES) {
    formatScore += 35;
  } else if (episodes > 0 && episodes <= 60) {
    formatScore += 20;
  } else if (episodes > 0 && episodes <= 80) {
    formatScore += 8;
  }

  if (seasons > 0 && seasons <= INDIAN_PREFERRED_MAX_SEASONS) {
    formatScore += 25;
  } else if (seasons > 0 && seasons <= 5) {
    formatScore += 12;
  }

  if (averageRuntime !== null) {
    if (averageRuntime <= INDIAN_PREFERRED_MAX_EPISODE_RUNTIME) {
      formatScore += 12;
    } else if (averageRuntime <= 70) {
      formatScore += 5;
    }
  }

  const platformScore = isOttPlatformProduction(series) ? 60 : 0;

  const webNetworkScore =
    isIndianWebNetworkProduction(series) ? 25 : 0;

  return (
    ratingScore +
    formatScore +
    platformScore +
    webNetworkScore
  );
};

const isEligibleIndianWebSeriesFormat = (series) => {
  if (hasExcludedIndianSeriesGenre(series)) {
    return false;
  }

  const episodes = Number(series.number_of_episodes);
  const seasons = Number(series.number_of_seasons);

  if (
    Number.isFinite(episodes) &&
    episodes >= INDIAN_MAX_EPISODES + 1
  ) {
    return false;
  }

  if (
    Number.isFinite(seasons) &&
    seasons >= INDIAN_MAX_SEASONS + 1
  ) {
    return false;
  }

  if (isTraditionalIndianTVProduction(series)) {
    return false;
  }

  if (hasTraditionalIndianTVDescription(series)) {
    return false;
  }

  return true;
};

// --------------------------------------------------
// HOLLYWOOD POPULARITY RANKING
// --------------------------------------------------

// English-original series receive a ranking advantage
// across every Hollywood genre.
//
// International productions remain eligible.
//
// Recognized international hits receive an additional
// bonus so that their popularity is not overshadowed
// by the English-language preference.

const isRecognizedHollywoodGlobalHit = (series) => {
  const normalizedName = normalizeTitle(series.name);
  const normalizedOriginalName = normalizeTitle(
    series.original_name
  );

  return HOLLYWOOD_GLOBAL_HIT_TITLES.some((title) => {
    const normalizedTitle = normalizeTitle(title);

    return (
      normalizedName === normalizedTitle ||
      normalizedOriginalName === normalizedTitle
    );
  });
};

const getHollywoodPopularityScore = (series) => {
  const popularity = Math.max(
    0,
    Number(series.popularity) || 0
  );

  const rating = Math.max(
    0,
    Number(series.vote_average) || 0
  );

  const voteCount = Math.max(
    0,
    Number(series.vote_count) || 0
  );

  const popularityScore =
    Math.log10(popularity + 1) * 25;

  const ratingScore =
    rating * Math.log10(voteCount + 1) * 2;

  const languageBonus =
    series.original_language === "en"
      ? HOLLYWOOD_ENGLISH_LANGUAGE_BONUS
      : 0;

  const globalHitBonus =
    isRecognizedHollywoodGlobalHit(series)
      ? HOLLYWOOD_GLOBAL_HIT_BONUS
      : 0;

  return (
    popularityScore +
    ratingScore +
    languageBonus +
    globalHitBonus
  );
};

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
// TARGETED SERIES SEARCH
// --------------------------------------------------

const searchTargetedSeries = async (titles) => {
  if (!titles || titles.length === 0) {
    return [];
  }

  const searchResponses = await Promise.all(
    titles.map(async (title) => {
      try {
        const response = await tmdb.get("/search/tv", {
          params: {
            query: title,
            page: 1,
            include_adult: false,
          },
        });

        const results = response.data.results || [];

        const normalizedSearchTitle =
          normalizeTitle(title);

        const exactMatches = results.filter((series) => {
          const resultTitle =
            normalizeTitle(series.name);

          const originalTitle =
            normalizeTitle(series.original_name);

          return (
            resultTitle === normalizedSearchTitle ||
            originalTitle === normalizedSearchTitle
          );
        });

        if (exactMatches.length === 0) {
          console.warn(
            `[TARGETED TV SEARCH] No exact TMDB match for "${title}".`,
            {
              returnedResults: results.slice(0, 5).map((series) => ({
                id: series.id,
                name: series.name,
                original_name: series.original_name,
                original_language: series.original_language,
                first_air_date: series.first_air_date,
              })),
            }
          );
        } else {
          console.log(
            `[TARGETED TV SEARCH] Found exact match for "${title}":`,
            exactMatches.map((series) => ({
              id: series.id,
              name: series.name,
              original_name: series.original_name,
              original_language: series.original_language,
              first_air_date: series.first_air_date,
            }))
          );
        }

        return exactMatches;
      } catch (error) {
        console.error(
          `TMDB targeted TV search failed (${title}):`,
          error.response?.data || error.message
        );

        return [];
      }
    })
  );

  return searchResponses.flat();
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
// GET /api/series/genres
// --------------------------------------------------

router.get("/genres", async (req, res) => {
  try {
    const response = await tmdb.get("/genre/tv/list", {
      params: {
        language: "en",
      },
    });

    const genres = response.data.genres
      .filter((genre) => genre.id !== 10766)
      .concat({
        id: SITCOM_GENRE_ID,
        name: "Sitcoms",
      });

    return res.status(200).json({
      success: true,
      genres,
      subgenres: SUBGENRES.map((subgenre) => ({
        id: subgenre.id,
        name: subgenre.name,
        parent: subgenre.parent,
      })),
    });
  } catch (error) {
    console.error(
      "TMDB TV genres error:",
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch TV-series genres.",
    });
  }
});

// --------------------------------------------------
// GET /api/series
// --------------------------------------------------

router.get("/", async (req, res) => {
  try {
    const {
      genres,
      subgenres,
      industry,
      page = 1,
    } = req.query;

    // --------------------------------------------------
    // VALIDATE INDUSTRY
    // --------------------------------------------------

    if (!industry || !INDUSTRIES[industry]) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid TV-series industry.",
      });
    }

    const selectedIndustry = INDUSTRIES[industry];

    const isIndianIndustry =
      Boolean(selectedIndustry.originalLanguage);

    // --------------------------------------------------
    // VALIDATE MAIN GENRES
    // --------------------------------------------------

    let selectedMainGenreIds = [];
    let selectedGenreIds = [];
    let isSitcomMode = false;

    if (!isIndianIndustry) {
      if (!genres) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one TV-series genre.",
        });
      }

      selectedMainGenreIds = genres
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

      if (selectedMainGenreIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please select at least one TV-series genre.",
        });
      }

      if (
        new Set(selectedMainGenreIds).size !==
        selectedMainGenreIds.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Duplicate TV-series genres are not allowed.",
        });
      }

      isSitcomMode =
        selectedMainGenreIds.includes(SITCOM_GENRE_ID);

      const otherGenreIds = selectedMainGenreIds.filter(
        (id) => id !== SITCOM_GENRE_ID
      );

      const validGenres = otherGenreIds.every(
        (id) => /^\d+$/.test(id)
      );

      if (!validGenres) {
        return res.status(400).json({
          success: false,
          message: "Invalid TV-series genre selection.",
        });
      }

      selectedGenreIds = otherGenreIds.map(Number);
    }

    // --------------------------------------------------
    // VALIDATE SUBGENRES
    // --------------------------------------------------

    let selectedSubgenreIds = [];
    let subgenreDefinitions = [];

    if (!isIndianIndustry) {
      selectedSubgenreIds = subgenres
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
          message: "Duplicate TV-series subgenres are not allowed.",
        });
      }

      if (
        isSitcomMode &&
        selectedSubgenreIds.length > 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Sitcoms does not support subgenre filters.",
        });
      }

      subgenreDefinitions = selectedSubgenreIds.map(
        (id) =>
          SUBGENRES.find((subgenre) => subgenre.id === id)
      );

      if (subgenreDefinitions.some((subgenre) => !subgenre)) {
        return res.status(400).json({
          success: false,
          message: "Invalid TV-series subgenre selection.",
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
      sort_by: "popularity.desc",
    };

    // --------------------------------------------------
    // INDIAN INDUSTRY DISCOVERY FILTERS
    // --------------------------------------------------

    if (isIndianIndustry) {
      discoverParams.with_original_language =
        selectedIndustry.originalLanguage;

      discoverParams["first_air_date.gte"] =
        INDIAN_MIN_FIRST_AIR_DATE;

      discoverParams["vote_average.gte"] =
        INDIAN_MIN_RATING;

      discoverParams.without_genres = "10766";
    }

    // --------------------------------------------------
    // HOLLYWOOD GENRE FILTERS
    // --------------------------------------------------

    if (!isIndianIndustry && selectedGenreIds.length > 0) {
      discoverParams.with_genres =
        selectedGenreIds.join(",");
    }

    // --------------------------------------------------
    // SITCOM DISCOVERY
    // --------------------------------------------------

    if (isSitcomMode) {
      discoverParams.with_genres = "35";

      discoverParams["vote_count.gte"] =
        SITCOM_MIN_VOTE_COUNT;

      discoverParams["vote_average.gte"] =
        SITCOM_MIN_RATING;
    }

    // --------------------------------------------------
    // OTHER GENRE SUBGENRE FILTERS
    // --------------------------------------------------

    if (
      !isIndianIndustry &&
      !isSitcomMode &&
      subgenreDefinitions.length > 0
    ) {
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
            "No TMDB keyword IDs found for subgenres:",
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
    // BROAD GENRE QUALITY FILTER
    // --------------------------------------------------

    if (
      !isIndianIndustry &&
      !isSitcomMode &&
      selectedSubgenreIds.length === 0
    ) {
      discoverParams["vote_count.gte"] = 50;
    }

    // --------------------------------------------------
    // FETCH SERIES PAGES
    // --------------------------------------------------

    const firstResponse = await tmdb.get(
      "/discover/tv",
      {
        params: {
          ...discoverParams,
          page: pageNumber,
        },
      }
    );

    const totalPages = firstResponse.data.total_pages || 0;

    let discoveredSeries = [
      ...(firstResponse.data.results || []),
    ];

    let pagesFetched = 1;

    const maximumPages = Math.min(
      totalPages,
      SERIES_PAGES_TO_FETCH
    );

    if (maximumPages > 1) {
      const additionalPageNumbers = Array.from(
        {
          length: maximumPages - 1,
        },
        (_, index) => pageNumber + index + 1
      ).filter((page) => page <= totalPages);

      const additionalResponses = await Promise.all(
        additionalPageNumbers.map((page) =>
          tmdb.get("/discover/tv", {
            params: {
              ...discoverParams,
              page,
            },
          })
        )
      );

      additionalResponses.forEach((response) => {
        discoveredSeries.push(
          ...(response.data.results || [])
        );
      });

      pagesFetched += additionalResponses.length;
    }

    // --------------------------------------------------
    // TARGETED SEARCHES
    // --------------------------------------------------

    if (industry === "mollywood") {
      const targetedMollywoodSeries =
        await searchTargetedSeries(
          MOLLYWOOD_TARGETED_SEARCH_TITLES
        );

      discoveredSeries.push(
        ...targetedMollywoodSeries
      );

      console.log(
        "[MOLLYWOOD TARGETED SEARCH] Secret Stories: Roslin candidates added:",
        targetedMollywoodSeries.map((series) => ({
          id: series.id,
          name: series.name,
          original_name: series.original_name,
          original_language: series.original_language,
          first_air_date: series.first_air_date,
        }))
      );
    }

    if (isSitcomMode && industry === "hollywood") {
      const targetedSitcoms =
        await searchTargetedSeries(
          HOLLYWOOD_SITCOM_SEARCH_TITLES
        );

      discoveredSeries.push(
        ...targetedSitcoms
      );
    }

    // --------------------------------------------------
    // REMOVE DUPLICATES
    // --------------------------------------------------

    const uniqueSeries = [
      ...new Map(
        discoveredSeries.map((series) => [
          series.id,
          series,
        ])
      ).values(),
    ];

    // --------------------------------------------------
    // VERIFY ALL SELECTED MAIN GENRES
    // --------------------------------------------------

    const genreMatchedSeries = isIndianIndustry
      ? uniqueSeries
      : uniqueSeries.filter(
          (series) =>
            selectedGenreIds.every((genreId) =>
              series.genre_ids?.includes(genreId)
            )
        );

    // --------------------------------------------------
    // FETCH SERIES DETAILS
    // --------------------------------------------------

    const normalizedRoslinTitle =
      normalizeTitle("Secret Stories: Roslin");

    const targetedSeriesIds = new Set(
      discoveredSeries
        .filter((series) =>
          industry === "mollywood"
            ? normalizeTitle(series.name) === normalizedRoslinTitle ||
              normalizeTitle(series.original_name) === normalizedRoslinTitle
            : false
        )
        .map((series) => series.id)
    );

    const detailedSeries = await mapWithConcurrency(
      genreMatchedSeries,
      DETAIL_REQUEST_CONCURRENCY,
      async (series) => {
        const isTargetedRoslin =
          industry === "mollywood" &&
          targetedSeriesIds.has(series.id);

        const rejectTargetedRoslin = (reason, details) => {
          if (isTargetedRoslin) {
            console.warn(
              `[ROSLIN VALIDATION] Rejected: ${reason}`,
              details || {}
            );
          }

          return null;
        };

        try {
          const detailsResponse = await tmdb.get(
            `/tv/${series.id}`,
            {
              params: {
                language: "en-US",
              },
            }
          );

          const details = detailsResponse.data;

          // --------------------------------------------------
          // INDIAN INDUSTRY VERIFICATION
          // --------------------------------------------------

          if (isIndianIndustry) {
            if (
              details.original_language !==
              selectedIndustry.originalLanguage
            ) {
              if (isTargetedRoslin) {
                return rejectTargetedRoslin(
                  "Original language does not match Mollywood.",
                  {
                    original_language: details.original_language,
                  }
                );
              }

              return null;
            }

            if (
              !details.first_air_date ||
              details.first_air_date <
                INDIAN_MIN_FIRST_AIR_DATE
            ) {
              if (isTargetedRoslin) {
                return rejectTargetedRoslin(
                  "First air date is missing or before 1991.",
                  {
                    first_air_date: details.first_air_date,
                  }
                );
              }

              return null;
            }

            if (
              Number(details.vote_average) <
              INDIAN_MIN_RATING
            ) {
              if (isTargetedRoslin) {
                return rejectTargetedRoslin(
                  "TMDB rating is below 5.0.",
                  {
                    vote_average: details.vote_average,
                    vote_count: details.vote_count,
                  }
                );
              }

              return null;
            }

            if (!isIndianScriptedSeries(details)) {
              if (isTargetedRoslin) {
                return rejectTargetedRoslin(
                  "Series type is not Scripted or Miniseries.",
                  {
                    type: details.type,
                  }
                );
              }

              return null;
            }

            if (!isEligibleIndianWebSeriesFormat(details)) {
              if (isTargetedRoslin) {
                return rejectTargetedRoslin(
                  "Series failed the web-series format check.",
                  {
                    genres: details.genres,
                    number_of_episodes: details.number_of_episodes,
                    number_of_seasons: details.number_of_seasons,
                    networks: details.networks,
                    overview: details.overview,
                    isOttProduction:
                      isOttPlatformProduction(details),
                    traditionalNetwork:
                      isTraditionalIndianTVProduction(details),
                    traditionalDescription:
                      hasTraditionalIndianTVDescription(details),
                  }
                );
              }

              if (
                isTraditionalIndianTVProduction(details) ||
                hasTraditionalIndianTVDescription(details)
              ) {
                console.log(
                  "[INDIAN SERIES FILTER] Rejected traditional TV production:",
                  {
                    id: details.id,
                    name: details.name,
                    original_language: details.original_language,
                    networks: details.networks?.map(
                      (network) => network.name
                    ),
                    isOttProduction:
                      isOttPlatformProduction(details),
                    traditionalNetwork:
                      isTraditionalIndianTVProduction(details),
                    traditionalDescription:
                      hasTraditionalIndianTVDescription(details),
                  }
                );
              }

              return null;
            }

            if (isTargetedRoslin) {
              console.log(
                "[ROSLIN VALIDATION] Passed all Indian eligibility checks.",
                {
                  id: details.id,
                  name: details.name,
                  original_language: details.original_language,
                  first_air_date: details.first_air_date,
                  vote_average: details.vote_average,
                  vote_count: details.vote_count,
                  type: details.type,
                  genres: details.genres,
                  number_of_episodes: details.number_of_episodes,
                  number_of_seasons: details.number_of_seasons,
                  networks: details.networks,
                }
              );
            }
          }

          // --------------------------------------------------
          // HOLLYWOOD INDUSTRY VERIFICATION
          // --------------------------------------------------

          if (industry === "hollywood") {
            const isIndianProduction =
              details.production_countries?.some(
                (country) => country.iso_3166_1 === "IN"
              );

            if (isIndianProduction) {
              return null;
            }
          }

          // --------------------------------------------------
          // SITCOM VERIFICATION
          // --------------------------------------------------

          let verifiedSitcom = false;

          if (isSitcomMode) {
            verifiedSitcom =
              await isVerifiedHollywoodSitcom(
                series,
                details
              );

            if (!verifiedSitcom) {
              return null;
            }
          }

          return {
            id: details.id,
            name: details.name,
            overview: details.overview,
            poster_path: details.poster_path,
            backdrop_path: details.backdrop_path,
            first_air_date: details.first_air_date,
            last_air_date: details.last_air_date,
            vote_average: details.vote_average,
            vote_count: details.vote_count,
            popularity: details.popularity,
            genre_ids: details.genres?.map(
              (genre) => genre.id
            ) || series.genre_ids || [],
            genres: details.genres,
            episode_run_time: details.episode_run_time,
            number_of_seasons: details.number_of_seasons,
            number_of_episodes: details.number_of_episodes,
            status: details.status,
            type: details.type,
            original_language: details.original_language,
            spoken_languages: details.spoken_languages,
            networks: details.networks || [],
            production_companies:
              details.production_companies || [],
            is_sitcom: verifiedSitcom,
          };
        } catch (error) {
          console.error(
            `TV-series details error (${series.id}):`,
            error.response?.data || error.message
          );

          if (isTargetedRoslin) {
            console.error(
              "[ROSLIN VALIDATION] TMDB detail request failed."
            );
          }

          return null;
        }
      }
    );

    // --------------------------------------------------
    // FINAL FILTER AND SORT
    // --------------------------------------------------

    let filteredSeries = detailedSeries.filter(Boolean);

    if (isIndianIndustry) {
      filteredSeries = filteredSeries.filter(
        (series) =>
          series.original_language ===
            selectedIndustry.originalLanguage &&
          series.first_air_date >=
            INDIAN_MIN_FIRST_AIR_DATE &&
          Number(series.vote_average) >=
            INDIAN_MIN_RATING &&
          isIndianScriptedSeries(series) &&
          isEligibleIndianWebSeriesFormat(series)
      );

      filteredSeries.sort((a, b) => {
        const scoreA = getIndianWebSeriesScore(a);
        const scoreB = getIndianWebSeriesScore(b);

        return scoreB - scoreA;
      });
    } else if (industry === "hollywood") {
      if (isSitcomMode) {
        filteredSeries = filteredSeries.filter(
          (series) =>
            series.is_sitcom === true &&
            Number(series.vote_count) >=
              SITCOM_MIN_VOTE_COUNT &&
            Number(series.vote_average) >=
              SITCOM_MIN_RATING
        );
      }

      // English-original preference and international
      // global-hit recognition both apply here.
      //
      // This is shared by every Hollywood genre, including
      // Sitcoms, rather than being limited to one category.

      filteredSeries.sort((a, b) => {
        const scoreA =
          getHollywoodPopularityScore(a);

        const scoreB =
          getHollywoodPopularityScore(b);

        return scoreB - scoreA;
      });
    }

    // --------------------------------------------------
    // RESPONSE
    // --------------------------------------------------

    return res.status(200).json({
      success: true,
      industry,
      page: pageNumber,
      total_pages: totalPages,
      total_results: filteredSeries.length,
      tmdb_total_results: firstResponse.data.total_results,
      pages_fetched: pagesFetched,
      series: filteredSeries,
    });
  } catch (error) {
    console.error(
      "TMDB TV discovery error:",
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch TV series.",
    });
  }
});

module.exports = router;