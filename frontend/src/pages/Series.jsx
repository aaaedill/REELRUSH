import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Clapperboard,
  Tv,
  LoaderCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  X,
  Globe,
} from "lucide-react";

import { fetchSeriesGenres, fetchSeries } from "../services/api";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";
const EASE = [0.22, 1, 0.36, 1];

// --------------------------------------------------
// SERIES INDUSTRIES
// --------------------------------------------------

const SERIES_INDUSTRIES = [
  {
    id: "mollywood",
    name: "MOLLYWOOD",
    description: "Discover the best of Malayalam series.",
    language: "Malayalam Series",
    color: "#E50914",
    rgb: "229,9,20",
    light: "#FF6B73",
  },
  {
    id: "bollywood",
    name: "BOLLYWOOD",
    description: "Discover the best of Hindi series.",
    language: "Hindi Series",
    color: "#E50914",
    rgb: "229,9,20",
    light: "#FF6B73",
  },
  {
    id: "kollywood",
    name: "KOLLYWOOD",
    description: "Discover the best of Tamil series.",
    language: "Tamil Series",
    color: "#E50914",
    rgb: "229,9,20",
    light: "#FF6B73",
  },
  {
    id: "hollywood",
    name: "HOLLYWOOD",
    description: "Explore the best series from around the world.",
    language: "International Series",
    color: "#E50914",
    rgb: "229,9,20",
    light: "#FF6B73",
  },
];

// Shared chip styling. Hover styles only apply on devices that really hover,
// so touch screens never get a "stuck" hover state after a tap.
const chipBase =
  "inline-flex max-w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 rounded-full border text-center font-medium leading-tight transition-[border-color,background-color,color,box-shadow] duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60";

const chipIdle =
  "border-white/10 bg-white/[0.035] text-white/60 [@media(hover:hover)]:hover:border-[#E50914]/50 [@media(hover:hover)]:hover:bg-[#E50914]/10 [@media(hover:hover)]:hover:text-white";

