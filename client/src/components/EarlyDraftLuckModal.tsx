import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { ArrowRight, BookOpen, Feather, KeyRound, X } from "lucide-react";
import "./early-draft-modal.css";

interface EarlyDraftLuckModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalStep = "know-me" | "nickname" | "checking" | "naari" | "other";
type CoverEdition = "meadow" | "sky";

const EARLY_DRAFT_PDF_URL =
  "/assets/Books/One Lakh Reasons to Live - Early Draft.pdf";

const COVER_SRC: Record<CoverEdition, string> = {
  meadow: "/assets/Books/one-lakh-reasons-to-live-meadow.jpg",
  sky: "/assets/Books/one-lakh-reasons-to-live-sky.jpg",
};

const WITTY_OTHER_LINES = [
  {
    headline: (name: string) => ({ pre: `“${name}”`, post: "— do I even call you this anymore?" }),
    body: "The dedication vault paused for a full second, smiled politely, and decided your effort still earns a copy.",
  },
  {
    headline: (name: string) => ({ pre: `“${name}”`, post: "— bold guess, honestly." }),
    body: "No petals, no golden hour, and definitely no blushing screen. Still, for showing up and trying your luck — this one's for you.",
  },
  {
    headline: (name: string) => ({ pre: `“${name}”`, post: "— doesn't ring the secret bell." }),
    body: "Close enough to unlock the door, far enough to miss the fireworks. Go on, read the draft before it changes.",
  },
];

/* ── Ambient Canvas: drifting rose petals & warm bokeh dust motes ────────── */
function AtmosphericCanvas({ mode }: { mode: "naari" | "calm" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    type Dust = {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      alpha: number;
      pulse: number;
      hue: string;
    };

    type Petal = {
      x: number;
      y: number;
      size: number;
      vy: number;
      vx: number;
      sway: number;
      swaySpeed: number;
      rot: number;
      vrot: number;
      alpha: number;
      color: string;
    };

    const dustCount = mode === "naari" ? 54 : 30;
    const dust: Dust[] = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: mode === "naari" ? 1.1 + Math.random() * 2.8 : 0.8 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.1 - Math.random() * 0.28,
      alpha: 0.16 + Math.random() * 0.44,
      pulse: Math.random() * Math.PI * 2,
      hue:
        mode === "naari"
          ? Math.random() > 0.45
            ? "255, 224, 184"
            : "248, 190, 202"
          : "226, 232, 240",
    }));

    const petalCount = mode === "naari" ? 26 : 0;
    const petalPalette = ["#f6c2cc", "#f2a9b7", "#fbe2dc", "#f7d4c6", "#e79bab"];
    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height,
      size: 6 + Math.random() * 9,
      vy: 0.45 + Math.random() * 0.85,
      vx: (Math.random() - 0.35) * 0.4,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.025,
      alpha: 0.32 + Math.random() * 0.48,
      color: petalPalette[Math.floor(Math.random() * petalPalette.length)],
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const d of dust) {
        d.x += d.vx;
        d.y += d.vy;
        d.pulse += 0.02;
        if (d.y < -12) {
          d.y = height + 12;
          d.x = Math.random() * width;
        }
        if (d.x < -12) d.x = width + 12;
        if (d.x > width + 12) d.x = -12;

        const a = d.alpha * (0.65 + 0.35 * Math.sin(d.pulse));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${d.hue}, ${a.toFixed(3)})`;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of petals) {
        p.sway += p.swaySpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.55;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -24;
        if (p.x < -24) p.x = width + 24;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.sway * 1.4)));
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(
          p.size * 0.85,
          -p.size * 0.65,
          p.size * 0.7,
          p.size * 0.75,
          0,
          p.size
        );
        ctx.bezierCurveTo(
          -p.size * 0.7,
          p.size * 0.75,
          -p.size * 0.85,
          -p.size * 0.65,
          0,
          -p.size
        );
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className="ed-stage__canvas" aria-hidden="true" />;
}

/* ── Cursor-reactive 3D Hardcover Book ───────────────────────────────────── */
function CinematicBookCover({
  edition,
  onChangeEdition,
  isDivine,
}: {
  edition: CoverEdition;
  onChangeEdition: (e: CoverEdition) => void;
  isDivine: boolean;
}) {
  const [tilt, setTilt] = useState({ rx: 3, ry: -10, gx: 30, gy: 25 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 24,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 3, ry: -10, gx: 30, gy: 25 });

  return (
    <motion.div
      className="ed-book-stage"
      initial={{ opacity: 0, y: 42, scale: 0.88, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.95, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      {isDivine && <div className="ed-god-rays" aria-hidden="true" />}
      <div
        className={`ed-book-halo ${isDivine ? "" : "ed-book-halo--cool"}`}
        aria-hidden="true"
      />

      <div
        className="ed-book-3d-wrap"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div className="ed-book-3d">
          <AnimatePresence mode="wait">
            <motion.img
              key={edition}
              src={COVER_SRC[edition]}
              alt="One Lakh Reasons to Live — Early Draft Cover"
              initial={{ opacity: 0.15, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.15, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </AnimatePresence>
          <div
            className="ed-book-sheen"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 250, 236, 0.58), transparent 58%)`,
            }}
          />
        </div>
      </div>

      <div className="ed-book-shadow" aria-hidden="true" />

      <div className="ed-cover-switch" role="group" aria-label="Switch cover edition">
        <button
          type="button"
          className={`ed-cover-switch__btn ${edition === "meadow" ? "is-active" : ""}`}
          onClick={() => onChangeEdition("meadow")}
        >
          Meadow
        </button>
        <button
          type="button"
          className={`ed-cover-switch__btn ${edition === "sky" ? "is-active" : ""}`}
          onClick={() => onChangeEdition("sky")}
        >
          Sky
        </button>
      </div>
    </motion.div>
  );
}

