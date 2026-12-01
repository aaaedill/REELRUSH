import { useNavigate } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Clapperboard,
  Play,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  Shuffle,
  CheckCircle2,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];

function Home() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  // Ambient hero glow drifts slightly slower than the page (parallax).
  const { scrollY } = useScroll();
  const glowY = useTransform(scrollY, [0, 700], [0, reduceMotion ? 0 : 120]);
  const glowOpacity = useTransform(scrollY, [0, 600], [1, 0.25]);

  const steps = [
    {
      number: "01",
      icon: Clapperboard,
      title: "Choose your experience",
      description: "Movies or series? Tell us what you're in the mood for.",
    },
    {
      number: "02",
      icon: SlidersHorizontal,
      title: "Pick your genres",
      description: "Choose the genres you feel like watching today.",
    },
    {
      number: "03",
      icon: Shuffle,
      title: "Hit Spin",
      description: "Watch the posters shuffle as we make the decision for you.",
    },
    {
      number: "04",
      icon: CheckCircle2,
      title: "Your next watch is ready",
      description: "Discover your selected title and all the details you need.",
    },
  ];

  // Page-load entrance. Falls back to a plain fade for reduced motion.
  const enter = (y, duration, delay = 0, blur = false) =>
    reduceMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { duration: 0.3, delay: 0 },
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
  const reveal = (delay = 0, y = 18) =>
    reduceMotion
      ? {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, margin: "-40px" },
          transition: { duration: 0.3 },
        }
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-40px" },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  const cardHover = reduceMotion ? undefined : { y: -4 };
  const cardTap = reduceMotion ? undefined : { scale: 0.985 };

  // Cursor-follow spotlight: writes CSS variables directly on the element,
  // so it never triggers a React re-render.
  const handleSpotlight = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-black text-white antialiased selection:bg-[#E50914]/40 selection:text-white">
      {/* Ambient glow (decorative, same red as the theme) */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, opacity: glowOpacity }}
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[85svh] bg-[radial-gradient(ellipse_60%_55%_at_50%_0%,rgba(229,9,20,0.13),transparent_70%)]"
      />

      {/* Header */}
      <motion.header
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3.5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-4 lg:px-12 lg:py-6"
      >
        <div className="group flex min-w-0 cursor-default items-center gap-2">
          <Clapperboard
            size={20}
            className="shrink-0 text-[#E50914] drop-shadow-[0_0_8px_rgba(229,9,20,0.55)] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110 lg:h-6 lg:w-6"
          />

          <h1 className="text-sm font-bold tracking-[0.16em] sm:text-base lg:text-xl">
            REEL<span className="text-[#E50914]">RUSH</span>
          </h1>
        </div>

        <div className="hidden cursor-default items-center gap-2 text-[9px] tracking-[0.16em] text-zinc-500 transition-colors duration-300 hover:text-zinc-300 sm:flex md:text-[10px] md:tracking-[0.2em] lg:text-xs">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            {!reduceMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E50914] opacity-60" />
            )}
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E50914] shadow-[0_0_8px_rgba(229,9,20,0.8)]" />
          </span>
          YOUR PERSONAL WATCH DECISION HELPER
        </div>
      </motion.header>

      {/* Subtle accent hairline (draws in from the centre on load) */}
      <motion.div
        aria-hidden="true"
        initial={reduceMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0 }}
        animate={reduceMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
        className="pointer-events-none relative z-10 h-px w-full bg-gradient-to-r from-transparent via-[#E50914]/50 to-transparent"
      />

      {/* Hero */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100svh-58px)] w-full max-w-4xl flex-col items-center justify-center px-4 pb-10 pt-8 text-center sm:px-8 sm:pb-14 sm:pt-10 lg:min-h-[calc(100svh-80px)] lg:max-w-5xl lg:pb-20 lg:pt-14">
        <motion.div
          {...enter(16, 0.7)}
          className="mb-5 flex max-w-full cursor-default items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9px] font-medium tracking-[0.16em] text-zinc-300 shadow-[0_0_30px_rgba(229,9,20,0.12),inset_0_1px_0_rgba(255,255,255,0.06)] transition-[border-color,box-shadow] duration-500 hover:border-[#E50914]/30 hover:shadow-[0_0_40px_rgba(229,9,20,0.2),inset_0_1px_0_rgba(255,255,255,0.08)] sm:mb-6 sm:gap-2 sm:px-3.5 sm:text-[10px] sm:tracking-[0.22em] lg:mb-8 lg:px-4 lg:py-2 lg:text-[11px]"
        >
          <Sparkles size={11} className="shrink-0 text-[#E50914]" />
          LESS DECIDING. MORE WATCHING.
        </motion.div>

        {/* Headline: one orchestrated, staggered line-by-line reveal */}
        <h2 className="max-w-3xl text-balance text-[1.5rem] font-extrabold leading-[1.12] tracking-tight min-[390px]:text-[1.75rem] sm:text-4xl sm:leading-[1.1] md:text-5xl lg:max-w-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl">
          <motion.span {...enter(22, 0.9, 0.1, true)} className="block">
            CAN'T DECIDE
          </motion.span>

          <motion.span {...enter(22, 0.9, 0.22, true)} className="block">
            <motion.span
              animate={
                reduceMotion
                  ? undefined
                  : { backgroundPosition: ["0% 50%", "100% 50%"] }
              }
              transition={{
                duration: 6,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
              style={{ backgroundPosition: "0% 50%" }}
              className="bg-gradient-to-r from-zinc-400 via-white to-zinc-400 bg-[length:220%_auto] bg-clip-text text-transparent"
            >
              WHAT TO WATCH?
            </motion.span>
          </motion.span>

          <motion.span {...enter(22, 0.9, 0.34, true)} className="block">
            <span
              className="text-[#E50914]"
              style={{ textShadow: "0 0 40px rgba(229,9,20,0.45)" }}
            >
              LET US DECIDE.
            </span>
          </motion.span>
        </h2>

        <motion.p
          {...enter(16, 0.7, 0.5)}
          className="mt-4 max-w-xl text-pretty text-xs leading-6 text-zinc-400 sm:mt-5 sm:text-[13px] sm:leading-7 md:text-sm lg:mt-7 lg:max-w-2xl lg:text-base lg:leading-8"
        >
          Too many movies. Too many series. Too much time deciding. Choose your
          mood, pick your genres, hit Spin, and let REELRUSH choose your next
          watch. No endless scrolling. No more indecision. Just one spin away
          from your next favourite.
        </motion.p>

        {/* Selection */}
        <motion.div
          {...enter(20, 0.8, 0.65)}
          className="mt-8 w-full max-w-xl sm:mt-10 lg:mt-14 lg:max-w-2xl"
        >
          <div className="mb-4 flex items-center gap-3 sm:mb-5 lg:mb-7">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/15" />
            <p className="text-[9px] font-semibold tracking-[0.22em] text-zinc-500 sm:text-[10px] sm:tracking-[0.3em] lg:text-[11px]">
              WHAT ARE WE DECIDING TODAY?
            </p>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/15" />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
            {/* Movies - Amazon Prime Blue */}
            <motion.button
              type="button"
              onClick={() => navigate("/movies")}
              onMouseMove={handleSpotlight}
              whileHover={cardHover}
              whileTap={cardTap}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="group relative min-h-[148px] cursor-pointer touch-manipulation select-none overflow-hidden rounded-xl border border-[#00A8E0]/25 bg-[#05080C] p-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[border-color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] hover:border-[#00A8E0]/70 hover:shadow-[0_16px_50px_rgba(0,168,224,0.22),inset_0_1px_0_rgba(255,255,255,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E0]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:min-h-0 sm:rounded-2xl sm:p-5 lg:p-7"
            >
              {/* Static corner glow */}
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#00A8E0]/10 blur-3xl transition-colors duration-500 group-hover:bg-[#00A8E0]/25" />
              {/* Cursor spotlight (hover-capable devices only) */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:hidden"
                style={{
                  background:
                    "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(0,168,224,0.16), transparent 70%)",
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00A8E0]/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              <div className="relative flex h-full flex-col">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[#00A8E0]/25 bg-[#00A8E0]/10 text-[#00A8E0] transition-[box-shadow,transform] duration-300 group-hover:-rotate-3 group-hover:scale-105 group-hover:shadow-[0_0_22px_rgba(0,168,224,0.35)] sm:mb-5 sm:h-10 sm:w-10 sm:rounded-xl lg:mb-7 lg:h-12 lg:w-12">
                  <Clapperboard size={18} className="lg:h-6 lg:w-6" />
                </div>

                <h3 className="text-base font-semibold sm:text-lg lg:text-2xl">
                  Movies
                </h3>

                <p className="mt-1 text-[11px] leading-4 text-zinc-400 sm:text-xs sm:leading-5 lg:mt-2 lg:text-sm lg:leading-6">
                  Let us pick your next movie.
                </p>

                <div className="mt-auto flex items-end justify-between gap-2 pt-4 sm:pt-5 lg:pt-7">
                  <span className="text-[9px] font-semibold leading-tight tracking-[0.12em] text-[#00A8E0] transition-[letter-spacing] duration-300 group-hover:tracking-[0.16em] sm:text-[10px] sm:tracking-widest sm:group-hover:tracking-[0.2em] lg:text-xs">
                    DECIDE MY MOVIE
                  </span>

                  <ArrowRight
                    size={15}
                    className="shrink-0 text-[#00A8E0] transition-transform duration-300 ease-out group-hover:translate-x-1.5 lg:h-5 lg:w-5"
                  />
                </div>
              </div>
            </motion.button>

            {/* Series - Netflix Red */}
            <motion.button
              type="button"
              onClick={() => navigate("/series")}
              onMouseMove={handleSpotlight}
              whileHover={cardHover}
              whileTap={cardTap}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="group relative min-h-[148px] cursor-pointer touch-manipulation select-none overflow-hidden rounded-xl border border-[#E50914]/25 bg-[#0C0406] p-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-[border-color,box-shadow] duration-300 [-webkit-tap-highlight-color:transparent] hover:border-[#E50914]/70 hover:shadow-[0_16px_50px_rgba(229,9,20,0.22),inset_0_1px_0_rgba(255,255,255,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:min-h-0 sm:rounded-2xl sm:p-5 lg:p-7"
            >
              {/* Static corner glow */}
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#E50914]/10 blur-3xl transition-colors duration-500 group-hover:bg-[#E50914]/25" />
              {/* Cursor spotlight (hover-capable devices only) */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:hidden"
                style={{
                  background:
                    "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(229,9,20,0.16), transparent 70%)",
                }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914]/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              <div className="relative flex h-full flex-col">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[#E50914]/25 bg-[#E50914]/10 text-[#E50914] transition-[box-shadow,transform] duration-300 group-hover:rotate-3 group-hover:scale-105 group-hover:shadow-[0_0_22px_rgba(229,9,20,0.35)] sm:mb-5 sm:h-10 sm:w-10 sm:rounded-xl lg:mb-7 lg:h-12 lg:w-12">
                  <Play size={18} className="lg:h-6 lg:w-6" />
                </div>

                <h3 className="text-base font-semibold sm:text-lg lg:text-2xl">
                  Series
                </h3>

                <p className="mt-1 text-[11px] leading-4 text-zinc-400 sm:text-xs sm:leading-5 lg:mt-2 lg:text-sm lg:leading-6">
                  Let us find your next binge-worthy series.
                </p>

                <div className="mt-auto flex items-end justify-between gap-2 pt-4 sm:pt-5 lg:pt-7">
                  <span className="text-[9px] font-semibold leading-tight tracking-[0.12em] text-[#E50914] transition-[letter-spacing] duration-300 group-hover:tracking-[0.16em] sm:text-[10px] sm:tracking-widest sm:group-hover:tracking-[0.2em] lg:text-xs">
                    DECIDE MY SERIES
                  </span>

                  <ArrowRight
                    size={15}
                    className="shrink-0 text-[#E50914] transition-transform duration-300 ease-out group-hover:translate-x-1.5 lg:h-5 lg:w-5"
                  />
                </div>
              </div>
            </motion.button>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-8 cursor-default text-[10px] tracking-[0.2em] text-zinc-600 sm:mt-10 lg:mt-12 lg:text-[11px]"
        >
          STOP SCROLLING. START WATCHING.
        </motion.p>
      </section>

      {/* How It Works */}
      <section className="relative z-10 border-t border-white/[0.06] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-5xl lg:max-w-6xl">
          <motion.div
            {...reveal(0, 16)}
            className="mb-8 text-center sm:mb-12 lg:mb-16"
          >
            <p className="mb-3 text-[10px] font-semibold tracking-[0.26em] text-[#E50914] sm:tracking-[0.3em] lg:text-xs">
              SIMPLE AS ONE SPIN
            </p>

            <h2 className="text-balance text-xl font-bold tracking-tight min-[390px]:text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
              HOW REELRUSH
              <span className="text-zinc-500"> WORKS.</span>
            </h2>

            {/* Divider draws in as the section enters */}
            <motion.div
              aria-hidden="true"
              initial={reduceMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0 }}
              whileInView={reduceMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
              className="mx-auto mt-4 h-px w-12 bg-gradient-to-r from-transparent via-[#E50914] to-transparent"
            />

            <p className="mx-auto mt-4 max-w-md text-pretty text-xs leading-6 text-zinc-400 sm:text-[13px] sm:leading-7 lg:max-w-xl lg:text-sm">
              We've made choosing your next movie or series ridiculously
              simple. Four steps. One decision. Your next watch.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={step.number}
                  {...reveal(index * 0.1, 20)}
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  onMouseMove={handleSpotlight}
                  className="group relative cursor-default overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-[border-color,background-color,box-shadow] duration-300 hover:border-[#E50914]/40 hover:bg-white/[0.035] hover:shadow-[0_14px_40px_rgba(229,9,20,0.12)] sm:rounded-2xl sm:p-5 lg:p-6"
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [@media(hover:none)]:hidden"
                    style={{
                      background:
                        "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(229,9,20,0.12), transparent 70%)",
                    }}
                  />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E50914]/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="relative">
                    <div className="mb-3 flex items-center justify-between sm:mb-5 lg:mb-6">
                      <span className="text-xl font-bold text-white/[0.14] transition-colors duration-300 group-hover:text-[#E50914]/70 sm:text-2xl lg:text-3xl">
                        {step.number}
                      </span>

                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E50914]/25 bg-[#E50914]/[0.08] text-[#E50914] transition-[box-shadow,transform] duration-300 group-hover:-rotate-3 group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(229,9,20,0.3)] sm:h-9 sm:w-9 sm:rounded-xl lg:h-11 lg:w-11">
                        <Icon size={16} className="lg:h-5 lg:w-5" />
                      </div>
                    </div>

                    <h3 className="text-[13px] font-semibold leading-snug sm:text-sm lg:text-base">
                      {step.title}
                    </h3>

                    <p className="mt-1.5 text-pretty text-xs leading-[1.15rem] text-zinc-400 sm:mt-2 sm:leading-5 lg:text-sm lg:leading-6">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Message */}
      <motion.footer
        {...reveal(0, 10)}
        className="relative z-10 border-t border-white/[0.06] px-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-8 text-center sm:pt-10 lg:pt-12"
      >
        <h2 className="cursor-default text-base font-bold tracking-[0.16em] sm:text-lg lg:text-xl">
          REEL<span className="text-[#E50914]">RUSH</span>
        </h2>

        <p className="mt-2 text-[10px] tracking-widest text-zinc-500 sm:text-[11px] lg:text-xs">
          STOP SCROLLING. START WATCHING.
        </p>

        <p className="mt-5 text-[10px] text-zinc-600 sm:mt-6">
          © {new Date().getFullYear()} REELRUSH. ALL RIGHTS RESERVED.
        </p>
      </motion.footer>
    </main>
  );
}

export default Home;