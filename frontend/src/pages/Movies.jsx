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
  "inline-flex max-w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 rounded-full border text-center font-medium leading-tight transition-[border-color,background-color,color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60";

const chipIdle =
  "border-white/10 bg-white/[0.035] text-white/60 [@media(hover:hover)]:hover:border-[#00A8E0]/50 [@media(hover:hover)]:hover:bg-[#00A8E0]/10 [@media(hover:hover)]:hover:text-white";

// Cursor spotlight: writes CSS variables directly on the element,
// so it never triggers a React re-render.
const handleSpotlight = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

// Film sprocket holes, drawn with repeating gradients.
const SPROCKETS_X = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 6px, transparent 6px 14px)",
};

const SPROCKETS_Y = {
  backgroundImage:
    "repeating-linear-gradient(180deg, rgba(255,255,255,0.2) 0 6px, transparent 6px 14px)",
};

// Small spaced-out label with fading rules on both sides.
function Eyebrow({ children }) {
  return (
    <p className="flex items-center justify-center gap-3 text-[9px] font-semibold uppercase tracking-[0.34em] text-[#00A8E0] sm:text-[10px] lg:text-xs">
      <span
        aria-hidden="true"
        className="h-px w-8 bg-gradient-to-r from-transparent to-[#00A8E0]/70 sm:w-12"
      />
      {children}
      <span
        aria-hidden="true"
        className="h-px w-8 bg-gradient-to-l from-transparent to-[#00A8E0]/70 sm:w-12"
      />
    </p>
  );
}

