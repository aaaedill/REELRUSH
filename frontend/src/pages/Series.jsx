import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Clapperboard,
  LoaderCircle,
  RotateCcw,
  Shuffle,
  Star,
  Tv,
  X,
} from "lucide-react";

import { fetchSeriesGenres, fetchSeries } from "../services/api";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
const EASE = [0.22, 1, 0.36, 1];

// --------------------------------------------------
// SERIES THEME
// --------------------------------------------------

const SERIES_ACCENT = "#E50914";
const SERIES_ACCENT_RGB = "229,9,20";

// --------------------------------------------------
// SERIES INDUSTRIES
// --------------------------------------------------

const SERIES_INDUSTRIES = [
  {
    id: "mollywood",
    name: "MOLLYWOOD",
    language: "Malayalam Series",
    description: "Discover the best of Malayalam series.",
  },
  {
    id: "bollywood",
    name: "BOLLYWOOD",
    language: "Hindi Series",
    description: "Discover the best of Hindi series.",
  },
  {
    id: "kollywood",
    name: "KOLLYWOOD",
    language: "Tamil Series",
    description: "Discover the best of Tamil series.",
  },
  {
    id: "hollywood",
    name: "HOLLYWOOD",
    language: "International Series",
    description: "Explore the best series from around the world.",
  },
];

// Shared chip styling. Hover styles only apply on devices that really hover,
// so touch screens never get a "stuck" hover state after a tap.
const chipBase =
  "inline-flex max-w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 rounded-full border text-center font-medium leading-tight transition-[border-color,background-color,color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60";

const chipIdle =
  "border-white/10 bg-white/[0.035] text-white/60 [@media(hover:hover)]:hover:border-[#E50914]/50 [@media(hover:hover)]:hover:bg-[#E50914]/10 [@media(hover:hover)]:hover:text-white";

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
    <p className="flex items-center justify-center gap-3 text-[9px] font-semibold uppercase tracking-[0.34em] text-[#E50914] sm:text-[10px] lg:text-xs">
      <span
        aria-hidden="true"
        className="h-px w-8 bg-gradient-to-r from-transparent to-[#E50914]/70 sm:w-12"
      />
      {children}
      <span
        aria-hidden="true"
        className="h-px w-8 bg-gradient-to-l from-transparent to-[#E50914]/70 sm:w-12"
      />
    </p>
  );
}

// Round "punched" notch that gives a card its ticket shape.
function Notch({ className }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 h-4 w-4 rounded-full border border-[#E50914]/30 bg-black ${className}`}
    />
  );
}