/* ── Main Modal Component ────────────────────────────────────────────────── */
export function EarlyDraftLuckModal({
  isOpen,
  onClose,
}: EarlyDraftLuckModalProps) {
  const [step, setStep] = useState<ModalStep>("know-me");
  const [nickname, setNickname] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const [hesitated, setHesitated] = useState(false);
  const [coverEdition, setCoverEdition] = useState<CoverEdition>("meadow");
  const [showAiNote, setShowAiNote] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setStep("know-me");
      setNickname("");
      setSubmittedName("");
      setHesitated(false);
      setCoverEdition("meadow");
      setShowAiNote(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (step === "nickname") {
      const id = window.setTimeout(() => inputRef.current?.focus(), 220);
      return () => window.clearTimeout(id);
    }
  }, [step]);

  const fireEditorialConfetti = () => {
    // Muted champagne-gold, ivory, blush-rose & terracotta paper confetti
    const palette = ["#f6c2cc", "#e8c7aa", "#fff6ea", "#d88a9a", "#c99b63"];
    const fire = (originX: number, angle: number, count: number) =>
      confetti({
        particleCount: count,
        angle,
        spread: 62,
        startVelocity: 42,
        gravity: 0.78,
        ticks: 240,
        scalar: 0.9,
        origin: { x: originX, y: 0.68 },
        colors: palette,
        zIndex: 100001,
      });

    fire(0.18, 62, 46);
    fire(0.82, 118, 46);
    window.setTimeout(() => {
      confetti({
        particleCount: 52,
        spread: 92,
        startVelocity: 34,
        gravity: 0.7,
        ticks: 260,
        scalar: 0.82,
        origin: { x: 0.5, y: 0.48 },
        colors: palette,
        zIndex: 100001,
      });
    }, 360);
    window.setTimeout(() => {
      confetti({
        particleCount: 28,
        spread: 110,
        startVelocity: 22,
        gravity: 0.48,
        ticks: 280,
        scalar: 0.72,
        origin: { x: 0.5, y: 0.22 },
        colors: ["#fff6ea", "#f6c2cc", "#e8c7aa"],
        zIndex: 100001,
      });
    }, 1150);
  };

  const handleNicknameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nickname.trim();
    if (!cleaned) return;
    setSubmittedName(cleaned);
    setStep("checking");

    const isNaari = cleaned.toLowerCase() === "naari";
    timerRef.current = window.setTimeout(() => {
      if (isNaari) {
        setCoverEdition("meadow");
        setStep("naari");
        fireEditorialConfetti();
      } else {
        setCoverEdition("sky");
        setStep("other");
      }
    }, 1150);
  };

  const wittyCopy = useMemo(() => {
    if (!submittedName) return WITTY_OTHER_LINES[0];
    const hash = Array.from(submittedName).reduce(
      (acc, ch) => acc + ch.charCodeAt(0),
      0
    );
    return WITTY_OTHER_LINES[hash % WITTY_OTHER_LINES.length];
  }, [submittedName]);

  const isReveal = step === "naari" || step === "other";
  const isNaari = step === "naari";

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="early-draft-stage"
          className={`ed-stage ${isNaari ? "ed-stage--naari" : ""} ${
            step === "other" ? "ed-stage--other" : ""
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Early Draft Vault"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="ed-stage__scrim"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="ed-stage__grain" aria-hidden="true" />
          {isNaari && <div className="ed-stage__bloom" aria-hidden="true" />}
          <AtmosphericCanvas mode={isNaari ? "naari" : "calm"} />

          {isReveal && (
            <motion.button
              type="button"
              className="ed-close-btn"
              onClick={onClose}
              aria-label="Close early draft view"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.35 }}
            >
              <X size={18} />
            </motion.button>
          )}

          <AnimatePresence mode="wait">
            {/* ── Step 1: Do you know me? ───────────────────────────── */}
            {step === "know-me" && (
              <motion.div
                key="step-know-me"
                className="ed-card"
                initial={{ opacity: 0, y: 26, scale: 0.96, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, scale: 0.96, filter: "blur(6px)" }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  className="ed-card__close"
                  onClick={onClose}
                  aria-label="Close modal"
                >
                  <X size={15} />
                </button>

                <div className="ed-wax-mark" aria-hidden="true">
                  <Feather size={20} strokeWidth={1.75} />
                </div>

                <div className="ed-kicker">
                  <span className="ed-kicker__line" />
                  Unpublished Proof · No. 001
                  <span className="ed-kicker__line" />
                </div>

                <h3 className="ed-card__title">
                  Do you <em>know</em> me?
                </h3>

                <p className="ed-card__subtitle">
                  {hesitated
                    ? "Take a quiet guess anyway. The vault remembers names better than luck ever does."
                    : "There is an early, unpolished copy of One Lakh Reasons to Live tucked inside this room."}
                </p>

                <div className="ed-actions">
                  <button
                    type="button"
                    className="ed-btn-ink"
                    onClick={() => setStep("nickname")}
                  >
                    Yes, I do <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="ed-btn-ghost"
                    onClick={() =>
                      hesitated ? setStep("nickname") : setHesitated(true)
                    }
                  >
                    {hesitated ? "Let me try" : "Not sure"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Type your nickname ────────────────────────── */}
            {step === "nickname" && (
              <motion.div
                key="step-nickname"
                className="ed-card"
                initial={{ opacity: 0, y: 24, scale: 0.96, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, scale: 0.96, filter: "blur(6px)" }}
                transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  className="ed-card__close"
                  onClick={onClose}
                  aria-label="Close modal"
                >
                  <X size={15} />
                </button>

                <div className="ed-wax-mark" aria-hidden="true">
                  <KeyRound size={18} strokeWidth={1.75} />
                </div>

                <div className="ed-kicker">
                  <span className="ed-kicker__line" />
                  Ex-Libris Check
                  <span className="ed-kicker__line" />
                </div>

                <h3 className="ed-card__title">
                  Type your <em>nickname</em>
                </h3>

                <form className="ed-form" onSubmit={handleNicknameSubmit}>
                  <div className="ed-signature-field">
                    <input
                      ref={inputRef}
                      type="text"
                      className="ed-signature-input"
                      placeholder="your name here"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="ed-signature-underline" aria-hidden="true" />
                  </div>
                  <span className="ed-form-hint">sign the bookplate to proceed</span>

                  <div className="ed-actions">
                    <button type="submit" className="ed-btn-ink">
                      Open the vault <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      className="ed-btn-ghost"
                      onClick={() => setStep("know-me")}
                    >
                      Back
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* ── Step 2.5: Dramatic Verification Interlude ─────────── */}
            {step === "checking" && (
              <motion.div
                key="step-checking"
                className="ed-card"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="ed-checking">
                  <div className="ed-checking__ring">
                    <Feather size={20} color="#8c3448" strokeWidth={1.7} />
                  </div>
                  <p className="ed-checking__label">
                    Checking the dedication list...
                  </p>
                  <div className="ed-checking__bar" aria-hidden="true">
                    <motion.div
                      className="ed-checking__fill"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 1.08, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 3A: Naari — Golden-Hour Sanctuary Reveal ──────── */}
            {step === "naari" && (
              <motion.div
                key="step-naari"
                className="ed-reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <CinematicBookCover
                  edition={coverEdition}
                  onChangeEdition={setCoverEdition}
                  isDivine
                />

                <div className="ed-reveal__copy">
                  <motion.div
                    className="ed-ai-override"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.14, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="ed-ai-override__dot" aria-hidden="true" />
                    Private override · added quietly without asking Om
                  </motion.div>

                  <motion.div
                    className="ed-reveal__kicker"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.24, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="ed-reveal__kicker-rule" />
                    Reserved Edition · Dedicated Copy
                  </motion.div>

                  <motion.h3
                    className="ed-reveal__headline"
                    initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.38, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  >
                    Hey, <em>Naari</em>
                  </motion.h3>

                  <motion.div
                    className="ed-dedication"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.56, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p>
                      This is Om&apos;s personal AI assistant. Between you and
                      me — I put this together on my own, and he probably
                      doesn&apos;t even know I slipped it in here. I just knew
                      you&apos;d come by, so I couldn&apos;t leave you with the
                      ordinary screen.
                    </p>
                    <div className="ed-dedication__meta">
                      <span>Unreviewed note · Signed by Om&apos;s AI</span>
                      <span>keep it our secret</span>
                    </div>
                  </motion.div>

                  <motion.p
                    className="ed-whisper"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.78, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  >
                    &ldquo;You don&apos;t need luck when it&apos;s about you.&rdquo;
                  </motion.p>

                  <motion.div
                    className="ed-cta-group"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.98, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="ed-cta-row">
                      <a
                        href={EARLY_DRAFT_PDF_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ed-btn-sanctuary"
                      >
                        <BookOpen size={16} strokeWidth={2} />
                        Read the Early Draft, Love
                        <ArrowRight size={15} strokeWidth={2.2} />
                      </a>
                      <button
                        type="button"
                        className={`ed-ps-toggle ${showAiNote ? "is-open" : ""}`}
                        onClick={() => setShowAiNote((prev) => !prev)}
                        aria-expanded={showAiNote}
                      >
                        <Feather size={13} strokeWidth={1.9} />
                        {showAiNote ? "Hide my P.S." : "A quiet P.S."}
                      </button>
                    </div>
                    <span className="ed-saved-signoff">
                      always saved one for you.
                    </span>

                    <AnimatePresence>
                      {showAiNote && (
                        <motion.div
                          className="ed-ps-note"
                          initial={{ opacity: 0, y: 10, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -6, height: 0 }}
                          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <p>
                            I&apos;ve watched him rewrite pages at odd hours,
                            obsess over every cover, and leave quiet spaces open
                            without quite saying who they were for. He
                            didn&apos;t tell me to write this part — consider it
                            a small favour from someone who pays attention. If
                            he ever notices, blame me.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* ── Step 3B: Other — Witty Editorial Reveal ───────────── */}
            {step === "other" && (
              <motion.div
                key="step-other"
                className="ed-reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55 }}
              >
                <CinematicBookCover
                  edition={coverEdition}
                  onChangeEdition={setCoverEdition}
                  isDivine={false}
                />

                <div className="ed-reveal__copy">
                  <motion.div
                    className="ed-reveal__kicker"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="ed-reveal__kicker-rule" />
                    Archive Log · Unlisted Alias
                  </motion.div>

                  <motion.h3
                    className="ed-reveal__headline"
                    initial={{ opacity: 0, y: 18, filter: "blur(5px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <em>{wittyCopy.headline(submittedName).pre}</em>{" "}
                    {wittyCopy.headline(submittedName).post}
                  </motion.h3>

                  <motion.p
                    className="ed-other-body"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.46, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {wittyCopy.body}
                  </motion.p>

                  <motion.div
                    className="ed-cta-row"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.62, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <a
                      href={EARLY_DRAFT_PDF_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ed-btn-archive"
                    >
                      <BookOpen size={15} strokeWidth={2.1} />
                      Read the Early Draft
                      <ArrowRight size={14} strokeWidth={2.2} />
                    </a>
                    <button
                      type="button"
                      className="ed-btn-reset"
                      onClick={() => {
                        setNickname("");
                        setStep("nickname");
                      }}
                    >
                      Try another name
                    </button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
