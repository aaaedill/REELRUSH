import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Clapperboard,
  Play,
  ArrowRight,
  SlidersHorizontal,
  Shuffle,
  CheckCircle2,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];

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
  },
  {
    key: "series",
    path: "/series",
    label: "Series",
    aria: "Decide my series",
    icon: Play,
    color: "#E50914",
    rgb: "229,9,20",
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

// Film sprocket holes, drawn with a repeating gradient.
const SPROCKETS = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0 6px, transparent 6px 14px)",
};

// Fades content out toward both edges.
const EDGE_FADE = {
  maskImage:
    "linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent)",
  WebkitMaskImage:
    "linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent)",
};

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
    <div aria-hidden="true" className="mx-auto w-full max-w-sm lg:max-w-lg">
      <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.34em] text-zinc-600 sm:text-[10px] lg:text-xs">
        Tonight's mood
      </p>

      <div className="relative py-1" style={EDGE_FADE}>
        <div className="h-[3px] w-full" style={SPROCKETS} />

        <div className="relative my-1.5 h-9 overflow-hidden lg:h-11">
          {/* The projector gate: marks the current frame */}
          <span className="absolute inset-y-0 left-[35%] w-[30%] rounded-md border border-[#E50914]/50 bg-[#E50914]/[0.08] shadow-[0_0_24px_rgba(229,9,20,0.22)]" />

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
                  opacity: distance === 0 ? 1 : distance === 1 ? 0.4 : 0,
                }}
                transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE }}
                className={`absolute inset-y-0 left-[35%] flex w-[30%] items-center justify-center text-xs font-semibold tracking-wide sm:text-sm lg:text-base ${
                  distance === 0 ? "text-white" : "text-zinc-400"
                }`}
              >
                {mood}
              </motion.span>
            );
          })}
        </div>

        <div className="h-[3px] w-full" style={SPROCKETS} />
      </div>
    </div>
  );
}

// A mode card shaped like a cinema ticket.
function TicketCard({ mode, reduceMotion, onSelect, onSpotlight, onLight }) {
  const Icon = mode.icon;

  return (
    <motion.button
      type="button"
      aria-label={mode.aria}
      onClick={onSelect}
      onMouseMove={onSpotlight}
      onMouseEnter={() => onLight(mode.key, true)}
      onMouseLeave={() => onLight(mode.key, false)}
      onFocus={() => onLight(mode.key, true)}
      onBlur={() => onLight(mode.key, false)}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      style={{
        "--c": mode.color,
        "--b": `rgba(${mode.rgb},0.32)`,
        "--bh": `rgba(${mode.rgb},0.75)`,
        "--sh": `rgba(${mode.rgb},0.26)`,
        background: `linear-gradient(165deg, rgba(${mode.rgb},0.16), rgba(${mode.rgb},0.025) 68%)`,
      }}
      className="group relative flex min-h-[148px] cursor-pointer touch-manipulation select-none flex-col overflow-hidden rounded-2xl border border-[color:var(--b)] text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] transition-[border-color,box-shadow] duration-500 [-webkit-tap-highlight-color:transparent] hover:border-[color:var(--bh)] hover:shadow-[0_20px_60px_var(--sh),inset_0_1px_0_rgba(255,255,255,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--c)] focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:min-h-[176px] lg:min-h-[220px] lg:rounded-3xl"
    >
      {/* Cursor spotlight (hover-capable devices only) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:hidden"
        style={{
          background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(${mode.rgb},0.22), transparent 70%)`,
        }}
      />

      {/* One-time light sweep on load */}
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ x: "-160%" }}
          animate={{ x: "360%" }}
          transition={{ duration: 1.4, delay: 1.3, ease: EASE }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent"
        />
      )}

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
        <span
          className="flex h-10 w-10 items-center justify-center rounded-full border transition-[transform,box-shadow] duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105 group-hover:shadow-[0_0_24px_var(--sh)] sm:h-12 sm:w-12 lg:h-16 lg:w-16"
          style={{
            color: mode.color,
            borderColor: `rgba(${mode.rgb},0.45)`,
            background: `rgba(${mode.rgb},0.1)`,
          }}
        >
          <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5 lg:h-7 lg:w-7" />
        </span>
        <span className="mt-1 hidden text-[8px] font-semibold min-[360px]:block uppercase tracking-[0.24em] text-white/30 sm:text-[9px] lg:text-[11px]">
          Admit one
        </span>
      </span>

      {/* Perforation with side notches */}
      <span aria-hidden="true" className="relative block h-4">
        <span className="absolute -left-2 top-0 h-4 w-4 rounded-full border border-[color:var(--b)] bg-black transition-colors duration-500 group-hover:border-[color:var(--bh)]" />
        <span className="absolute -right-2 top-0 h-4 w-4 rounded-full border border-[color:var(--b)] bg-black transition-colors duration-500 group-hover:border-[color:var(--bh)]" />
        <span className="absolute inset-x-4 top-1/2 border-t border-dashed border-[color:var(--b)]" />
      </span>

      {/* Ticket stub */}
      <span className="relative flex items-center justify-between gap-2 px-4 pb-4 pt-2 sm:px-5 sm:pb-5 lg:px-7 lg:pb-7 lg:pt-4">
        <span className="text-xl font-bold tracking-tight sm:text-2xl lg:text-4xl">
          {mode.label}
        </span>
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[color:var(--b)] text-[color:var(--c)] transition-colors duration-500 group-hover:bg-[color:var(--c)] group-hover:text-white sm:h-8 sm:w-8 lg:h-11 lg:w-11"
        >
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 ease-out group-hover:translate-x-0.5 lg:h-5 lg:w-5" />
        </span>
      </span>
    </motion.button>
  );
}