function Series() {
  const navigate = useNavigate();

  const spinTimerRef = useRef(null);
  const shuffleSectionRef = useRef(null);
  const genreSectionRef = useRef(null);

  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const [genres, setGenres] = useState([]);
  const [subgenres, setSubgenres] = useState([]);

  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedSubgenres, setSelectedSubgenres] = useState([]);

  const [seriesList, setSeriesList] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState(null);
  const [previewSeries, setPreviewSeries] = useState(null);

  const [loadingGenres, setLoadingGenres] = useState(true);
  const [loadingSeries, setLoadingSeries] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const [error, setError] = useState("");

  const busy = spinning || loadingSeries || preparing;

  const activeIndustry =
    SERIES_INDUSTRIES.find(
      (industry) => industry.id === selectedIndustry
    ) || SERIES_INDUSTRIES[3];

  const isHollywood = selectedIndustry === "hollywood";

  const isIndianIndustry =
    selectedIndustry !== null && selectedIndustry !== "hollywood";

  const isSitcomSelected = selectedGenres.includes("sitcoms");

  const hasOutput =
    preparing || spinning || selectedSeries !== null || error !== "";

  // --------------------------------------------------
  // LOAD SERIES GENRES
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    const loadGenres = async () => {
      try {
        setLoadingGenres(true);

        const data = await fetchSeriesGenres();

        if (cancelled) return;

        setGenres(data.genres || []);
        setSubgenres(data.subgenres || []);
      } catch (error) {
        if (cancelled) return;

        console.error("TV-series genre loading error:", error);

        setError("Unable to load TV-series genres. Please try again.");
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
  }, []);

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
    if (!preparing && !spinning && !selectedSeries && !error) {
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
  }, [preparing, spinning, selectedSeries, error]);

  // --------------------------------------------------
  // RESET RECOMMENDATION
  // --------------------------------------------------

  const resetRecommendation = () => {
    setSelectedSeries(null);
    setPreviewSeries(null);
    setSeriesList([]);
    setError("");

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
  };

  // --------------------------------------------------
  // SELECT SERIES INDUSTRY
  // --------------------------------------------------

  const handleIndustrySelect = (industryId) => {
    if (busy) return;

    if (selectedIndustry === industryId) return;

    setSelectedIndustry(industryId);

    // Clear previous genre and subgenre selections.

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    // Clear previous results.

    resetRecommendation();

    setTimeout(() => {
      genreSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 350);
  };

  // --------------------------------------------------
  // CHANGE SERIES INDUSTRY
  // --------------------------------------------------

  const handleChangeIndustry = () => {
    if (busy) return;

    // Return to the industry selection screen.

    setSelectedIndustry(null);

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    resetRecommendation();

    // Stop any remaining loading/preparation state.

    setPreparing(false);
    setLoadingSeries(false);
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
  // TOGGLE MAIN GENRES
  // --------------------------------------------------

  const toggleGenre = (genreId) => {
    if (busy || !isHollywood) return;

    const isAlreadySelected = selectedGenres.includes(genreId);

    if (isAlreadySelected) {
      setSelectedGenres((previous) =>
        previous.filter((id) => id !== genreId)
      );

      // Remove subgenres belonging to the deselected genre.

      setSelectedSubgenres((previous) =>
        previous.filter((subgenreId) => {
          const subgenre = subgenres.find(
            (item) => item.id === subgenreId
          );

          return subgenre && String(subgenre.parent) !== String(genreId);
        })
      );
    } else {
      setSelectedGenres((previous) => [...previous, genreId]);

      // Sitcoms is a standalone category and uses no subgenre filters.

      if (genreId === "sitcoms") {
        setSelectedSubgenres([]);
      }
    }

    resetRecommendation();
  };

  // --------------------------------------------------
  // TOGGLE SUBGENRES
  // --------------------------------------------------

  const toggleSubgenre = (subgenreId) => {
    if (busy || isSitcomSelected || !isHollywood) return;

    setSelectedSubgenres((previous) =>
      previous.includes(subgenreId)
        ? previous.filter((id) => id !== subgenreId)
        : [...previous, subgenreId]
    );

    resetRecommendation();
  };

  // --------------------------------------------------
  // CLEAR GENRES AND SUBGENRES
  // --------------------------------------------------

  const clearGenres = () => {
    if (busy || !isHollywood) return;

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    resetRecommendation();
  };

  // --------------------------------------------------
  // CLEAR SUBGENRES ONLY
  // --------------------------------------------------

  const clearSubgenres = () => {
    if (busy || !isHollywood) return;

    setSelectedSubgenres([]);

    resetRecommendation();
  };

  // --------------------------------------------------
  // ANIMATED POSTER SHUFFLE
  // --------------------------------------------------

  const startPosterShuffle = (
    availableSeries,
    winningSeries,
    startingIndex
  ) => {
    if (!availableSeries.length) return;

    setSelectedSeries(null);
    setPreviewSeries(null);
    setSpinning(true);

    let step = 0;

    const totalSteps = 25;

    const animate = () => {
      if (step >= totalSteps) {
        setPreviewSeries(winningSeries);

        spinTimerRef.current = setTimeout(() => {
          setPreviewSeries(null);
          setSelectedSeries(winningSeries);
          setSpinning(false);
          spinTimerRef.current = null;
        }, 800);

        return;
      }

      const currentIndex = (startingIndex + step) % availableSeries.length;

      setPreviewSeries(availableSeries[currentIndex]);

      const progress = step / (totalSteps - 1);

      const delay = 55 + Math.pow(progress, 2) * 360;

      step += 1;

      spinTimerRef.current = setTimeout(animate, delay);
    };

    animate();
  };

  // --------------------------------------------------
  // FETCH SERIES AND START ANIMATION
  // --------------------------------------------------

  const handleSpin = async () => {
    if (busy) return;

    if (!selectedIndustry) {
      setError("Please select an industry first.");
      return;
    }

    // Only Hollywood requires genre selection.
    // Indian industries discover series without genres.

    if (isHollywood && selectedGenres.length === 0) {
      setError("Choose at least one genre to continue.");
      return;
    }

    try {
      setSelectedSeries(null);
      setPreviewSeries(null);
      setError("");

      setPreparing(true);

      let availableSeries = seriesList;

      const activeGenres = isIndianIndustry ? [] : selectedGenres;

      const activeSubgenres =
        isIndianIndustry || isSitcomSelected ? [] : selectedSubgenres;

      // Fetch series only when there are no cached results.

      if (availableSeries.length === 0) {
        setLoadingSeries(true);

        const response = await fetchSeries(
          activeGenres,
          activeSubgenres,
          selectedIndustry
        );

        availableSeries = response.series || [];

        setLoadingSeries(false);
      }

      // Indian series: released from 1991 onward, TMDB rating 5.0 or higher.

      if (isIndianIndustry) {
        availableSeries = availableSeries.filter((series) => {
          const releaseYear = Number(series.first_air_date?.slice(0, 4));

          const rating = Number(series.vote_average);

          return (
            Number.isFinite(releaseYear) &&
            releaseYear >= 1991 &&
            Number.isFinite(rating) &&
            rating >= 5
          );
        });
      }

      setSeriesList(availableSeries);

      if (availableSeries.length === 0) {
        setPreparing(false);

        if (isIndianIndustry) {
          setError(
            `No ${activeIndustry.name} series found matching the release-date and rating requirements. Please try again later.`
          );
        } else {
          setError(
            isSitcomSelected
              ? "No sitcoms found. Please try again."
              : "No series found for these genres and subgenres. Try selecting different filters."
          );
        }

        return;
      }

      // Give the preparation screen time to appear.

      await new Promise((resolve) => {
        setTimeout(resolve, 750);
      });

      // Select the winning series.

      const randomIndex = Math.floor(
        Math.random() * availableSeries.length
      );

      const winningSeries = availableSeries[randomIndex];

      // Choose a random starting position.

      const startingIndex = Math.floor(
        Math.random() * availableSeries.length
      );

      setPreparing(false);

      startPosterShuffle(availableSeries, winningSeries, startingIndex);
    } catch (error) {
      console.error("TV-series loading error:", error);

      setPreparing(false);

      setError(
        error.response?.data?.message ||
          "Unable to find series. Please try again."
      );
    } finally {
      setLoadingSeries(false);
    }
  };

  // --------------------------------------------------
  // AVAILABLE SUBGENRE GROUPS
  // --------------------------------------------------

  // Subgenres belonging to the currently selected main genres.
  // Hidden for Sitcoms and for Indian industries.

  const availableSubgenreGroups =
    !isHollywood || isSitcomSelected
      ? []
      : genres
          .filter((genre) => selectedGenres.includes(genre.id))
          .map((genre) => ({
            ...genre,
            subgenres: subgenres.filter(
              (subgenre) => String(subgenre.parent) === String(genre.id)
            ),
          }))
          .filter((genre) => genre.subgenres.length > 0);

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-black text-white antialiased selection:bg-[#E50914]/40 selection:text-white"
        style={{
          "--accent": SERIES_ACCENT,
          "--accent-rgb": SERIES_ACCENT_RGB,
        }}
      >
        {/* Ambient projector light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(60%_55%_at_50%_0%,rgba(229,9,20,0.14),transparent_100%)]"
        />

        {/* Header */}
        <header className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-5 lg:px-12 lg:py-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Back to home"
            className="group flex min-h-10 w-fit cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 sm:gap-2 sm:text-sm"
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
            className="group flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-black tracking-[0.14em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 sm:gap-2 sm:text-lg sm:tracking-[0.18em] lg:text-2xl"
          >
            <Clapperboard
              size={25}
              className="h-[18px] w-[18px] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:h-5 sm:w-5 lg:h-[25px] lg:w-[25px]"
              style={{ color: SERIES_ACCENT }}
            />
            REELRUSH
          </button>

          <div className="flex items-center gap-1.5 justify-self-end rounded-full border border-[#E50914]/25 bg-[#E50914]/[0.06] px-2.5 py-1 backdrop-blur sm:gap-2 sm:px-3 sm:py-1.5 lg:px-4 lg:py-2">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#E50914] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.8)]" />
            </span>

            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E50914] sm:text-[11px] sm:tracking-[0.2em] lg:text-xs">
              Series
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
                key="series-industry-selection"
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
                    style={{ textShadow: "0 0 40px rgba(229,9,20,0.45)" }}
                  >
                    series?
                  </span>
                </h1>

                {/* Lens-flare underline */}
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
                  className="mx-auto mt-4 block h-px w-40 bg-gradient-to-r from-transparent via-[#E50914] to-transparent shadow-[0_0_14px_rgba(229,9,20,0.7)] sm:w-64 lg:mt-6 lg:w-96"
                />

                <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:mt-14 lg:grid-cols-4 lg:gap-5">
                  {SERIES_INDUSTRIES.map((industry, index) => (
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
                      className="group relative flex min-h-[160px] cursor-pointer touch-manipulation select-none flex-col overflow-hidden rounded-2xl border border-[#E50914]/30 bg-gradient-to-b from-[#E50914]/[0.15] to-[#E50914]/[0.02] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] transition-[border-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:border-[#E50914]/80 [@media(hover:hover)]:hover:shadow-[0_20px_60px_rgba(229,9,20,0.26)] sm:min-h-[190px] lg:min-h-[260px] lg:rounded-3xl"
                    >
                      {/* Cursor spotlight */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(229,9,20,0.22), transparent 70%)",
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
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914] to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                      />

                      {/* Ticket body */}
                      <span className="relative flex flex-1 items-start justify-between gap-2 p-4 lg:p-5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E50914]/45 bg-[#E50914]/10 text-[#E50914] transition-[transform,box-shadow] duration-500 group-hover:-rotate-6 group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(229,9,20,0.35)] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
                          <Tv className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                        </span>

                        <span
                          aria-hidden="true"
                          className="text-2xl font-extrabold tabular-nums leading-none tracking-tight text-white/[0.12] transition-colors duration-500 group-hover:text-[#E50914]/60 sm:text-3xl lg:text-4xl"
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </span>

                      {/* Perforation with side notches */}
                      <span aria-hidden="true" className="relative block h-4">
                        <Notch className="-left-2 top-0" />
                        <Notch className="-right-2 top-0" />
                        <span className="absolute inset-x-4 top-1/2 border-t border-dashed border-[#E50914]/35" />
                      </span>

                      {/* Ticket stub */}
                      <span className="relative block min-w-0 px-4 pb-4 pt-2 lg:px-5 lg:pb-5 lg:pt-3">
                        <span className="block break-words text-sm font-black tracking-[0.05em] text-white min-[390px]:text-base sm:text-xl">
                          {industry.name}
                        </span>
                        <span className="mt-1 block whitespace-nowrap text-[10px] font-medium text-[#E50914] min-[360px]:text-[11px] sm:text-xs lg:text-sm">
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
                <div className="relative flex items-stretch overflow-hidden rounded-2xl border border-[#E50914]/30 bg-gradient-to-r from-[#E50914]/[0.13] to-[#E50914]/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914] to-transparent opacity-70"
                  />

                  <div className="flex min-w-0 flex-1 items-center gap-3 p-3 sm:gap-4 sm:p-4">
                    <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E50914]/45 bg-[#E50914]/10 min-[360px]:flex sm:h-12 sm:w-12">
                      <Tv size={18} style={{ color: SERIES_ACCENT }} />
                    </div>

                    <div className="min-w-0 leading-tight">
                      <h2 className="truncate text-sm font-black tracking-[0.08em] text-white sm:text-lg">
                        {activeIndustry.name}
                      </h2>

                      <p
                        className="mt-1 text-[11px] sm:text-xs"
                        style={{ color: SERIES_ACCENT }}
                      >
                        {activeIndustry.language}
                      </p>
                    </div>
                  </div>

                  {/* Ticket tear line */}
                  <div aria-hidden="true" className="relative w-4 shrink-0">
                    <Notch className="-top-2 left-0" />
                    <Notch className="-bottom-2 left-0" />
                    <span className="absolute inset-y-3 left-1/2 border-l border-dashed border-[#E50914]/35" />
                  </div>

                  <div className="flex shrink-0 items-center py-3 pl-1 pr-3 sm:pl-3 sm:pr-4">
                    <button
                      type="button"
                      onClick={handleChangeIndustry}
                      disabled={busy}
                      aria-label="Change industry"
                      className="group flex min-h-10 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[#E50914]/35 bg-[#E50914]/10 px-4 text-xs font-semibold text-white/80 transition-[background-color,color,border-color] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:border-[#E50914]/70 [@media(hover:hover)]:hover:bg-[#E50914]/20 [@media(hover:hover)]:hover:text-white"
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
              GENRE SELECTION (HOLLYWOOD) / DIRECT SPIN (INDIAN)
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {selectedIndustry && (
              <motion.div
                key={`series-flow-${selectedIndustry}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <div
                  ref={genreSectionRef}
                  className="mx-auto max-w-4xl scroll-mt-20"
                >
                  {isHollywood && (
                    <>
                      <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
                        <h2 className="min-w-0 text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                          <span className="text-zinc-400">Pick your </span>
                          <span className="text-white">genres</span>
                        </h2>

                        <button
                          type="button"
                          onClick={clearGenres}
                          disabled={selectedGenres.length === 0 || busy}
                          className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white sm:text-sm"
                        >
                          <RotateCcw size={14} />
                          Clear
                        </button>
                      </div>

                      {/* Main genres */}
                      {loadingGenres ? (
                        <div
                          role="status"
                          aria-label="Loading genres"
                          className="flex flex-wrap gap-2 sm:gap-2.5 lg:gap-3"
                        >
                          {[84, 104, 76, 120, 92, 70, 110, 88, 98, 74].map(
                            (width, index) => (
                              <span
                                key={index}
                                style={{ width }}
                                className="h-10 animate-pulse rounded-full border border-[#E50914]/10 bg-[#E50914]/[0.05] sm:h-11"
                              />
                            )
                          )}
                        </div>
                      ) : genres.length === 0 ? (
                        <div className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 text-center sm:min-h-40">
                          <Tv size={26} className="text-white/25" />

                          <p className="text-sm text-white/50">
                            No genres available.
                          </p>

                          <button
                            type="button"
                            onClick={handleChangeIndustry}
                            className="min-h-10 cursor-pointer rounded-full px-4 text-sm font-semibold text-[#E50914] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70"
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
                                    ? "border-[#E50914] bg-[#E50914] text-white shadow-[0_0_28px_rgba(229,9,20,0.35)]"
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
                          className="min-h-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E50914] sm:text-xs"
                        >
                          {selectedGenres.length > 0
                            ? `${selectedGenres.length} selected`
                            : ""}
                        </p>
                        <span
                          aria-hidden="true"
                          className="h-px flex-1 bg-gradient-to-r from-[#E50914]/30 to-transparent"
                        />
                      </div>

                      {/* Sitcoms hint */}
                      {isSitcomSelected && (
                        <p className="mt-3 text-xs text-white/45 sm:text-sm">
                          Sitcoms is a standalone category, so there are no
                          subgenres to pick.
                        </p>
                      )}

                      {/* --------------------------------------------------
                          SUBGENRE SELECTION
                          (hidden for Sitcoms)
                      -------------------------------------------------- */}

                      <AnimatePresence>
                        {availableSubgenreGroups.length > 0 && (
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
                                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914]/70 to-transparent"
                              />
                              <h3 className="text-base font-bold sm:text-xl">
                                Subgenres
                              </h3>

                              <div className="mt-4 space-y-5 sm:mt-5 sm:space-y-6">
                                {availableSubgenreGroups.map((genre) => {
                                  const pickedCount = genre.subgenres.filter(
                                    (subgenre) =>
                                      selectedSubgenres.includes(subgenre.id)
                                  ).length;

                                  return (
                                    <div key={`subgenre-group-${genre.id}`}>
                                      <div className="mb-2.5 flex items-center gap-2.5 sm:mb-3">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.8)]" />

                                        <h4 className="min-w-0 truncate text-xs font-bold text-white/85 sm:text-sm">
                                          {genre.name}
                                        </h4>

                                        <span className="shrink-0 text-[10px] text-white/30 sm:text-[11px]">
                                          {pickedCount > 0
                                            ? `${pickedCount} selected`
                                            : "Optional"}
                                        </span>
                                      </div>

                                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                        {genre.subgenres.map((subgenre) => {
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
                                                  ? "border-[#E50914] bg-[#E50914]/20 text-white shadow-[0_0_18px_rgba(229,9,20,0.2)]"
                                                  : "border-white/[0.09] bg-white/[0.025] text-white/50 [@media(hover:hover)]:hover:border-[#E50914]/45 [@media(hover:hover)]:hover:text-white"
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
                                  <p className="text-xs text-[#E50914]">
                                    {selectedSubgenres.length} selected
                                  </p>

                                  <button
                                    type="button"
                                    onClick={clearSubgenres}
                                    disabled={busy}
                                    className="min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-white/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white"
                                  >
                                    Clear
                                  </button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}

                  {/* Indian industries: no genre filters, spin directly */}
                  {isIndianIndustry && (
                    <div className="relative flex min-h-40 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#E50914]/25 bg-gradient-to-br from-[#E50914]/[0.1] to-white/[0.01] px-5 py-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:min-h-52 sm:py-10">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914] to-transparent opacity-70"
                      />
                      <Notch className="-left-2 top-1/2 -translate-y-1/2" />
                      <Notch className="-right-2 top-1/2 -translate-y-1/2" />

                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E50914]/45 bg-[#E50914]/10 text-[#E50914] shadow-[0_0_24px_rgba(229,9,20,0.2)] sm:h-14 sm:w-14">
                        <Tv size={22} />
                      </span>

                      <h2 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                        <span className="text-zinc-400">No filters </span>
                        <span className="text-white">needed.</span>
                      </h2>

                      <p className="max-w-sm text-pretty text-sm text-white/55">
                        Spin to get a random{" "}
                        {activeIndustry.language.toLowerCase()} pick.
                      </p>
                    </div>
                  )}
                </div>

                {/* --------------------------------------------------
                    SPIN BUTTON
                -------------------------------------------------- */}

                <div className="relative mx-auto mt-10 max-w-3xl text-center sm:mt-12 lg:mt-14">
                  {/* Light rails leading into the button */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-1/2 hidden h-px w-[calc(50%-14rem)] bg-gradient-to-r from-transparent to-[#E50914]/50 md:block"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-1/2 hidden h-px w-[calc(50%-14rem)] bg-gradient-to-l from-transparent to-[#E50914]/50 md:block"
                  />

                  <motion.button
                    type="button"
                    whileHover={{ scale: busy ? 1 : 1.03 }}
                    whileTap={{ scale: busy ? 1 : 0.96 }}
                    onClick={handleSpin}
                    disabled={
                      busy ||
                      (isHollywood && (loadingGenres || genres.length === 0))
                    }
                    className="group relative mx-auto flex w-full max-w-xs cursor-pointer touch-manipulation items-center justify-center gap-3 overflow-hidden rounded-full bg-[#E50914] px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white shadow-[0_0_44px_rgba(229,9,20,0.32),inset_0_1px_0_rgba(255,255,255,0.35)] ring-1 ring-[#E50914]/40 ring-offset-4 ring-offset-black transition-[background-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-[#C20812] [@media(hover:hover)]:hover:shadow-[0_0_64px_rgba(229,9,20,0.5),inset_0_1px_0_rgba(255,255,255,0.35)] sm:max-w-sm sm:py-[18px] sm:text-base lg:py-5"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/25 opacity-0 transition-[transform,opacity] duration-700 ease-out [@media(hover:hover)]:group-hover:translate-x-[520%] [@media(hover:hover)]:group-hover:opacity-100"
                    />

                    {loadingSeries || preparing ? (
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
                        Spin for a series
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
                key="series-output"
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
                      aria-label="Preparing your series"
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
                        <span className="absolute inset-0 rounded-full border border-[#E50914]/35" />
                        <span className="absolute inset-3 rounded-full border border-[#E50914]/20" />
                        <span className="absolute -inset-x-6 top-1/2 h-px bg-gradient-to-r from-transparent via-[#E50914]/45 to-transparent" />
                        <span className="absolute -inset-y-6 left-1/2 w-px bg-gradient-to-b from-transparent via-[#E50914]/45 to-transparent" />
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1.1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_55%,rgba(229,9,20,0.45))]"
                        />
                        <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#E50914]/50 bg-black shadow-[0_0_30px_rgba(229,9,20,0.35)] sm:h-14 sm:w-14">
                          <Tv size={22} className="text-[#E50914]" />
                        </span>
                      </div>

                      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-white/80 sm:text-sm">
                        Preparing your series
                      </p>
                    </motion.div>
                  )}

                  {/* Poster shuffle animation */}
                  {spinning && previewSeries && (
                    <motion.div
                      key="poster-shuffle"
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="flex flex-col items-center justify-center py-4 text-center sm:py-8"
                    >
                      <h2 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                        The next series is…
                      </h2>

                      <div className="relative mx-auto mt-6 w-full max-w-[214px] px-[22px] min-[390px]:max-w-[234px] sm:mt-8 sm:max-w-[292px] sm:px-[26px] lg:max-w-[332px]">
                        <div
                          aria-hidden="true"
                          className="absolute -inset-10 bg-[radial-gradient(closest-side,rgba(229,9,20,0.28),transparent)]"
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
                            key={previewSeries.id}
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.04, y: -10 }}
                            transition={{ duration: 0.09 }}
                            className="relative overflow-hidden rounded-2xl border border-[#E50914]/30 bg-white/[0.04] shadow-[0_20px_80px_rgba(0,0,0,0.7)]"
                          >
                            {previewSeries.poster_path ? (
                              <img
                                src={`${IMAGE_BASE_URL}/w500${previewSeries.poster_path}`}
                                alt={previewSeries.name}
                                draggable={false}
                                decoding="async"
                                className="aspect-[2/3] w-full select-none object-cover"
                              />
                            ) : (
                              <div className="flex aspect-[2/3] items-center justify-center">
                                <Tv size={55} className="text-white/20" />
                              </div>
                            )}

                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent px-3 pb-3 pt-14 sm:px-5 sm:pb-5 sm:pt-20">
                              <h3 className="line-clamp-2 text-sm font-black leading-tight text-white sm:text-lg">
                                {previewSeries.name}
                              </h3>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}

                  {/* Final selected series */}
                  {selectedSeries && !spinning && (
                    <motion.section
                      key={`result-${selectedSeries.id}`}
                      initial={{ opacity: 0, y: 35, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.7, ease: EASE }}
                      className="py-2 sm:py-6"
                    >
                      <Eyebrow>Now streaming</Eyebrow>

                      <h2 className="mb-6 mt-3 text-center text-2xl font-extrabold tracking-[-0.03em] sm:mb-9 sm:text-4xl lg:text-5xl">
                        It's binge time.
                      </h2>

                      <div className="relative grid overflow-hidden rounded-3xl border border-[#E50914]/30 bg-gradient-to-br from-[#E50914]/[0.1] to-white/[0.01] shadow-[0_30px_90px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)] md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E50914] to-transparent"
                        />

                        {/* Winning poster */}
                        <div className="group relative mx-auto mt-5 aspect-[2/3] w-40 overflow-hidden rounded-xl bg-white/[0.03] shadow-[0_16px_50px_rgba(0,0,0,0.6)] min-[390px]:w-44 sm:w-48 md:mx-0 md:mt-0 md:aspect-auto md:min-h-[400px] md:w-auto md:rounded-none md:shadow-none">
                          {selectedSeries.poster_path ? (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedSeries.poster_path}`}
                              alt={selectedSeries.name}
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out [@media(hover:hover)]:group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full min-h-0 items-center justify-center md:min-h-[400px]">
                              <Tv size={50} className="text-white/20" />
                            </div>
                          )}
                        </div>

                        {/* Series details */}
                        <div className="relative mt-5 flex min-w-0 flex-col justify-center p-5 pt-7 sm:p-8 md:mt-0 lg:p-10">
                          {/* Soft glow taken from the poster itself */}
                          {selectedSeries.poster_path && (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedSeries.poster_path}`}
                              alt=""
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.12] blur-3xl [mask-image:linear-gradient(transparent,#000_25%,#000_75%,transparent)]"
                            />
                          )}

                          {/* Tear line: horizontal on phones, vertical from md up */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-4 top-0 border-t border-dashed border-[#E50914]/35 md:inset-x-auto md:inset-y-4 md:left-0 md:border-l md:border-t-0"
                          />
                          <Notch className="-left-2 -top-2" />
                          <Notch className="-right-2 -top-2 md:-bottom-2 md:-left-2 md:right-auto md:top-auto" />

                          <h3 className="relative text-balance break-words text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                            {selectedSeries.name}
                          </h3>

                          <div className="relative mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-white/70 sm:mt-4 sm:text-sm">
                            {selectedSeries.first_air_date && (
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                                {selectedSeries.first_air_date.slice(0, 4)}
                              </span>
                            )}

                            <span className="flex items-center gap-1.5 rounded-full border border-yellow-400/25 bg-yellow-400/[0.07] px-3 py-1 font-semibold text-yellow-400">
                              <Star size={15} fill="currentColor" />

                              {selectedSeries.vote_average
                                ? selectedSeries.vote_average.toFixed(1)
                                : "Not rated"}
                            </span>

                            {selectedSeries.number_of_seasons > 0 && (
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                                {selectedSeries.number_of_seasons}{" "}
                                {selectedSeries.number_of_seasons === 1
                                  ? "season"
                                  : "seasons"}
                              </span>
                            )}

                            {selectedSeries.number_of_episodes > 0 && (
                              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                                {selectedSeries.number_of_episodes} episodes
                              </span>
                            )}
                          </div>

                          <p className="relative mt-4 text-pretty text-sm leading-6 text-white/60 sm:mt-5 sm:leading-7">
                            {selectedSeries.overview ||
                              "No description available."}
                          </p>

                          <div className="relative mt-6 flex flex-wrap gap-3 sm:mt-8">
                            <button
                              type="button"
                              onClick={handleSpin}
                              disabled={busy}
                              className="group flex min-h-11 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(229,9,20,0.3)] transition-[background-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:bg-[#C20812] [@media(hover:hover)]:hover:shadow-[0_0_44px_rgba(229,9,20,0.45)] sm:flex-none sm:px-7"
                            >
                              <Shuffle
                                size={16}
                                className="transition-transform duration-500 group-hover:rotate-180"
                              />
                              Spin again
                            </button>

                            {isHollywood && (
                              <button
                                type="button"
                                onClick={scrollToGenres}
                                disabled={busy}
                                className="min-h-11 flex-1 cursor-pointer touch-manipulation rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white/70 transition-[border-color,color,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:border-[#E50914]/60 [@media(hover:hover)]:hover:bg-[#E50914]/10 [@media(hover:hover)]:hover:text-white sm:flex-none sm:px-7"
                              >
                                Genres
                              </button>
                            )}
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
            REEL<span style={{ color: SERIES_ACCENT }}>RUSH</span>
          </p>

          <p className="mt-3 text-[10px] tracking-[0.12em] text-zinc-600 sm:text-[11px]">
            © {new Date().getFullYear()} REELRUSH
          </p>
        </footer>
      </main>
    </MotionConfig>
  );
}

export default Series;