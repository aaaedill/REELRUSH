import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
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
  "relative inline-flex max-w-full cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 overflow-hidden rounded-full border text-center font-medium leading-tight backdrop-blur-sm transition-[border-color,background-color,color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60";

const chipIdle =
  "border-white/10 bg-white/[0.035] text-white/60 [@media(hover:hover)]:hover:border-[#00A8E0]/50 [@media(hover:hover)]:hover:bg-[#00A8E0]/10 [@media(hover:hover)]:hover:text-white";

const chipActive =
  "border-[#00A8E0] bg-[#00A8E0] text-white shadow-[0_0_24px_-4px_rgba(0,168,224,0.75)]";

// Film sprocket holes, drawn with repeating gradients.
const SPROCKETS_X = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 6px, transparent 6px 14px)",
};

const SPROCKETS_Y = {
  backgroundImage:
    "repeating-linear-gradient(180deg, rgba(255,255,255,0.2) 0 6px, transparent 6px 14px)",
};

// Ticket barcode stripes.
const BARCODE = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.4) 0 1px, transparent 1px 3px, rgba(255,255,255,0.4) 3px 5px, transparent 5px 6px, rgba(255,255,255,0.4) 6px 7px, transparent 7px 10px)",
};

// Fine film grain, inline SVG noise.
const GRAIN = {
  backgroundImage:
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
};

// Deterministic dust motes floating in the projector beam.
const DUST = Array.from({ length: 14 }, (_, i) => ({
  left: 32 + ((i * 37) % 36),
  top: 18 + ((i * 53) % 62),
  size: 1 + (i % 3),
  delay: (i * 0.65) % 6,
  duration: 7 + (i % 4) * 1.6,
}));

// True only on devices with a real hover-capable pointer (no touch tilt).
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);
  return fine;
}

