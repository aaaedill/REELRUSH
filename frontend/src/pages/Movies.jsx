import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Clapperboard,
  Film,
  LoaderCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  X,
} from "lucide-react";

import { fetchMovieGenres, fetchMovies } from "../services/api";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
const EASE = [0.22, 1, 0.36, 1];

// --------------------------------------------------
// MOVIE THEME
// --------------------------------------------------

const MOVIE_ACCENT = "#00A8E0";
const MOVIE_ACCENT_RGB = "0,168,224";

// --------------------------------------------------
// MOVIE INDUSTRIES
// --------------------------------------------------

const MOVIE_INDUSTRIES = [
  {
    id: "mollywood",
    name: "MOLLYWOOD",
    language: "Malayalam Cinema",
    description: "Discover the best of Malayalam cinema.",
  },
  {
    id: "bollywood",
    name: "BOLLYWOOD",
    language: "Hindi Cinema",
    description: "Discover the best of Hindi cinema.",
  },
  {
    id: "kollywood",
    name: "KOLLYWOOD",
    language: "Tamil Cinema",
    description: "Discover the best of Tamil cinema.",
  },
  {
    id: "hollywood",
    name: "HOLLYWOOD",
    language: "International Cinema",
    description: "Explore the best movies from around the world.",
  },
];

// Shared chip styling. Hover styles only apply on devices that really hover,
// so touch screens never get a "stuck" hover state after a tap.
const chipBase =
  "inline-flex max-w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 rounded-full border text-center font-medium leading-tight transition-[border-color,background-color,color,box-shadow] duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60";

const chipIdle =
  "border-white/10 bg-white/[0.035] text-white/60 [@media(hover:hover)]:hover:border-[#00A8E0]/50 [@media(hover:hover)]:hover:bg-[#00A8E0]/10 [@media(hover:hover)]:hover:text-white";

