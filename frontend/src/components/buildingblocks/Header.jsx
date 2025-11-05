"use client"

import { useState, useEffect, useRef } from "react"
import { useNavigate, NavLink } from "react-router-dom"
import { Search, Bell, Menu, X, ChevronDown, User, Settings, LogOut } from "lucide-react"
import * as apiService from '../../services/apiServices';

const Header = ({ isMobileMenuOpen, setIsMobileMenuOpen, selectedProfile, onSwitchProfile, onProfileSettings, setMovies, searchbar = true }) => {
    const [isScrolled, setIsScrolled] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [showProfileDropdown, setShowProfileDropdown] = useState(false)
    const dropdownRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 100)
        }

        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowProfileDropdown(false)
            }
        }

        window.addEventListener("scroll", handleScroll)
        document.addEventListener("mousedown", handleClickOutside)

        return () => {
            window.removeEventListener("scroll", handleScroll)
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    const handleSearch = async (e) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            const response = await apiService.getMovies(searchQuery)
            const transformed = [
                {
                    title: 'YouTube Results',
                    items: response.items.map((item, i) => ({
                        id: item.id.videoId || i,
                        title: item.snippet.title,
                        thumbnail: item.snippet.thumbnails.high.url,
                    })),
                },
            ];
            setMovies(transformed)
        }
    }

    const handleProfileSettings = () => {
        onProfileSettings ? onProfileSettings(selectedProfile) : navigate("/Profil-Settings")
        setShowProfileDropdown(false)
    }

    const handleSwitchProfile = () => {
        onSwitchProfile ? onSwitchProfile(null) : navigate("/Profiles")
        setShowProfileDropdown(false)
    }

    const handleSignOut = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("Profid")
        navigate("/login")
        setShowProfileDropdown(false)
    }

    const navItems = [
        { label: "Home", path: "/Homepage" },
        { label: "Torrent", path: "/torrent" },
    ]

    let avatarObj = null
    try {
        avatarObj = selectedProfile?.avatar ? JSON.parse(selectedProfile.avatar) : null
    } catch {
        avatarObj = null
    }

    const avatarIcon = avatarObj?.icon || selectedProfile?.name?.charAt(0) || "?"
    const avatarColor = avatarObj?.color || selectedProfile?.color || "#3b82f6"

    return (
        <>
            <header className={`header ${isScrolled ? "scrolled" : ""}`}>
                <div className="header-container">
                    <div className="header-left">
                        <h1 className="logo">NIXFLIX</h1>
                        <nav className="nav" aria-label="Primary navigation">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                >
                                    {item.label}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="header-right">
                        {searchbar && (
                            <form className="search-container" onSubmit={handleSearch} role="search" aria-label="Site search">
                                <label htmlFor="search-input" className="sr-only">Search titles</label>
                                <input
                                    id="search-input"
                                    type="text"
                                    placeholder="Search titles..."
                                    className="search-input"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <button type="submit" className="search-btn" aria-label="Search">
                                    <Search size={16} aria-hidden="true" focusable="false" />
                                </button>
                            </form>
                        )}

                        <button className="notification-btn" aria-label="Notifications">
                            <Bell size={20} aria-hidden="true" focusable="false" />
                        </button>

                        {selectedProfile && (
                            <div className="profile-dropdown-container" ref={dropdownRef}>
                                <button className="profile-trigger" onClick={() => setShowProfileDropdown(!showProfileDropdown)} aria-haspopup="true" aria-expanded={showProfileDropdown} aria-label="User profile menu">
                                    <div className="profile-avatar-small" style={{ backgroundColor: avatarColor }}>
                                        <span>{avatarIcon}</span>
                                    </div>
                                    <ChevronDown size={16} className={`dropdown-arrow ${showProfileDropdown ? "rotated" : ""}`} aria-hidden="true" focusable="false" />
                                </button>

                                {showProfileDropdown && (
                                    <div className="profile-dropdown" role="menu">
                                        <div className="dropdown-section">
                                            <button className="dropdown-action" onClick={handleSwitchProfile} role="menuitem">
                                                <User size={16} aria-hidden="true" />
                                                <span>Switch Profile</span>
                                            </button>
                                            <button className="dropdown-action" onClick={handleProfileSettings} role="menuitem">
                                                <Settings size={16} aria-hidden="true" />
                                                <span>Profile Settings</span>
                                            </button>
                                        </div>

                                        <div className="dropdown-divider" role="separator"></div>

                                        <div className="dropdown-section">
                                            <button className="dropdown-action sign-out" onClick={handleSignOut} role="menuitem">
                                                <LogOut size={16} aria-hidden="true" />
                                                <span>Sign Out</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        className={`mobile-menu-btn ${isMobileMenuOpen ? "active" : ""}`}
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label="Toggle mobile menu"
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                    </button>
                </div>
            </header>

            {/* Mobile Navigation */}
            <nav className={`mobile-nav ${isMobileMenuOpen ? "active" : ""}`} aria-label="Mobile navigation">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    >
                        {item.label}
                    </NavLink>
                ))}
                {selectedProfile && (
                    <>
                        <button className="mobile-nav-link" onClick={handleSwitchProfile}>
                            Switch Profile
                        </button>
                        <button className="mobile-nav-link" onClick={handleProfileSettings}>
                            Profile Settings
                        </button>
                        <button className="dropdown-action sign-out" onClick={handleSignOut}>
                            <LogOut size={16} aria-hidden="true" />
                            Sign Out
                        </button>
                    </>
                )}
            </nav>
        </>
    )
}

export default Header
