"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../buildingblocks/Header.jsx";
import Hero from "../buildingblocks/Hero";
import ContentRow from "../buildingblocks/ContentRow";
import Footer from "../buildingblocks/Footer";
import * as apiService from "../../services/apiServices";
import "../../styles/HomePage.css";
import "../../styles/profile-selection.css";

function TorrentPage() {
    // State for mobile menu toggle
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // State for selected user profile
    const [profile, setProfile] = useState(null);

    // State for content rows (movie sections)
    const [movies, setMovies] = useState([]);

    // State for magnet link to be streamed
    const [magnetData, setMagnetData] = useState("");

    // State for torrent download progress
    const [progress, setProgress] = useState(0);

    // Backend base URL (switch between prod/dev easily)
    //const BASE_URL = 'https://cc241036-10699.node.fhstp.cc/api';
    const BASE_URL = 'http://localhost:3000/api';

    const navigate = useNavigate();

    // Sample magnet for testing (commented out)
    // "magnet:?xt=urn:btih:08ada5a7a6183aae1e09d831df6748d566095a10..."

    // On mount: fetch user profile based on stored token and profile ID
    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem("token");
            const id = localStorage.getItem("Profid");

            try {
                const data = await apiService.getProfile(token, id);
                setProfile(data); // Update profile state
            } catch (error) {
                console.error("Fetch user error:", error);
                navigate("/Profiles"); // Redirect on failure
            }
        };

        fetchUser();
    }, [navigate]);

    // Poll torrent progress from backend when magnetData is set
    useEffect(() => {
        if (!magnetData) return;

        const interval = setInterval(() => {
            fetch(`${BASE_URL}/movies/progress?magnet=${encodeURIComponent(magnetData)}`, {
                cache: "no-store"
            })
                .then(async res => {
                    if (!res.ok) {
                        const text = await res.text();
                        throw new Error(`Bad response: ${res.status} — ${text}`);
                    }
                    return res.json();
                })
                .then(data => {
                    if (data.progress !== undefined) {
                        setProgress(data.progress); // Update progress state
                    }
                })
                .catch(err => {
                    console.error("❌ Progress fetch failed:", err.message);
                });
        }, 1000); // Poll every second

        // Cleanup interval on unmount or magnetData change
        return () => clearInterval(interval);
    }, [magnetData]);

    return (
        <div className="app">
            {/* Header with mobile toggle and profile info */}
            <Header
                isMobileMenuOpen={isMobileMenuOpen}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
                selectedProfile={profile}
                setMovies={setMovies}
                searchbar={false}
            />

            {/* Hero section to trigger magnet fetch */}
            <Hero
                showTorrent={false}
                setMagnet={setMagnetData}
            />

            <main className="main">
                <h2>Streaming via Backend (WebTorrent):</h2>

                {/* If magnet is set, show progress and video player */}
                {magnetData && (
                    <div style={{ marginTop: "1rem", width: "100%", maxWidth: "800px" }}>
                        {progress < 99.99 && (
                            <>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                                    <label>Download Progress:</label>
                                    <span style={{ fontFamily: "monospace", minWidth: "60px", textAlign: "right" }}>
                                        {progress.toFixed(2)}%
                                    </span>
                                </div>

                                {/* HTML progress bar */}
                                <progress
                                    value={progress}
                                    max="100"
                                    style={{ width: "100%" }}
                                />
                            </>
                        )}

                        {/* Video player for torrent streaming */}
                        <video
                            controls
                            autoPlay
                            playsInline
                            src={`${BASE_URL}/movies/stream?magnet=${magnetData}`}
                            style={{ width: "100%", background: "#000", marginTop: "1rem" }}
                        />
                    </div>
                )}

                {/* Render content rows if available */}
                {movies.length > 0 &&
                    movies.map((section, index) => (
                        <ContentRow key={index} title={section.title} items={section.items} />
                    ))}
            </main>

            {/* Page footer */}
            <Footer />
        </div>
    );
}

export default TorrentPage;
