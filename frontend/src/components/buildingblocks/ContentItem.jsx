"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"

const ContentItem = ({ item }) => {
    const navigate = useNavigate()
    const [isHovered, setIsHovered] = useState(false)

    const handleClick = () => {
        console.log("Clicked on:", item.title)
        navigate('/Movie/' + item.id)
    }

    return (
        <div
            className="content-item"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <button
                onClick={handleClick}
                className="w-full h-full focus:outline-none"
                aria-label={`View details for ${item.title}`}
            >
                <div className="content-thumbnail">
                    {item.thumbnail ? (
                        <img
                            src={item.thumbnail || "/placeholder.svg"}
                            alt={item.title || "Media thumbnail"}
                            className="w-full h-auto object-cover"
                        />
                    ) : (
                        <svg
                            width="40"
                            height="40"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21,15 16,10 5,21"></polyline>
                        </svg>
                    )}
                </div>
                {isHovered && (
                    <div className="content-overlay" aria-hidden="true">
                        <span className="content-title">{item.title}</span>
                    </div>
                )}
            </button>
        </div>
    )
}

export default ContentItem
