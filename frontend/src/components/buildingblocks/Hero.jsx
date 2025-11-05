"use client"

import { Play, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import * as apiService from "../../services/apiServices";



const Hero = ({ showTorrent = true, setMagnet }) => {
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState("");
    const [magnetData, setMagnetData] = useState("");
    const [searchResult, setSearchResult] = useState(
        "magnet:?xt=urn:btih:08ada5a7a6183aae1e09d831df6748d566095a10&dn=Sintel&tr=udp%3A%2F%2Fexplodie.org%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.empire-js.us%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2F&xs=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Fsintel.torrent"
    );
    const [isLoading, setIsLoading] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [searchError, setSearchError] = useState("");
    const [searchSuccess, setSearchSuccess] = useState(false);

    const handlePlay = () => navigate("/Movie/dQw4w9WgXcQ");

    const handleAddToList = () => console.log("Added to My List");

    const handleSearchMovie = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setSearchError("");
        setSearchSuccess(false);
        const token = localStorage.getItem("token");
        try {
            const response = await apiService.getBay(token, searchQuery);
            setSearchResult(response);

            // Announce success to assistive tech
            document.getElementById("sr-status").textContent = "Search complete";
            setIsLoading(false);
            setSearchSuccess(true);
        } catch (err) {
            document.getElementById("sr-status").textContent =
                "Search failed – please try again later.";
            setSearchError("⚠️ Search failed. Please try again later.");
            console.error(err);
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Live region for screen‑reader status updates */}
            <p id="sr-status" className="sr-only" aria-live="polite" />

            {showTorrent ? (
                <section className="hero" aria-labelledby="hero-heading">
                    <div className="hero-background">
                        <div className="hero-overlay" aria-hidden="true" />
                    </div>

                    <div className="hero-content">
                        <div className="hero-info">
                            <h2 id="hero-heading" className="hero-title">
                                The CCL Heist
                            </h2>

                            <div className="hero-meta" aria-label="Show metadata">
                <span className="rating" aria-label="Rating TV-MA">
                  Movie
                </span>
                                <span className="year" aria-label="Release year 2025">
                  2025
                </span>

                            </div>

                            <p className="hero-description">
                                A thrilling adventure following a master thief who attempts the
                                ultimate heist — stealing the CCL Jewels. With stunning
                                visuals and heart‑pounding action, this original Movie will
                                keep you on the edge of your seat.
                            </p>

                            <div className="hero-buttons">
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={handlePlay}
                                    aria-label="Play The CCL Heist"
                                >
                                    <Play size={20} aria-hidden="true" focusable="false" />
                                    Play
                                </button>

                            </div>
                        </div>

                        <div className="hero-image" aria-hidden="true">
                            <div className="placeholder-image">
                                <svg
                                    width="60"
                                    height="60"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1"
                                >
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21,15 16,10 5,21" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </section>
            ) : (
                <section
                    className="w-full relative h-screen flex items-center justify-center pt-20"
                    aria-labelledby="torrent-heading"
                >
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                            background:
                                "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url('/placeholder.jpg')",
                        }}
                        aria-hidden="true"
                    />

                    <div className="relative z-10 text-center max-w-4xl px-4">
                        <h2
                            id="torrent-heading"
                            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-2"
                        >
                            Torrent Video Output
                        </h2>

                        {/* Disclaimer */}
                        <p
                            className="text-sm text-gray-400 mb-4 max-w-xl mx-auto"
                            id="disclaimer"
                            role="note"
                        >
                            <strong>Disclaimer:</strong> NIXFLIX does not host or distribute
                            any content. Magnet links are user‑submitted or retrieved from
                            public sources. Users are fully responsible for what they search,
                            download, or stream. The magnet link below is provided solely for
                            testing purposes and references a <strong>legal torrent</strong>.
                        </p>

                        {/* Checkbox agreement */}
                        <fieldset className="flex items-center justify-center mb-6 gap-2">
                            <legend className="sr-only">Usage agreement</legend>
                            <input
                                type="checkbox"
                                id="agree"
                                checked={agreed}
                                onChange={() => setAgreed(!agreed)}
                                className="w-5 h-5 accent-yellow-500"
                            />
                            <label htmlFor="agree" className="text-gray-300 text-sm">
                                I understand and accept full responsibility for my use of this
                                feature.
                            </label>
                        </fieldset>

                        {/* Search movie */}
                        <form
                            className="flex flex-col md:flex-row items-center justify-center gap-4 mx-auto mb-4"
                            onSubmit={handleSearchMovie}
                            aria-describedby="sr-status"
                        >
                            <div className="flex flex-col w-full md:w-auto">
                                <label htmlFor="movieName" className="sr-only">
                                    Movie name
                                </label>
                                <input
                                    id="movieName"
                                    type="text"
                                    placeholder="Movie name here"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-black/70 border border-gray-600 text-white text-lg py-4 px-4 rounded w-full"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={!agreed || isLoading}
                                className={`text-black font-semibold text-lg py-4 px-8 rounded whitespace-nowrap ${
                                    agreed && !isLoading
                                        ? "bg-yellow-500 hover:bg-yellow-600"
                                        : "bg-gray-600 cursor-not-allowed"
                                }`}
                                aria-disabled={!agreed || isLoading}
                            >
                                {isLoading ? (
                                    <span className="flex items-center gap-2">
      <svg
          className="animate-spin h-5 w-5 text-black"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
      >
        <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
        />
        <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      Loading...
    </span>
                                ) : (
                                    "Get Magnet Torrent →"
                                )}
                            </button>
                        </form>

                        {/* Result */}
                        {searchSuccess && !isLoading && (
                            <div
                                className="text-green-400 font-medium text-sm md:text-base mb-2"
                                role="status"
                                aria-live="polite"
                            >
                                ✅ New torrent magnet loaded successfully!
                            </div>
                        )}

                        {searchError && (
                            <div
                                className="text-red-400 font-medium text-sm md:text-base mb-2"
                                role="alert"
                                aria-live="assertive"
                            >
                                {searchError}
                            </div>
                        )}

                        {searchResult && (
                            <div className="w-full mx-auto py-2">
                                <label htmlFor="magnetResult" className="sr-only">
                                    Magnet search result
                                </label>
                                <textarea
                                    id="magnetResult"
                                    readOnly
                                    value={searchResult}
                                    rows={6}
                                    className="w-full bg-black/70 border border-gray-600 text-white text-sm md:text-base py-4 px-4 rounded resize-none overflow-y-auto break-words"
                                    style={{ lineHeight: "1.4", fontFamily: "monospace" }}
                                    aria-label="Magnet search result"
                                />
                            </div>
                        )}

                        {/* Second input – magnet link */}
                        <p className="text-xl md:text-2xl mb-4 text-gray-200">
                            Put your Magnet Torrent in
                        </p>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mx-auto py-2">
                            <div className="flex flex-col w-full md:w-auto">
                                <label htmlFor="magnetInput" className="sr-only">
                                    Magnet torrent link
                                </label>
                                <input
                                    id="magnetInput"
                                    type="text"
                                    placeholder="Magnet Torrent here"
                                    value={magnetData}
                                    onChange={(e) => setMagnetData(e.target.value)}
                                    className="bg-black/70 border border-gray-600 text-white text-lg py-4 px-4 rounded w-full"
                                    required
                                />
                            </div>
                            <button
                                type="button"
                                onClick={() => setMagnet(magnetData)}
                                disabled={!agreed}
                                className={`text-black font-semibold text-lg py-4 px-8 rounded whitespace-nowrap ${
                                    agreed ? "bg-yellow-500 hover:bg-yellow-600" : "bg-gray-600 cursor-not-allowed"
                                }`}
                                aria-disabled={!agreed}
                                aria-label="Play magnet torrent"
                            >
                                Get Movie →
                            </button>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
};

export default Hero;
