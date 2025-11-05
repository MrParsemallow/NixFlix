"use client";

import { useState, useRef, useEffect } from "react";
import {
    Play,
    Pause,
    Volume2,
    VolumeX,
    Maximize,
    Minimize,
    SkipBack,
    SkipForward,
    Settings,
    ArrowLeft,
    MoreHorizontal,
    ChevronDown,
    ChevronUp,
    X,
} from "lucide-react";
import YouTube from "react-youtube";
import "../../styles/video-player.css";
import { useNavigate, useParams } from "react-router-dom";
import * as apiService from "../../services/apiServices";

const VideoPlayer = () => {
    /* ───────── Refs & State ───────── */
    const videoRef = useRef(null);
    const progressRef = useRef(null);
    const videoWrapperRef = useRef(null);
    const controlsTimeout = useRef(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [showSettings, setShowSettings] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [selectedQuality, setSelectedQuality] = useState("1080p");
    const [selectedSubtitle, setSelectedSubtitle] = useState("Off");
    const [selectedEpisode, setSelectedEpisode] = useState(1);
    const [showEpisodes, setShowEpisodes] = useState(false);
    const [Movie, setMovie] = useState([]);
    const [isPlayerRdy, setIsPlayerRdy] = useState(false);

    const navigate = useNavigate();
    const { id } = useParams();
    const videoId = id?.toString();

    /* ───────── Fetch & Setup ───────── */
    useEffect(() => {
        const fetchById = async (videoId) => {
            const data = await apiService.getMovie(videoId);
            setMovie(data);
        };
        fetchById(id);
    }, [id]);

    const dateStr = Movie?.items?.[0]?.snippet?.publishedAt;
    const year = dateStr ? new Date(dateStr).getFullYear() : "";

    const movieData = {
        id: videoId,
        title: Movie?.items?.[0]?.snippet?.title ?? "Unknown Title",
        year,
        rating: "",
        duration: "",
        genre: [],
        description:
            Movie?.items?.[0]?.snippet?.description ?? "No description available.",
        director: "",
        cast: [],
        thumbnail: "/placeholder.svg?height=300&width=500",
        isMovie: true,
        currentSeason: null,
        currentEpisode: null,
        totalSeasons: null,
        episodes: [
            {
                id: 1,
                title: "The Plan",
                duration: "58m",
                description: "The team assembles for the heist of a lifetime.",
            },
            {
                id: 2,
                title: "Inside Job",
                duration: "52m",
                description: "Infiltrating the Tower proves more difficult than expected.",
            },
            {
                id: 3,
                title: "The Vault",
                duration: "61m",
                description: "The final phase of the heist begins.",
            },
        ],
    };

    const relatedContent = []; // kept for future data

    /* ───────── Keyboard Shortcuts ───────── */
    useEffect(() => {
        const handleKeyPress = (e) => {
            switch (e.code) {
                case "Space":
                    e.preventDefault();
                    togglePlay();
                    break;
                case "ArrowLeft":
                    skipBackward();
                    break;
                case "ArrowRight":
                    skipForward();
                    break;
                case "KeyF":
                    toggleFullscreen();
                    break;
                case "KeyM":
                    toggleMute();
                    break;
                default:
                    break;
            }
        };
        window.addEventListener("keydown", handleKeyPress);
        return () => window.removeEventListener("keydown", handleKeyPress);
    }, [isPlaying, isMuted]);

    /* ───────── Player Helpers ───────── */
    const togglePlay = () => {
        if (!videoRef.current) return;
        const player = videoRef.current;
        isPlaying ? player.pauseVideo() : player.playVideo();
        setIsPlaying(!isPlaying);
    };

    const skipBackward = () => {
        const player = videoRef.current;
        if (player) player.seekTo(Math.max(0, player.getCurrentTime() - 10), true);
    };

    const skipForward = () => {
        const player = videoRef.current;
        if (player) player.seekTo(player.getCurrentTime() + 10, true);
    };

    const handleVolumeChange = (e) => {
        const newVol = parseFloat(e.target.value);
        setVolume(newVol);
        videoRef.current?.setVolume(newVol * 100);
        setIsMuted(newVol === 0);
    };

    const toggleMute = () => {
        const player = videoRef.current;
        if (!player) return;
        isMuted ? player.unMute() : player.mute();
        setIsMuted(!isMuted);
    };

    const toggleFullscreen = () => {
        const iframe = videoRef.current.getIframe();
        const wrapper = iframe?.parentElement;
        if (!wrapper) return;
        if (!document.fullscreenElement) {
            wrapper.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const handleProgressClick = (e) => {
        const rect = progressRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const newTime = (clickX / rect.width) * duration;
        videoRef.current?.seekTo(newTime, true);
    };

    const formatTime = (t) => {
        const mins = Math.floor(t / 60);
        const secs = Math.floor(t % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    /* ───────── Mouse Move (hide controls) ───────── */
    const handleMouseMove = () => {
        setShowControls(true);
        clearTimeout(controlsTimeout.current);
        controlsTimeout.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 3000);
    };

    /* ───────── Episode Select ───────── */
    const handleEpisodeSelect = (epId) => {
        setSelectedEpisode(epId);
        setCurrentTime(0);
        videoRef.current?.seekTo(0, true);
        setShowEpisodes(false);
    };

    /* ───────── Render ───────── */
    return (
        <main className="video-player-container" onMouseMove={handleMouseMove}>
            {/* Video */}
            <div className="video-wrapper">
                <YouTube
                    videoId={videoId}
                    className="video-element"
                    opts={{
                        width: "100%",
                        height: "100%",
                        playerVars: {
                            autoplay: 1,
                            controls: 0,
                            modestbranding: 1,
                            rel: 0,
                            fs: 0,
                            disablekb: 1,
                            iv_load_policy: 3,
                        },
                    }}
                    onReady={(e) => {
                        videoRef.current = e.target;
                        setIsPlayerRdy(true);
                        setIsPlaying(true);
                        setDuration(e.target.getDuration());
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onStateChange={() =>
                        setCurrentTime(videoRef.current?.getCurrentTime?.() ?? 0)
                    }
                />

                {/* WCAG: overlay hidden from screen readers while not visible */}
                {isPlayerRdy && (
                    <div
                        className={`video-controls-overlay ${
                            showControls ? "visible" : ""
                        }`}
                        ref={videoWrapperRef}
                        aria-hidden={!showControls}
                    >
                        {/* Top */}
                        <div className="top-controls">
                            <button
                                aria-label="Back to homepage"
                                onClick={() => navigate("/HomePage")}
                            >
                                <ArrowLeft size={24} />
                            </button>

                            <div className="video-title">
                                <h2>{movieData.title}</h2>
                                {!movieData.isMovie && (
                                    <span className="episode-info">
                    S{movieData.currentSeason} E{selectedEpisode}:{" "}
                                        {movieData.episodes[selectedEpisode - 1]?.title}
                  </span>
                                )}
                            </div>
                        </div>

                        {/* Center Play */}
                        {!isPlaying && (
                            <div
                                role="button"
                                tabIndex={0}
                                aria-label="Play video"
                                onKeyDown={(e) => e.key === "Enter" && togglePlay()}
                                className="center-play-btn"
                                onClick={togglePlay}
                            >
                                <Play size={60} />
                            </div>
                        )}

                        {/* Bottom */}
                        <div className="bottom-controls">
                            {/* Progress */}
                            <div className="progress-container">
                                <div
                                    ref={progressRef}
                                    className="progress-bar"
                                    onClick={handleProgressClick}
                                    aria-label="Seek bar"
                                >
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${(currentTime / duration) * 100}%` }}
                                    />
                                    <div
                                        className="progress-handle"
                                        style={{ left: `${(currentTime / duration) * 100}%` }}
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="control-buttons">
                                <div className="left-controls">
                                    <button
                                        onClick={togglePlay}
                                        aria-label={isPlaying ? "Pause" : "Play"}
                                    >
                                        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                                    </button>
                                    <button
                                        onClick={skipBackward}
                                        aria-label="Rewind 10 seconds"
                                    >
                                        <SkipBack size={20} />
                                    </button>
                                    <button
                                        onClick={skipForward}
                                        aria-label="Forward 10 seconds"
                                    >
                                        <SkipForward size={20} />
                                    </button>

                                    {/* Volume */}
                                    <div className="volume-control">
                                        <button
                                            onClick={toggleMute}
                                            aria-label={isMuted ? "Unmute" : "Mute"}
                                        >
                                            {isMuted || volume === 0 ? (
                                                <VolumeX size={20} />
                                            ) : (
                                                <Volume2 size={20} />
                                            )}
                                        </button>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.1"
                                            value={isMuted ? 0 : volume}
                                            onChange={handleVolumeChange}
                                            aria-label="Volume slider"
                                        />
                                    </div>

                                    <span aria-live="off">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                                </div>

                                <div className="right-controls">
                                    {!movieData.isMovie && (
                                        <button
                                            onClick={() => setShowEpisodes(!showEpisodes)}
                                            aria-label="Toggle episode list"
                                        >
                                            Episodes
                                        </button>
                                    )}

                                    <button
                                        onClick={() => setShowSettings(!showSettings)}
                                        aria-label="Player settings"
                                    >
                                        <Settings size={20} />
                                    </button>

                                    <button
                                        onClick={toggleFullscreen}
                                        aria-label={
                                            isFullscreen ? "Exit fullscreen" : "Enter fullscreen"
                                        }
                                    >
                                        {isFullscreen ? (
                                            <Minimize size={20} />
                                        ) : (
                                            <Maximize size={20} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ───────── Settings PANEL ───────── */}
            {showSettings && (
                <div
                    className="settings-panel"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="settingsTitle"
                >
                    <div className="settings-header">
                        <h3 id="settingsTitle">Settings</h3>
                        <button
                            aria-label="Close settings"
                            onClick={() => setShowSettings(false)}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="settings-content">
                        <div className="setting-group">
                            <label htmlFor="qualitySelect">Quality</label>
                            <select
                                id="qualitySelect"
                                value={selectedQuality}
                                onChange={(e) => setSelectedQuality(e.target.value)}
                            >
                                {["4K", "1080p", "720p", "480p", "Auto"].map((q) => (
                                    <option key={q} value={q}>
                                        {q}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="setting-group">
                            <label htmlFor="subtitleSelect">Subtitles</label>
                            <select
                                id="subtitleSelect"
                                value={selectedSubtitle}
                                onChange={(e) => setSelectedSubtitle(e.target.value)}
                            >
                                {["Off", "English", "Spanish", "French", "German", "Italian"].map(
                                    (s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    )
                                )}
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* ───────── Episodes PANEL ───────── */}
            {showEpisodes && !movieData.isMovie && (
                <div
                    className="episodes-panel"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="episodeTitle"
                >
                    <div className="episodes-header">
                        <h3 id="episodeTitle">Episodes</h3>
                        <button
                            aria-label="Close episode list"
                            onClick={() => setShowEpisodes(false)}
                        >
                            <X size={20} />
                        </button>
                    </div>
                    <div className="episodes-list">
                        {movieData.episodes.map((ep) => (
                            <div
                                key={ep.id}
                                role="button"
                                tabIndex={0}
                                aria-label={`Play episode ${ep.id}: ${ep.title}`}
                                className={`episode-item ${
                                    selectedEpisode === ep.id ? "active" : ""
                                }`}
                                onClick={() => handleEpisodeSelect(ep.id)}
                                onKeyDown={(e) =>
                                    e.key === "Enter" && handleEpisodeSelect(ep.id)
                                }
                            >
                                <div className="episode-number">{ep.id}</div>
                                <div className="episode-info">
                                    <h4>{ep.title}</h4>
                                    <p>{ep.description}</p>
                                    <span className="episode-duration">{ep.duration}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ───────── Movie Info PANEL ───────── */}
            <aside className="movie-info-panel">
                <header className="movie-header">
                    <div className="movie-meta">
                        <h1>{movieData.title}</h1>
                        <div className="meta-info">
                            <span className="rating">{movieData.rating}</span>
                            <span className="year">{movieData.year}</span>
                            <span className="duration">{movieData.duration}</span>
                            <div className="genres">
                                {movieData.genre.map((g) => (
                                    <span key={g} className="genre">
                    {g}
                  </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </header>

                <section className="movie-details">
                    <p>{movieData.description}</p>

                    <div className="cast-crew">
                        <div className="crew-info">
                            <span className="label">Director:</span>
                            <span className="value">{movieData.director}</span>
                        </div>
                        <div className="cast-info">
                            <span className="label">Cast:</span>
                            <span className="value">{movieData.cast.join(", ")}</span>
                        </div>
                    </div>

                    <button
                        className="more-info-btn"
                        onClick={() => setShowInfo(!showInfo)}
                        aria-expanded={showInfo}
                        aria-controls="extraInfo"
                    >
                        <MoreHorizontal size={16} /> More Info
                        {showInfo ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>

                    {showInfo && (
                        <div id="extraInfo" className="additional-info">
                            <div className="info-grid">
                                <div className="info-item">
                                    <span className="label">Audio:</span>
                                    <span className="value">English [5.1], Spanish [5.1]</span>
                                </div>
                                <div className="info-item">
                                    <span className="label">Subtitles:</span>
                                    <span className="value">
                    English, Spanish, French, German
                  </span>
                                </div>
                                <div className="info-item">
                                    <span className="label">Content Rating:</span>
                                    <span className="value">
                    Rated TV-MA for violence and language
                  </span>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            </aside>

            {/* ───────── Related Content ───────── */}
            <section className="related-content">
                <h3>More Like This</h3>
                <div className="related-grid">
                    {relatedContent.map((item) => (
                        <div key={item.id} className="related-item">
                            <div className="related-thumbnail">
                                {/* WCAG: alt text */}
                                <img src={item.thumbnail || "/placeholder.svg"} alt={item.title} />
                                <div className="play-overlay">
                                    <Play size={24} aria-hidden="true" />
                                </div>
                            </div>
                            <div className="related-info">
                                <h4>{item.title}</h4>
                                <span className="content-type">{item.type}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
};

export default VideoPlayer;