function Series() {
  const navigate = useNavigate();

  const spinTimerRef = useRef(null);
  const shuffleSectionRef = useRef(null);
  const genreSectionRef = useRef(null);

  const [genres, setGenres] = useState([]);
  const [subgenres, setSubgenres] = useState([]);

  const [selectedIndustry, setSelectedIndustry] = useState(null);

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

  const activeIndustry =
    SERIES_INDUSTRIES.find(
      (industry) => industry.id === selectedIndustry
    ) || SERIES_INDUSTRIES[3];

  const isIndianIndustry =
    selectedIndustry !== null && selectedIndustry !== "hollywood";

  const isHollywood = selectedIndustry === "hollywood";

  const hasOutput =
    preparing || spinning || selectedSeries !== null || error !== "";

  const isBusy = spinning || loadingSeries || preparing;

  const isSitcomSelected = selectedGenres.includes("sitcoms");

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
  // CLEAN UP ANIMATION TIMER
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
    if (isBusy) return;

    if (selectedIndustry === industryId) return;

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }

    setSelectedIndustry(industryId);

    // Clear previous genre and subgenre selections.

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    // Clear previous results.

    setSelectedSeries(null);
    setPreviewSeries(null);
    setSeriesList([]);
    setError("");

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
    if (isBusy) return;

    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }

    // Return to the industry selection screen.

    setSelectedIndustry(null);

    // Reset all previous selections and results.

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    setSelectedSeries(null);
    setPreviewSeries(null);
    setSeriesList([]);
    setError("");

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
    if (isBusy || !selectedIndustry || !isHollywood) return;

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

          return (
            subgenre && String(subgenre.parent) !== String(genreId)
          );
        })
      );
    } else {
      setSelectedGenres((previous) => [...previous, genreId]);

      // Sitcoms is a standalone recommendation category.
      // It does not use any subgenre filters.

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
    if (isBusy || isSitcomSelected || !isHollywood) return;

    setSelectedSubgenres((previous) =>
      previous.includes(subgenreId)
        ? previous.filter((id) => id !== subgenreId)
        : [...previous, subgenreId]
    );

    resetRecommendation();
  };

  // --------------------------------------------------
  // CLEAR GENRES
  // --------------------------------------------------

  const clearGenres = () => {
    if (isBusy || !isHollywood) return;

    setSelectedGenres([]);
    setSelectedSubgenres([]);

    resetRecommendation();
  };

  // --------------------------------------------------
  // CLEAR SUBGENRES
  // --------------------------------------------------

  const clearSubgenres = () => {
    if (isBusy || !isHollywood) return;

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
  // FETCH SERIES AND START SPIN
  // --------------------------------------------------

  const handleSpin = async () => {
    if (isBusy) return;

    if (!selectedIndustry) {
      setError("Choose an industry before continuing.");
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

      // Indian industries do not use genre or subgenre filters.
      // Hollywood retains its existing genre-based behavior.

      const activeGenres = isIndianIndustry ? [] : selectedGenres;

      const activeSubgenres =
        isIndianIndustry || isSitcomSelected ? [] : selectedSubgenres;

      // Fetch results when there are no cached results.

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

      // --------------------------------------------------
      // INDIAN SERIES VALIDATION
      // RELEASED FROM 1991 ONWARD
      // TMDB RATING 5.0 OR HIGHER
      // --------------------------------------------------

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
              : "No series found for these selections. Try choosing different genres or subgenres."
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

      // Start the poster shuffle in the same output area.

      startPosterShuffle(availableSeries, winningSeries, startingIndex);
    } catch (error) {
      console.error("TV-series loading error:", error);

      setPreparing(false);

      setError(
        error.response?.data?.message ||
          "Unable to find TV series. Please try again."
      );
    } finally {
      setLoadingSeries(false);
    }
  };

  // --------------------------------------------------
  // AVAILABLE SUBGENRE GROUPS
  // --------------------------------------------------

  // Get the subgenres belonging to currently selected main genres.
  // When Sitcoms is selected, hide all subgenre groups.
  // Indian industries never display genre or subgenre controls.

  const availableSubgenreGroups =
    !isHollywood || isSitcomSelected
      ? []
      : genres
          .filter((genre) => selectedGenres.includes(genre.id))
          .map((genre) => ({
            ...genre,
            subgenres: subgenres.filter(
              (subgenre) =>
                String(subgenre.parent) === String(genre.id)
            ),
          }))
          .filter((genre) => genre.subgenres.length > 0);

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="relative min-h-screen overflow-x-clip bg-black text-white antialiased selection:bg-[#E50914]/40 selection:text-white"
        style={{
          "--accent": activeIndustry.color,
          "--accent-rgb": activeIndustry.rgb,
          "--accent-light": activeIndustry.light,
        }}
      >
        {/* Ambient accent glow (decorative) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[60svh] bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(229,9,20,0.11),transparent_70%)]"
        />

        {/* Header */}
        <header className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-white/[0.07] px-4 py-3.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-4 lg:px-12 lg:py-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group flex w-fit cursor-pointer items-center gap-1.5 rounded-md text-[11px] font-medium text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 sm:gap-2 sm:text-xs lg:text-sm"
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
            className="flex cursor-pointer items-center gap-1.5 rounded-md text-sm font-black tracking-[0.14em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 sm:gap-2 sm:text-lg sm:tracking-[0.18em] lg:text-2xl"
          >
            <Clapperboard
              size={25}
              className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-[25px] lg:w-[25px]"
              style={{ color: activeIndustry.color }}
            />
            REELRUSH
          </button>

          <div
            className="hidden items-center gap-2 justify-self-end rounded-full border px-3 py-1.5 sm:flex lg:px-4 lg:py-2"
            style={{
              borderColor: `rgba(${activeIndustry.rgb},0.2)`,
              backgroundColor: `rgba(${activeIndustry.rgb},0.1)`,
            }}
          >
            <Tv size={15} style={{ color: activeIndustry.color }} />

            <span
              className="text-[10px] font-semibold tracking-wider lg:text-xs"
              style={{ color: activeIndustry.color }}
            >
              SERIES MODE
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
                key="series-industry-selection"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="mx-auto mb-8 max-w-4xl sm:mb-10 lg:mb-14"
              >
                <div className="mb-5 text-center sm:mb-6 lg:mb-8">
                  <p
                    className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                    style={{ color: activeIndustry.color }}
                  >
                    CHOOSE YOUR CINEMA
                  </p>

                  <h1 className="mt-2 text-balance text-xl font-black min-[390px]:text-2xl sm:mt-3 sm:text-3xl lg:text-5xl">
                    What kind of series?
                  </h1>

                  <p className="mx-auto mt-2 max-w-lg text-pretty text-xs leading-5 text-white/40 sm:mt-3 sm:text-sm sm:leading-6 lg:text-base">
                    Pick your cinema industry and discover your next
                    series.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4">
                  {SERIES_INDUSTRIES.map((industry, index) => (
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
                      disabled={isBusy}
                      className="group relative cursor-pointer touch-manipulation overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.025] p-3.5 text-left transition-[border-color,background-color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:border-[#E50914]/50 [@media(hover:hover)]:hover:bg-[#E50914]/[0.04] [@media(hover:hover)]:hover:shadow-[0_14px_44px_rgba(229,9,20,0.16)] sm:rounded-2xl sm:p-5 lg:p-6"
                    >
                      <div
                        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-0 blur-[60px] transition-opacity duration-300 group-hover:opacity-30"
                        style={{ backgroundColor: industry.color }}
                      />

                      <div className="relative z-10 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="min-w-0">
                          <p
                            className="break-words text-sm font-black tracking-[0.08em] sm:text-lg sm:tracking-[0.12em] lg:text-2xl"
                            style={{ color: industry.color }}
                          >
                            {industry.name}
                          </p>

                          <p className="mt-1.5 text-xs font-semibold text-white/80 sm:mt-2 sm:text-sm">
                            {industry.language}
                          </p>

                          <p className="mt-1.5 text-pretty text-[11px] leading-4 text-white/40 sm:mt-2 sm:text-xs sm:leading-5">
                            {industry.description}
                          </p>
                        </div>

                        <div className="order-first flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] transition-[border-color,background-color,transform] duration-300 group-hover:rotate-6 group-hover:border-[#E50914]/50 group-hover:bg-[#E50914]/15 sm:order-none sm:h-10 sm:w-10">
                          {industry.id === "hollywood" ? (
                            <Globe
                              size={17}
                              className="text-white/40 transition-colors group-hover:text-white"
                            />
                          ) : (
                            <Tv
                              size={17}
                              className="text-white/40 transition-colors group-hover:text-white"
                            />
                          )}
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
                    borderColor: `rgba(${activeIndustry.rgb},0.22)`,
                    backgroundColor: `rgba(${activeIndustry.rgb},0.06)`,
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9"
                      style={{
                        backgroundColor: `rgba(${activeIndustry.rgb},0.16)`,
                      }}
                    >
                      <Tv
                        size={16}
                        className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
                        style={{ color: activeIndustry.color }}
                      />
                    </div>

                    <div className="min-w-0 leading-tight">
                      <h2
                        className="truncate text-[13px] font-black tracking-[0.1em] sm:text-base"
                        style={{ color: activeIndustry.color }}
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
                    disabled={isBusy}
                    aria-label="Change industry"
                    className="group flex min-h-9 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[#E50914]/30 bg-[#E50914]/10 px-3 text-[10px] font-bold tracking-wider text-white/75 transition-[background-color,color,border-color] duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:border-[#E50914]/60 [@media(hover:hover)]:hover:bg-[#E50914]/20 [@media(hover:hover)]:hover:text-white sm:min-h-10 sm:gap-2 sm:px-4 sm:text-[11px]"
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
              INDUSTRY RECOMMENDATION FLOW
              HOLLYWOOD: GENRES + SUBGENRES + SPIN
              INDIAN INDUSTRIES: DIRECT SPIN
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {selectedIndustry && (
              <motion.div
                key={`series-flow-${selectedIndustry}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
                className="mx-auto max-w-4xl"
              >
                <div ref={genreSectionRef} className="scroll-mt-20">
                  {/* --------------------------------------------------
                      HOLLYWOOD GENRE SELECTION
                  -------------------------------------------------- */}

                  {isHollywood && (
                    <>
                      <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6 lg:mb-7">
                        <div className="min-w-0">
                          <p
                            className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                            style={{ color: activeIndustry.color }}
                          >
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
                          disabled={selectedGenres.length === 0 || isBusy}
                          className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[11px] font-semibold text-white/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white sm:gap-2 sm:text-xs"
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
                          aria-label="Loading genres"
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
                          <Tv size={26} className="text-white/25" />

                          <p className="text-xs text-white/50 sm:text-sm">
                            No genres are currently available for{" "}
                            {activeIndustry.name}.
                          </p>

                          <button
                            type="button"
                            onClick={handleChangeIndustry}
                            className="min-h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70"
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
                                disabled={isBusy}
                                className={`${chipBase} min-h-10 px-3.5 py-2 text-xs sm:min-h-11 sm:px-4 sm:text-sm lg:px-5 ${
                                  active
                                    ? "border-[#E50914] bg-[#E50914] text-white shadow-[0_0_25px_rgba(229,9,20,0.25)]"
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
                              className="text-[11px] font-medium sm:text-xs"
                              style={{ color: activeIndustry.color }}
                            >
                              Ready to discover
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* --------------------------------------------------
                          SUBGENRE SELECTION
                          SITCOMS DOES NOT HAVE SUBGENRES
                      -------------------------------------------------- */}

                      <AnimatePresence>
                        {availableSubgenreGroups.length > 0 && (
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
                                <p
                                  className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                                  style={{ color: activeIndustry.color }}
                                >
                                  REFINE YOUR CHOICE
                                </p>

                                <h3 className="mt-1.5 text-base font-bold sm:mt-2 sm:text-xl">
                                  Explore subgenres
                                </h3>

                                <p className="mt-1.5 text-pretty text-xs leading-5 text-white/40 sm:mt-2 sm:text-sm">
                                  Narrow down your series selection with
                                  specific themes and styles. Subgenres are
                                  optional.
                                </p>
                              </div>

                              <div className="space-y-5 sm:space-y-6">
                                {availableSubgenreGroups.map((genre) => {
                                  const selectedCount =
                                    genre.subgenres.filter((subgenre) =>
                                      selectedSubgenres.includes(subgenre.id)
                                    ).length;

                                  return (
                                    <div key={`subgenre-group-${genre.id}`}>
                                      <div className="mb-2.5 flex items-center gap-2.5 sm:mb-3 sm:gap-3">
                                        <span
                                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                                          style={{
                                            backgroundColor:
                                              activeIndustry.color,
                                          }}
                                        />

                                        <h4 className="min-w-0 truncate text-xs font-bold text-white/80 sm:text-sm">
                                          {genre.name}
                                        </h4>

                                        <span className="shrink-0 text-[10px] text-white/30">
                                          {selectedCount > 0
                                            ? `${selectedCount} selected`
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
                                              disabled={isBusy}
                                              className={`${chipBase} min-h-9 px-3 py-1.5 text-[11px] sm:min-h-10 sm:px-4 sm:text-xs ${
                                                active
                                                  ? "border-[#E50914] bg-[#E50914]/20 text-white shadow-[0_0_18px_rgba(229,9,20,0.16)]"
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
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 sm:mt-5">
                                  <p className="text-xs text-white/40">
                                    {selectedSubgenres.length} subgenre
                                    {selectedSubgenres.length > 1 ? "s" : ""}{" "}
                                    selected
                                  </p>

                                  <button
                                    type="button"
                                    onClick={clearSubgenres}
                                    disabled={isBusy}
                                    className="min-h-9 cursor-pointer rounded-full px-2 text-[11px] font-semibold text-white/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:text-white sm:text-xs"
                                  >
                                    Clear subgenres
                                  </button>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}

                  {/* --------------------------------------------------
                      INDIAN INDUSTRY DISCOVERY CARD
                      NO GENRE OR SUBGENRE SELECTION
                  -------------------------------------------------- */}

                  {isIndianIndustry && (
                    <motion.div
                      key={`indian-series-info-${selectedIndustry}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="mx-auto max-w-3xl"
                    >
                      <div className="mb-5 text-center sm:mb-8">
                        <p
                          className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                          style={{ color: activeIndustry.color }}
                        >
                          YOUR NEXT DISCOVERY
                        </p>

                        <h2 className="mt-2 text-balance text-lg font-black sm:mt-3 sm:text-2xl lg:text-3xl">
                          Your next binge starts here.
                        </h2>

                        <p className="mx-auto mt-2 max-w-lg text-pretty text-xs leading-5 text-white/40 sm:mt-3 sm:text-sm sm:leading-6 lg:text-base">
                          Sit back, relax, and let REELRUSH find something
                          worth getting hooked on.
                        </p>
                      </div>

                      {/* Cinematic discovery card */}
                      <div
                        className="group relative isolate overflow-hidden rounded-2xl border px-4 py-9 text-center sm:rounded-3xl sm:px-10 sm:py-12 lg:px-12 lg:py-16"
                        style={{
                          borderColor: `rgba(${activeIndustry.rgb},0.25)`,
                          background: `linear-gradient(135deg, rgba(${activeIndustry.rgb},0.16), rgba(12,12,18,0.96) 55%, rgba(${activeIndustry.rgb},0.08))`,
                        }}
                      >
                        {/* Ambient background glow */}
                        <div
                          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full opacity-30 blur-[90px]"
                          style={{ backgroundColor: activeIndustry.color }}
                        />

                        <div
                          className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full opacity-20 blur-[90px]"
                          style={{ backgroundColor: activeIndustry.color }}
                        />

                        {/* Decorative film-strip lines */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 flex justify-around opacity-[0.12]"
                        >
                          {Array.from({ length: 12 }).map((_, index) => (
                            <span
                              key={`film-top-${index}`}
                              className="h-2.5 w-3 rounded-b-sm sm:h-3 sm:w-5"
                              style={{ backgroundColor: activeIndustry.light }}
                            />
                          ))}
                        </div>

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-around opacity-[0.12]"
                        >
                          {Array.from({ length: 12 }).map((_, index) => (
                            <span
                              key={`film-bottom-${index}`}
                              className="h-2.5 w-3 rounded-t-sm sm:h-3 sm:w-5"
                              style={{ backgroundColor: activeIndustry.light }}
                            />
                          ))}
                        </div>

                        <div className="relative z-10 mx-auto max-w-xl">
                          {/* Icon artwork */}
                          <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center sm:mb-8 sm:h-28 sm:w-28">
                            <div
                              className="absolute inset-0 rounded-[2rem] opacity-30 blur-2xl"
                              style={{ backgroundColor: activeIndustry.color }}
                            />

                            <div
                              className="relative flex h-16 w-16 items-center justify-center rounded-[1.3rem] border shadow-2xl transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105 sm:h-24 sm:w-24 sm:rounded-[1.8rem]"
                              style={{
                                borderColor: `rgba(${activeIndustry.rgb},0.45)`,
                                backgroundColor: `rgba(${activeIndustry.rgb},0.16)`,
                                boxShadow: `0 15px 55px rgba(${activeIndustry.rgb},0.18)`,
                              }}
                            >
                              <Clapperboard
                                size={48}
                                className="h-8 w-8 sm:h-12 sm:w-12"
                                strokeWidth={1.5}
                                style={{ color: activeIndustry.light }}
                              />

                              <div
                                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 sm:h-8 sm:w-8"
                                style={{ backgroundColor: activeIndustry.color }}
                              >
                                <Sparkles size={15} className="text-white" />
                              </div>
                            </div>
                          </div>

                          <p
                            className="text-[10px] font-bold tracking-[0.3em]"
                            style={{ color: activeIndustry.light }}
                          >
                            THE NEXT GREAT WATCH
                          </p>

                          <h3 className="mt-3 text-xl font-black leading-tight tracking-tight min-[390px]:text-2xl sm:mt-4 sm:text-3xl lg:text-4xl">
                            YOUR NEXT
                            <span
                              className="block"
                              style={{ color: activeIndustry.light }}
                            >
                              BINGE STARTS HERE.
                            </span>
                          </h3>

                          <p className="mx-auto mt-3 max-w-md text-pretty text-xs leading-6 text-white/50 sm:mt-5 sm:text-sm sm:leading-7">
                            Somewhere out there is a series you'll wish you
                            had discovered sooner. Let REELRUSH find it for
                            you.
                          </p>

                          <div className="mt-5 flex items-center justify-center gap-2 sm:mt-8 sm:gap-3">
                            <span
                              className="hidden h-px w-6 min-[380px]:block sm:w-10"
                              style={{
                                backgroundColor: `rgba(${activeIndustry.rgb},0.65)`,
                              }}
                            />

                            <span
                              className="text-[10px] font-bold tracking-[0.14em] sm:tracking-[0.22em]"
                              style={{ color: activeIndustry.light }}
                            >
                              MADE FOR YOUR NEXT MARATHON
                            </span>

                            <span
                              className="hidden h-px w-6 min-[380px]:block sm:w-10"
                              style={{
                                backgroundColor: `rgba(${activeIndustry.rgb},0.65)`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* --------------------------------------------------
                    SPIN BUTTON
                -------------------------------------------------- */}

                <div className="mx-auto mt-8 max-w-3xl text-center sm:mt-10 lg:mt-14">
                  <div className="mb-4 sm:mb-5">
                    <p
                      className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                      style={{ color: activeIndustry.color }}
                    >
                      {isIndianIndustry ? "STEP 01" : "STEP 02"}
                    </p>

                    <h2 className="mt-1.5 text-lg font-bold sm:mt-2 sm:text-2xl lg:text-3xl">
                      Let fate choose.
                    </h2>

                    <p className="mx-auto mt-1.5 max-w-md text-pretty text-xs leading-5 text-white/40 sm:mt-2 sm:text-sm">
                      {isIndianIndustry
                        ? `Find a ${activeIndustry.language.toLowerCase()} series worth watching.`
                        : "Spin through your selected genres and discover something new."}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: isBusy ? 1 : 1.03 }}
                    whileTap={{ scale: isBusy ? 1 : 0.96 }}
                    onClick={handleSpin}
                    disabled={
                      isBusy ||
                      (isHollywood && (loadingGenres || genres.length === 0))
                    }
                    className="group mx-auto flex w-full max-w-xs cursor-pointer touch-manipulation items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-xs font-black tracking-[0.14em] text-white transition-[filter] [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:brightness-110 sm:w-auto sm:min-w-[240px] sm:max-w-full sm:gap-3 sm:px-10 sm:py-4 sm:text-sm sm:tracking-[0.16em] lg:py-5"
                    style={{
                      backgroundColor: activeIndustry.color,
                      boxShadow: `0 0 45px rgba(${activeIndustry.rgb},0.25)`,
                    }}
                  >
                    {loadingSeries || preparing ? (
                      <>
                        <LoaderCircle
                          size={19}
                          className="h-4 w-4 animate-spin sm:h-[19px] sm:w-[19px]"
                        />
                        PREPARING SERIES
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
                        SPIN FOR A SERIES
                      </>
                    )}
                  </motion.button>

                  <p className="mt-3 text-[11px] text-white/30 sm:mt-4 sm:text-xs">
                    One spin. One series. Zero overthinking.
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
                key="series-output"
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
                      <div
                        className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border sm:mb-7 sm:h-20 sm:w-20"
                        style={{
                          borderColor: `rgba(${activeIndustry.rgb},0.2)`,
                          backgroundColor: `rgba(${activeIndustry.rgb},0.1)`,
                        }}
                      >
                        <LoaderCircle
                          size={34}
                          className="h-6 w-6 animate-spin sm:h-[34px] sm:w-[34px]"
                          style={{ color: activeIndustry.color }}
                        />
                      </div>

                      <p
                        className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                        style={{ color: activeIndustry.color }}
                      >
                        GETTING EVERYTHING READY
                      </p>

                      <h2 className="mt-3 text-balance text-lg font-black sm:mt-4 sm:text-2xl lg:text-3xl">
                        Preparing your series experience.
                      </h2>

                      <p className="mt-2 max-w-xs text-pretty text-xs leading-5 text-white/40 sm:mt-3 sm:max-w-sm sm:text-sm sm:leading-6">
                        Gathering real TV-series posters. Your shuffle will
                        begin in just a moment.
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
                      transition={{ duration: 0.35 }}
                      className="flex flex-col items-center justify-center py-5 text-center sm:py-8 lg:py-10"
                    >
                      <div className="mb-5 sm:mb-7 lg:mb-8">
                        <div
                          className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 sm:px-4 sm:py-2"
                          style={{
                            borderColor: `rgba(${activeIndustry.rgb},0.2)`,
                            backgroundColor: `rgba(${activeIndustry.rgb},0.1)`,
                          }}
                        >
                          <Sparkles
                            size={14}
                            style={{ color: activeIndustry.color }}
                          />

                          <span
                            className="text-[10px] font-bold tracking-[0.18em] sm:text-xs"
                            style={{ color: activeIndustry.color }}
                          >
                            FINDING YOUR NEXT WATCH
                          </span>
                        </div>

                        <h2 className="mt-3 text-lg font-black sm:mt-5 sm:text-2xl lg:text-3xl">
                          THE NEXT SERIES IS...
                        </h2>

                        <p className="mt-1.5 text-xs text-white/40 sm:mt-2 sm:text-sm">
                          Let REELRUSH make the choice.
                        </p>
                      </div>

                      <div className="relative mx-auto w-full max-w-[170px] min-[390px]:max-w-[190px] sm:max-w-[240px] lg:max-w-[280px]">
                        <div
                          className="absolute inset-0 scale-110 rounded-3xl blur-[70px]"
                          style={{
                            backgroundColor: `rgba(${activeIndustry.rgb},0.2)`,
                          }}
                        />

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={previewSeries.id}
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.04, y: -10 }}
                            transition={{ duration: 0.09 }}
                            className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] shadow-[0_20px_80px_rgba(0,0,0,0.5)]"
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
                              <p
                                className="text-[10px] font-semibold tracking-[0.15em] sm:text-xs"
                                style={{ color: activeIndustry.color }}
                              >
                                REELRUSH PICK
                              </p>

                              <h3 className="mt-1 line-clamp-2 text-sm font-black leading-tight text-white sm:mt-2 sm:text-lg">
                                {previewSeries.name}
                              </h3>
                            </div>
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <motion.div
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold tracking-[0.15em] sm:mt-8 sm:text-xs"
                        style={{ color: activeIndustry.color }}
                      >
                        <LoaderCircle size={15} className="animate-spin" />
                        CHOOSING YOUR SERIES
                      </motion.div>
                    </motion.div>
                  )}

                  {/* Final selected series */}
                  {selectedSeries && !spinning && (
                    <motion.section
                      key={`result-${selectedSeries.id}`}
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
                          className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] sm:px-4 sm:py-2 sm:text-xs"
                          style={{
                            borderColor: `rgba(${activeIndustry.rgb},0.2)`,
                            backgroundColor: `rgba(${activeIndustry.rgb},0.1)`,
                            color: activeIndustry.color,
                          }}
                        >
                          <Sparkles size={14} />
                          YOUR NEXT WATCH
                        </motion.div>

                        <h2 className="mt-3 text-xl font-black sm:mt-5 sm:text-3xl lg:text-4xl">
                          IT'S BINGE TIME.
                        </h2>
                      </div>

                      <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] sm:rounded-3xl md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
                        {/* Winning poster */}
                        <div className="relative mx-auto mt-4 aspect-[2/3] w-36 overflow-hidden rounded-xl bg-white/[0.03] min-[390px]:w-40 sm:w-44 md:mx-0 md:mt-0 md:aspect-auto md:min-h-[400px] md:w-auto md:rounded-none">
                          {selectedSeries.poster_path ? (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedSeries.poster_path}`}
                              alt={selectedSeries.name}
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full min-h-0 items-center justify-center md:min-h-[400px]">
                              <Tv size={50} className="text-white/20" />
                            </div>
                          )}
                        </div>

                        {/* Series details */}
                        <div className="flex min-w-0 flex-col justify-center p-4 sm:p-7 lg:p-10">
                          <p
                            className="text-[10px] font-bold tracking-[0.2em] sm:text-[11px] lg:text-xs"
                            style={{ color: activeIndustry.color }}
                          >
                            REELRUSH PICK
                          </p>

                          <h3 className="mt-2 text-balance break-words text-xl font-black leading-tight sm:mt-4 sm:text-2xl lg:text-4xl">
                            {selectedSeries.name}
                          </h3>

                          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/50 sm:mt-5 sm:gap-x-4 sm:text-sm">
                            {selectedSeries.first_air_date && (
                              <span>
                                {selectedSeries.first_air_date.slice(0, 4)}
                              </span>
                            )}

                            <span className="flex items-center gap-1.5 text-yellow-400">
                              <Star size={15} fill="currentColor" />

                              {selectedSeries.vote_average
                                ? selectedSeries.vote_average.toFixed(1)
                                : "Not rated"}
                            </span>

                            {selectedSeries.number_of_seasons > 0 && (
                              <span>
                                {selectedSeries.number_of_seasons}{" "}
                                {selectedSeries.number_of_seasons === 1
                                  ? "Season"
                                  : "Seasons"}
                              </span>
                            )}

                            {selectedSeries.number_of_episodes > 0 && (
                              <span>
                                {selectedSeries.number_of_episodes} Episodes
                              </span>
                            )}
                          </div>

                          <p className="mt-4 text-pretty text-xs leading-6 text-white/55 sm:mt-6 sm:text-sm sm:leading-7">
                            {selectedSeries.overview ||
                              "No series description is currently available."}
                          </p>

                          <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
                            <button
                              type="button"
                              onClick={handleSpin}
                              disabled={isBusy}
                              className="flex min-h-11 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-bold tracking-wider text-white transition-[filter] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:brightness-110 sm:flex-none sm:px-6 sm:text-xs"
                              style={{
                                backgroundColor: activeIndustry.color,
                              }}
                            >
                              <Shuffle size={15} />
                              SPIN AGAIN
                            </button>

                            {isHollywood && (
                              <button
                                type="button"
                                onClick={scrollToGenres}
                                disabled={isBusy}
                                className="min-h-11 flex-1 cursor-pointer touch-manipulation rounded-full border border-white/10 px-4 py-2.5 text-[11px] font-bold tracking-wider text-white/60 transition-[border-color,color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:border-white/30 [@media(hover:hover)]:hover:text-white sm:flex-none sm:px-6 sm:text-xs"
                              >
                                SELECT GENRES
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

export default Series;