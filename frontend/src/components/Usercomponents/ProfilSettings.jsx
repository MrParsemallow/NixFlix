"use client";

import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    Edit,
    Save,
    X,
    Lock,
    Unlock,
    Trash2,
    Camera,
    Check,
} from "lucide-react";
import "../../styles/profil-settings.css";
import * as apiService from "../../services/apiServices.js";

const ProfileSettings = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedAvatar, setSelectedAvatar] = useState(null);
    const [showAvatarGallery, setShowAvatarGallery] = useState(false);
    const [profile, setProfile] = useState(null);

    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const id = localStorage.getItem("Profid");

    /* -----------------------  CONSTANTS  ----------------------- */

    const avatarOptions = [
        { id: 1, color: "#3b82f6", icon: "👤" },
        { id: 2, color: "#8b5cf6", icon: "🎭" },
        { id: 3, color: "#10b981", icon: "🎬" },
        { id: 4, color: "#f59e0b", icon: "⭐" },
        { id: 5, color: "#ef4444", icon: "🎪" },
        { id: 6, color: "#06b6d4", icon: "🎨" },
        { id: 7, color: "#84cc16", icon: "🎵" },
        { id: 8, color: "#f97316", icon: "🎯" },
    ];

    const maturityRatings = [
        {
            value: "Kids",
            label: "Kids Only",
            description: "Content suitable for all ages",
        },
        {
            value: "Teen",
            label: "Teen & Below",
            description: "Content suitable for ages 13+",
        },
        {
            value: "Mature",
            label: "Mature & Below",
            description: "Content suitable for ages 17+",
        },
        {
            value: "All",
            label: "All Maturity Levels",
            description: "All content including adult",
        },
    ];

    const languages = [
        "English",
        "Spanish",
        "French",
        "German",
        "Italian",
        "Portuguese",
        "Japanese",
        "Korean",
        "Mandarin",
    ];

    const subtitleOptions = ["Off", "Small", "Medium", "Large"];

    /* -----------------------  STATE  ----------------------- */

    const [formData, setFormData] = useState({
        name: "",
        isKids: false,
        maturityRating: "All",
        language: "English",
        autoplay: true,
        autoplayPreviews: false,
        subtitles: "Off",
        subtitleSize: "Medium",
        pinProtected: false,
        pin: "",
        confirmPin: "",
    });

    /* -----------------------  DATA FETCH  ----------------------- */

    const fetchProfile = async () => {
        try {
            const data = await apiService.getProfile(token, id);
            setProfile(data);
        } catch (error) {
            console.error("Fetch profile error:", error);
            navigate("/login");
        }
    };

    useEffect(() => {
        fetchProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* Sync local form state when profile loads */
    useEffect(() => {
        if (!profile) return;

        // Parse avatar JSON safely
        let parsedAvatar = null;
        try {
            parsedAvatar =
                typeof profile.avatar === "string" ? JSON.parse(profile.avatar) : null;
        } catch {
            parsedAvatar = null;
        }

        setFormData({
            name: profile.name ?? "",
            isKids: !!profile.isKids,
            maturityRating: profile.maturityRating ?? "All",
            language: profile.language ?? "English",
            autoplay: profile.autoplay !== false,
            autoplayPreviews: !!profile.autoplayPreviews,
            subtitles: profile.subtitles ?? "Off",
            subtitleSize: profile.subtitleSize ?? "Medium",
            pinProtected: !!profile.pinProtected,
            pin: "",
            confirmPin: "",
        });
        setSelectedAvatar(parsedAvatar);
    }, [profile]);

    /* -----------------------  HELPERS  ----------------------- */

    /* Only send changed keys (except confirmPin) */
    const getChangedFields = (original, updated) => {
        const changed = {};
        Object.keys(updated).forEach((k) => {
            if (k === "confirmPin") return;
            if (updated[k] !== original[k]) changed[k] = updated[k];
        });
        return changed;
    };

    const handleInputChange = (field, value) =>
        setFormData((prev) => ({ ...prev, [field]: value }));

    /* -----------------------  SAVE / DELETE  ----------------------- */

    const handleSave = async () => {
        if (formData.pinProtected && formData.pin !== formData.confirmPin) {
            alert("PIN confirmation doesn't match");
            return;
        }

        const changes = getChangedFields(profile, formData);

        try {
            await apiService.patchUser(token, profile.id_prof, {
                ...changes,
                avatar: selectedAvatar ?? profile.avatar,
            });
            setIsEditing(false);
        } catch (err) {
            console.error("Update failed:", err);
        }
    };

    const handleDelete = async () => {
        try {
            await apiService.deleteUser(token, id);
            localStorage.removeItem("Profid");
            navigate("/Profiles");
        } catch (error) {
            console.error("Delete failed:", error);
        }
    };

    const handleAvatarSelect = (avatar) => {
        setSelectedAvatar(avatar);
        setShowAvatarGallery(false);
    };

    /* -----------------------  RENDER  ----------------------- */

    return (
        <div className="profile-settings">
            {/* ───────── Header ───────── */}
            <header className="settings-header" role="banner">
                <div className="header-left">
                    <Link to="/Homepage">
                        <button className="back-btn" aria-label="Back to homepage">
                            <ArrowLeft size={20} />
                            Back to Homepage
                        </button>
                    </Link>
                    <h1>Profile Settings</h1>
                </div>

                <div className="header-right">
                    {!isEditing ? (
                        <button
                            className="edit-btn"
                            onClick={() => setIsEditing(true)}
                            aria-label="Edit profile"
                        >
                            <Edit size={16} />
                            Edit Profile
                        </button>
                    ) : (
                        <div className="edit-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => setIsEditing(false)}
                                aria-label="Cancel editing"
                            >
                                <X size={16} />
                                Cancel
                            </button>
                            <button
                                className="save-btn"
                                onClick={handleSave}
                                aria-label="Save changes"
                            >
                                <Save size={16} />
                                Save Changes
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* ───────── Main Content ───────── */}
            <div className="settings-wrapper">
                <main
                    className="settings-main"
                    role="main"
                    aria-labelledby="profileInformationHeading"
                >
                    <div className="settings-container">
                        {/* ▸ Profile Information */}
                        <section className="settings-section">
                            <h2 id="profileInformationHeading">Profile Information</h2>

                            <div className="profile-info-card">
                                {/* Avatar */}
                                <div className="avatar-section">
                                    <div
                                        className="current-avatar"
                                        style={{
                                            backgroundColor:
                                                selectedAvatar?.color || profile?.color || "#3b82f6",
                                        }}
                                        role="img"
                                        aria-label="Current profile avatar"
                                    >
                                        {selectedAvatar?.icon || profile?.avatar ? (
                                            <span className="avatar-icon">
                        {selectedAvatar?.icon || profile?.avatar}
                      </span>
                                        ) : (
                                            <span className="avatar-initial">
                        {formData.name.charAt(0) || "?"}
                      </span>
                                        )}
                                    </div>

                                    {isEditing && (
                                        <button
                                            className="change-avatar-btn"
                                            onClick={() => setShowAvatarGallery(true)}
                                            aria-label="Change avatar"
                                        >
                                            <Camera size={16} aria-hidden="true" />
                                            Change Avatar
                                        </button>
                                    )}
                                </div>

                                {/* Name & Type */}
                                <div className="profile-details">
                                    {/* Name */}
                                    <div className="form-group">
                                        <label htmlFor="profileName">Profile Name</label>
                                        {isEditing ? (
                                            <input
                                                id="profileName"
                                                type="text"
                                                value={formData.name}
                                                maxLength={20}
                                                onChange={(e) =>
                                                    handleInputChange("name", e.target.value)
                                                }
                                                placeholder="Enter profile name"
                                            />
                                        ) : (
                                            <span className="display-value">{formData.name}</span>
                                        )}
                                    </div>

                                    {/* Type */}
                                    <div className="form-group">
                                        <label>Profile Type</label>
                                        {isEditing ? (
                                            <div className="toggle-group" role="group">
                                                <button
                                                    className={`toggle-btn ${
                                                        !formData.isKids ? "active" : ""
                                                    }`}
                                                    aria-pressed={!formData.isKids}
                                                    onClick={() => handleInputChange("isKids", false)}
                                                >
                                                    Adult
                                                </button>
                                                <button
                                                    className={`toggle-btn ${
                                                        formData.isKids ? "active" : ""
                                                    }`}
                                                    aria-pressed={formData.isKids}
                                                    onClick={() => handleInputChange("isKids", true)}
                                                >
                                                    Kids
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="display-value">
                        {formData.isKids ? "Kids Profile" : "Adult Profile"}
                      </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* ▸ Maturity Settings */}
                        <section className="settings-section">
                            <h2>Maturity Settings</h2>
                            <div className="maturity-card">
                                <div className="form-group">
                                    <label>Maturity Rating</label>
                                    <p className="form-description">
                                        Control what content this profile can access
                                    </p>

                                    {isEditing ? (
                                        <div
                                            className="maturity-options"
                                            role="radiogroup"
                                            aria-label="Select maturity rating"
                                        >
                                            {maturityRatings.map((rating) => (
                                                <button
                                                    key={rating.value}
                                                    role="radio"
                                                    aria-checked={formData.maturityRating === rating.value}
                                                    className={`maturity-option ${
                                                        formData.maturityRating === rating.value
                                                            ? "selected"
                                                            : ""
                                                    }`}
                                                    onClick={() =>
                                                        handleInputChange("maturityRating", rating.value)
                                                    }
                                                >
                                                    <div className="option-header">
                                                        <span className="option-title">{rating.label}</span>
                                                        {formData.maturityRating === rating.value && (
                                                            <Check size={16} aria-hidden="true" />
                                                        )}
                                                    </div>
                                                    <p className="option-description">
                                                        {rating.description}
                                                    </p>
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="display-value">
                      {
                          maturityRatings.find(
                              (r) => r.value === formData.maturityRating
                          )?.label
                      }
                    </span>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* ▸ Viewing Preferences */}
                        <section className="settings-section">
                            <h2>Viewing Preferences</h2>
                            <div className="preferences-card">
                                {/* Language */}
                                <div className="form-group">
                                    <label htmlFor="languageSelect">Language</label>
                                    {isEditing ? (
                                        <select
                                            id="languageSelect"
                                            value={formData.language}
                                            onChange={(e) =>
                                                handleInputChange("language", e.target.value)
                                            }
                                        >
                                            {languages.map((lang) => (
                                                <option key={lang} value={lang}>
                                                    {lang}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span className="display-value">{formData.language}</span>
                                    )}
                                </div>

                                {/* Autoplay next episode */}
                                <div className="form-group">
                                    <label className="checkbox-label">
                                        {isEditing ? (
                                            <input
                                                type="checkbox"
                                                checked={formData.autoplay}
                                                onChange={(e) =>
                                                    handleInputChange("autoplay", e.target.checked)
                                                }
                                            />
                                        ) : (
                                            <span
                                                className={`checkbox-display ${
                                                    formData.autoplay ? "checked" : ""
                                                }`}
                                            >
                        {formData.autoplay ? "✓" : "✗"}
                      </span>
                                        )}
                                        <span>Autoplay next episode</span>
                                    </label>
                                </div>

                                {/* Autoplay previews */}
                                <div className="form-group">
                                    <label className="checkbox-label">
                                        {isEditing ? (
                                            <input
                                                type="checkbox"
                                                checked={formData.autoplayPreviews}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        "autoplayPreviews",
                                                        e.target.checked
                                                    )
                                                }
                                            />
                                        ) : (
                                            <span
                                                className={`checkbox-display ${
                                                    formData.autoplayPreviews ? "checked" : ""
                                                }`}
                                            >
                        {formData.autoplayPreviews ? "✓" : "✗"}
                      </span>
                                        )}
                                        <span>Autoplay previews while browsing</span>
                                    </label>
                                </div>

                                {/* Subtitle size */}
                                <div className="form-group">
                                    <label htmlFor="subtitleSizeSelect">Subtitle Size</label>
                                    {isEditing ? (
                                        <select
                                            id="subtitleSizeSelect"
                                            value={formData.subtitleSize}
                                            onChange={(e) =>
                                                handleInputChange("subtitleSize", e.target.value)
                                            }
                                        >
                                            {subtitleOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span className="display-value">
                      {formData.subtitleSize}
                    </span>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* ▸ Security Settings */}
                        <section className="settings-section">
                            <h2>Security Settings</h2>

                            <div className="security-card">
                                <div className="form-group">
                                    <div className="security-header">
                                        <div>
                                            <label>PIN Protection</label>
                                            <p className="form-description">
                                                Require a PIN to access this profile
                                            </p>
                                        </div>

                                        {isEditing ? (
                                            <button
                                                className={`pin-toggle ${
                                                    formData.pinProtected ? "active" : ""
                                                }`}
                                                onClick={() =>
                                                    handleInputChange(
                                                        "pinProtected",
                                                        !formData.pinProtected
                                                    )
                                                }
                                                role="switch"
                                                aria-checked={formData.pinProtected}
                                            >
                                                {formData.pinProtected ? (
                                                    <Lock size={16} />
                                                ) : (
                                                    <Unlock size={16} />
                                                )}
                                                {formData.pinProtected ? "Enabled" : "Disabled"}
                                            </button>
                                        ) : (
                                            <span
                                                className={`pin-status ${
                                                    formData.pinProtected ? "enabled" : "disabled"
                                                }`}
                                            >
                        {formData.pinProtected ? (
                            <Lock size={16} />
                        ) : (
                            <Unlock size={16} />
                        )}
                                                {formData.pinProtected ? "Enabled" : "Disabled"}
                      </span>
                                        )}
                                    </div>

                                    {/* Pin inputs */}
                                    {isEditing && formData.pinProtected && (
                                        <div className="pin-inputs">
                                            <div className="pin-input-group">
                                                <label htmlFor="pinInput">Enter PIN (4 digits)</label>
                                                <input
                                                    id="pinInput"
                                                    type="password"
                                                    maxLength={4}
                                                    pattern="[0-9]{4}"
                                                    value={formData.pin}
                                                    onChange={(e) =>
                                                        handleInputChange("pin", e.target.value.slice(0, 4))
                                                    }
                                                    placeholder="0000"
                                                />
                                            </div>

                                            <div className="pin-input-group">
                                                <label htmlFor="pinConfirm">Confirm PIN</label>
                                                <input
                                                    id="pinConfirm"
                                                    type="password"
                                                    maxLength={4}
                                                    pattern="[0-9]{4}"
                                                    value={formData.confirmPin}
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            "confirmPin",
                                                            e.target.value.slice(0, 4)
                                                        )
                                                    }
                                                    placeholder="0000"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* ▸ Danger Zone */}
                        {!profile?.isMain && (
                            <section className="settings-section danger-zone">
                                <h2>Danger Zone</h2>
                                <div className="danger-card">
                                    <div className="danger-content">
                                        <div>
                                            <h3>Delete Profile</h3>
                                            <p>
                                                Permanently delete this profile and all its data. This
                                                action cannot be undone.
                                            </p>
                                        </div>

                                        <button
                                            className="delete-btn"
                                            onClick={() => setShowDeleteConfirm(true)}
                                            aria-label="Delete profile"
                                        >
                                            <Trash2 size={16} />
                                            Delete Profile
                                        </button>
                                    </div>
                                </div>
                            </section>
                        )}
                    </div>
                </main>
            </div>

            {/* ───────── Footer ───────── */}
            <footer className="settings-footer" role="contentinfo">
                <p>&copy; 2025 Nixflix. All rights reserved.</p>
            </footer>

            {/* ─────────────────── Modals ─────────────────── */}

            {/* Avatar Gallery */}
            {showAvatarGallery && (
                <div
                    className="modal-overlay"
                    role="presentation"
                    onClick={() => setShowAvatarGallery(false)}
                >
                    <div
                        className="avatar-gallery"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="avatarGalleryTitle"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="gallery-header">
                            <h3 id="avatarGalleryTitle">Choose Avatar</h3>
                            <button
                                className="close-btn"
                                aria-label="Close avatar gallery"
                                onClick={() => setShowAvatarGallery(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div
                            className="avatar-grid"
                            role="list"
                            aria-label="Avatar choices"
                        >
                            {avatarOptions.map((avatar) => (
                                <button
                                    key={avatar.id}
                                    role="listitem"
                                    aria-label={`Select avatar ${avatar.icon}`}
                                    className="avatar-option"
                                    style={{ backgroundColor: avatar.color }}
                                    onClick={() => handleAvatarSelect(avatar)}
                                >
                  <span className="avatar-icon" aria-hidden="true">
                    {avatar.icon}
                  </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {showDeleteConfirm && (
                <div
                    className="modal-overlay"
                    role="presentation"
                    onClick={() => setShowDeleteConfirm(false)}
                >
                    <div
                        className="delete-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="deleteProfileTitle"
                        aria-describedby="deleteProfileDesc"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3 id="deleteProfileTitle">Delete Profile</h3>
                            <button
                                className="close-btn"
                                aria-label="Close delete confirmation"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-content">
                            <p id="deleteProfileDesc">
                                Are you sure you want to delete the profile "
                                {formData.name}"?
                            </p>
                            <p className="warning-text">
                                This action cannot be undone and all profile data will be lost.
                            </p>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="confirm-delete-btn"
                                onClick={handleDelete}
                                aria-label="Confirm delete profile"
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

export default ProfileSettings;
