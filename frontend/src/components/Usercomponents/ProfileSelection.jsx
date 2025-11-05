"use client";

import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Plus, Crown, User } from "lucide-react";
import * as apiService from "../../services/apiServices.js";

const ProfileSelection = () => {
    const [hoveredProfile, setHoveredProfile] = useState(null);
    const [Profiles, setProfiles] = useState([]);
    const navigate = useNavigate();

    const fetchUsers = async () => {
        const token = localStorage.getItem("token");
        try {
            const data = await apiService.getProfiles(token);
            const normalized = data.map((profile) => {
                let avatarObj = null;
                try {
                    avatarObj = profile.avatar ? JSON.parse(profile.avatar) : null;
                } catch {
                    avatarObj = null;
                }

                return {
                    id: profile.id_prof,
                    name: profile.name,
                    avatar: avatarObj?.icon || null,
                    color: avatarObj?.color || profile.color || "#3b82f6",
                    isMain: !!profile.isMain,
                    isKids: !!profile.isKids,
                };
            });
            setProfiles(normalized);
        } catch (error) {
            console.error("Fetch users error:", error);
            navigate("/login");
        }
    };

    useEffect(() => {
        localStorage.removeItem("Profid");
        fetchUsers();
    }, []);

    const handleProfileClick = (profile) => {
        localStorage.setItem("Profid", profile.id);
        navigate(`/Homepage`);
    };

    const handleManageProfiles = () => {
        navigate("/manage-profiles");
    };

    return (
        <div className="profile-selection">
            <header className="profile-header" role="banner">
                <h1 className="logo">NIXFLIX</h1>
                <button className="manage-profiles-btn" onClick={handleManageProfiles}>
                    Manage Profiles
                </button>
            </header>

            <main className="profile-main" role="main" aria-labelledby="profileSelectionHeading">
                <div className="profile-content">
                    <h2 id="profileSelectionHeading" className="profile-title">
                        Who's watching?
                    </h2>
                    <p className="profile-subtitle">Select your profile to start watching.</p>

                    <div className="profiles-grid">
                        {Profiles.map((profile) => (
                            <div
                                key={profile.id}
                                className={`profile-item ${hoveredProfile === profile.id ? "hovered" : ""}`}
                                onMouseEnter={() => setHoveredProfile(profile.id)}
                                onMouseLeave={() => setHoveredProfile(null)}
                                onClick={() => handleProfileClick(profile)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Select profile: ${profile.name}`}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        handleProfileClick(profile);
                                    }
                                }}
                            >
                                <div
                                    className="profile-avatar"
                                    style={{ backgroundColor: profile.color }}
                                    role="img"
                                    aria-label={`${profile.name}'s avatar`}
                                >
                                    <span className="profile-icon">
                                        {profile.avatar || profile.name.charAt(0)}
                                    </span>
                                </div>
                                <span className="profile-name">{profile.name}</span>
                                {profile.isKids && <span className="kids-badge">KIDS</span>}
                                {profile.isMain && <span className="kids-badge">Main</span>}
                                {!profile.isMain && !profile.isKids && (
                                    <span className="kids-badge">User</span>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="profile-info">
                        <p>
                            You can create up to 5 profiles. Each profile has its own recommendations and
                            settings.
                        </p>
                    </div>
                </div>
            </main>

            <footer className="profile-footer" role="contentinfo">
                <p>&copy; 2025 Nixflix. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default ProfileSelection;
