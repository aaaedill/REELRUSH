import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import {
  Clapperboard,
  Play,
  ArrowRight,
  SlidersHorizontal,
  Shuffle,
  CheckCircle2,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];
const RED = "#E50914";

// Mode palette. Home is red; Movies is Prime blue; Series is Netflix red.
const MODES = [
  {
    key: "movies",
    path: "/movies",
    label: "Movies",
    aria: "Decide my movie",
    icon: Clapperboard,
    color: "#00A8E0",
    rgb: "0,168,224",
    serial: "01",
  },
  {
    key: "series",
    path: "/series",
    label: "Series",
    aria: "Decide my series",
    icon: Play,
    color: "#E50914",
    rgb: "229,9,20",
    serial: "02",
  },
];

const STEPS = [
  { icon: Clapperboard, title: "Pick a mode" },
  { icon: SlidersHorizontal, title: "Choose genres" },
  { icon: Shuffle, title: "Spin" },
  { icon: CheckCircle2, title: "Watch" },
];

// Decorative only: a rolling "mood" reel. Not tied to app data.
const MOODS = [
  "Action",
  "Comedy",
  "Thriller",
  "Romance",
  "Sci-Fi",
  "Horror",
  "Drama",
  "Mystery",
];

const MARQUEE_WORDS = ["Spin", "Pick", "Watch", "Repeat"];

// Deterministic dust motes floating in the projector beam.
const DUST = Array.from({ length: 16 }, (_, i) => ({
  left: 32 + ((i * 37) % 36),
  top: 18 + ((i * 53) % 62),
  size: 1 + (i % 3),
  delay: (i * 0.65) % 6,
  duration: 7 + (i % 4) * 1.6,
}));

// Film sprocket holes, drawn with a repeating gradient.
const SPROCKETS = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 7px, transparent 7px 15px)",
};

// Fades content out toward both edges.
const EDGE_FADE = {
  maskImage:
    "linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)",
  WebkitMaskImage:
    "linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)",
};

// Fine film grain, inline SVG noise.
const GRAIN = {
  backgroundImage:
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
};

// Ticket barcode stripes.
const BARCODE = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.4) 0 1px, transparent 1px 3px, rgba(255,255,255,0.4) 3px 5px, transparent 5px 6px, rgba(255,255,255,0.4) 6px 7px, transparent 7px 10px)",
};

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

