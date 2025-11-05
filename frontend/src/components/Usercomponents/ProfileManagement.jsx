"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, X, Edit, Check, Camera, Trash2 } from "lucide-react";
import * as apiService from "../../services/apiServices";
import "../../styles/profile-management.css";

const ProfileManagement = () => {
    const token = localStorage.getItem("token");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [profiles, setProfiles] = useState([]);
    const [newProfile, setNewProfile] = useState({
        name: "",
        isKids: false,
        avatar: "",
        color: "#3b82f6",
    });

    const navigate = useNavigate();

    const avatarOptions = [
        { id: 1, type: "letter", value: "", color: "#3b82f6" },
        { id: 2, type: "emoji", value: "🎭", color: "#8b5cf6" },
        { id: 3, type: "emoji", value: "🎬", color: "#10b981" },
        { id: 4, type: "emoji", value: "⭐", color: "#f59e0b" },
        { id: 5, type: "emoji", value: "🎪", color: "#ef4444" },
        { id: 6, type: "emoji", value: "🎨", color: "#06b6d4" },
        { id: 7, type: "emoji", value: "🎵", color: "#84cc16" },
        { id: 8, type: "emoji", value: "🎯", color: "#f97316" },
    ];

    const fetchProfiles = async () => {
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
                    canDelete: !profile.isMain,
                };
            });
            setProfiles(normalized);
        } catch (error) {
            console.error("Error fetching profiles:", error);
        }
    };

    useEffect(() => {
        fetchProfiles();
    }, []);

    const handleCreateProfile = async () => {
        if (!newProfile.name.trim()) return;

        const avatar = {
            icon: newProfile.avatar || newProfile.name.charAt(0).toUpperCase(),
            color: newProfile.color,
        };

        try {
            await apiService.createProfile(token, {
                name: newProfile.name.trim(),
                isKids: newProfile.isKids ? 1 : 0,
                avatar: JSON.stringify(avatar),
            });
            await fetchProfiles();
            setNewProfile({ name: "", isKids: false, avatar: "", color: "#3b82f6" });
            setShowCreateModal(false);
        } catch (error) {
            console.error("Error creating profile:", error);
        }
    };

    const handleDeleteProfile = async (profileId) => {
        try {
            await apiService.deleteProfile(token, profileId);
            await fetchProfiles();
            setShowDeleteConfirm(null);
        } catch (error) {
            console.error("Error deleting profile:", error);
        }
    };

    const handleAvatarSelect = (avatar) => {
        setNewProfile({
            ...newProfile,
            avatar: avatar.type === "letter" ? "" : avatar.value,
            color: avatar.color,
        });
    };

    const canAddMore = profiles.length < 5;

    return (
        <div className="profile-management">
            <header className="profile-header" role="banner">
                <h1 className="logo">NIXFLIX</h1>
                <button className="manage-btn" onClick={() => navigate("/Profiles")}>
                    Done
                </button>
            </header>

            <main className="profile-main" role="main" aria-labelledby="manageProfilesHeading">
                <div className="profile-content">
                    <h2 id="manageProfilesHeading" className="profile-title">
                        Manage Profiles
                    </h2>
                    <p className="profile-subtitle">Add, or delete profiles for your account.</p>

                    <div className="profiles-grid">
                        {profiles.map((profile) => (
                            <div key={profile.id} className="profile-item managing">
                                <div className="profile-avatar-container">
                                    <div
                                        className="profile-avatar"
                                        style={{ backgroundColor: profile.color }}
                                        role="img"
                                        aria-label={`Avatar for ${profile.name}`}
                                    >
                                        <span className="profile-avatar-content">{profile.avatar}</span>
                                    </div>

                                    {profile.canDelete && (
                                        <button
                                            className="delete-btn1"
                                            aria-label={`Delete profile ${profile.name}`}
                                            onClick={() => setShowDeleteConfirm(profile.id)}
                                        >
                                            <Trash2 size={18} strokeWidth={2} aria-hidden="true" focusable="false" />
                                        </button>
                                    )}
                                </div>
                                <span className="profile-name">{profile.name}</span>
                                {profile.isKids && <span className="kids-badge">KIDS</span>}
                                {profile.isMain && <span className="kids-badge">Main</span>}
                            </div>
                        ))}

                        {canAddMore && (
                            <div
                                className="profile-item add-profile"
                                onClick={() => setShowCreateModal(true)}
                                role="button"
                                tabIndex={0}
                                aria-label="Add new profile"
                                onKeyDown={(e) =>
                                    (e.key === "Enter" || e.key === " ") && setShowCreateModal(true)
                                }
                            >
                                <div className="profile-avatar-container">
                                    <div className="profile-avatar add-avatar">
                                        <Plus size={32} aria-hidden="true" focusable="false" />
                                    </div>
                                </div>
                                <span className="profile-name">Add Profile</span>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <footer className="profile-footer" role="contentinfo">
                <p>&copy; 2025 Nixflix. All rights reserved.</p>
            </footer>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div
                        className="create-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="createProfileTitle"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3 id="createProfileTitle">Add Profile</h3>
                            <button className="close-btn" onClick={() => setShowCreateModal(false)} aria-label="Close modal">
                                <X size={20} aria-hidden="true" />
                            </button>
                        </div>

                        <div className="modal-content">
                            <div className="avatar-preview">
                                <div className="preview-avatar" style={{ backgroundColor: newProfile.color }}>
                                    <span>{newProfile.avatar || newProfile.name.charAt(0).toUpperCase() || "?"}</span>
                                </div>
                                <button className="change-avatar-btn" aria-label="Change avatar">
                                    <Camera size={16} aria-hidden="true" />
                                    Change Avatar
                                </button>
                            </div>

                            <div className="form-section">
                                <div className="form-group">
                                    <label htmlFor="profileName">Profile Name</label>
                                    <input
                                        id="profileName"
                                        type="text"
                                        value={newProfile.name}
                                        onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                                        placeholder="Enter profile name"
                                        maxLength={20}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={newProfile.isKids}
                                            onChange={(e) =>
                                                setNewProfile({ ...newProfile, isKids: e.target.checked })
                                            }
                                        />
                                        <span>This is a kids profile</span>
                                    </label>
                                </div>

                                <div className="form-group">
                                    <label>Choose Avatar</label>
                                    <div className="avatar-grid">
                                        {avatarOptions.map((avatar) => (
                                            <button
                                                key={avatar.id}
                                                className={`avatar-option ${newProfile.color === avatar.color ? "selected" : ""}`}
                                                style={{ backgroundColor: avatar.color }}
                                                onClick={() => handleAvatarSelect(avatar)}
                                                aria-label={`Select avatar ${avatar.type === "letter" ? "initial" : avatar.value}`}
                                            >
                                                {avatar.type === "letter"
                                                    ? newProfile.name.charAt(0).toUpperCase() || "?"
                                                    : avatar.value}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowCreateModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="create-btn"
                                onClick={handleCreateProfile}
                                disabled={!newProfile.name.trim()}
                            >
                                <Check size={16} aria-hidden="true" />
                                Create Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {showDeleteConfirm && (
                <div className="modal-overlay" onClick={() => setShowDeleteConfirm(null)}>
                    <div
                        className="delete-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="deleteProfileTitle"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3 id="deleteProfileTitle">Delete Profile</h3>
                            <button className="close-btn" onClick={() => setShowDeleteConfirm(null)} aria-label="Close modal">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-content">
                            <p>
                                Are you sure you want to delete the profile "
                                {profiles.find((p) => p.id === showDeleteConfirm)?.name}"?
                            </p>
                            <p className="warning-text">This action cannot be undone.</p>
                        </div>

                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowDeleteConfirm(null)}>
                                Cancel
                            </button>
                            <button
                                className="delete-confirm-btn"
                                onClick={() => handleDeleteProfile(showDeleteConfirm)}
                            >
                                <Trash2 size={16} />
                                Delete Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfileManagement;
