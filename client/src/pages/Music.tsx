/**
 * Pastel Afterimage Archive visual reminder: Music is the Blue-Room Frequency
 * page—powder blue, navy ink, record grooves, equalizer bars, and a distinctly
 * different sonic world while preserving the shared printed-paper construction.
 */
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Disc3, Headphones, Layers, Music2, Orbit, Pause, Play, Plus, SlidersHorizontal, Sparkles, Youtube } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import SiteShell from "@/components/SiteShell";
import { publishedReleases, publishedSongs, contactDetails, type Release } from "@/lib/content";
import "../music-youtube.css";

type ShelfScope = "all" | "studio" | "youtube";
type FilterName = "all" | "single" | "album" | "ep" | "mixtape" | "demo" | "collaboration";
const filters: { label: string; value: FilterName }[] = [{ label: "All", value: "all" }, { label: "Singles", value: "single" }, { label: "Albums", value: "album" }, { label: "EPs", value: "ep" }, { label: "Other", value: "demo" }];

type YouTubeCategory = "all" | "original" | "reprise" | "mashup";

interface YouTubeSessionTrack {
  videoId: string;
  title: string;
  category: Exclude<YouTubeCategory, "all">;
  badge: string;
  date: string;
  note: string;
}

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@OmNandurkarMusicals";

const YOUTUBE_SESSIONS: YouTubeSessionTrack[] = [
  {
    videoId: "xlEq2hriUPM",
    title: "Piyaaa",
    category: "original",
    badge: "Original · Full Song",
    date: "Nov 2026",
    note: "Written, composed, and sung by Om Nandurkar — an indie Hindi original about love, longing, and memories.",
  },
  {
    videoId: "-4Yp1daIw7E",
    title: "Piyaaa (Acoustic Version)",
    category: "original",
    badge: "Original · Acoustic",
    date: "Nov 2026",
    note: "Stripped-down acoustic rendition of Piyaaa — raw vocals and late-night warmth.",
  },
  {
    videoId: "gB5VyeNCcXs",
    title: "Aarzu × Ishq Mubarak",
    category: "mashup",
    badge: "Cinematic Mashup",
    date: "Oct 2026",
    note: "Aarzu Cinematics — blending two longing melodies into one seamless nocturnal mood.",
  },
  {
    videoId: "9zkW6Sgqh0o",
    title: "Barbaad (Reprise)",
    category: "reprise",
    badge: "Unreleased · Acoustic",
    date: "Oct 2026",
    note: "Intimate acoustic reprise straight from the mic.",
  },
  {
    videoId: "Su7_sLb5YTQ",
    title: "Channa Mereya (Reprise)",
    category: "reprise",
    badge: "Unreleased · Reprise",
    date: "Oct 2026",
    note: "A quiet, heartfelt vocal take on a timeless heartbreak classic.",
  },
  {
    videoId: "wB9i-IhO8T8",
    title: "Only Mine (Reprise)",
    category: "reprise",
    badge: "Unreleased · Reprise",
    date: "Sep 2026",
    note: "Personal reprise rendition recorded for @OmNandurkarMusicals.",
  },
  {
    videoId: "9uMU16bxpEo",
    title: "Khat (Reprise)",
    category: "reprise",
    badge: "Reprise · Indie",
    date: "Sep 2026",
    note: "Soft-spoken letter-song reprise inspired by Navjot Ahuja.",
  },
  {
    videoId: "qu7cvmT5mCs",
    title: "Aise Hi (Tumse Hi Reprise)",
    category: "reprise",
    badge: "Reprise · Acoustic",
    date: "Sep 2026",
    note: "A nostalgic Tumse Hi reprise — warm, unhurried, and close to the heart.",
  },
  {
    videoId: "qDCUo3_Eauc",
    title: "Afreen Afreen (Male Version)",
    category: "reprise",
    badge: "Cover · Main Nahi Afreen",
    date: "Aug 2026",
    note: "Male vocal rendition of Afreen Afreen.",
  },
  {
    videoId: "R6CQn-R2Vg4",
    title: "Reply to Barbaad (Unplugged)",
    category: "reprise",
    badge: "Unplugged Cover",
    date: "Aug 2026",
    note: "Unplugged vocal response recorded raw and unfiltered.",
  },
];