// Cinematic backdrop: projector beam, dust, cursor spotlight, vignette, grain.
function CinemaBackdrop({ reduceMotion, finePointer }) {
  const mx = useMotionValue(-1000);
  const my = useMotionValue(-1000);
  const sx = useSpring(mx, { stiffness: 120, damping: 30, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 30, mass: 0.6 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, rgba(229,9,20,0.09), transparent 62%)`;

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
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Projector beam */}
      <div className="absolute left-1/2 top-0 h-[78vh] w-[160vw] max-w-[1500px] -translate-x-1/2 sm:h-[88vh]">
        <motion.div
          className="absolute inset-0"
          style={{
            clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)",
            background:
              "linear-gradient(180deg, rgba(229,9,20,0.22) 0%, rgba(229,9,20,0.07) 38%, rgba(229,9,20,0.015) 70%, transparent 92%)",
          }}
          animate={
            reduceMotion
              ? undefined
              : { opacity: [0.75, 0.95, 0.8, 1, 0.85, 0.75] }
          }
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Brighter core of the beam */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: "polygon(48.5% 0, 51.5% 0, 66% 100%, 34% 100%)",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.015) 45%, transparent 80%)",
          }}
        />
        {/* Lens flare at the source */}
        <div className="absolute left-1/2 top-0 h-px w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent sm:w-72" />
        <div className="absolute left-1/2 top-0 h-10 w-24 -translate-x-1/2 bg-[#E50914]/30 blur-2xl sm:w-48" />

        {/* Dust motes */}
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
              animate={{ opacity: [0, 0.55, 0], y: [0, -90], x: [0, i % 2 ? 14 : -14] }}
              transition={{
                duration: d.duration,
                delay: d.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
      </div>

      {/* Cursor spotlight (desktop only) */}
      {finePointer && !reduceMotion && (
        <motion.div className="fixed inset-0" style={{ background: spotlight }} />
      )}

      {/* Floor glow */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#E50914]/[0.05] to-transparent" />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 120% 90% at 50% 30%, transparent 45%, rgba(0,0,0,0.9) 100%)",
        }}
      />

      {/* Grain */}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={GRAIN} />
    </div>
  );
}

// One headline line that slides up from behind a mask.
function RevealLine({ children, delay, reduceMotion, className = "" }) {
  return (
    <span className="block overflow-hidden pb-[0.1em]">
      <motion.span
        className={`block ${className}`}
        initial={
          reduceMotion
            ? { opacity: 0 }
            : { y: "110%", rotate: 3, opacity: 0, filter: "blur(8px)" }
        }
        animate={
          reduceMotion
            ? { opacity: 1 }
            : { y: "0%", rotate: 0, opacity: 1, filter: "blur(0px)" }
        }
        transition={{ duration: reduceMotion ? 0.3 : 1.15, delay, ease: EASE }}
        style={{ transformOrigin: "0% 100%" }}
      >
        {children}
      </motion.span>
    </span>
  );
}

// Isolated so the reel's interval only re-renders this component,
// never the whole page.
function MoodReel({ reduceMotion }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const id = setInterval(
      () => setIndex((prev) => (prev + 1) % MOODS.length),
      2200
    );
    return () => clearInterval(id);
  }, [reduceMotion]);

  const count = MOODS.length;
  const half = Math.floor(count / 2);

  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-md lg:max-w-2xl">
      <div className="mb-4 flex items-center justify-center gap-3">
        <span className="h-px w-6 bg-gradient-to-r from-transparent to-white/25 sm:w-10" />
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em] text-zinc-500 sm:text-[10px] lg:text-xs">
          {"Tonight's mood"}
        </p>
        <span className="h-px w-6 bg-gradient-to-l from-transparent to-white/25 sm:w-10" />
      </div>

      <div
        className="relative rounded-md bg-white/[0.02] px-0 py-1.5"
        style={EDGE_FADE}
      >
        <div className="h-[4px] w-full" style={SPROCKETS} />

        <div className="relative my-2 h-11 overflow-hidden sm:h-12 lg:h-14">
          {/* Frame dividers */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 30%)",
              backgroundPosition: "5% 0",
            }}
          />

          {/* The projector gate: marks the current frame */}
          <span className="absolute inset-y-0 left-[35%] w-[30%] rounded-md bg-[#E50914]/[0.08] shadow-[0_0_40px_-6px_rgba(229,9,20,0.55)]">
            <span className="absolute left-0 top-0 h-2.5 w-2.5 rounded-tl-md border-l-2 border-t-2 border-[#E50914]" />
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-tr-md border-r-2 border-t-2 border-[#E50914]" />
            <span className="absolute bottom-0 left-0 h-2.5 w-2.5 rounded-bl-md border-b-2 border-l-2 border-[#E50914]" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-br-md border-b-2 border-r-2 border-[#E50914]" />
          </span>

          {MOODS.map((mood, i) => {
            // Circular distance from the active frame.
            const offset = ((i - index + count + half) % count) - half;
            const distance = Math.abs(offset);
            return (
              <motion.span
                key={mood}
                initial={false}
                animate={{
                  x: `${offset * 100}%`,
                  opacity: distance === 0 ? 1 : distance === 1 ? 0.35 : 0,
                  scale: distance === 0 ? 1 : 0.86,
                  filter: distance === 0 ? "blur(0px)" : "blur(1.5px)",
                }}
                transition={{ duration: reduceMotion ? 0 : 0.8, ease: EASE }}
                className={`absolute inset-y-0 left-[35%] flex w-[30%] items-center justify-center text-xs font-semibold uppercase tracking-[0.18em] sm:text-sm lg:text-base ${
                  distance === 0 ? "text-white" : "text-zinc-400"
                }`}
              >
                {mood}
              </motion.span>
            );
          })}
        </div>

        <div className="h-[4px] w-full" style={SPROCKETS} />
      </div>
    </div>
  );
}

// A mode card shaped like a cinema ticket, with 3D tilt and glare.
function TicketCard({ mode, index, reduceMotion, finePointer, onSelect }) {
  const Icon = mode.icon;
  const ref = useRef(null);
  const tilt = finePointer && !reduceMotion;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 22, mass: 0.5 };
  const rotateX = useSpring(useTransform(py, [0, 1], [8, -8]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-10, 10]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(380px circle at ${gx} ${gy}, rgba(${mode.rgb},0.28), transparent 58%)`;
  const sheen = useMotionTemplate`radial-gradient(220px circle at ${gx} ${gy}, rgba(255,255,255,0.09), transparent 60%)`;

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
      style={{ perspective: 1100 }}
      initial={
        reduceMotion ? { opacity: 0 } : { opacity: 0, y: 40, rotateX: 18 }
      }
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
      transition={{
        duration: reduceMotion ? 0.3 : 1.1,
        delay: reduceMotion ? 0 : 0.75 + index * 0.12,
        ease: EASE,
      }}
    >
      <motion.button
        ref={ref}
        type="button"
        aria-label={mode.aria}
        onClick={onSelect}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileHover={reduceMotion ? undefined : { y: -6 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        style={{
          "--c": mode.color,
          "--b": `rgba(${mode.rgb},0.3)`,
          "--bh": `rgba(${mode.rgb},0.8)`,
          rotateX: tilt ? rotateX : 0,
          rotateY: tilt ? rotateY : 0,
          background: `linear-gradient(160deg, rgba(${mode.rgb},0.14), rgba(${mode.rgb},0.03) 55%, rgba(0,0,0,0.6))`,
        }}
        className="group relative flex min-h-[168px] w-full cursor-pointer touch-manipulation select-none flex-col overflow-hidden rounded-2xl border border-[color:var(--b)] text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-[border-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] hover:border-[color:var(--bh)] hover:shadow-[0_40px_80px_-30px_var(--b)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--c)] focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:min-h-[200px] lg:min-h-[250px] lg:rounded-3xl"
      >
        {/* Cursor glare */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: glare }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: sheen }}
        />

        {/* One-time light sweep on load, repeats softly */}
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-160%" }}
            animate={{ x: "380%" }}
            transition={{
              duration: 1.6,
              delay: 1.6 + index * 0.2,
              repeat: Infinity,
              repeatDelay: 6,
              ease: EASE,
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
          />
        )}

        {/* Giant watermark icon */}
        <Icon
          aria-hidden="true"
          strokeWidth={1}
          className="pointer-events-none absolute -right-6 top-2 h-32 w-32 opacity-[0.07] transition-transform duration-700 ease-out group-hover:rotate-12 group-hover:scale-110 sm:-right-8 sm:h-40 sm:w-40 lg:h-56 lg:w-56"
          style={{ color: mode.color }}
        />

        {/* Top accent line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-70 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `linear-gradient(90deg, transparent, ${mode.color}, transparent)`,
          }}
        />

        {/* Ticket body */}
        <span className="relative flex flex-1 items-start justify-between p-4 sm:p-5 lg:p-7">
          <span className="relative flex h-10 w-10 items-center justify-center sm:h-12 sm:w-12 lg:h-16 lg:w-16">
            {!reduceMotion && (
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full opacity-0 group-hover:opacity-30"
                style={{ background: mode.color, animationDuration: "1.8s" }}
              />
            )}
            <span
              className="relative flex h-full w-full items-center justify-center rounded-full border transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110"
              style={{
                color: mode.color,
                borderColor: `rgba(${mode.rgb},0.5)`,
                background: `rgba(${mode.rgb},0.12)`,
                boxShadow: `0 0 30px -6px rgba(${mode.rgb},0.6)`,
              }}
            >
              <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-7 lg:w-7" />
            </span>
          </span>

          <span className="mt-1 hidden flex-col items-end gap-1 min-[360px]:flex">
            <span className="text-[8px] font-semibold uppercase tracking-[0.28em] text-white/35 sm:text-[9px] lg:text-[11px]">
              Admit one
            </span>
            <span
              className="font-mono text-[9px] tabular-nums tracking-[0.2em] sm:text-[10px] lg:text-xs"
              style={{ color: `rgba(${mode.rgb},0.8)` }}
            >
              No.{mode.serial}
            </span>
          </span>
        </span>

        {/* Perforation with side notches */}
        <span aria-hidden="true" className="relative block h-4">
          <span className="absolute -left-2 top-0 h-4 w-4 rounded-full border border-[color:var(--b)] bg-black transition-colors duration-500 group-hover:border-[color:var(--bh)]" />
          <span className="absolute -right-2 top-0 h-4 w-4 rounded-full border border-[color:var(--b)] bg-black transition-colors duration-500 group-hover:border-[color:var(--bh)]" />
          <span className="absolute inset-x-4 top-1/2 border-t border-dashed border-[color:var(--b)] transition-colors duration-500 group-hover:border-[color:var(--bh)]" />
        </span>

        {/* Ticket stub */}
        <span className="relative flex items-end justify-between gap-2 px-4 pb-4 pt-2 sm:px-5 sm:pb-5 lg:px-7 lg:pb-7 lg:pt-4">
          <span className="flex min-w-0 flex-col gap-2">
            <span className="text-xl font-extrabold tracking-tight sm:text-3xl lg:text-5xl">
              {mode.label}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3 w-20 opacity-50 transition-opacity duration-500 group-hover:opacity-90 sm:block lg:h-4 lg:w-28"
              style={BARCODE}
            />
          </span>
          <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[color:var(--b)] text-[color:var(--c)] transition-[background-color,color,border-color] duration-500 group-hover:border-[color:var(--c)] group-hover:bg-[color:var(--c)] group-hover:text-white sm:h-10 sm:w-10 lg:h-12 lg:w-12">
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-out group-hover:translate-x-6 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
            <ArrowRight className="absolute h-3.5 w-3.5 -translate-x-6 transition-transform duration-500 ease-out group-hover:translate-x-0 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}

// Four steps on one timeline with a cycling highlight.
function StepsTimeline({ reduceMotion, reveal }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduceMotion) return undefined;
    const id = setInterval(() => setTick((p) => (p + 1) % STEPS.length), 1700);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const active = reduceMotion ? STEPS.length - 1 : tick;
  const progress = active / (STEPS.length - 1);

  return (
    <div className="relative mt-14 w-full max-w-xl sm:mt-16 lg:mt-24 lg:max-w-4xl">
      {/* Track runs from the first node's centre to the last's */}
      <div
        aria-hidden="true"
        className="absolute left-[12.5%] right-[12.5%] top-5 h-px bg-white/[0.08] sm:top-6 lg:top-7"
      >
        <motion.span
          className="absolute inset-y-0 left-0 block w-full origin-left bg-gradient-to-r from-[#E50914]/40 via-[#E50914] to-[#ff4d57]"
          initial={false}
          animate={{ scaleX: progress }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: EASE }}
        />
        <motion.span
          className="absolute -top-[3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_3px_rgba(229,9,20,0.8)]"
          initial={false}
          animate={{ left: `${progress * 100}%` }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: EASE }}
        />
      </div>

      <ol className="relative grid grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === active;
          const isDone = index <= active;
          return (
            <motion.li
              key={step.title}
              {...reveal(index * 0.1)}
              className="flex cursor-default flex-col items-center px-1"
            >
              <motion.span
                initial={false}
                animate={{ scale: isActive ? 1.12 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-500 sm:h-12 sm:w-12 lg:h-14 lg:w-14 ${
                  isActive
                    ? "border-[#E50914] bg-[#E50914] text-white shadow-[0_0_30px_-2px_rgba(229,9,20,0.75)]"
                    : isDone
                    ? "border-[#E50914]/60 bg-black text-[#E50914]"
                    : "border-white/15 bg-black text-zinc-500"
                }`}
              >
                <Icon className="h-4 w-4 lg:h-5 lg:w-5" />
              </motion.span>
              <span
                className={`mt-3 font-mono text-[9px] tabular-nums tracking-[0.24em] transition-colors duration-500 lg:text-[11px] ${
                  isActive ? "text-[#E50914]" : "text-white/25"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3
                className={`mt-1 text-balance text-[11px] font-medium leading-tight transition-colors duration-500 sm:text-sm lg:text-base ${
                  isActive ? "text-white" : "text-zinc-500"
                }`}
              >
                {step.title}
              </h3>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

// Oversized outlined words scrolling endlessly.
function Marquee({ reduceMotion }) {
  const row = [...MARQUEE_WORDS, ...MARQUEE_WORDS];

  return (
    <div
      aria-hidden="true"
      className="relative mt-16 w-full overflow-hidden sm:mt-20 lg:mt-28"
      style={EDGE_FADE}
    >
      <motion.div
        className="flex w-max"
        animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {row.map((word, i) => (
              <span
                key={`${copy}-${i}`}
                className="flex items-center gap-5 px-5 text-[clamp(2.75rem,11vw,9rem)] font-black uppercase leading-none tracking-[-0.04em] sm:gap-8 sm:px-8"
                style={{
                  color: "transparent",
                  WebkitTextStroke:
                    word === "Watch"
                      ? "1px rgba(229,9,20,0.55)"
                      : "1px rgba(255,255,255,0.14)",
                }}
              >
                {word}
                <span className="h-2 w-2 shrink-0 rotate-45 bg-[#E50914]/70 sm:h-3 sm:w-3" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();

  // Page-load entrance. Plain fade for reduced motion.
  const enter = (y, duration, delay = 0, blur = false) =>
    reduceMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.3 },
        }
      : {
          initial: blur
            ? { opacity: 0, y, filter: "blur(10px)" }
            : { opacity: 0, y },
          animate: blur
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 1, y: 0 },
          transition: { duration, delay, ease: EASE },
        };

  // Scroll-in reveal (plays once).
  const reveal = (delay = 0, y = 16) =>
    reduceMotion
      ? {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, margin: "-30px" },
          transition: { duration: 0.3 },
        }
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-30px" },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <main className="relative isolate flex min-h-screen min-h-[100dvh] flex-col overflow-x-clip bg-black text-white antialiased selection:bg-[#E50914]/40 selection:text-white">
      <CinemaBackdrop reduceMotion={reduceMotion} finePointer={finePointer} />

      {/* Header: floating glass bar */}
      <motion.header
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative z-10 mx-auto w-full max-w-7xl px-3 pt-3 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-6 sm:pt-5 lg:px-10 lg:pt-6"
      >
        <div className="flex items-center justify-between gap-3 rounded-full border border-white/[0.07] bg-white/[0.03] py-2 pl-3 pr-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-xl sm:py-2.5 sm:pl-5 sm:pr-2.5 lg:pl-6">
          <div className="group flex min-w-0 cursor-default items-center gap-2 sm:gap-2.5">
            <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E50914] shadow-[0_0_24px_-4px_rgba(229,9,20,0.9)] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110 lg:h-8 lg:w-8">
              <Clapperboard size={15} className="text-white lg:h-[18px] lg:w-[18px]" />
            </span>
            <h1 className="text-sm font-extrabold tracking-[0.22em] sm:text-base lg:text-lg">
              REEL<span className="text-[#E50914]">RUSH</span>
            </h1>
          </div>

          <div className="flex shrink-0 cursor-default items-center gap-2 rounded-full border border-white/[0.08] bg-black/40 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-400 transition-colors duration-300 hover:border-[#E50914]/40 hover:text-white sm:text-[11px] lg:px-4 lg:py-2 lg:text-xs">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              {!reduceMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E50914] opacity-60" />
              )}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E50914]" />
            </span>
            <span className="sm:hidden">Decider</span>
            <span className="hidden sm:inline">Your watch decider</span>
          </div>
        </div>
      </motion.header>

      {/* Everything between header and footer shares one column */}
      <section className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-2 pt-12 text-center sm:px-8 sm:pt-16 lg:max-w-6xl lg:px-12 lg:pt-24">
        {/* Eyebrow */}
        <motion.div
          {...enter(10, 0.8, 0.05)}
          className="mb-6 flex items-center gap-2 rounded-full border border-[#E50914]/25 bg-[#E50914]/[0.06] px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.34em] text-[#ff6b73] sm:mb-8 sm:text-[10px] lg:text-[11px]"
        >
          <Shuffle className="h-3 w-3" aria-hidden="true" />
          One spin
        </motion.div>

        {/* Headline */}
        <h2 className="max-w-5xl text-balance text-[clamp(2.1rem,9vw,7.25rem)] font-extrabold leading-[1.02] tracking-[-0.045em]">
          <RevealLine delay={0.1} reduceMotion={reduceMotion} className="text-zinc-500">
            {"Can't decide"}
          </RevealLine>
          <RevealLine delay={0.22} reduceMotion={reduceMotion} className="text-white">
            what to watch?
          </RevealLine>
          <RevealLine delay={0.36} reduceMotion={reduceMotion}>
            <motion.span
              className="inline-block bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(110deg, ${RED} 30%, #ff8a91 48%, ${RED} 66%)`,
                backgroundSize: "250% 100%",
                backgroundPosition: "100% 0%",
              }}
              animate={
                reduceMotion
                  ? undefined
                  : { backgroundPosition: ["100% 0%", "0% 0%"] }
              }
              transition={{
                duration: 2.4,
                delay: 1.4,
                repeat: Infinity,
                repeatDelay: 3,
                ease: "easeInOut",
              }}
            >
              Let us decide.
            </motion.span>
          </RevealLine>
        </h2>

        {/* Underline */}
        <motion.span
          aria-hidden="true"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scaleX: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scaleX: 1 }}
          transition={{ duration: 1.2, delay: 0.8, ease: EASE }}
          className="mt-4 block h-px w-40 bg-gradient-to-r from-transparent via-[#E50914] to-transparent sm:w-64 lg:mt-6 lg:w-[28rem]"
        />

        <motion.p
          {...enter(14, 0.8, 0.6)}
          className="mt-5 max-w-md text-pretty text-sm leading-6 tracking-wide text-zinc-400 sm:mt-6 sm:text-base lg:max-w-xl lg:text-lg lg:leading-7"
        >
          One spin. One pick. No more scrolling.
        </motion.p>

        {/* Mode choice: always side by side */}
        <div className="mt-10 grid w-full max-w-xl grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:mt-16 lg:max-w-4xl lg:gap-8">
          {MODES.map((mode, index) => (
            <TicketCard
              key={mode.key}
              mode={mode}
              index={index}
              reduceMotion={reduceMotion}
              finePointer={finePointer}
              onSelect={() => navigate(mode.path)}
            />
          ))}
        </div>

        {/* Rolling mood film strip */}
        <motion.div {...enter(14, 0.9, 1.05)} className="mt-14 w-full lg:mt-20">
          <MoodReel reduceMotion={reduceMotion} />
        </motion.div>

        {/* Steps */}
        <StepsTimeline reduceMotion={reduceMotion} reveal={reveal} />
      </section>

      {/* Big scrolling words */}
      <Marquee reduceMotion={reduceMotion} />

      {/* Footer */}
      <motion.footer
        {...reveal(0, 8)}
        className="relative mt-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10 text-center sm:pt-12 lg:pt-16"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-6 h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#E50914]/35 to-transparent"
        />
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
          <p className="cursor-default text-xs font-extrabold tracking-[0.34em] sm:text-sm">
            REEL<span className="text-[#E50914]">RUSH</span>
          </p>
          <span aria-hidden="true" className="hidden h-3 w-px bg-white/15 sm:block" />
          <p className="font-mono text-[10px] tracking-[0.16em] text-zinc-600 sm:text-[11px]">
            © {new Date().getFullYear()}
          </p>
        </div>
      </motion.footer>
    </main>
  );
}

export default Home;