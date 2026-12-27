import { ArrowUpRight, BookOpen, Feather, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { EarlyDraftLuckModal } from "./EarlyDraftLuckModal";
import "./upcoming-book-banner.css";

export default function UpcomingBookBanner() {
  const [activeCover, setActiveCover] = useState<"meadow" | "sky">("meadow");
  const [hypeCount, setHypeCount] = useState(142);
  const [hasHyped, setHasHyped] = useState(false);
  const [isLuckModalOpen, setIsLuckModalOpen] = useState(false);

  const triggerHype = () => {
    confetti({
      particleCount: 160,
      spread: 75,
      origin: { y: 0.65 },
      colors: ["#38bdf8", "#84cc16", "#facc15", "#0f172a"],
    });

    if (!hasHyped) {
      setHypeCount((prev) => prev + 1);
      setHasHyped(true);
      toast.success("📚 Added to your reading radar!", {
        description: "You're on the list for Om Nandurkar's upcoming novel: One Lakh Reasons to Live.",
      });
    } else {
      toast("✨ One Lakh Reasons to Live", {
        description: "Coming Soon to the Library",
      });
    }
  };

  return (
    <section className="upcoming-book-banner" aria-label="Upcoming Novel: One Lakh Reasons to Live">
      <div className="upcoming-book-banner__inner">
        <div className="upcoming-book-banner__posters">
          <button
            type="button"
            aria-label="Preview Meadow Cover"
            className={`ubb-poster ubb-poster--meadow ${activeCover === "meadow" ? "is-front" : "is-back"}`}
            onClick={() => setActiveCover("meadow")}
          >
            <img
              src="/assets/Books/one-lakh-reasons-to-live-meadow.jpg"
              alt="One Lakh Reasons to Live — Meadow Cover"
            />
          </button>
          <button
            type="button"
            aria-label="Preview Sky Cover"
            className={`ubb-poster ubb-poster--sky ${activeCover === "sky" ? "is-front" : "is-back"}`}
            onClick={() => setActiveCover("sky")}
          >
            <img
              src="/assets/Books/one-lakh-reasons-to-live-sky.jpg"
              alt="One Lakh Reasons to Live — Sky Cover"
            />
          </button>
          <span className="upcoming-book-banner__tag">COMING SOON</span>
        </div>

        <div className="upcoming-book-banner__content">
          <div className="upcoming-book-banner__header">
            <span className="upcoming-book-banner__kicker">
              <BookOpen size={13} /> UPCOMING NOVEL
            </span>
            <span className="upcoming-book-banner__serial">DUAL COVER REVEAL · 02 EDITIONS</span>
          </div>

          <div className="upcoming-book-banner__title-row">
            <h2 className="upcoming-book-banner__title">
              One Lakh Reasons <em>to Live</em>
            </h2>
            <p className="upcoming-book-banner__byline">by Om Nandurkar</p>
          </div>

          <p className="upcoming-book-banner__subtitle">
            A new novel is on the horizon — synopsis, chapters, and release details arriving soon in the Library.
          </p>

          <div className="upcoming-book-banner__editions" role="group" aria-label="Switch cover edition">
            <button
              type="button"
              className={`ubb-edition-pill ${activeCover === "meadow" ? "is-active" : ""}`}
              onClick={() => setActiveCover("meadow")}
            >
              01 · Meadow Cover
            </button>
            <button
              type="button"
              className={`ubb-edition-pill ${activeCover === "sky" ? "is-active" : ""}`}
              onClick={() => setActiveCover("sky")}
            >
              02 · Sky Cover
            </button>
          </div>

          <div className="upcoming-book-banner__actions">
            <button
              onClick={triggerHype}
              type="button"
              className={`ubb-notify-btn ${hasHyped ? "is-hyped" : ""}`}
            >
              <Sparkles size={15} />
              <span>{hasHyped ? "ON READING RADAR!" : "NOTIFY ME & FOLLOW"}</span>
              <span className="ubb-hype-count">✨ {hypeCount}</span>
            </button>

            <button
              type="button"
              className="ed-trigger"
              onClick={() => setIsLuckModalOpen(true)}
            >
              <span className="ed-trigger__seal" aria-hidden="true">
                <Feather size={12} strokeWidth={2.1} />
              </span>
              <span className="ed-trigger__copy">
                <span className="ed-trigger__main">Wanna try your luck?</span>
                <span className="ed-trigger__sub">and get the early draft</span>
              </span>
              <ArrowUpRight size={14} className="ed-trigger__arrow" aria-hidden="true" />
            </button>

            <Link href="/library" className="ubb-library-link">
              explore the library <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      <EarlyDraftLuckModal
        isOpen={isLuckModalOpen}
        onClose={() => setIsLuckModalOpen(false)}
      />
    </section>
  );
}