function Movies() {
  const navigate = useNavigate();

  const spinTimerRef = useRef(null);
  const shuffleSectionRef = useRef(null);
  const genreSectionRef = useRef(null);

  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const [genres, setGenres] = useState([]);
  const [subgenres, setSubgenres] = useState([]);

  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedSubgenres, setSelectedSubgenres] = useState([]);

  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [previewMovie, setPreviewMovie] = useState(null);

  const [loadingGenres, setLoadingGenres] = useState(false);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const [error, setError] = useState("");

  const busy = spinning || loadingMovies || preparing;

  const activeIndustry =
    MOVIE_INDUSTRIES.find(
      (industry) => industry.id === selectedIndustry
    ) || MOVIE_INDUSTRIES[3];

  const hasOutput =
    preparing ||
    spinning ||
    selectedMovie !== null ||
    error !== "";

  // --------------------------------------------------
  // LOAD INDUSTRY-SPECIFIC MOVIE GENRES AND SUBGENRES
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadGenres = async () => {
      if (!selectedIndustry) {
        setGenres([]);
        setSubgenres([]);
        setLoadingGenres(false);
        return;
      }

      try {
        setLoadingGenres(true);

        setGenres([]);
        setSubgenres([]);

        const data = await fetchMovieGenres(selectedIndustry);

        if (cancelled) return;

        setGenres(data.genres || []);
        setSubgenres(data.subgenres || []);
      } catch (error) {
        if (cancelled) return;

        console.error("Industry-specific genre loading error:", error);

        setGenres([]);
        setSubgenres([]);

        setError(
          error.response?.data?.message ||
            `Unable to load ${selectedIndustry} movie genres. Please try again.`
        );
      } finally {
        if (!cancelled) {
          setLoadingGenres(false);
        }
      }
    };

    loadGenres();

    return () => {
      cancelled = true;
    };
  }, [selectedIndustry]);

  // --------------------------------------------------
  // CLEAR ANIMATION TIMER ON UNMOUNT
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) {
        clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  // --------------------------------------------------
  // AUTOMATICALLY SCROLL TO OUTPUT
  // --------------------------------------------------

  useEffect(() => {
    if (!preparing && !spinning && !selectedMovie && !error) {
      return;
    }

    const scrollTimer = setTimeout(() => {
      shuffleSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, 550);

    return () => {
      clearTimeout(scrollTimer);
    };
  }, [preparing, spinning, selectedMovie, error]);

  // --------------------------------------------------
  // SELECT MOVIE INDUSTRY
  // --------------------------------------------------

  const handleIndustrySelect = (industryId) => {
    if (busy) return;

    if (selectedIndustry === industryId) return;

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }

    setSelectedIndustry(industryId);

    // Clear previous genre and subgenre selections.

    setGenres([]);
    setSubgenres([]);

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    // Clear previous results.

    setSelectedMovie(null);
    setPreviewMovie(null);
    setMovies([]);
    setError("");

    setTimeout(() => {
      genreSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 350);
  };

  // --------------------------------------------------
  // CHANGE MOVIE INDUSTRY
  // --------------------------------------------------

  const handleChangeIndustry = () => {
    if (busy) return;

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }

    // Return to the industry selection screen.

    setSelectedIndustry(null);

    // Reset all previous selections and results.

    setGenres([]);
    setSubgenres([]);

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    setSelectedMovie(null);
    setPreviewMovie(null);
    setMovies([]);
    setError("");

    // Stop any remaining loading/preparation state.

    setPreparing(false);
    setLoadingMovies(false);
    setSpinning(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // SCROLL BACK TO GENRES
  // --------------------------------------------------

  const scrollToGenres = () => {
    genreSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // --------------------------------------------------
  // SELECT OR DESELECT MAIN GENRES
  // --------------------------------------------------

  const toggleGenre = (genreId) => {
    if (busy || !selectedIndustry) {
      return;
    }

    const isAlreadySelected = selectedGenres.includes(genreId);

    setSelectedGenres((previous) =>
      isAlreadySelected
        ? previous.filter((id) => id !== genreId)
        : [...previous, genreId]
    );

    // If a main genre is deselected, remove all
    // subgenres belonging to that parent genre.

    if (isAlreadySelected) {
      setSelectedSubgenres((previous) =>
        previous.filter((subgenreId) => {
          const definition = subgenres.find(
            (subgenre) => subgenre.id === subgenreId
          );

          return definition?.parent !== genreId;
        })
      );
    }

    setSelectedMovie(null);
    setPreviewMovie(null);
    setMovies([]);
    setError("");

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
  };

  // --------------------------------------------------
  // SELECT OR DESELECT SUBGENRES
  // --------------------------------------------------

  const toggleSubgenre = (subgenreId) => {
    if (busy) {
      return;
    }

    const definition = subgenres.find(
      (subgenre) => subgenre.id === subgenreId
    );

    if (!definition) return;

    // A subgenre can only be selected when its
    // parent main genre is currently selected.

    if (!selectedGenres.includes(definition.parent)) {
      return;
    }

    setSelectedSubgenres((previous) =>
      previous.includes(subgenreId)
        ? previous.filter((id) => id !== subgenreId)
        : [...previous, subgenreId]
    );

    setSelectedMovie(null);
    setPreviewMovie(null);
    setMovies([]);
    setError("");

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
  };

  // --------------------------------------------------
  // CLEAR SELECTED GENRES AND SUBGENRES
  // --------------------------------------------------

  const clearGenres = () => {
    if (busy) return;

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    setSelectedMovie(null);
    setPreviewMovie(null);
    setMovies([]);
    setError("");

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
  };

  // --------------------------------------------------
  // ANIMATED POSTER SHUFFLE
  // --------------------------------------------------

  const startPosterShuffle = (
    movieList,
    winningMovie,
    startingIndex
  ) => {
    if (!movieList.length) return;

    setSelectedMovie(null);
    setPreviewMovie(null);
    setSpinning(true);

    let step = 0;

    const totalSteps = 25;

    const animate = () => {
      if (step >= totalSteps) {
        setPreviewMovie(winningMovie);

        spinTimerRef.current = setTimeout(() => {
          setPreviewMovie(null);
          setSelectedMovie(winningMovie);
          setSpinning(false);
          spinTimerRef.current = null;
        }, 800);

        return;
      }

      const currentIndex = (startingIndex + step) % movieList.length;

      setPreviewMovie(movieList[currentIndex]);

      const progress = step / (totalSteps - 1);

      const delay = 55 + Math.pow(progress, 2) * 360;

      step += 1;

      spinTimerRef.current = setTimeout(animate, delay);
    };

    animate();
  };

  // --------------------------------------------------
  // FETCH MOVIES AND START ANIMATION
  // --------------------------------------------------

  const handleSpin = async () => {
    if (busy) {
      return;
    }

    if (!selectedIndustry) {
      setError("Please select a movie industry first.");
      return;
    }

    if (selectedGenres.length === 0) {
      setError("Choose at least one genre to continue.");
      return;
    }

    try {
      setSelectedMovie(null);
      setPreviewMovie(null);
      setError("");

      // Render the preparation area.

      setPreparing(true);

      let availableMovies = movies;

      // Fetch movies only when there are no cached results.

      if (availableMovies.length === 0) {
        setLoadingMovies(true);

        const response = await fetchMovies(
          selectedGenres,
          selectedSubgenres,
          selectedIndustry
        );

        availableMovies = response.movies || [];

        setMovies(availableMovies);

        setLoadingMovies(false);
      }

      if (availableMovies.length === 0) {
        setPreparing(false);

        setError(
          "No movies found for these genres and subgenres. Try selecting different filters."
        );

        return;
      }

      // Give the preparation screen time to appear.

      await new Promise((resolve) => {
        setTimeout(resolve, 750);
      });

      // Select the winning movie.

      const randomIndex = Math.floor(
        Math.random() * availableMovies.length
      );

      const winningMovie = availableMovies[randomIndex];

      // Choose a random starting position.

      const startingIndex = Math.floor(
        Math.random() * availableMovies.length
      );

      setPreparing(false);

      // Start the poster shuffle in the same output area.

      startPosterShuffle(availableMovies, winningMovie, startingIndex);
    } catch (error) {
      console.error("Movie loading error:", error);

      setPreparing(false);

      setError(
        error.response?.data?.message ||
          "Unable to find movies. Please try again."
      );
    } finally {
      setLoadingMovies(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative min-h-screen overflow-x-clip bg-black text-white antialiased selection:bg-[#00A8E0]/40 selection:text-white"
        style={{
          "--accent": MOVIE_ACCENT,
          "--accent-rgb": MOVIE_ACCENT_RGB,
        }}
      >
        {/* Ambient accent glow (decorative) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[60svh] bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(0,168,224,0.10),transparent_70%)]"
        />

        {/* Header */}
        <header className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-white/[0.07] px-4 py-3.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-4 lg:px-12 lg:py-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group flex w-fit cursor-pointer items-center gap-1.5 rounded-md text-[11px] font-medium text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 sm:gap-2 sm:text-xs lg:text-sm"
          >
            <ArrowLeft
              size={18}
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 lg:h-[18px] lg:w-[18px]"
            />
            <span className="hidden min-[400px]:inline">Back to home</span>
            <span className="min-[400px]:hidden">Back</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="REELRUSH home"
            className="flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-black tracking-[0.14em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 sm:gap-2 sm:text-lg sm:tracking-[0.18em] lg:text-2xl"
          >
            <Clapperboard
              size={25}
              className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-[25px] lg:w-[25px]"
              style={{ color: MOVIE_ACCENT }}
            />
            REELRUSH
          </button>

          <div
            className="hidden items-center gap-2 justify-self-end rounded-full border px-3 py-1.5 sm:flex lg:px-4 lg:py-2"
            style={{
              borderColor: `rgba(${MOVIE_ACCENT_RGB},0.2)`,
              backgroundColor: `rgba(${MOVIE_ACCENT_RGB},0.1)`,
            }}
          >
            <Film size={15} style={{ color: MOVIE_ACCENT }} />

            <span
              className="text-[10px] font-semibold tracking-wider lg:text-xs"
              style={{ color: MOVIE_ACCENT }}
            >
              MOVIE MODE
            </span>
          </div>
        </header>

        {/* Main content */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-6 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:pt-8 lg:px-12 lg:pt-12">
          {/* --------------------------------------------------
              INDUSTRY SELECTION
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {!selectedIndustry && (
              <motion.div
                key="movie-industry-selection"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="mx-auto mb-8 max-w-4xl sm:mb-10 lg:mb-14"
              >
                <div className="mb-5 text-center sm:mb-6 lg:mb-8">
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                    style={{ color: MOVIE_ACCENT }}
                  >
                    CHOOSE YOUR CINEMA
                  </p>

                  <h1 className="mt-2 text-balance text-xl font-black min-[390px]:text-2xl sm:mt-3 sm:text-3xl lg:text-5xl">
                    What kind of movies?
                  </h1>

                  <p className="mx-auto mt-2 max-w-lg text-pretty text-xs leading-5 text-white/40 sm:mt-3 sm:text-sm sm:leading-6 lg:text-base">
                    Pick your cinema industry and discover your next movie.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                  {MOVIE_INDUSTRIES.map((industry, index) => (
                    <motion.button
                      key={industry.id}
                      type="button"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.08 + index * 0.07,
                        ease: EASE,
                      }}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleIndustrySelect(industry.id)}
                      disabled={busy}
                      className="group relative cursor-pointer touch-manipulation overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.025] p-3.5 text-left transition-[border-color,background-color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:border-[#00A8E0]/50 [@media(hover:hover)]:hover:bg-[#00A8E0]/[0.04] [@media(hover:hover)]:hover:shadow-[0_14px_44px_rgba(0,168,224,0.14)] sm:rounded-2xl sm:p-5 lg:p-6"
                    >
                      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#00A8E0] opacity-0 blur-[60px] transition-opacity duration-300 group-hover:opacity-30" />

                      <div className="relative z-10 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="min-w-0">
                          <p className="break-words text-sm font-black tracking-[0.08em] text-[#00A8E0] sm:text-lg sm:tracking-[0.12em] lg:text-2xl">
                            {industry.name}
                          </p>

                          <p className="mt-1.5 text-xs font-semibold text-white/80 sm:mt-2 sm:text-sm">
                            {industry.language}
                          </p>

                          <p className="mt-1.5 text-pretty text-[11px] leading-4 text-white/40 sm:mt-2 sm:text-xs sm:leading-5">
                            {industry.description}
                          </p>
                        </div>

                        <div className="order-first flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#00A8E0]/20 bg-[#00A8E0]/[0.07] transition-[border-color,background-color,transform] duration-300 group-hover:rotate-6 group-hover:border-[#00A8E0]/50 group-hover:bg-[#00A8E0]/15 sm:order-none sm:h-10 sm:w-10">
                          <Film size={17} className="text-[#00A8E0]" />
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* --------------------------------------------------
              SELECTED INDUSTRY: COMPACT BAR
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {selectedIndustry && (
              <motion.div
                key={`selected-industry-${selectedIndustry}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="mx-auto mb-5 max-w-4xl sm:mb-7 lg:mb-9"
              >
                <div
                  className="flex items-center justify-between gap-3 rounded-xl border py-2 pl-2.5 pr-2 sm:rounded-2xl sm:py-2.5 sm:pl-3 sm:pr-2.5"
                  style={{
                    borderColor: `rgba(${MOVIE_ACCENT_RGB},0.22)`,
                    backgroundColor: `rgba(${MOVIE_ACCENT_RGB},0.06)`,
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9"
                      style={{
                        backgroundColor: `rgba(${MOVIE_ACCENT_RGB},0.16)`,
                      }}
                    >
                      <Film
                        size={16}
                        className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
                        style={{ color: MOVIE_ACCENT }}
                      />
                    </div>

                    <div className="min-w-0 leading-tight">
                      <h2
                        className="truncate text-[13px] font-black tracking-[0.1em] sm:text-base"
                        style={{ color: MOVIE_ACCENT }}
                      >
                        {activeIndustry.name}
                      </h2>

                      <p className="mt-0.5 truncate text-[11px] text-white/45 sm:text-xs">
                        {activeIndustry.language}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleChangeIndustry}
                    disabled={busy}
                    aria-label="Change industry"
                    className="group flex min-h-9 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[#00A8E0]/30 bg-[#00A8E0]/10 px-3 text-[10px] font-bold tracking-wider text-white/75 transition-[background-color,color,border-color] duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:border-[#00A8E0]/60 [@media(hover:hover)]:hover:bg-[#00A8E0]/20 [@media(hover:hover)]:hover:text-white sm:min-h-10 sm:gap-2 sm:px-4 sm:text-[11px]"
                  >
                    <RotateCcw
                      size={13}
                      className="transition-transform duration-500 group-hover:-rotate-180"
                    />
                    <span className="min-[400px]:hidden">CHANGE</span>
                    <span className="hidden min-[400px]:inline">
                      CHANGE INDUSTRY
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* --------------------------------------------------
              GENRE SELECTION
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {selectedIndustry && (
              <motion.div
                key={`genres-${selectedIndustry}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
              >
                <div
                  ref={genreSectionRef}
                  className="mx-auto max-w-4xl scroll-mt-20"
                >
                  <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6 lg:mb-7">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-[0.2em] text-[#00A8E0] sm:text-[11px] lg:text-xs">
                        STEP 01 · {activeIndustry.name}
                      </p>

                      <h2 className="mt-1.5 text-lg font-bold sm:mt-2 sm:text-2xl lg:text-3xl">
                        Pick your genres
                      </h2>

                      <p className="mt-1.5 text-pretty text-xs leading-5 text-white/40 sm:mt-2 sm:text-sm">
                        Choose one or more genres available in{" "}
                        {activeIndustry.language}.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={clearGenres}
                      disabled={selectedGenres.length === 0 || busy}
                      className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold text-white/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white sm:gap-2 sm:text-xs"
                    >
                      <RotateCcw size={14} />
                      Clear
                      <span className="hidden min-[400px]:inline">
                        selection
                      </span>
                    </button>
                  </div>

                  {/* Main genres */}
                  {loadingGenres ? (
                    <div
                      role="status"
                      aria-label={`Loading ${activeIndustry.name} genres`}
                      className="flex flex-wrap gap-2 sm:gap-2.5 lg:gap-3"
                    >
                      {[84, 104, 76, 120, 92, 70, 110, 88, 98, 74].map(
                        (width, index) => (
                          <span
                            key={index}
                            style={{ width }}
                            className="h-10 animate-pulse rounded-full border border-white/[0.06] bg-white/[0.04] sm:h-11"
                          />
                        )
                      )}
                    </div>
                  ) : genres.length === 0 ? (
                    <div className="flex min-h-28 flex-col items-center justify-center gap-3 text-center sm:min-h-40">
                      <Film size={26} className="text-white/25" />

                      <p className="text-xs text-white/50 sm:text-sm">
                        No genres are currently available for{" "}
                        {activeIndustry.name}.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndustry(null);
                          setError("");
                        }}
                        className="min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-[#00A8E0] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70"
                      >
                        Choose another industry
                      </button>
                    </div>
                  ) : (
                    <div
                      role="group"
                      aria-label="Genres"
                      className="flex flex-wrap gap-2 sm:gap-2.5 lg:gap-3"
                    >
                      {genres.map((genre, index) => {
                        const active = selectedGenres.includes(genre.id);

                        return (
                          <motion.button
                            key={genre.id}
                            type="button"
                            aria-pressed={active}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.35,
                              delay: Math.min(index * 0.025, 0.5),
                              ease: EASE,
                            }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => toggleGenre(genre.id)}
                            disabled={busy}
                            className={`${chipBase} min-h-10 px-3.5 py-2 text-xs sm:min-h-11 sm:px-4 sm:text-sm lg:px-5 ${
                              active
                                ? "border-[#00A8E0] bg-[#00A8E0] text-white shadow-[0_0_25px_rgba(0,168,224,0.25)]"
                                : chipIdle
                            }`}
                          >
                            <AnimatePresence initial={false}>
                              {active && (
                                <motion.span
                                  key="check"
                                  initial={{ width: 0, opacity: 0 }}
                                  animate={{ width: 14, opacity: 1 }}
                                  exit={{ width: 0, opacity: 0 }}
                                  transition={{ duration: 0.18 }}
                                  className="flex shrink-0 items-center overflow-hidden"
                                >
                                  <Check size={14} strokeWidth={3} />
                                </motion.span>
                              )}
                            </AnimatePresence>

                            <span className="min-w-0 break-words">
                              {genre.name}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                  {/* Selected genre information */}
                  <div className="mt-4 flex min-h-5 items-center justify-between gap-3 sm:mt-5 sm:gap-4">
                    <p
                      aria-live="polite"
                      className="text-[11px] text-white/35 sm:text-xs"
                    >
                      {selectedGenres.length === 0
                        ? "No genres selected yet"
                        : `${selectedGenres.length} genre${
                            selectedGenres.length > 1 ? "s" : ""
                          } selected`}
                    </p>

                    <AnimatePresence>
                      {selectedGenres.length > 0 && (
                        <motion.span
                          initial={{ opacity: 0, x: 6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 6 }}
                          transition={{ duration: 0.25 }}
                          className="text-[11px] font-medium text-[#00A8E0] sm:text-xs"
                        >
                          Ready to discover
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* --------------------------------------------------
                      SUBGENRE SELECTION
                  -------------------------------------------------- */}

                  <AnimatePresence>
                    {selectedGenres.length > 0 && subgenres.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{
                          opacity: 1,
                          height: "auto",
                          marginTop: 28,
                        }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.015] p-3.5 sm:rounded-2xl sm:p-5 lg:p-6">
                          <div className="mb-4 sm:mb-5">
                            <p className="text-[10px] font-bold tracking-[0.2em] text-[#00A8E0] sm:text-[11px] lg:text-xs">
                              REFINE YOUR CHOICE
                            </p>

                            <h3 className="mt-1.5 text-base font-bold sm:mt-2 sm:text-xl">
                              Explore subgenres
                            </h3>

                            <p className="mt-1.5 text-pretty text-xs leading-5 text-white/40 sm:mt-2 sm:text-sm">
                              Narrow down your movie selection with specific
                              themes and styles. Subgenres are optional.
                            </p>
                          </div>

                          <div className="space-y-5 sm:space-y-6">
                            {selectedGenres.map((genreId) => {
                              const parentGenre = genres.find(
                                (genre) => genre.id === genreId
                              );

                              const availableSubgenres = subgenres.filter(
                                (subgenre) => subgenre.parent === genreId
                              );

                              if (
                                !parentGenre ||
                                availableSubgenres.length === 0
                              ) {
                                return null;
                              }

                              const pickedCount = availableSubgenres.filter(
                                (subgenre) =>
                                  selectedSubgenres.includes(subgenre.id)
                              ).length;

                              return (
                                <div key={genreId}>
                                  <div className="mb-2.5 flex items-center gap-2.5 sm:mb-3 sm:gap-3">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00A8E0]" />

                                    <h4 className="min-w-0 truncate text-xs font-bold text-white/80 sm:text-sm">
                                      {parentGenre.name}
                                    </h4>

                                    <span className="shrink-0 text-[10px] text-white/30">
                                      {pickedCount > 0
                                        ? `${pickedCount} selected`
                                        : "Optional"}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                    {availableSubgenres.map((subgenre) => {
                                      const active =
                                        selectedSubgenres.includes(
                                          subgenre.id
                                        );

                                      return (
                                        <button
                                          key={subgenre.id}
                                          type="button"
                                          aria-pressed={active}
                                          onClick={() =>
                                            toggleSubgenre(subgenre.id)
                                          }
                                          disabled={busy}
                                          className={`${chipBase} min-h-9 px-3 py-1.5 text-[11px] sm:min-h-10 sm:px-4 sm:text-xs ${
                                            active
                                              ? "border-[#00A8E0] bg-[#00A8E0]/20 text-white shadow-[0_0_18px_rgba(0,168,224,0.16)]"
                                              : "border-white/[0.09] bg-white/[0.025] text-white/50 [@media(hover:hover)]:hover:border-[#00A8E0]/45 [@media(hover:hover)]:hover:text-white"
                                          }`}
                                        >
                                          <span className="min-w-0 break-words">
                                            {subgenre.name}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {selectedSubgenres.length > 0 && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 sm:mt-5">
                              <p className="text-xs text-white/40">
                                {selectedSubgenres.length} subgenre
                                {selectedSubgenres.length > 1 ? "s" : ""}{" "}
                                selected
                              </p>

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSubgenres([]);
                                  setSelectedMovie(null);
                                  setPreviewMovie(null);
                                  setMovies([]);
                                  setError("");
                                }}
                                disabled={busy}
                                className="min-h-9 cursor-pointer rounded-full px-2 text-[11px] font-semibold text-white/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white sm:text-xs"
                              >
                                Clear subgenres
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* --------------------------------------------------
                    SPIN BUTTON
                -------------------------------------------------- */}

                <div className="mx-auto mt-8 max-w-3xl text-center sm:mt-10 lg:mt-14">
                  <div className="mb-4 sm:mb-5">
                    <p className="text-[10px] font-bold tracking-[0.2em] text-[#00A8E0] sm:text-[11px] lg:text-xs">
                      STEP 02
                    </p>

                    <h2 className="mt-1.5 text-lg font-bold sm:mt-2 sm:text-2xl lg:text-3xl">
                      Let fate choose.
                    </h2>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: busy ? 1 : 1.03 }}
                    whileTap={{ scale: busy ? 1 : 0.96 }}
                    onClick={handleSpin}
                    disabled={
                      busy || loadingGenres || genres.length === 0
                    }
                    className="group mx-auto flex w-full max-w-xs cursor-pointer touch-manipulation items-center justify-center gap-2.5 rounded-full bg-[#00A8E0] px-7 py-3.5 text-xs font-black tracking-[0.14em] text-white shadow-[0_0_40px_rgba(0,168,224,0.28)] transition-[background-color,box-shadow] [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-[#0095C8] [@media(hover:hover)]:hover:shadow-[0_0_55px_rgba(0,168,224,0.4)] sm:w-auto sm:min-w-[240px] sm:max-w-full sm:gap-3 sm:px-10 sm:py-4 sm:text-sm sm:tracking-[0.16em] lg:py-5"
                  >
                    {loadingMovies || preparing ? (
                      <>
                        <LoaderCircle
                          size={19}
                          className="h-4 w-4 animate-spin sm:h-[19px] sm:w-[19px]"
                        />
                        PREPARING MOVIES
                      </>
                    ) : spinning ? (
                      <>
                        <LoaderCircle
                          size={19}
                          className="h-4 w-4 animate-spin sm:h-[19px] sm:w-[19px]"
                        />
                        SPINNING...
                      </>
                    ) : (
                      <>
                        <Shuffle
                          size={19}
                          className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180 sm:h-[19px] sm:w-[19px]"
                        />
                        SPIN FOR A MOVIE
                      </>
                    )}
                  </motion.button>

                  <p className="mt-3 text-[11px] text-white/30 sm:mt-4 sm:text-xs">
                    One spin. One movie. Zero overthinking.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* --------------------------------------------------
              DYNAMIC OUTPUT AREA
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {selectedIndustry && hasOutput && (
              <motion.div
                ref={shuffleSectionRef}
                key="movie-output"
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: "auto", marginTop: 32 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="mx-auto max-w-4xl scroll-mb-8 scroll-mt-5 overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {/* Preparing screen */}
                  {preparing && (
                    <motion.div
                      key="preparing"
                      role="status"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="flex min-h-[300px] flex-col items-center justify-center py-8 text-center sm:min-h-[380px] sm:py-12 lg:min-h-[420px]"
                    >
                      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#00A8E0]/20 bg-[#00A8E0]/10 sm:mb-7 sm:h-20 sm:w-20">
                        <LoaderCircle
                          size={34}
                          className="h-6 w-6 animate-spin text-[#00A8E0] sm:h-[34px] sm:w-[34px]"
                        />
                      </div>

                      <p className="text-[10px] font-bold tracking-[0.2em] text-[#00A8E0] sm:text-[11px] lg:text-xs">
                        GETTING EVERYTHING READY
                      </p>

                      <h2 className="mt-3 text-balance text-lg font-black sm:mt-4 sm:text-2xl lg:text-3xl">
                        Preparing your movie experience.
                      </h2>

                      <p className="mt-2 max-w-xs text-pretty text-xs leading-5 text-white/40 sm:mt-3 sm:max-w-sm sm:text-sm sm:leading-6">
                        Gathering real movie posters. Your shuffle will
                        begin in just a moment.
                      </p>
                    </motion.div>
                  )}

                  {/* Poster shuffle animation */}
                  {spinning && previewMovie && (
                    <motion.div
                      key="poster-shuffle"
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.35 }}
                      className="flex flex-col items-center justify-center py-5 text-center sm:py-8 lg:py-10"
                    >
                      <div className="mb-5 sm:mb-7 lg:mb-8">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#00A8E0]/20 bg-[#00A8E0]/10 px-3 py-1.5 sm:px-4 sm:py-2">
                          <Sparkles size={14} className="text-[#00A8E0]" />

                          <span className="text-[10px] font-bold tracking-[0.18em] text-[#00A8E0] sm:text-xs">
                            FINDING YOUR NEXT WATCH
                          </span>
                        </div>

                        <h2 className="mt-3 text-lg font-black sm:mt-5 sm:text-2xl lg:text-3xl">
                          THE NEXT MOVIE IS...
                        </h2>

                        <p className="mt-1.5 text-xs text-white/40 sm:mt-2 sm:text-sm">
                          Let REELRUSH make the choice.
                        </p>
                      </div>

                      <div className="relative mx-auto w-full max-w-[170px] min-[390px]:max-w-[190px] sm:max-w-[240px] lg:max-w-[280px]">
                        <div className="absolute inset-0 scale-110 rounded-3xl bg-[#00A8E0]/20 blur-[70px]" />

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={previewMovie.id}
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.04, y: -10 }}
                            transition={{ duration: 0.09 }}
                            className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] shadow-[0_20px_80px_rgba(0,0,0,0.5)]"
                          >
                            {previewMovie.poster_path ? (
                              <img
                                src={`${IMAGE_BASE_URL}/w500${previewMovie.poster_path}`}
                                alt={previewMovie.title}
                                draggable={false}
                                decoding="async"
                                className="aspect-[2/3] w-full select-none object-cover"
                              />
                            ) : (
                              <div className="flex aspect-[2/3] items-center justify-center">
                                <Film size={55} className="text-white/20" />
                              </div>
                            )}

                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-3 pb-3 pt-14 sm:px-5 sm:pb-5 sm:pt-20">
                              <p className="text-[10px] font-semibold tracking-[0.15em] text-[#00A8E0] sm:text-xs">
                                REELRUSH PICK
                              </p>

                              <h3 className="mt-1 line-clamp-2 text-sm font-black leading-tight text-white sm:mt-2 sm:text-lg">
                                {previewMovie.title}
                              </h3>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <motion.div
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold tracking-[0.15em] text-[#00A8E0] sm:mt-8 sm:text-xs"
                      >
                        <LoaderCircle size={15} className="animate-spin" />
                        CHOOSING YOUR MOVIE
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Final selected movie */}
                  {selectedMovie && !spinning && (
                    <motion.section
                      key={`result-${selectedMovie.id}`}
                      initial={{ opacity: 0, y: 35, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="py-2 sm:py-6"
                    >
                      <div className="mb-5 text-center sm:mb-8">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 }}
                          className="inline-flex items-center gap-2 rounded-full border border-[#00A8E0]/20 bg-[#00A8E0]/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-[#00A8E0] sm:px-4 sm:py-2 sm:text-xs"
                        >
                          <Sparkles size={14} />
                          YOUR NEXT WATCH
                        </motion.div>

                        <h2 className="mt-3 text-xl font-black sm:mt-5 sm:text-3xl lg:text-4xl">
                          IT'S SHOWTIME.
                        </h2>
                      </div>

                      <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] sm:rounded-3xl md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
                        {/* Winning poster */}
                        <div className="relative mx-auto mt-4 aspect-[2/3] w-36 overflow-hidden rounded-xl bg-white/[0.03] min-[390px]:w-40 sm:w-44 md:mx-0 md:mt-0 md:aspect-auto md:min-h-[400px] md:w-auto md:rounded-none">
                          {selectedMovie.poster_path ? (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedMovie.poster_path}`}
                              alt={selectedMovie.title}
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full min-h-0 items-center justify-center md:min-h-[400px]">
                              <Film size={50} className="text-white/20" />
                            </div>
                          )}
                        </div>

                        {/* Movie details */}
                        <div className="flex min-w-0 flex-col justify-center p-4 sm:p-7 lg:p-10">
                          <p className="text-[10px] font-bold tracking-[0.2em] text-[#00A8E0] sm:text-[11px] lg:text-xs">
                            REELRUSH PICK
                          </p>

                          <h3 className="mt-2 text-balance break-words text-xl font-black leading-tight sm:mt-4 sm:text-2xl lg:text-4xl">
                            {selectedMovie.title}
                          </h3>

                          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/50 sm:mt-5 sm:gap-x-4 sm:text-sm">
                            {selectedMovie.release_date && (
                              <span>
                                {selectedMovie.release_date.slice(0, 4)}
                              </span>
                            )}

                            <span className="flex items-center gap-1.5 text-yellow-400">
                              <Star size={15} fill="currentColor" />

                              {selectedMovie.vote_average
                                ? selectedMovie.vote_average.toFixed(1)
                                : "Not rated"}
                            </span>

                            {selectedMovie.runtime > 0 && (
                              <span>{selectedMovie.runtime} min</span>
                            )}
                          </div>

                          <p className="mt-4 text-pretty text-xs leading-6 text-white/55 sm:mt-6 sm:text-sm sm:leading-7">
                            {selectedMovie.overview ||
                              "No movie description is currently available."}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
                            <button
                              type="button"
                              onClick={handleSpin}
                              disabled={busy}
                              className="flex min-h-11 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[#00A8E0] px-4 py-2.5 text-[11px] font-bold tracking-wider text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:bg-[#0095C8] sm:flex-none sm:px-6 sm:text-xs"
                            >
                              <Shuffle size={15} />
                              SPIN AGAIN
                            </button>

                            <button
                              type="button"
                              onClick={scrollToGenres}
                              disabled={spinning || preparing}
                              className="min-h-11 flex-1 cursor-pointer touch-manipulation rounded-full border border-white/10 px-4 py-2.5 text-[11px] font-bold tracking-wider text-white/60 transition-[border-color,color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:border-[#00A8E0]/40 [@media(hover:hover)]:hover:text-white sm:flex-none sm:px-6 sm:text-xs"
                            >
                              SELECT GENRES
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.section>
                  )}

                  {/* Error message */}
                  {error && (
                    <motion.div
                      key="error"
                      role="alert"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-xs text-red-300 sm:gap-3 sm:px-5 sm:py-4 sm:text-sm"
                    >
                      <X size={17} className="shrink-0" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/[0.07] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-center sm:pt-8">
          <p className="text-[11px] font-bold tracking-[0.25em] text-white/50 sm:text-xs">
            REELRUSH
          </p>

          <p className="mt-2 text-[10px] tracking-[0.15em] text-white/25">
            STOP SCROLLING. START WATCHING.
          </p>
        </footer>
      </main>
    </MotionConfig>
  );
}

export default Movies;