function ReleaseArt({ index }: { index: number }) {
  const styles = ["release-art--coral", "release-art--butter", "release-art--mint", "release-art--lilac"];
  return <div aria-hidden="true" className={`release-art ${styles[index % styles.length]}`}><span className="release-art__orbit release-art__orbit--one" /><span className="release-art__orbit release-art__orbit--two" /><div className="release-art__record"><i /></div><span className="release-art__zigzag">⌁</span></div>;
}

function ReleaseCard({ release, index }: { release: Release; index: number }) {
  const isUpcoming = "isUpcoming" in release && Boolean(release.isUpcoming);
  const year = new Date(release.releaseDate).getFullYear();
  return (
    <Link className={`music-release-card music-release-card--${index % 4}`} href={`/music/${release.slug}`}>
      <div className="music-release-card__art">
        {release.coverImage ? <img alt={`${release.title} cover artwork`} src={release.coverImage} /> : <ReleaseArt index={index} />}
        <span className="music-release-card__index">{String(index + 1).padStart(2, "0")}</span>
        {isUpcoming && <span className="music-release-card__upcoming-badge">🔥 UPCOMING ALBUM</span>}
        {release.isIllustrative && !isUpcoming && <span className="music-release-card__sample">first proof</span>}
        <span className="music-release-card__play"><Play fill="currentColor" size={16} /></span>
      </div>
      <div className="music-release-card__details">
        <div>
          <p>{release.type} {isUpcoming ? "· Upcoming Album" : ""}</p>
          <span>{isUpcoming ? "SOON" : year}</span>
        </div>
        <h2>{release.title}</h2>
        {isUpcoming && <span className="music-release-card__upcoming-sub">4 tracks · Releasing Soon</span>}
        {!isUpcoming && release.mood?.[0] && <span className="music-release-card__mood">{release.mood[0]}</span>}
        <span className="music-release-card__open">
          {isUpcoming ? "preview upcoming album" : "open release"} <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  );
}

function EmptyShelf() {
  return <div className="empty-shelf"><div className="empty-shelf__disc" aria-hidden="true"><Disc3 size={78} /><i /></div><div className="empty-shelf__copy"><p className="section-kicker"><Plus size={14} /> an open shelf</p><h2>Your sound<br /><em>has room to arrive.</em></h2><p>This shelf is held open for the next artifact. No further releases have been filed here yet.</p></div><div className="empty-shelf__steps"><span>01</span><p>First artifact waiting</p><span>02</span><p>Add your title, cover and links</p><span>03</span><p>Set it live</p></div></div>;
}

