import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Sparkles,
  X,
} from "lucide-react";
import { Link, useParams } from "wouter";
import SiteShell from "@/components/SiteShell";
import { findBook } from "@/lib/content";
import NotFound from "./NotFound";
import { useEffect, useRef, useState } from "react";
import "../books.css";

function RainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const dropCount = Math.min(130, Math.floor((width * height) / 14000));
    const drops = Array.from({ length: dropCount }, () => {
      const depth = Math.random(); // 0 = far, 1 = near
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        len: 12 + depth * 26,
        speed: 7 + depth * 11,
        drift: 1.2 + depth * 1.4,
        opacity: 0.06 + depth * 0.16,
        width: 0.6 + depth * 0.7,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";

      for (const d of drops) {
        ctx.strokeStyle = `rgba(210, 230, 255, ${d.opacity})`;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.drift, d.y + d.len);
        ctx.stroke();

        d.x += d.drift;
        d.y += d.speed;

        if (d.y > height + d.len) {
          d.y = -d.len - Math.random() * 80;
          d.x = Math.random() * (width + 60) - 30;
        }
        if (d.x > width + 30) {
          d.x = -20;
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="rain-animation" aria-hidden="true" />;
}

const PROLOGUE_PARAGRAPHS = [
  "We spend half our lives waiting for the right moment.",
  "We wait for the rain to slow down before crossing the street. We wait for the exams to end, for the noise to settle, for our hands to stop shaking before we finally say what has been sitting on our chest for months. We convince ourselves that tomorrow is guaranteed, that the person standing in front of us today will still be waiting in the same sunlight at eleven o'clock the next morning.",
  "I used to believe that silence was the safest place to hide. In a city that never stopped moving, where buses groaned through crowded lanes and everyone seemed to know exactly who they were supposed to be, I learned how to disappear in plain sight. I kept my head down, my words short, and my heart locked somewhere nobody could reach it.",
  "Until one storm, one stray scarf, and a girl who walked into a dusty, forgotten room and made it feel alive again.",
  "She never asked me to be louder. She simply sat beside my quiet until it stopped feeling lonely. Without even trying, she turned ordinary afternoons, bus stop walks, and half-finished cups of coffee into the only parts of my life I ever wanted to keep.",
  "People think heartbreak is about someone walking away. It is not. The cruelest kind of heartbreak is standing right beside the person you love, watching them look straight into your eyes, and realizing you are looking at a stranger who used to be your entire world.",
  "This is not a story about how I fell in love.",
  "It is the story of everything I felt, everything I feared, and everything that happened in the heartbeat before I could finally say it out loud.",
];

export default function BookDetail() {
  const { slug } = useParams();
  const book = findBook(slug ?? "");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pdfModal, setPdfModal] = useState<{ title: string; url: string } | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    const elements = document.querySelectorAll(".scroll-fade");
    elements.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [slug]);

  useEffect(() => {
    if (!pdfModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPdfModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pdfModal]);

  if (!book) return <NotFound />;

  const isBook1 = book.slug === "before-i-could-say-i-loved-you";

  return (
    <SiteShell pageTheme={isBook1 ? "book-deep-night" : "writings"}>
      {isBook1 && (
        <>
          <div className="reading-progress-bar" aria-hidden="true">
            <div className="reading-progress-bar__fill" style={{ width: `${scrollProgress}%` }} />
          </div>
          <div className="book-deep-night-bg" />
          <div className="weather-overlay" />
          <RainCanvas />
        </>
      )}

      <div className={`cinematic-container ${!isBook1 ? "themed-light" : ""}`}>
        <Link href="/library" className="back-link">
          <ArrowLeft size={16} /> return to library
        </Link>

        <header className="cinematic-header">
          <p>
            {book.category} • {new Date(book.date).getFullYear()}
            {isBook1 && " • Part 1 of 3"}
          </p>
          <h1>{book.title}</h1>
          {isBook1 && (
            <div className="book-meta-pills" aria-label="Book details">
              <span><Layers size={14} /> 16 Chapters</span>
              <span><FileText size={14} /> 109 Pages</span>
              <span><Clock size={14} /> ~2 hr read</span>
              <span><Sparkles size={14} /> Revised Edition</span>
            </div>
          )}
        </header>

        <main>
          {/* ── Above-the-fold Hero Grid (Cover + Synopsis + Read CTA) ── */}
          <section className={`book-hero-panel glass-panel delay-1 ${book.coverImage ? "book-hero-panel--split" : ""}`}>
            {book.coverImage && (
              <div className="book-detail__cover-showcase">
                <div className="book-detail__cover-3d">
                  <img src={book.coverImage} alt={`${book.title} Cover`} />
                  <div className="book-detail__cover-spine-effect" />
                </div>
              </div>
            )}

            <div className="book-hero-panel__copy">
              <h2 className="book-hero-panel__heading">
                <BookOpen size={24} /> The Story
              </h2>
              <p className="synopsis-text">{book.excerpt}</p>

              {isBook1 && (
                <blockquote className="story-quote story-quote--compact">
                  "And as he reached her, standing in the rain with the white scarf in his hand, Rahul knew that whatever happened next would change everything."
                </blockquote>
              )}

              {book.pdfUrl && (
                <div className="action-wrapper action-wrapper--left">
                  <div className="action-buttons-row">
                    <button
                      type="button"
                      onClick={() => setPdfModal({ title: `${book.title} — Revised Edition`, url: book.pdfUrl })}
                      className="glowing-btn glowing-btn--primary"
                    >
                      <BookOpen size={20} />
                      <span>Enter the Story · Read Book</span>
                    </button>

                    {isBook1 && (
                      <a href="#prologue-preview" className="secondary-ghost-btn">
                        <span>Read Prologue</span>
                        <ChevronRight size={16} />
                      </a>
                    )}
                  </div>
                  <p className="action-hint">
                    Revised Edition · Opens interactive reader (or{" "}
                    <a href={book.pdfUrl} target="_blank" rel="noopener noreferrer" className="action-hint__link">
                      open PDF in new tab
                    </a>
                    )
                  </p>
                </div>
              )}
            </div>
          </section>

          {isBook1 && (
            <>
              {/* ── Prologue Excerpt Reader ── */}
              <section id="prologue-preview" className="prologue-section scroll-fade" aria-labelledby="prologue-heading">
                <div className="prologue-card">
                  <div className="prologue-card__header">
                    <span className="prologue-card__kicker">Inside the Pages · Excerpt</span>
                    <h2 id="prologue-heading">Prologue</h2>
                  </div>
                  <div className="prologue-card__body">
                    {PROLOGUE_PARAGRAPHS.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                  {book.pdfUrl && (
                    <div className="prologue-card__footer">
                      <span>Continue reading Chapter 1: Amidst the Noise</span>
                      <button
                        type="button"
                        onClick={() => setPdfModal({ title: `${book.title} — Revised Edition`, url: book.pdfUrl })}
                        className="prologue-continue-btn"
                      >
                        Open Full Book (109 Pages) <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Character Profiles */}
              <section className="scroll-fade">
                <h2 className="section-title">The Protagonists</h2>
                <div className="profiles-grid">
                  <div className="profile-card rahul-card">
                    <h3>Rahul</h3>
                    <p>Quiet, introspective, preferring the company of history and books. He carried a subtle confidence hidden beneath a mask of indifference, searching for something real in a noisy world.</p>
                  </div>
                  <div className="profile-card naina-card">
                    <h3>Naina</h3>
                    <p>Vibrant, magnetic, and effortlessly charming. A bright light that could illuminate any room she walked into, pulling others into her orbit with her genuine warmth.</p>
                  </div>
                </div>
              </section>

              {/* Fading Memory Fragments */}
              <section className="memory-fragments">
                <div className="memory-fragment scroll-fade">
                  <p>"And yet, in the midst of it all, something shifted in Rahul... a rare, genuine smile."</p>
                </div>
                <div className="memory-fragment scroll-fade" style={{ transitionDelay: "0.15s" }}>
                  <p>"He didn't want anyone to notice it—especially not a ladies' scarf. It was a reminder of something personal..."</p>
                </div>
                <div className="memory-fragment scroll-fade" style={{ transitionDelay: "0.3s" }}>
                  <p>"She was out of danger, but memory loss is common. It's possible she may not remember..."</p>
                </div>
              </section>

              {/* Author's Note */}
              <section className="authors-note scroll-fade">
                <div className="note-card">
                  <h3>A Note from Om M Nandurkar</h3>
                  <p>"Love is not always about grand gestures or perfect moments. It’s about being present in the imperfections, finding beauty in the flaws, and choosing to stay even when it’s easier to walk away. This story is for anyone who has ever hesitated, doubted, or feared love, yet found the courage to embrace it anyway."</p>
                </div>
              </section>

              {/* Series Continuation Banner */}
              <section className="series-continuation scroll-fade">
                <div className="series-continuation__card">
                  <div>
                    <span className="series-continuation__eyebrow">The Trilogy · Part 1 of 3</span>
                    <p>The story continues in <strong>Part 2</strong> &amp; <strong>Part 3</strong> — coming soon to the Library.</p>
                  </div>
                  <Link href="/library" className="first-edition-btn">
                    Explore Library <ChevronRight size={14} />
                  </Link>
                </div>
              </section>

              {book.firstEditionPdfUrl && (
                <section className="first-edition-section scroll-fade">
                  <div className="first-edition-strip">
                    <div className="first-edition-strip__info">
                      <span className="first-edition-strip__label">Archive · First Edition (Draft 1)</span>
                      <p className="first-edition-strip__desc">
                        The original first copy of the manuscript, preserved for reference.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPdfModal({ title: `${book.title} — First Edition (Draft 1)`, url: book.firstEditionPdfUrl! })}
                      className="first-edition-btn"
                    >
                      Read Draft 1 (PDF)
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* ── In-Page PDF Reader Modal ── */}
      {pdfModal && (
        <div
          className="pdf-reader-modal"
          role="dialog"
          aria-modal="true"
          aria-label={pdfModal.title}
          onClick={() => setPdfModal(null)}
        >
          <div className="pdf-reader-modal__dialog" onClick={(e) => e.stopPropagation()}>
            <div className="pdf-reader-modal__header">
              <div className="pdf-reader-modal__title">
                <BookOpen size={18} />
                <span>{pdfModal.title}</span>
              </div>
              <div className="pdf-reader-modal__actions">
                <a
                  href={pdfModal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pdf-reader-modal__external"
                >
                  <ExternalLink size={15} />
                  <span>Open in New Tab</span>
                </a>
                <button
                  type="button"
                  aria-label="Close reader"
                  className="pdf-reader-modal__close"
                  onClick={() => setPdfModal(null)}
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <iframe
              src={pdfModal.url}
              title={pdfModal.title}
              className="pdf-reader-modal__frame"
            />
          </div>
        </div>
      )}
    </SiteShell>
  );
}