function Home() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const pageRef = useRef(null);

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
  const reveal = (delay = 0, y = 14) =>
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
          transition: { duration: 0.6, delay, ease: EASE },
        };

  // Cursor-follow spotlight: writes CSS variables directly on the element,
  // so it never triggers a React re-render.
  const handleSpotlight = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  // "House lights": the room takes on the colour of the focused ticket.
  // Also written straight to the DOM, so no re-render.
  const handleLight = (key, on) => {
    const style = pageRef.current?.style;
    if (!style) return;
    style.setProperty(`--light-${key}`, on ? "1" : "0");
    // Dim the default red glow while the blue one is on.
    if (key === "movies") style.setProperty("--light-home", on ? "0" : "1");
  };

  return (
    <main
      ref={pageRef}
      className="relative isolate flex min-h-screen flex-col overflow-x-clip bg-black text-white antialiased selection:bg-[#E50914]/40 selection:text-white"
    >
      {/* Ambient projector light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px]"
      >
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: "var(--light-home, 1)",
            background:
              "radial-gradient(60% 55% at 50% 0%, rgba(229,9,20,0.13), transparent 100%)",
          }}
        />
        {MODES.map((mode) => (
          <div
            key={mode.key}
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: `var(--light-${mode.key}, 0)`,
              background: `radial-gradient(70% 70% at 50% 25%, rgba(${mode.rgb},0.13), transparent 100%)`,
            }}
          />
        ))}
      </div>

      {/* Header: logo left, tagline right */}
      <motion.header
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-5 lg:px-12 lg:py-7"
      >
        <div className="group flex min-w-0 cursor-default items-center gap-2">
          <Clapperboard
            size={20}
            className="shrink-0 text-[#E50914] drop-shadow-[0_0_8px_rgba(229,9,20,0.55)] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110 lg:h-6 lg:w-6"
          />
          <h1 className="text-sm font-bold tracking-[0.2em] sm:text-base lg:text-xl">
            REEL<span className="text-[#E50914]">RUSH</span>
          </h1>
        </div>

        <div className="flex shrink-0 cursor-default items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-zinc-500 backdrop-blur transition-colors duration-300 hover:border-white/20 hover:text-zinc-300 sm:text-[11px] sm:tracking-[0.16em] lg:px-4 lg:py-2 lg:text-xs">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            {!reduceMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E50914] opacity-60" />
            )}
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.8)]" />
          </span>
          <span className="sm:hidden">Watch decider</span>
          <span className="hidden sm:inline">Your personal watch decider</span>
        </div>

        {/* Hairline under the header */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
        />
      </motion.header>

      {/* Everything between header and footer shares one column */}
      <section className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pb-2 pt-9 text-center sm:px-8 sm:pt-14 lg:max-w-6xl lg:px-12 lg:pt-20">
        {/* Headline + subtext */}
        <h2 className="max-w-4xl text-balance text-[1.9rem] font-extrabold leading-[1.06] tracking-[-0.04em] min-[390px]:text-[2.1rem] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl">
          <motion.span {...enter(22, 0.9, 0.1, true)} className="block text-zinc-400">
            Can't decide
          </motion.span>
          <motion.span {...enter(22, 0.9, 0.22, true)} className="block text-white">
            what to watch?
          </motion.span>
          <motion.span
            {...enter(22, 0.9, 0.36, true)}
            className="block pb-1 text-[#E50914]"
            style={{ textShadow: "0 0 48px rgba(229,9,20,0.5)" }}
          >
            Let us decide.
          </motion.span>
        </h2>

        {/* Lens-flare underline */}
        <motion.span
          aria-hidden="true"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scaleX: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scaleX: 1 }}
          transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
          className="mt-3 block h-px w-40 bg-gradient-to-r from-transparent via-[#E50914] to-transparent shadow-[0_0_14px_rgba(229,9,20,0.7)] sm:w-64 lg:mt-4 lg:w-96"
        />

        <motion.p
          {...enter(14, 0.7, 0.5)}
          className="mt-4 max-w-md text-pretty text-[13px] leading-5 tracking-wide text-zinc-400 sm:mt-5 sm:text-base sm:leading-6 lg:mt-6 lg:max-w-xl lg:text-lg lg:leading-7"
        >
          One spin. One pick. No more endless scrolling.
        </motion.p>

        {/* Mode choice: always side by side */}
        <motion.div
          {...enter(22, 0.9, 0.65)}
          className="mt-8 grid w-full max-w-xl grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:mt-12 lg:max-w-3xl lg:gap-6"
        >
          {MODES.map((mode) => (
            <TicketCard
              key={mode.key}
              mode={mode}
              reduceMotion={reduceMotion}
              onSelect={() => navigate(mode.path)}
              onSpotlight={handleSpotlight}
              onLight={handleLight}
            />
          ))}
        </motion.div>

        {/* Rolling mood film strip */}
        <motion.div {...enter(14, 0.8, 0.8)} className="mt-10 w-full lg:mt-14">
          <MoodReel reduceMotion={reduceMotion} />
        </motion.div>

        {/* Four steps on one timeline: always side by side */}
        <div className="relative mt-10 w-full max-w-xl sm:mt-12 lg:mt-16 lg:max-w-4xl">
          {/* Track runs from the first node's centre to the last's */}
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-5 h-px overflow-hidden bg-[#E50914]/25 sm:top-6 lg:top-7"
          >
            {!reduceMotion && (
              <motion.span
                initial={{ x: "-100%" }}
                animate={{ x: "400%" }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 0.8,
                  ease: "easeInOut",
                }}
                className="block h-full w-1/4 bg-gradient-to-r from-transparent via-[#E50914] to-transparent"
              />
            )}
          </div>

          <ol className="relative grid grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.li
                  key={step.title}
                  {...reveal(index * 0.09)}
                  className="group flex cursor-default flex-col items-center px-1"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E50914]/35 bg-black text-[#E50914] shadow-[inset_0_0_14px_rgba(229,9,20,0.14)] transition-[transform,border-color,box-shadow] duration-500 group-hover:-translate-y-0.5 group-hover:border-[#E50914] group-hover:shadow-[inset_0_0_14px_rgba(229,9,20,0.25),0_0_22px_rgba(229,9,20,0.4)] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
                    <Icon className="h-4 w-4 lg:h-5 lg:w-5" />
                  </span>
                  <span className="mt-3 text-[9px] font-semibold tabular-nums tracking-[0.24em] text-white/25 transition-colors duration-300 group-hover:text-[#E50914] lg:text-[11px]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 text-balance text-[11px] font-medium leading-tight text-zinc-300 transition-colors duration-300 group-hover:text-white sm:text-sm lg:text-base">
                    {step.title}
                  </h3>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Footer */}
      <motion.footer
        {...reveal(0, 8)}
        className="relative mt-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-14 text-center sm:pt-16 lg:pt-20"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-6 h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#E50914]/30 to-transparent"
        />
        <p className="cursor-default text-xs font-bold tracking-[0.34em] sm:text-sm lg:text-base">
          REEL<span className="text-[#E50914]">RUSH</span>
        </p>
        <p className="mt-3 text-[10px] tracking-[0.12em] text-zinc-600 sm:text-[11px]">
          © {new Date().getFullYear()} REELRUSH
        </p>
      </motion.footer>
    </main>
  );
}

export default Home;