export default function Music() {
  const [shelfScope, setShelfScope] = useState<ShelfScope>("all");
  const [activeFilter, setActiveFilter] = useState<FilterName>("all");
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const [isSleeveFlipped, setIsSleeveFlipped] = useState(false);

  const [ytCategory, setYtCategory] = useState<YouTubeCategory>("all");
  const [activeVideoId, setActiveVideoId] = useState<string>(YOUTUBE_SESSIONS[0].videoId);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const [activeDaftarId, setActiveDaftarId] = useState<string>("routine-001");
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  useEffect(() => {
    const onAudioStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: string; isPlaying?: boolean }>).detail;
      if (detail?.id) setPlayingTrackId(detail.id);
      setIsAudioPlaying(Boolean(detail?.isPlaying));
    };
    window.addEventListener("creator-studio:audio-status", onAudioStatus);
    return () => window.removeEventListener("creator-studio:audio-status", onAudioStatus);
  }, []);

  const daftarTracks = useMemo(() => {
    const ids = ["routine-001", "office-mein-ishq-001", "daftar-ka-dhua-001", "local-ki-thakan-001"];
    return ids
      .map((id) => publishedSongs.find((s) => s.id === id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
  }, []);

  const activeDaftarTrack = useMemo(
    () => daftarTracks.find((t) => t.id === activeDaftarId) ?? daftarTracks[0],
    [daftarTracks, activeDaftarId]
  );

  const toggleDaftarTrack = (track: (typeof daftarTracks)[number]) => {
    setActiveDaftarId(track.id);
    if (!track.audioPreview) return;
    if (playingTrackId === track.id) {
      window.dispatchEvent(new CustomEvent("creator-studio:toggle-play"));
    } else {
      window.dispatchEvent(
        new CustomEvent("creator-studio:play-release", {
          detail: { id: track.id, title: track.title, source: track.audioPreview, label: "DAFTAR Album" },
        })
      );
    }
  };

  const moods = useMemo(() => Array.from(new Set(publishedReleases.flatMap((release) => release.mood ?? []))).slice(0, 6), []);
  const visibleReleases = useMemo(() => {
    const daftarTrackIds = new Set(["routine-001", "office-mein-ishq-001", "daftar-ka-dhua-001", "local-ki-thakan-001"]);
    const base = publishedReleases.filter((r) => !daftarTrackIds.has(r.id));
    const byFormat = activeFilter === "all" ? base : activeFilter === "demo" ? base.filter((release) => release.type === "demo" || release.type === "collaboration") : base.filter((release) => release.type === activeFilter);
    return activeMood ? byFormat.filter((release) => release.mood?.includes(activeMood)) : byFormat;
  }, [activeFilter, activeMood]);

  const filteredSessions = useMemo(
    () => (ytCategory === "all" ? YOUTUBE_SESSIONS : YOUTUBE_SESSIONS.filter((t) => t.category === ytCategory)),
    [ytCategory]
  );

  const activeSession = useMemo(
    () => YOUTUBE_SESSIONS.find((t) => t.videoId === activeVideoId) ?? YOUTUBE_SESSIONS[0],
    [activeVideoId]
  );

  const stepSession = (dir: -1 | 1) => {
    const list = filteredSessions.length > 0 ? filteredSessions : YOUTUBE_SESSIONS;
    const idx = list.findIndex((t) => t.videoId === activeSession.videoId);
    const next = list[(idx + dir + list.length) % list.length];
    setActiveVideoId(next.videoId);
    setIsVideoPlaying(true);
  };

  const showStudio = shelfScope === "all" || shelfScope === "studio";
  const showYoutube = shelfScope === "all" || shelfScope === "youtube";

  return <SiteShell pageTheme="music"><section className="music-hero"><div className="music-hero__grid" aria-hidden="true" /><div className="music-hero__copy"><p className="music-hero__eyebrow"><span /> the blue room / vol. 02</p><h1>For the songs<br />that need <em>space</em><br />around them.</h1><p>Singles, albums, late-night demos, and collaborations from Om’s evolving sound world.</p><div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", marginTop: "16px" }}><a className="music-hero__jump" href="#release-shelf"><ArrowDown size={17} /> Browse the shelf</a><a className="music-hero__jump" href="#youtube-sessions" onClick={() => setShelfScope("all")} style={{ background: "#ff0033", color: "#ffffff", borderColor: "#ff0033" }}><Youtube size={16} /> YouTube Musicals</a>{contactDetails.spotify && <a className="music-hero__jump" href={contactDetails.spotify} rel="noreferrer" style={{ background: "#1db954", color: "#ffffff", borderColor: "#1db954" }} target="_blank"><Music2 size={16} /> Om on Spotify <ArrowUpRight size={15} /></a>}</div></div><div className="music-hero__art" aria-label="Abstract record and equalizer illustration"><div className="music-hero__equalizer" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="music-hero__record"><span /><i /></div><button aria-expanded={isSleeveFlipped} aria-label="Turn the music sleeve for a production note" className={`music-hero__sleeve ${isSleeveFlipped ? "is-flipped" : ""}`} onClick={() => setIsSleeveFlipped((flipped) => !flipped)} type="button"><span>{isSleeveFlipped ? "keep the\nfirst strange\ntake." : "Om\nNandurkar"}</span><i /><i /><i /></button><div className="music-hero__ring music-hero__ring--one" /><div className="music-hero__ring music-hero__ring--two" /><p>turn it up,<br />then look closer.</p></div><div className="music-hero__serial">SIDE A · 00—∞</div></section>

    <section className="music-library" id="release-shelf">
      <div className="music-library__heading">
        <div>
          <p className="section-kicker"><Music2 size={14} /> the release shelf</p>
          <h2>A growing<br /><em>discography.</em></h2>
        </div>
        <p>Two sides of the same sound world — studio tracks uploaded directly here, and live vocal sessions from @OmNandurkarMusicals.</p>
      </div>

      {/* ── Unified Sound-World Switcher ── */}
      <div className="music-scope-bar" role="tablist" aria-label="Choose music section">
        <button
          type="button"
          role="tab"
          aria-selected={shelfScope === "all"}
          className={`music-scope-pill ${shelfScope === "all" ? "is-active" : ""}`}
          onClick={() => setShelfScope("all")}
        >
          <Layers size={15} />
          <span>All Sound Worlds</span>
          <span className="music-scope-count">{publishedReleases.length + YOUTUBE_SESSIONS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={shelfScope === "studio"}
          className={`music-scope-pill ${shelfScope === "studio" ? "is-active" : ""}`}
          onClick={() => setShelfScope("studio")}
        >
          <Disc3 size={15} />
          <span>Creator Studio Uploads</span>
          <span className="music-scope-count">{publishedReleases.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={shelfScope === "youtube"}
          className={`music-scope-pill music-scope-pill--yt ${shelfScope === "youtube" ? "is-active" : ""}`}
          onClick={() => setShelfScope("youtube")}
        >
          <span className="yt-pill-particles" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </span>
          <Youtube size={15} />
          <span>YouTube Musicals</span>
          <span className="music-scope-count">{YOUTUBE_SESSIONS.length}</span>
        </button>
      </div>

      {/* ═══ SECTION 01: Directly Uploaded on Creator Studio ═══ */}
      {showStudio && (
        <div className="music-shelf-block" id="studio-uploads">
          <div className="music-shelf-block__header">
            <div className="music-shelf-block__title-wrap">
              <span className="music-shelf-block__index">01</span>
              <div>
                <p className="music-shelf-block__kicker"><Sparkles size={12} /> Creator Studio Originals &amp; Releases</p>
                <h3>Uploaded directly <em>on the archive.</em></h3>
              </div>
            </div>
            <span className="music-shelf-block__badge">{visibleReleases.length + daftarTracks.length} releases</span>
          </div>

          {/* ── Featured Concept Album: DAFTAR Interactive Showcase ── */}
          {daftarTracks.length > 0 && activeDaftarTrack && (
            <div className="daftar-showcase" aria-label="DAFTAR Concept Album">
              <div className="daftar-showcase__art-col">
                <div className="daftar-showcase__poster-stage">
                  <div
                    className={`daftar-showcase__vinyl ${
                      isAudioPlaying && playingTrackId === activeDaftarTrack.id ? "is-spinning" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <div className="daftar-showcase__poster-frame">
                    <img
                      src={activeDaftarTrack.coverImage || "/assets/Music/Originals/Daftar/Daftar-poster.jpg"}
                      alt={`${activeDaftarTrack.title} poster`}
                    />
                    <span className="daftar-showcase__now-tag">
                      {activeDaftarTrack.storyPlace ?? "DAFTAR · 4 Tracks"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="daftar-showcase__body">
                <div className="daftar-showcase__top">
                  <div>
                    <p className="daftar-showcase__kicker">
                      <Sparkles size={12} /> Concept Album · Out Now
                    </p>
                    <h4>D A F T A R</h4>
                    <p className="daftar-showcase__sub">
                      Four songs, one 9-to-5 workday — click any chapter below to spin its poster and listen right here.
                    </p>
                  </div>
                  <Link href="/music/daftar" className="daftar-showcase__album-link">
                    Album Room <ArrowUpRight size={14} />
                  </Link>
                </div>

                <div className="daftar-tracks-grid">
                  {daftarTracks.map((track, idx) => {
                    const isSelected = track.id === activeDaftarTrack.id;
                    const isTrackPlaying = isAudioPlaying && playingTrackId === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        className={`daftar-track-tile ${isSelected ? "is-active" : ""}`}
                        onClick={() => toggleDaftarTrack(track)}
                      >
                        <div className="daftar-track-tile__thumb">
                          <img src={track.coverImage} alt={`${track.title} poster`} />
                        </div>
                        <div className="daftar-track-tile__meta">
                          <span className="daftar-track-tile__time">
                            0{idx + 1} · {track.storyPlace ?? track.duration}
                          </span>
                          <span className="daftar-track-tile__title">{track.title}</span>
                          {track.lyricFragments?.[0] && (
                            <span className="daftar-track-tile__lyric">{track.lyricFragments[0]}</span>
                          )}
                        </div>
                        <span className="daftar-track-tile__play" aria-hidden="true">
                          {isTrackPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="music-filter-row" aria-label="Filter music releases">
            <span className="music-filter-row__label"><SlidersHorizontal size={15} /> Filter by format</span>
            <div className="music-filter-row__controls">
              {filters.map((filter) => (
                <button
                  aria-pressed={activeFilter === filter.value}
                  className={activeFilter === filter.value ? "is-active" : ""}
                  key={filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                  type="button"
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          <div className="music-mood-row" aria-label="Filter music by mood">
            <span><Orbit size={15} /> follow a feeling</span>
            {moods.map((mood) => (
              <button
                aria-pressed={activeMood === mood}
                className={activeMood === mood ? "is-active" : ""}
                key={mood}
                onClick={() => setActiveMood((selected) => (selected === mood ? null : mood))}
                type="button"
              >
                {mood}
              </button>
            ))}
          </div>
          {visibleReleases.length > 0 ? (
            <div className="music-release-grid">
              {visibleReleases.map((release, index) => (
                <ReleaseCard index={index} key={release.id} release={release} />
              ))}
            </div>
          ) : (
            <EmptyShelf />
          )}
        </div>
      )}

      {/* ═══ SECTION 02: YouTube Musicals (@OmNandurkarMusicals) ═══ */}
      {showYoutube && (
        <div className="music-shelf-block music-shelf-block--youtube" id="youtube-sessions">
          <div className="music-shelf-block__header">
            <div className="music-shelf-block__title-wrap">
              <span className="music-shelf-block__index music-shelf-block__index--yt">02</span>
              <div>
                <p className="music-shelf-block__kicker"><Youtube size={12} /> @OmNandurkarMusicals</p>
                <h3>Sung live &amp; <em>on YouTube.</em></h3>
              </div>
            </div>
            <a className="yt-channel-pill" href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer">
              <Youtube size={15} /> Visit Channel <ArrowUpRight size={14} />
            </a>
          </div>

          <div className="yt-filter-row" role="group" aria-label="Filter YouTube sessions">
            {[
              { label: `All Sessions (${YOUTUBE_SESSIONS.length})`, value: "all" as const },
              { label: "Originals (2)", value: "original" as const },
              { label: "Reprises & Covers (7)", value: "reprise" as const },
              { label: "Mashups (1)", value: "mashup" as const },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                className={`yt-filter-btn ${ytCategory === item.value ? "is-active" : ""}`}
                onClick={() => setYtCategory(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="yt-stage">
            <div className="yt-stage__player-wrap">
              <div className="yt-stage__vinyl" aria-hidden="true" />
              <div className="yt-stage__screen">
                {isVideoPlaying ? (
                  <iframe
                    key={activeSession.videoId}
                    className="yt-stage__iframe"
                    src={`https://www.youtube.com/embed/${activeSession.videoId}?autoplay=1&rel=0`}
                    title={activeSession.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    className="yt-stage__poster-btn"
                    aria-label={`Play ${activeSession.title}`}
                    onClick={() => setIsVideoPlaying(true)}
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${activeSession.videoId}/hqdefault.jpg`}
                      alt={activeSession.title}
                    />
                    <span className="yt-stage__poster-scrim" aria-hidden="true" />
                    <span className="yt-stage__play-pulse" aria-hidden="true">
                      <Play fill="currentColor" size={26} />
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="yt-stage__info">
              <div>
                <div className="yt-stage__meta">
                  <span className="yt-stage__tag">{activeSession.badge}</span>
                  <span className="yt-stage__date">{activeSession.date}</span>
                </div>
                <h4 style={{ marginTop: "0.75rem" }}>{activeSession.title}</h4>
                <p className="yt-stage__subtitle" style={{ marginTop: "0.65rem" }}>{activeSession.note}</p>
              </div>

              <div className={`yt-visualizer ${isVideoPlaying ? "is-playing" : ""}`} aria-hidden="true">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span key={i} style={{ animationDelay: `${(i % 7) * 0.11}s` }} />
                ))}
              </div>

              <div className="yt-stage__controls">
                <div className="yt-stage__nav">
                  <button type="button" className="yt-nav-btn" onClick={() => stepSession(-1)}>
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button type="button" className="yt-nav-btn" onClick={() => stepSession(1)}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
                <a
                  className="yt-watch-link"
                  href={`https://www.youtube.com/watch?v=${activeSession.videoId}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Watch on YouTube <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>

          <div className="yt-track-grid">
            {filteredSessions.map((track, idx) => {
              const isActive = track.videoId === activeSession.videoId;
              return (
                <button
                  key={track.videoId}
                  type="button"
                  className={`yt-track-card ${isActive ? "is-active" : ""}`}
                  style={{ animationDelay: `${idx * 45}ms` }}
                  onClick={() => {
                    setActiveVideoId(track.videoId);
                    setIsVideoPlaying(true);
                  }}
                >
                  <div className="yt-track-card__thumb">
                    <img
                      src={`https://i.ytimg.com/vi/${track.videoId}/hqdefault.jpg`}
                      alt={track.title}
                      loading="lazy"
                    />
                    <span className="yt-track-card__play-badge" aria-hidden="true">
                      <Play fill="currentColor" size={13} />
                    </span>
                  </div>
                  <span className="yt-track-card__kind">{track.badge}</span>
                  <h4>{track.title}</h4>
                  <p className="yt-track-card__note">{track.date}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>

    <section className="music-constellation" aria-labelledby="constellation-title"><div className="music-constellation__copy"><p className="section-kicker"><Orbit size={14} /> release constellation</p><h2 id="constellation-title">Follow the thread,<br /><em>not just the track.</em></h2><p>Some releases are connected by a time of day, a kind of room, or the feeling they leave in the margin. Choose a star to filter the shelf above.</p></div><div className="music-constellation__map" aria-label="Mood constellation map">{moods.map((mood, index) => <button aria-pressed={activeMood === mood} className={`constellation-node constellation-node--${index + 1} ${activeMood === mood ? "is-active" : ""}`} key={mood} onClick={() => { setShelfScope("all"); setActiveMood(mood); document.querySelector("#studio-uploads")?.scrollIntoView({ behavior: "smooth" }); }} type="button"><i />{mood}</button>)}</div></section>
    <section className="music-process"><div className="music-process__visual" aria-hidden="true"><span className="process-loop process-loop--one" /><span className="process-loop process-loop--two" /><div className="process-sound-lines"><i /><i /><i /><i /><i /><i /><i /></div><p>the sound<br />keeps moving</p></div><div className="music-process__copy"><p className="section-kicker"><Headphones size={14} /> made to be changed</p><h2>Build the library <em>in your own time.</em></h2><p>No rush, no noise. Each release can arrive with its own title, date, cover, listening link, and a short note about where it came from.</p><Link className="text-arrow-link" href="/">return to the studio <ArrowUpRight size={17} /></Link></div></section>
  </SiteShell>;
}