// Round "punched" notch that gives a card its ticket shape.
function Notch({ className }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 h-4 w-4 rounded-full border border-[#00A8E0]/30 bg-black ${className}`}
    />
  );
}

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
        className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-black text-white antialiased selection:bg-[#00A8E0]/40 selection:text-white"
        style={{
          "--accent": MOVIE_ACCENT,
          "--accent-rgb": MOVIE_ACCENT_RGB,
        }}
      >
        {/* Ambient projector light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(60%_55%_at_50%_0%,rgba(0,168,224,0.14),transparent_100%)]"
        />

        {/* Header */}
        <header className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-5 lg:px-12 lg:py-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Back to home"
            className="group flex min-h-10 w-fit cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 sm:gap-2 sm:text-sm"
          >
            <ArrowLeft
              size={18}
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1 lg:h-[18px] lg:w-[18px]"
            />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="REELRUSH home"
            className="group flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-black tracking-[0.14em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 sm:gap-2 sm:text-lg sm:tracking-[0.18em] lg:text-2xl"
          >
            <Clapperboard
              size={25}
              className="h-[18px] w-[18px] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:h-5 sm:w-5 lg:h-[25px] lg:w-[25px]"
              style={{ color: MOVIE_ACCENT }}
            />
            REELRUSH
          </button>

          <div className="flex min-w-0 items-center gap-1.5 justify-self-end rounded-full border border-[#00A8E0]/25 bg-[#00A8E0]/[0.06] px-2.5 py-1 backdrop-blur sm:gap-2 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#00A8E0] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00A8E0] shadow-[0_0_8px_rgba(0,168,224,0.8)]" />
            </span>

            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#00A8E0] sm:text-[11px] sm:tracking-[0.2em] lg:text-xs">
              Movies
            </span>
          </div>

          {/* Hairline under the header */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
          />
        </header>

        {/* Main content */}
        <section className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-14 pt-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:pb-16 sm:pt-12 lg:px-12 lg:pt-16">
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
                transition={{ duration: 0.35, ease: EASE }}
                className="mx-auto max-w-4xl"
              >
                <Eyebrow>Choose your screen</Eyebrow>

                <h1 className="mt-4 text-balance text-center text-[2rem] font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-5xl lg:text-7xl">
                  <span className="text-zinc-400">What kind of </span>
                  <span
                    className="text-white"
                    style={{ textShadow: "0 0 40px rgba(0,168,224,0.45)" }}
                  >
                    movies?
                  </span>
                </h1>

                {/* Lens-flare underline */}
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
                  className="mx-auto mt-4 block h-px w-40 bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent shadow-[0_0_14px_rgba(0,168,224,0.7)] sm:w-64 lg:mt-6 lg:w-96"
                />

                <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:mt-14 lg:grid-cols-4 lg:gap-5">
                  {MOVIE_INDUSTRIES.map((industry, index) => (
                    <motion.button
                      key={industry.id}
                      type="button"
                      aria-label={`${industry.name}, ${industry.language}`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.1 + index * 0.08,
                        ease: EASE,
                      }}
                      whileHover={{ y: -6 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleIndustrySelect(industry.id)}
                      onMouseMove={handleSpotlight}
                      disabled={busy}
                      className="group relative flex min-h-[160px] cursor-pointer touch-manipulation select-none flex-col overflow-hidden rounded-2xl border border-[#00A8E0]/30 bg-gradient-to-b from-[#00A8E0]/[0.15] to-[#00A8E0]/[0.02] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] transition-[border-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:border-[#00A8E0]/80 [@media(hover:hover)]:hover:shadow-[0_20px_60px_rgba(0,168,224,0.26)] sm:min-h-[190px] lg:min-h-[260px] lg:rounded-3xl"
                    >
                      {/* Cursor spotlight */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(0,168,224,0.22), transparent 70%)",
                        }}
                      />

                      {/* One-time light sweep on load */}
                      <motion.span
                        aria-hidden="true"
                        initial={{ x: "-160%" }}
                        animate={{ x: "360%" }}
                        transition={{
                          duration: 1.3,
                          delay: 0.8 + index * 0.12,
                          ease: EASE,
                        }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent"
                      />

                      {/* Top accent line */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                      />

                      {/* Ticket body */}
                      <span className="relative flex flex-1 items-start justify-between gap-2 p-4 lg:p-5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#00A8E0]/45 bg-[#00A8E0]/10 text-[#00A8E0] transition-[transform,box-shadow] duration-500 group-hover:-rotate-6 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(0,168,224,0.35)] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
                          <Film className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                        </span>

                        <span
                          aria-hidden="true"
                          className="text-2xl font-extrabold tabular-nums leading-none tracking-tight text-white/[0.12] transition-colors duration-500 group-hover:text-[#00A8E0]/60 sm:text-3xl lg:text-4xl"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </span>

                      {/* Perforation with side notches */}
                      <span aria-hidden="true" className="relative block h-4">
                        <Notch className="-left-2 top-0" />
                        <Notch className="-right-2 top-0" />
                        <span className="absolute inset-x-4 top-1/2 border-t border-dashed border-[#00A8E0]/35" />
                      </span>

                      {/* Ticket stub */}
                      <span className="relative block min-w-0 px-4 pb-4 pt-2 lg:px-5 lg:pb-5 lg:pt-3">
                        <span className="block break-words text-sm font-black tracking-[0.05em] text-white min-[390px]:text-base sm:text-xl">
                          {industry.name}
                        </span>
                        <span className="mt-1 block whitespace-nowrap text-[10px] min-[360px]:text-[11px] font-medium text-[#00A8E0] sm:text-xs lg:text-sm">
                          {industry.language}
                        </span>
                      </span>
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
                className="mx-auto mb-8 max-w-4xl sm:mb-10"
              >
                <div className="relative flex items-stretch overflow-hidden rounded-2xl border border-[#00A8E0]/30 bg-gradient-to-r from-[#00A8E0]/[0.13] to-[#00A8E0]/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent opacity-70"
                  />

                  <div className="flex min-w-0 flex-1 items-center gap-3 p-3 sm:gap-4 sm:p-4">
                    <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#00A8E0]/45 bg-[#00A8E0]/10 min-[360px]:flex sm:h-12 sm:w-12">
                      <Film size={18} style={{ color: MOVIE_ACCENT }} />
                    </div>

                    <div className="min-w-0 leading-tight">
                      <h2 className="truncate text-sm font-black tracking-[0.08em] text-white sm:text-lg">
                        {activeIndustry.name}
                      </h2>

                      <p
                        className="mt-1 text-[11px] sm:text-xs"
                        style={{ color: MOVIE_ACCENT }}
                      >
                        {activeIndustry.language}
                      </p>
                    </div>
                  </div>

                  {/* Ticket tear line */}
                  <div aria-hidden="true" className="relative w-4 shrink-0">
                    <Notch className="-top-2 left-0" />
                    <Notch className="-bottom-2 left-0" />
                    <span className="absolute inset-y-3 left-1/2 border-l border-dashed border-[#00A8E0]/35" />
                  </div>

                  <div className="flex shrink-0 items-center py-3 pl-1 pr-3 sm:pl-3 sm:pr-4">
                    <button
                      type="button"
                      onClick={handleChangeIndustry}
                      disabled={busy}
                      aria-label="Change industry"
                      className="group flex min-h-10 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[#00A8E0]/35 bg-[#00A8E0]/10 px-4 text-xs font-semibold text-white/80 transition-[background-color,color,border-color] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:border-[#00A8E0]/70 [@media(hover:hover)]:hover:bg-[#00A8E0]/20 [@media(hover:hover)]:hover:text-white"
                    >
                      <RotateCcw
                        size={14}
                        className="transition-transform duration-500 group-hover:-rotate-180"
                      />
                      Change
                    </button>
                  </div>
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
                transition={{ duration: 0.4, ease: EASE }}
              >
                <div
                  ref={genreSectionRef}
                  className="mx-auto max-w-4xl scroll-mt-20"
                >
                  <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
                    <h2 className="min-w-0 text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                      <span className="text-zinc-400">Pick your </span>
                      <span className="text-white">genres</span>
                    </h2>

                    <button
                      type="button"
                      onClick={clearGenres}
                      disabled={selectedGenres.length === 0 || busy}
                      className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white sm:text-sm"
                    >
                      <RotateCcw size={14} />
                      Clear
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
                            className="h-10 animate-pulse rounded-full border border-[#00A8E0]/10 bg-[#00A8E0]/[0.05] sm:h-11"
                          />
                        )
                      )}
                    </div>
                  ) : genres.length === 0 ? (
                    <div className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 text-center sm:min-h-40">
                      <Film size={26} className="text-white/25" />

                      <p className="text-sm text-white/50">
                        No genres available.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndustry(null);
                          setError("");
                        }}
                        className="min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold text-[#00A8E0] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70"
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
                              duration: 0.4,
                              delay: Math.min(index * 0.025, 0.5),
                              ease: EASE,
                            }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => toggleGenre(genre.id)}
                            disabled={busy}
                            className={`${chipBase} min-h-10 px-4 py-2 text-xs sm:min-h-11 sm:px-5 sm:text-sm ${
                              active
                                ? "border-[#00A8E0] bg-[#00A8E0] text-white shadow-[0_0_28px_rgba(0,168,224,0.35)]"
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
                                  transition={{ duration: 0.2 }}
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

                  {/* Selected genre count */}
                  <div className="mt-5 flex items-center gap-3">
                    <p
                      aria-live="polite"
                      className="min-h-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#00A8E0] sm:text-xs"
                    >
                      {selectedGenres.length > 0
                        ? `${selectedGenres.length} selected`
                        : ""}
                    </p>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-gradient-to-r from-[#00A8E0]/30 to-transparent"
                    />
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
                          marginTop: 20,
                        }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent p-4 sm:p-6">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0]/70 to-transparent"
                          />
                          <h3 className="text-base font-bold sm:text-xl">
                            Subgenres
                          </h3>

                          <div className="mt-4 space-y-5 sm:mt-5 sm:space-y-6">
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
                                  <div className="mb-2.5 flex items-center gap-2.5 sm:mb-3">
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00A8E0] shadow-[0_0_8px_rgba(0,168,224,0.8)]" />

                                    <h4 className="min-w-0 truncate text-xs font-bold text-white/85 sm:text-sm">
                                      {parentGenre.name}
                                    </h4>

                                    <span className="shrink-0 text-[10px] text-white/30 sm:text-[11px]">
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
                                              ? "border-[#00A8E0] bg-[#00A8E0]/20 text-white shadow-[0_0_18px_rgba(0,168,224,0.2)]"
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
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                              <p className="text-xs text-[#00A8E0]">
                                {selectedSubgenres.length} selected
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
                                className="min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-white/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white"
                              >
                                Clear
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

                <div className="relative mx-auto mt-10 max-w-3xl text-center sm:mt-12 lg:mt-14">
                  {/* Light rails leading into the button */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-1/2 hidden h-px w-[calc(50%-14rem)] bg-gradient-to-r from-transparent to-[#00A8E0]/50 md:block"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-1/2 hidden h-px w-[calc(50%-14rem)] bg-gradient-to-l from-transparent to-[#00A8E0]/50 md:block"
                  />

                  <motion.button
                    type="button"
                    whileHover={{ scale: busy ? 1 : 1.03 }}
                    whileTap={{ scale: busy ? 1 : 0.96 }}
                    onClick={handleSpin}
                    disabled={
                      busy || loadingGenres || genres.length === 0
                    }
                    className="group relative mx-auto flex w-full max-w-xs cursor-pointer touch-manipulation items-center justify-center gap-3 overflow-hidden rounded-full bg-[#00A8E0] px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white shadow-[0_0_44px_rgba(0,168,224,0.32),inset_0_1px_0_rgba(255,255,255,0.35)] ring-1 ring-[#00A8E0]/40 ring-offset-4 ring-offset-black transition-[background-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-[#0095C8] [@media(hover:hover)]:hover:shadow-[0_0_64px_rgba(0,168,224,0.5),inset_0_1px_0_rgba(255,255,255,0.35)] sm:max-w-sm sm:py-[18px] sm:text-base lg:py-5"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/25 opacity-0 transition-[transform,opacity] duration-700 ease-out [@media(hover:hover)]:group-hover:translate-x-[520%] [@media(hover:hover)]:group-hover:opacity-100"
                    />

                    {loadingMovies || preparing ? (
                      <>
                        <LoaderCircle size={19} className="animate-spin" />
                        Preparing
                      </>
                    ) : spinning ? (
                      <>
                        <LoaderCircle size={19} className="animate-spin" />
                        Spinning
                      </>
                    ) : (
                      <>
                        <Shuffle
                          size={19}
                          className="transition-transform duration-500 group-hover:rotate-180"
                        />
                        Spin for a movie
                      </>
                    )}
                  </motion.button>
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
                animate={{ opacity: 1, height: "auto", marginTop: 40 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.45, ease: "easeInOut" }}
                className="mx-auto max-w-4xl scroll-mb-8 scroll-mt-5 overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {/* Preparing screen */}
                  {preparing && (
                    <motion.div
                      key="preparing"
                      role="status"
                      aria-label="Preparing your movie"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="flex min-h-[280px] flex-col items-center justify-center gap-5 py-8 text-center sm:min-h-[360px]"
                    >
                      {/* Film-leader countdown dial */}
                      <div
                        aria-hidden="true"
                        className="relative flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36"
                      >
                        <span className="absolute inset-0 rounded-full border border-[#00A8E0]/35" />
                        <span className="absolute inset-3 rounded-full border border-[#00A8E0]/20" />
                        <span className="absolute -inset-x-6 top-1/2 h-px bg-gradient-to-r from-transparent via-[#00A8E0]/45 to-transparent" />
                        <span className="absolute -inset-y-6 left-1/2 w-px bg-gradient-to-b from-transparent via-[#00A8E0]/45 to-transparent" />
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1.1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_55%,rgba(0,168,224,0.45))]"
                        />
                        <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#00A8E0]/50 bg-black shadow-[0_0_30px_rgba(0,168,224,0.35)] sm:h-14 sm:w-14">
                          <Film size={22} className="text-[#00A8E0]" />
                        </span>
                      </div>

                      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-white/80 sm:text-sm">
                        Preparing your movie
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
                      transition={{ duration: 0.4, ease: EASE }}
                      className="flex flex-col items-center justify-center py-4 text-center sm:py-8"
                    >
                      <h2 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                        The next movie is…
                      </h2>

                      <div className="relative mx-auto mt-6 w-full max-w-[214px] px-[22px] min-[390px]:max-w-[234px] sm:mt-8 sm:max-w-[292px] sm:px-[26px] lg:max-w-[332px]">
                        <div
                          aria-hidden="true"
                          className="absolute -inset-10 bg-[radial-gradient(closest-side,rgba(0,168,224,0.28),transparent)]"
                        />

                        {/* Film strip sprockets */}
                        <span
                          aria-hidden="true"
                          className="absolute -inset-y-3 left-1.5 w-1.5 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)] sm:left-2"
                          style={SPROCKETS_Y}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -inset-y-3 right-1.5 w-1.5 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)] sm:right-2"
                          style={SPROCKETS_Y}
                        />

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={previewMovie.id}
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.04, y: -10 }}
                            transition={{ duration: 0.09 }}
                            className="relative overflow-hidden rounded-2xl border border-[#00A8E0]/30 bg-white/[0.04] shadow-[0_20px_80px_rgba(0,0,0,0.7)]"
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
                              <h3 className="line-clamp-2 text-sm font-black leading-tight text-white sm:text-lg">
                                {previewMovie.title}
                              </h3>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}

                  {/* Final selected movie */}
                  {selectedMovie && !spinning && (
                    <motion.section
                      key={`result-${selectedMovie.id}`}
                      initial={{ opacity: 0, y: 35, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.7, ease: EASE }}
                      className="py-2 sm:py-6"
                    >
                      <Eyebrow>Now showing</Eyebrow>

                      <h2 className="mb-6 mt-3 text-center text-2xl font-extrabold tracking-[-0.03em] sm:mb-9 sm:text-4xl lg:text-5xl">
                        It's showtime.
                      </h2>

                      <div className="relative grid overflow-hidden rounded-3xl border border-[#00A8E0]/30 bg-gradient-to-br from-[#00A8E0]/[0.1] to-white/[0.01] shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)] md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent"
                        />

                        {/* Winning poster */}
                        <div className="group relative mx-auto mt-5 aspect-[2/3] w-40 overflow-hidden rounded-xl bg-white/[0.03] shadow-[0_16px_50px_rgba(0,0,0,0.6)] min-[390px]:w-44 sm:w-48 md:mx-0 md:mt-0 md:aspect-auto md:min-h-[400px] md:w-auto md:rounded-none md:shadow-none">
                          {selectedMovie.poster_path ? (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedMovie.poster_path}`}
                              alt={selectedMovie.title}
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out [@media(hover:hover)]:group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full min-h-0 items-center justify-center md:min-h-[400px]">
                              <Film size={50} className="text-white/20" />
                            </div>
                          )}
                        </div>

                        {/* Movie details */}
                        <div className="relative mt-5 flex min-w-0 flex-col justify-center p-5 pt-7 sm:p-8 md:mt-0 lg:p-10">
                          {/* Soft glow taken from the poster itself */}
                          {selectedMovie.poster_path && (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedMovie.poster_path}`}
                              alt=""
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.12] blur-3xl [mask-image:linear-gradient(transparent,#000_25%,#000_75%,transparent)]"
                            />
                          )}

                          {/* Tear line: horizontal on phones, vertical from md up */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-4 top-0 border-t border-dashed border-[#00A8E0]/35 md:inset-x-auto md:inset-y-4 md:left-0 md:border-l md:border-t-0"
                          />
                          <Notch className="-left-2 -top-2" />
                          <Notch className="-right-2 -top-2 md:-bottom-2 md:-left-2 md:right-auto md:top-auto" />

                          <h3 className="relative text-balance break-words text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                            {selectedMovie.title}
                          </h3>

                          <div className="relative mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-white/70 sm:mt-4 sm:text-sm">
                            {selectedMovie.release_date && (
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                                {selectedMovie.release_date.slice(0, 4)}
                              </span>
                            )}

                            <span className="flex items-center gap-1.5 rounded-full border border-yellow-400/25 bg-yellow-400/[0.07] px-3 py-1 font-semibold text-yellow-400">
                              <Star size={15} fill="currentColor" />

                              {selectedMovie.vote_average
                                ? selectedMovie.vote_average.toFixed(1)
                                : "Not rated"}
                            </span>

                            {selectedMovie.runtime > 0 && (
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                                {selectedMovie.runtime} min
                              </span>
                            )}
                          </div>

                          <p className="relative mt-4 text-pretty text-sm leading-6 text-white/60 sm:mt-5 sm:leading-7">
                            {selectedMovie.overview ||
                              "No description available."}
                          </p>

                          <div className="relative mt-6 flex flex-wrap gap-3 sm:mt-8">
                            <button
                              type="button"
                              onClick={handleSpin}
                              disabled={busy}
                              className="group flex min-h-11 flex-1 whitespace-nowrap cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[#00A8E0] px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(0,168,224,0.3)] transition-[background-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:bg-[#0095C8] [@media(hover:hover)]:hover:shadow-[0_0_44px_rgba(0,168,224,0.45)] sm:flex-none sm:px-7"
                            >
                              <Shuffle
                                size={16}
                                className="transition-transform duration-500 group-hover:rotate-180"
                              />
                              Spin again
                            </button>

                            <button
                              type="button"
                              onClick={scrollToGenres}
                              disabled={spinning || preparing}
                              className="min-h-11 flex-1 cursor-pointer touch-manipulation rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white/70 transition-[border-color,color,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:border-[#00A8E0]/60 [@media(hover:hover)]:hover:bg-[#00A8E0]/10 [@media(hover:hover)]:hover:text-white sm:flex-none sm:px-7"
                            >
                              Genres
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
                      className="flex items-center justify-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3.5 text-center text-sm text-red-300 sm:px-5 sm:py-4"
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
        <footer className="relative z-10 mt-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 text-center">
          {/* Film strip divider */}
          <div
            aria-hidden="true"
            className="mx-auto mb-6 h-[3px] w-full max-w-4xl [mask-image:linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent)]"
            style={SPROCKETS_X}
          />

          <p className="text-xs font-bold tracking-[0.34em] text-white sm:text-sm">
            REEL<span style={{ color: MOVIE_ACCENT }}>RUSH</span>
          </p>

          <p className="mt-3 text-[10px] tracking-[0.12em] text-zinc-600 sm:text-[11px]">
            © {new Date().getFullYear()} REELRUSH
          </p>
        </footer>
      </main>
    </MotionConfig>
  );
}

export default Movies;