// Cinematic backdrop: blue projector beam, dust, spotlight, vignette, grain.
function CinemaBackdrop({ reduceMotion, finePointer }) {
  const mx = useMotionValue(-1000);
  const my = useMotionValue(-1000);
  const sx = useSpring(mx, { stiffness: 120, damping: 30, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 30, mass: 0.6 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, rgba(${MOVIE_ACCENT_RGB},0.08), transparent 62%)`;

  useEffect(() => {
    if (!finePointer || reduceMotion) return undefined;
    const onMove = (e) => {
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [finePointer, reduceMotion, mx, my]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute left-1/2 top-0 h-[70vh] w-[160vw] max-w-[1500px] -translate-x-1/2 sm:h-[80vh]">
        <motion.div
          className="absolute inset-0"
          style={{
            clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)",
            background: `linear-gradient(180deg, rgba(${MOVIE_ACCENT_RGB},0.2) 0%, rgba(${MOVIE_ACCENT_RGB},0.06) 38%, rgba(${MOVIE_ACCENT_RGB},0.015) 70%, transparent 92%)`,
          }}
          animate={
            reduceMotion
              ? undefined
              : { opacity: [0.75, 0.95, 0.8, 1, 0.85, 0.75] }
          }
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="absolute inset-0"
          style={{
            clipPath: "polygon(48.5% 0, 51.5% 0, 66% 100%, 34% 100%)",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.012) 45%, transparent 80%)",
          }}
        />
        <div className="absolute left-1/2 top-0 h-px w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent sm:w-72" />
        <div className="absolute left-1/2 top-0 h-10 w-24 -translate-x-1/2 bg-[#00A8E0]/30 blur-2xl sm:w-48" />

        {!reduceMotion &&
          DUST.map((d, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                left: `${d.left}%`,
                top: `${d.top}%`,
                width: d.size,
                height: d.size,
              }}
              initial={{ opacity: 0, y: 0 }}
              animate={{
                opacity: [0, 0.5, 0],
                y: [0, -90],
                x: [0, i % 2 ? 14 : -14],
              }}
              transition={{
                duration: d.duration,
                delay: d.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
      </div>

      {finePointer && !reduceMotion && (
        <motion.div className="fixed inset-0" style={{ background: spotlight }} />
      )}

      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#00A8E0]/[0.04] to-transparent" />

      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 90% at 50% 30%, transparent 45%, rgba(0,0,0,0.9) 100%)",
        }}
      />

      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={GRAIN} />
    </div>
  );
}

// Small spaced-out label with thin rules on both sides.
function Eyebrow({ children }) {
  return (
    <p className="flex items-center justify-center gap-3 text-[9px] font-semibold uppercase tracking-[0.4em] text-[#00A8E0] sm:text-[10px] lg:text-xs">
      <span
        aria-hidden="true"
        className="h-px w-8 bg-gradient-to-r from-transparent to-[#00A8E0]/70 sm:w-14"
      />
      {children}
      <span
        aria-hidden="true"
        className="h-px w-8 bg-gradient-to-l from-transparent to-[#00A8E0]/70 sm:w-14"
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

// Heading line that slides up from behind a mask.
function RevealLine({ children, delay = 0, className = "" }) {
  return (
    <span className="block overflow-hidden pb-[0.1em]">
      <motion.span
        className={`block ${className}`}
        initial={{ y: "110%", opacity: 0, filter: "blur(8px)" }}
        animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.05, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

// Industry ticket with 3D tilt and cursor glare.
function IndustryTicket({ industry, index, busy, tilt, onSelect }) {
  const ref = useRef(null);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 22, mass: 0.5 };
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-11, 11]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(300px circle at ${gx} ${gy}, rgba(${MOVIE_ACCENT_RGB},0.3), transparent 60%)`;

  const handleMove = (e) => {
    if (!tilt || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      style={{ perspective: 1000 }}
      initial={{ opacity: 0, y: 36, rotateX: 16 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, delay: 0.35 + index * 0.09, ease: EASE }}
    >
      <motion.button
        ref={ref}
        type="button"
        aria-label={`${industry.name}, ${industry.language}`}
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={() => onSelect(industry.id)}
        disabled={busy}
        style={{
          rotateX: tilt ? rotateX : 0,
          rotateY: tilt ? rotateY : 0,
          background: `linear-gradient(160deg, rgba(${MOVIE_ACCENT_RGB},0.13), rgba(${MOVIE_ACCENT_RGB},0.025) 55%, rgba(0,0,0,0.65))`,
        }}
        className="group relative flex min-h-[176px] w-full cursor-pointer touch-manipulation select-none flex-col overflow-hidden rounded-2xl border border-[#00A8E0]/30 text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-[border-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:border-[#00A8E0]/80 [@media(hover:hover)]:hover:shadow-[0_40px_80px_-30px_rgba(0,168,224,0.45)] sm:min-h-[210px] lg:min-h-[280px] lg:rounded-3xl"
      >
        {/* Cursor glare */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: glare }}
        />

        {/* Repeating light sweep */}
        <motion.span
          aria-hidden="true"
          initial={{ x: "-160%" }}
          animate={{ x: "420%" }}
          transition={{
            duration: 1.5,
            delay: 1.2 + index * 0.18,
            repeat: Infinity,
            repeatDelay: 7,
            ease: EASE,
          }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
        />

        {/* Top accent line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Giant watermark number */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-3 select-none text-[5.5rem] font-black leading-none tracking-tighter text-transparent transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:scale-105 sm:text-[7rem] lg:text-[9rem]"
          style={{ WebkitTextStroke: `1px rgba(${MOVIE_ACCENT_RGB},0.22)` }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Ticket body */}
        <span className="relative flex flex-1 items-start p-4 lg:p-6">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#00A8E0]/50 bg-[#00A8E0]/10 text-[#00A8E0] shadow-[0_0_30px_-6px_rgba(0,168,224,0.6)] transition-transform duration-500 ease-out group-hover:-rotate-12 group-hover:scale-110 sm:h-12 sm:w-12 lg:h-14 lg:w-14"
          >
            <Film className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
          </span>
        </span>

        {/* Perforation with side notches */}
        <span aria-hidden="true" className="relative block h-4">
          <Notch className="-left-2 top-0" />
          <Notch className="-right-2 top-0" />
          <span className="absolute inset-x-4 top-1/2 border-t border-dashed border-[#00A8E0]/35 transition-colors duration-500 group-hover:border-[#00A8E0]/70" />
        </span>

        {/* Ticket stub */}
        <span className="relative flex min-w-0 items-end justify-between gap-2 px-4 pb-4 pt-2 lg:px-6 lg:pb-6 lg:pt-3">
          <span className="min-w-0">
            <span className="block break-words text-sm font-black tracking-[0.05em] text-white min-[390px]:text-base sm:text-xl lg:text-2xl">
              {industry.name}
            </span>
            <span className="mt-1 block text-[10px] font-medium leading-tight text-[#00A8E0] min-[360px]:text-[11px] sm:text-xs lg:text-sm">
              {industry.language}
            </span>
            <span
              aria-hidden="true"
              className="mt-3 hidden h-3 w-16 opacity-40 transition-opacity duration-500 group-hover:opacity-80 sm:block lg:w-20"
              style={BARCODE}
            />
          </span>
          <span
            aria-hidden="true"
            className="relative hidden h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#00A8E0]/35 text-[#00A8E0] transition-[background-color,color,border-color] duration-500 group-hover:border-[#00A8E0] group-hover:bg-[#00A8E0] group-hover:text-white min-[400px]:flex lg:h-10 lg:w-10"
          >
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-out group-hover:translate-x-6 lg:h-4 lg:w-4" />
            <ArrowRight className="absolute h-3.5 w-3.5 -translate-x-6 transition-transform duration-500 ease-out group-hover:translate-x-0 lg:h-4 lg:w-4" />
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}

// Classic film-leader countdown shown while preparing.
function LeaderCountdown() {
  const [count, setCount] = useState(3);

  useEffect(() => {
    const id = setInterval(
      () => setCount((prev) => (prev === 1 ? 3 : prev - 1)),
      800
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="relative rounded-2xl border border-[#00A8E0]/25 bg-black/60 px-7 py-5 shadow-[0_0_80px_-20px_rgba(0,168,224,0.6)] backdrop-blur-sm sm:px-9 sm:py-6"
    >
      <span
        className="absolute inset-y-3 left-2 w-1.5 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]"
        style={SPROCKETS_Y}
      />
      <span
        className="absolute inset-y-3 right-2 w-1.5 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)]"
        style={SPROCKETS_Y}
      />

      <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[#00A8E0]/45 sm:h-40 sm:w-40">
        <motion.span
          className="absolute inset-0"
          style={{
            background: `conic-gradient(from 0deg, rgba(${MOVIE_ACCENT_RGB},0.45), rgba(${MOVIE_ACCENT_RGB},0.06) 70%, transparent 70%)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
        />
        <span className="absolute inset-x-0 top-1/2 h-px bg-white/15" />
        <span className="absolute inset-y-0 left-1/2 w-px bg-white/15" />
        <span className="absolute inset-4 rounded-full border border-white/15" />
        <span className="absolute inset-8 rounded-full border border-white/10" />

        <AnimatePresence mode="popLayout">
          <motion.span
            key={count}
            initial={{ opacity: 0, scale: 1.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="relative text-6xl font-black tabular-nums text-white sm:text-7xl"
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Movies() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const tilt = finePointer && !reduceMotion;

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

  const activeIndustryIndex = MOVIE_INDUSTRIES.indexOf(activeIndustry);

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
        className="relative isolate flex min-h-screen min-h-[100dvh] flex-col overflow-x-clip bg-black text-white antialiased selection:bg-[#00A8E0]/40 selection:text-white"
        style={{
          "--accent": MOVIE_ACCENT,
          "--accent-rgb": MOVIE_ACCENT_RGB,
        }}
      >
        <CinemaBackdrop reduceMotion={reduceMotion} finePointer={finePointer} />

        {/* Header: floating glass bar */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative z-20 mx-auto w-full max-w-7xl px-3 pt-3 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-6 sm:pt-5 lg:px-10 lg:pt-6"
        >
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-xl sm:p-2">
            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Back to home"
              className="group flex min-h-10 w-fit cursor-pointer items-center gap-2 rounded-full border border-white/[0.08] bg-black/40 px-3 text-xs font-medium text-white/60 transition-colors hover:border-[#00A8E0]/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 sm:px-4 sm:text-sm"
            >
              <ArrowLeft
                size={18}
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
              />
              <span className="hidden min-[380px]:inline">Back</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="REELRUSH home"
              className="group flex cursor-pointer items-center gap-2 rounded-full px-1 text-sm font-extrabold tracking-[0.2em] text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 sm:text-base lg:text-lg"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#00A8E0] shadow-[0_0_24px_-4px_rgba(0,168,224,0.9)] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110 lg:h-8 lg:w-8">
                <Clapperboard className="h-[15px] w-[15px] text-white lg:h-[18px] lg:w-[18px]" />
              </span>
              <span className="hidden min-[340px]:inline">
                REEL<span className="text-[#00A8E0]">RUSH</span>
              </span>
            </button>

            <div className="flex min-h-10 min-w-0 items-center gap-2 justify-self-end rounded-full border border-[#00A8E0]/30 bg-[#00A8E0]/[0.08] px-3 sm:px-4">
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                {!reduceMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00A8E0] opacity-60" />
                )}
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00A8E0]" />
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#00A8E0] sm:text-[11px] lg:text-xs">
                Movies
              </span>
            </div>
          </div>
        </motion.header>

        {/* Main content */}
        <section className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-10 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:pb-20 sm:pt-14 lg:px-12 lg:pt-20">
          {/* --------------------------------------------------
              INDUSTRY SELECTION
          -------------------------------------------------- */}

          <AnimatePresence mode="wait">
            {!selectedIndustry && (
              <motion.div
                key="movie-industry-selection"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                transition={{ duration: 0.4, ease: EASE }}
                className="mx-auto max-w-5xl"
              >
                <Eyebrow>Choose your screen</Eyebrow>

                <h1 className="mt-5 text-balance text-center text-[clamp(2.1rem,8vw,6rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">
                  <RevealLine delay={0.05} className="text-zinc-500">
                    What kind of
                  </RevealLine>
                  <RevealLine delay={0.17}>
                    <span
                      className="bg-clip-text text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(110deg, #ffffff 30%, #7fd8f5 50%, #00A8E0 75%)",
                      }}
                    >
                      movies?
                    </span>
                  </RevealLine>
                </h1>

                {/* Underline */}
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
                  className="mx-auto mt-4 block h-px w-40 bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent sm:w-64 lg:mt-6 lg:w-[28rem]"
                />

                <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:mt-16 lg:grid-cols-4 lg:gap-6">
                  {MOVIE_INDUSTRIES.map((industry, index) => (
                    <IndustryTicket
                      key={industry.id}
                      industry={industry}
                      index={index}
                      busy={busy}
                      tilt={tilt}
                      onSelect={handleIndustrySelect}
                    />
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
                initial={{ opacity: 0, y: -14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="mx-auto mb-10 max-w-4xl sm:mb-12"
              >
                <div
                  className="relative flex items-stretch overflow-hidden rounded-2xl border border-[#00A8E0]/30 shadow-[0_20px_50px_-25px_rgba(0,168,224,0.5)] backdrop-blur-sm"
                  style={{
                    background: `linear-gradient(110deg, rgba(${MOVIE_ACCENT_RGB},0.14), rgba(${MOVIE_ACCENT_RGB},0.02) 60%, rgba(0,0,0,0.6))`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent"
                  />

                  <motion.span
                    aria-hidden="true"
                    initial={{ x: "-160%" }}
                    animate={{ x: "520%" }}
                    transition={{ duration: 1.4, delay: 0.3, ease: EASE }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
                  />

                  <div className="relative flex min-w-0 flex-1 items-center gap-3 p-3 sm:gap-4 sm:p-4">
                    <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#00A8E0]/50 bg-[#00A8E0]/10 shadow-[0_0_24px_-6px_rgba(0,168,224,0.7)] min-[360px]:flex sm:h-12 sm:w-12">
                      <Film size={18} style={{ color: MOVIE_ACCENT }} />
                    </div>

                    <div className="min-w-0 leading-tight">
                      <h2 className="truncate text-sm font-black tracking-[0.08em] text-white sm:text-lg lg:text-xl">
                        {activeIndustry.name}
                      </h2>

                      <p
                        className="mt-1 truncate text-[11px] sm:text-xs"
                        style={{ color: MOVIE_ACCENT }}
                      >
                        {activeIndustry.language}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="pointer-events-none ml-auto hidden select-none text-5xl font-black leading-none tracking-tighter text-transparent sm:block"
                      style={{
                        WebkitTextStroke: `1px rgba(${MOVIE_ACCENT_RGB},0.3)`,
                      }}
                    >
                      {String(activeIndustryIndex + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Ticket tear line */}
                  <div aria-hidden="true" className="relative w-4 shrink-0">
                    <Notch className="-top-2 left-0" />
                    <Notch className="-bottom-2 left-0" />
                    <span className="absolute inset-y-3 left-1/2 border-l border-dashed border-[#00A8E0]/35" />
                  </div>

                  <div className="relative flex shrink-0 items-center py-3 pl-1 pr-3 sm:pl-3 sm:pr-4">
                    <button
                      type="button"
                      onClick={handleChangeIndustry}
                      disabled={busy}
                      aria-label="Change industry"
                      className="group flex min-h-10 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[#00A8E0]/35 bg-black/40 px-4 text-xs font-semibold text-white/80 transition-[background-color,color,border-color] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-40 [@media(hover:hover)]:hover:border-[#00A8E0]/70 [@media(hover:hover)]:hover:bg-[#00A8E0]/15 [@media(hover:hover)]:hover:text-white"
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
                transition={{ duration: 0.5, ease: EASE }}
              >
                <div
                  ref={genreSectionRef}
                  className="mx-auto max-w-4xl scroll-mt-24"
                >
                  <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
                    <h2 className="min-w-0 text-[clamp(1.6rem,6vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.04em]">
                      <RevealLine delay={0.1} className="text-zinc-500">
                        Pick your
                      </RevealLine>
                      <RevealLine delay={0.2} className="text-white">
                        genres<span className="text-[#00A8E0]">.</span>
                      </RevealLine>
                    </h2>

                    <button
                      type="button"
                      onClick={clearGenres}
                      disabled={selectedGenres.length === 0 || busy}
                      className="group flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-white/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:border-white/25 [@media(hover:hover)]:hover:text-white sm:text-sm"
                    >
                      <RotateCcw
                        size={14}
                        className="transition-transform duration-500 group-hover:-rotate-180"
                      />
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
                            className="relative h-10 overflow-hidden rounded-full border border-white/10 bg-white/[0.04] sm:h-11"
                          >
                            <motion.span
                              aria-hidden="true"
                              initial={{ x: "-100%" }}
                              animate={{ x: "200%" }}
                              transition={{
                                duration: 1.3,
                                delay: index * 0.06,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#00A8E0]/20 to-transparent"
                            />
                          </span>
                        )
                      )}
                    </div>
                  ) : genres.length === 0 ? (
                    <div className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] text-center sm:min-h-44">
                      <Film size={28} className="text-white/25" />

                      <p className="text-sm text-white/50">
                        No genres available.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIndustry(null);
                          setError("");
                        }}
                        className="min-h-10 cursor-pointer rounded-full border border-[#00A8E0]/30 px-5 text-sm font-semibold text-[#00A8E0] transition-colors hover:bg-[#00A8E0]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70"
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
                            initial={{ opacity: 0, y: 12, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              duration: 0.45,
                              delay: Math.min(index * 0.03, 0.6),
                              ease: EASE,
                            }}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => toggleGenre(genre.id)}
                            disabled={busy}
                            className={`${chipBase} min-h-10 px-4 py-2 text-xs sm:min-h-11 sm:px-5 sm:text-sm ${
                              active ? chipActive : chipIdle
                            }`}
                          >
                            <AnimatePresence initial={false}>
                              {active && (
                                <motion.span
                                  key="check"
                                  initial={{ width: 0, opacity: 0, rotate: -90 }}
                                  animate={{ width: 14, opacity: 1, rotate: 0 }}
                                  exit={{ width: 0, opacity: 0, rotate: -90 }}
                                  transition={{ duration: 0.25 }}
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
                  <div className="mt-6 flex items-center gap-3">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.p
                        key={selectedGenres.length}
                        aria-live="polite"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.25 }}
                        className="min-h-5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#00A8E0] sm:text-xs"
                      >
                        {selectedGenres.length > 0
                          ? `${selectedGenres.length} selected`
                          : ""}
                      </motion.p>
                    </AnimatePresence>
                    <span
                      aria-hidden="true"
                      className="relative h-px flex-1 overflow-hidden bg-[#00A8E0]/15"
                    >
                      <motion.span
                        className="absolute inset-y-0 left-0 block w-full origin-left bg-gradient-to-r from-[#00A8E0] to-[#00A8E0]/0"
                        initial={false}
                        animate={{
                          scaleX: genres.length
                            ? Math.min(selectedGenres.length / genres.length, 1)
                            : 0,
                        }}
                        transition={{ duration: 0.6, ease: EASE }}
                      />
                    </span>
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
                          marginTop: 24,
                        }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 backdrop-blur-md sm:p-6 lg:rounded-3xl lg:p-8">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0]/70 to-transparent"
                          />

                          <div className="flex items-center gap-3">
                            <h3 className="text-base font-bold sm:text-xl">
                              Subgenres
                            </h3>
                            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/35 sm:text-[10px]">
                              Optional
                            </span>
                          </div>

                          <div className="mt-5 flex flex-col gap-6 sm:mt-6">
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
                                <motion.div
                                  key={genreId}
                                  layout="position"
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ duration: 0.4, ease: EASE }}
                                >
                                  <div className="mb-3 flex items-center gap-2.5">
                                    <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#00A8E0] shadow-[0_0_10px_rgba(0,168,224,0.9)]" />

                                    <h4 className="min-w-0 truncate text-xs font-bold text-white/85 sm:text-sm">
                                      {parentGenre.name}
                                    </h4>

                                    <span className="h-px flex-1 bg-white/[0.06]" />

                                    <span className="shrink-0 font-mono text-[10px] text-white/35 sm:text-[11px]">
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
                                        <motion.button
                                          key={subgenre.id}
                                          type="button"
                                          aria-pressed={active}
                                          whileTap={{ scale: 0.94 }}
                                          onClick={() =>
                                            toggleSubgenre(subgenre.id)
                                          }
                                          disabled={busy}
                                          className={`${chipBase} min-h-9 px-3 py-1.5 text-[11px] sm:min-h-10 sm:px-4 sm:text-xs ${
                                            active
                                              ? "border-[#00A8E0] bg-[#00A8E0]/20 text-white shadow-[0_0_18px_-6px_rgba(0,168,224,0.8)]"
                                              : "border-white/[0.09] bg-white/[0.025] text-white/50 [@media(hover:hover)]:hover:border-[#00A8E0]/45 [@media(hover:hover)]:hover:text-white"
                                          }`}
                                        >
                                          <span className="min-w-0 break-words">
                                            {subgenre.name}
                                          </span>
                                        </motion.button>
                                      );
                                    })}
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>

                          <AnimatePresence>
                            {selectedSubgenres.length > 0 && (
                              <motion.div
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 6 }}
                                transition={{ duration: 0.25 }}
                                className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4"
                              >
                                <p className="font-mono text-xs text-[#00A8E0]">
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
                                  className="min-h-9 cursor-pointer rounded-full border border-white/10 px-4 text-xs font-semibold text-white/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-30 [@media(hover:hover)]:hover:border-white/25 [@media(hover:hover)]:hover:text-white"
                                >
                                  Clear
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* --------------------------------------------------
                    SPIN BUTTON
                -------------------------------------------------- */}

                <div className="relative mx-auto mt-12 flex max-w-3xl justify-center sm:mt-14 lg:mt-16">
                  {/* Pulsing halo behind the button */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-60 -translate-x-1/2 -translate-y-1/2 sm:h-20 sm:w-80"
                  >
                    <motion.span
                      className="block h-full w-full rounded-full bg-[#00A8E0]/40 blur-3xl"
                      animate={{ opacity: [0.35, 0.75, 0.35] }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: busy ? 1 : 1.03 }}
                    whileTap={{ scale: busy ? 1 : 0.96 }}
                    onClick={handleSpin}
                    disabled={
                      busy || loadingGenres || genres.length === 0
                    }
                    className="group relative flex w-full max-w-xs cursor-pointer touch-manipulation items-center justify-center gap-3 overflow-hidden rounded-full bg-[#00A8E0] px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white shadow-[0_20px_50px_-15px_rgba(0,168,224,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[background-color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60 [@media(hover:hover)]:hover:bg-[#0095C8] sm:max-w-sm sm:py-[18px] sm:text-base lg:py-5"
                  >
                    {/* Shine sweep */}
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: "-150%" }}
                      animate={{ x: "350%" }}
                      transition={{
                        duration: 1.6,
                        repeat: Infinity,
                        repeatDelay: 2.4,
                        ease: EASE,
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                    />

                    <span className="relative flex items-center gap-3">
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
                    </span>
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
                animate={{ opacity: 1, height: "auto", marginTop: 48 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="mx-auto max-w-4xl scroll-mb-8 scroll-mt-5 overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  {/* Preparing screen */}
                  {preparing && (
                    <motion.div
                      key="preparing"
                      role="status"
                      aria-label="Preparing your movie"
                      initial={{ opacity: 0, y: 20, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -15, filter: "blur(6px)" }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="flex min-h-[300px] flex-col items-center justify-center gap-6 py-8 text-center sm:min-h-[380px]"
                    >
                      <LeaderCountdown />

                      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.34em] text-white/80 sm:text-sm">
                        Preparing your movie
                        <span aria-hidden="true" className="flex gap-1">
                          {[0, 1, 2].map((dot) => (
                            <motion.span
                              key={dot}
                              className="h-1 w-1 rounded-full bg-[#00A8E0]"
                              animate={{ opacity: [0.2, 1, 0.2] }}
                              transition={{
                                duration: 1,
                                delay: dot * 0.18,
                                repeat: Infinity,
                              }}
                            />
                          ))}
                        </span>
                      </p>
                    </motion.div>
                  )}

                  {/* Poster shuffle animation */}
                  {spinning && previewMovie && (
                    <motion.div
                      key="poster-shuffle"
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20, filter: "blur(6px)" }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="flex flex-col items-center justify-center py-4 text-center sm:py-8"
                    >
                      <Eyebrow>Rolling</Eyebrow>

                      <h2 className="mt-3 text-[clamp(1.6rem,6vw,3.25rem)] font-extrabold tracking-[-0.04em]">
                        The next movie is…
                      </h2>

                      <div className="relative mx-auto mt-8 w-full max-w-[220px] px-[24px] min-[390px]:max-w-[240px] sm:mt-10 sm:max-w-[300px] sm:px-[28px] lg:max-w-[340px]">
                        {/* Ambient glow */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-6 rounded-3xl bg-[#00A8E0]/30 blur-3xl"
                        />

                        {/* Film strip sprockets */}
                        <motion.span
                          aria-hidden="true"
                          className="absolute -inset-y-4 left-1.5 w-1.5 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)] sm:left-2"
                          style={{ ...SPROCKETS_Y, backgroundSize: "100% 14px" }}
                          animate={{ backgroundPositionY: ["0px", "28px"] }}
                          transition={{ duration: 0.25, repeat: Infinity, ease: "linear" }}
                        />
                        <motion.span
                          aria-hidden="true"
                          className="absolute -inset-y-4 right-1.5 w-1.5 [mask-image:linear-gradient(transparent,#000_15%,#000_85%,transparent)] sm:right-2"
                          style={{ ...SPROCKETS_Y, backgroundSize: "100% 14px" }}
                          animate={{ backgroundPositionY: ["0px", "28px"] }}
                          transition={{ duration: 0.25, repeat: Infinity, ease: "linear" }}
                        />

                        {/* Corner brackets */}
                        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 mx-[16px] -my-2 sm:mx-[20px]">
                          <span className="absolute left-0 top-0 h-4 w-4 rounded-tl-lg border-l-2 border-t-2 border-[#00A8E0]" />
                          <span className="absolute right-0 top-0 h-4 w-4 rounded-tr-lg border-r-2 border-t-2 border-[#00A8E0]" />
                          <span className="absolute bottom-0 left-0 h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-[#00A8E0]" />
                          <span className="absolute bottom-0 right-0 h-4 w-4 rounded-br-lg border-b-2 border-r-2 border-[#00A8E0]" />
                        </span>

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={previewMovie.id}
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.04, y: -10 }}
                            transition={{ duration: 0.09 }}
                            className="relative overflow-hidden rounded-2xl border border-[#00A8E0]/40 bg-black shadow-[0_30px_70px_-20px_rgba(0,168,224,0.55)]"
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

                            {/* Scan line */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(180deg, rgba(255,255,255,0.15) 0 1px, transparent 1px 3px)",
                              }}
                            />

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
                      transition={{ duration: 0.8, ease: EASE }}
                      className="relative py-2 sm:py-6"
                    >
                      {/* Reveal flash */}
                      <motion.span
                        aria-hidden="true"
                        initial={{ opacity: 0.9, scale: 0.4 }}
                        animate={{ opacity: 0, scale: 2.2 }}
                        transition={{ duration: 1.4, ease: EASE }}
                        className="pointer-events-none absolute left-1/2 top-20 h-64 w-64 -translate-x-1/2 rounded-full"
                        style={{
                          background: `radial-gradient(circle, rgba(${MOVIE_ACCENT_RGB},0.55), transparent 65%)`,
                        }}
                      />

                      <Eyebrow>Now showing</Eyebrow>

                      <h2 className="mb-8 mt-3 text-center text-[clamp(1.75rem,6.5vw,3.75rem)] font-extrabold tracking-[-0.04em] sm:mb-10">
                        <RevealLine delay={0.15}>{"It's showtime."}</RevealLine>
                      </h2>

                      <div className="relative grid overflow-hidden rounded-3xl border border-[#00A8E0]/30 bg-black/70 shadow-[0_40px_100px_-40px_rgba(0,168,224,0.6)] backdrop-blur-md md:grid-cols-[240px_1fr] lg:grid-cols-[300px_1fr]">
                        {/* Ambient poster wash */}
                        {selectedMovie.poster_path && (
                          <img
                            src={`${IMAGE_BASE_URL}/w185${selectedMovie.poster_path}`}
                            alt=""
                            aria-hidden="true"
                            decoding="async"
                            className="pointer-events-none absolute inset-0 h-full w-full scale-150 object-cover opacity-25 blur-3xl"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/30 via-black/70 to-black"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#00A8E0] to-transparent"
                        />

                        {/* Winning poster */}
                        <motion.div
                          initial={{ opacity: 0, x: -20, rotateY: 12 }}
                          animate={{ opacity: 1, x: 0, rotateY: 0 }}
                          transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
                          className="group relative mx-auto mt-6 aspect-[2/3] w-40 overflow-hidden rounded-xl bg-white/[0.03] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.9)] min-[390px]:w-44 sm:w-52 md:mx-0 md:mt-0 md:aspect-auto md:min-h-[420px] md:w-auto md:rounded-none"
                        >
                          {selectedMovie.poster_path ? (
                            <img
                              src={`${IMAGE_BASE_URL}/w500${selectedMovie.poster_path}`}
                              alt={selectedMovie.title}
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full min-h-0 items-center justify-center md:min-h-[420px]">
                              <Film size={50} className="text-white/20" />
                            </div>
                          )}

                          {/* One-time shine */}
                          <motion.span
                            aria-hidden="true"
                            initial={{ x: "-160%" }}
                            animate={{ x: "360%" }}
                            transition={{ duration: 1.3, delay: 0.8, ease: EASE }}
                            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                          />
                        </motion.div>

                        {/* Movie details */}
                        <div className="relative mt-6 flex min-w-0 flex-col justify-center p-5 pt-8 sm:p-8 md:mt-0 lg:p-12">
                          {/* Tear line: horizontal on phones, vertical from md up */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-4 top-0 border-t border-dashed border-[#00A8E0]/35 md:inset-x-auto md:inset-y-4 md:left-0 md:border-l md:border-t-0"
                          />
                          <Notch className="-left-2 -top-2" />
                          <Notch className="-right-2 -top-2 md:-bottom-2 md:-left-2 md:right-auto md:top-auto" />

                          <motion.h3
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
                            className="relative text-balance break-words text-2xl font-black leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl"
                          >
                            {selectedMovie.title}
                          </motion.h3>

                          <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
                            className="relative mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-white/70 sm:mt-5 sm:text-sm"
                          >
                            {selectedMovie.release_date && (
                              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 font-mono">
                                {selectedMovie.release_date.slice(0, 4)}
                              </span>
                            )}

                            <span className="flex items-center gap-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/[0.08] px-3 py-1 font-semibold text-yellow-400 shadow-[0_0_20px_-6px_rgba(250,204,21,0.6)]">
                              <Star size={15} fill="currentColor" />

                              {selectedMovie.vote_average
                                ? selectedMovie.vote_average.toFixed(1)
                                : "Not rated"}
                            </span>

                            {selectedMovie.runtime > 0 && (
                              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 font-mono">
                                {selectedMovie.runtime} min
                              </span>
                            )}
                          </motion.div>

                          <motion.p
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.55, ease: EASE }}
                            className="relative mt-5 line-clamp-6 text-pretty text-sm leading-6 text-white/60 sm:mt-6 sm:line-clamp-none sm:leading-7"
                          >
                            {selectedMovie.overview ||
                              "No description available."}
                          </motion.p>

                          <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.65, ease: EASE }}
                            className="relative mt-7 flex flex-wrap gap-3 sm:mt-9"
                          >
                            <button
                              type="button"
                              onClick={handleSpin}
                              disabled={busy}
                              className="group relative flex min-h-11 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-[#00A8E0] px-5 py-2.5 text-sm font-bold text-white shadow-[0_15px_35px_-12px_rgba(0,168,224,0.8),inset_0_1px_0_rgba(255,255,255,0.3)] transition-[background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:bg-[#0095C8] sm:flex-none sm:px-7"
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
                              className="min-h-11 flex-1 cursor-pointer touch-manipulation rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-semibold text-white/70 backdrop-blur-sm transition-[border-color,color,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 disabled:cursor-not-allowed disabled:opacity-50 [@media(hover:hover)]:hover:border-[#00A8E0]/60 [@media(hover:hover)]:hover:bg-[#00A8E0]/10 [@media(hover:hover)]:hover:text-white sm:flex-none sm:px-7"
                            >
                              Genres
                            </button>
                          </motion.div>
                        </div>
                      </div>
                    </motion.section>
                  )}

                  {/* Error message */}
                  {error && (
                    <motion.div
                      key="error"
                      role="alert"
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="flex items-center justify-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3.5 text-center text-sm text-red-300 backdrop-blur-sm sm:px-5 sm:py-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500/15">
                        <X size={15} />
                      </span>
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Footer */}
        <footer className="relative z-10 mt-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-center">
          {/* Film strip divider */}
          <div
            aria-hidden="true"
            className="mx-auto mb-6 h-[4px] w-full max-w-4xl [mask-image:linear-gradient(90deg,transparent,#000_30%,#000_70%,transparent)]"
            style={SPROCKETS_X}
          />

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
            <p className="text-xs font-extrabold tracking-[0.34em] text-white sm:text-sm">
              REEL<span style={{ color: MOVIE_ACCENT }}>RUSH</span>
            </p>
            <span aria-hidden="true" className="hidden h-3 w-px bg-white/15 sm:block" />
            <p className="font-mono text-[10px] tracking-[0.16em] text-zinc-600 sm:text-[11px]">
              © {new Date().getFullYear()}
            </p>
          </div>
        </footer>
      </main>
    </MotionConfig>
  );
}

export default Movies;